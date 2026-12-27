// Only this local page receives the Android message port. Menu updates are data, never scripts.
(() => {
  'use strict';
  const api = 'https://shire-meal-feedback.jacob-kl.workers.dev';
  const limit = 12 * 1024 * 1024;
  const channel = new Promise(resolve=>{
    function connect(event) {
      if (event.data!=='shire-android' || event.ports.length!==1) return;
      window.removeEventListener('message',connect);
      const port=event.ports[0];
      port.onmessage=event=>{
        const reply=JSON.parse(event.data);
        const callback=pending.get(reply.id);
        if (callback) callback(reply);
      };
      resolve(port);
    }
    window.addEventListener('message',connect);
  });
  const pending=new Map();
  let next=0;
  function send(msg,signal) {
    return new Promise((resolve,reject)=>{
      const id=++next;
      const timeout=setTimeout(fail,45000);
      function clear() {
        pending.delete(id);
        clearTimeout(timeout);
        signal?.removeEventListener('abort',fail);
      }
      function fail() {clear();reject(Error('Connection unavailable'));}
      if (signal?.aborted) return fail();
      signal?.addEventListener('abort',fail,{once:true});
      pending.set(id,result=>{
        clear();
        if (result.status) resolve(result);
        else reject(Error('Network unavailable'));
      });
      channel.then(port=>{
        if (pending.has(id)) port.postMessage(JSON.stringify({...msg,id}));
      }).catch(fail);
    });
  }
  async function request(url,init={}) {
    if (!url.startsWith(api+'/')) throw Error('Unknown service');
    const method=init.method||'GET', headers=new Headers(init.headers);
    const type=headers.get('Content-Type')||'application/json';
    let body=init.body||'';
    if (body instanceof Blob) {
      if (type!=='image/jpeg'||body.size>1200000) throw Error('Invalid image');
      const bytes=new Uint8Array(await body.arrayBuffer());
      let raw='';
      for(let offset=0;offset<bytes.length;offset+=16384)
        raw+=String.fromCharCode(...bytes.subarray(offset,offset+16384));
      body=btoa(raw);
    }
    const result=await send({kind:'sync',path:url.slice(api.length),method,body,type,
      auth:headers.get('Authorization'),cook:headers.get('X-Shire-Cook')||''},init.signal);
    const data=result.type==='image/jpeg'?Uint8Array.from(atob(result.body),c=>c.charCodeAt(0)):result.body;
    return new Response(data,{status:result.status,headers:{'Content-Type':result.type}});
  }
  function exportFeedback(data) {
    send({kind:'export',body:JSON.stringify(data,null,2)}).catch(()=>alert('Could not start the export.'));
  }

  const idPattern=/^\d{4}-W(?:0[1-9]|[1-4]\d|5[0-3])$/;
  async function validate(pack) {
    const m=pack?.menu;
    if (m?.schema!==1 || !idPattern.test(m.active) || !Array.isArray(m.weeks)
        || !m.nutrition || !m.guide || !m.photos || !Array.isArray(m.guide.prices)
        || !Array.isArray(m.guide.trips) || !m.guide.exceptions
        || m.weeks.at(-1)?.id!==m.active || !m.weeks.at(-1).dinners?.length
        || m.weeks.some((w,i)=>!idPattern.test(w.id) || (i>0&&m.weeks[i-1].id>=w.id))
        || Object.values(m.photos).some(src=>typeof src!=='string'||!src.startsWith('data:image/webp;base64,')))
      throw Error('Unsupported menu');
    const bytes=new TextEncoder().encode(JSON.stringify(m));
    const hash=await crypto.subtle.digest('SHA-256',bytes);
    const actual=Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join('');
    if (actual!==pack.revision) throw Error('Incomplete menu');
    return pack;
  }
  // IndexedDB keeps large menus separate from the existing small shopping and rating records.
  function store(value) {
    return new Promise((resolve,reject)=>{
      const open=indexedDB.open('shire-menus',1);
      open.onupgradeneeded=()=>open.result.createObjectStore('approved');
      open.onerror=open.onblocked=()=>reject(Error('Storage unavailable'));
      open.onsuccess=()=>{
        const db=open.result;
        const tx=db.transaction('approved',value===undefined?'readonly':'readwrite');
        const table=tx.objectStore('approved');
        const op=value===undefined?table.get('current'):value===null?table.delete('current'):table.put(value,'current');
        tx.oncomplete=()=>{db.close();resolve(op.result);};
        tx.onabort=()=>{db.close();reject(Error('Menu could not be saved'));};
      };
    });
  }
  const listeners=new Set();
  let current, lastCheck=0, identity;
  const phone=window.ShireMobile={api,request,exportFeedback,check,importMenu,
    discardPhoto(){send({kind:'discardPhoto'}).catch(()=>{});},
    subscribe(fn){listeners.add(fn);fn(phone.state);return ()=>listeners.delete(fn);}};
  function update(patch) {
    phone.state={...phone.state,...patch};
    for (const fn of listeners) fn(phone.state);
  }
  async function install(pack) {
    if(pack.revision===current.revision)return update({message:'This menu is up to date.'});
    if(pack.menu.active<current.menu.active)return update({message:'A newer menu is already on this phone.'});
    await store(pack);
    update({pending:true,week:pack.menu.active,message:'Saved for your next launch. Open now when you’re ready to leave this page.'});
  }
  async function check(config,manual=false) {
    if (!config.code || phone.state.pending) return;
    if (config!==identity) {identity=config;lastCheck=0;}
    if (phone.state.busy || (!manual && Date.now()-lastCheck<900000)) return;
    lastCheck=Date.now();
    update({busy:true,message:'Checking for a new menu…'});
    try {
      const response=await request(api+'/menu/'+current.revision,{headers:{
        Authorization:'Bearer '+config.code,'X-Shire-Cook':config.person}});
      if(identity!==config)return;
      if(response.status===404||response.status===503) {
        update({message:'Menu delivery isn’t set up yet. Your saved menu works offline.'});
      } else if(response.status===401||response.status===403) {
        update({message:'Check your name and code in Meal feedback.'});
      } else {
        if(!response.ok)throw Error();
        const pack=await response.json();
        if(pack.revision===current.revision)update({message:'This menu is up to date.'});
        else {
          await validate(pack);
          if(identity===config)await install(pack);
        }
      }
    } catch {
      lastCheck=0;
      update({message:'Couldn’t check for menus. Your saved menu is still available.'});
    } finally {
      update({busy:false});
      if(identity!==config)check(identity);
    }
  }
  async function importMenu(file) {
    if(phone.state.pending||phone.state.busy)return;
    update({busy:true,message:'Checking the menu file…'});
    try {
      if(file.size>limit)throw Error();
      const pack=await validate(JSON.parse(await file.text()));
      if(pack.revision===current.revision||pack.menu.active<current.menu.active||
        confirm('Save the menu for '+pack.menu.active+' on this phone?')) await install(pack);
      else update({message:'Kept the current menu.'});
    } catch {update({message:'Couldn’t load this menu file. Your saved menu hasn’t changed.'});}
    finally {update({busy:false});}
  }
  async function start() {
    const backup=await validate(await (await fetch('menu.json')).json());
    current=backup;
    try {
      const cached=await store();
      if (cached && cached.menu.active>=backup.menu.active) current=await validate(cached);
    } catch { /* The packaged menu can always start without local storage. */ }
    update({week:current.menu.active,message:'Saved on this phone for offline use.'});
    window.MEAL_PLAN_DATA=current.menu;
    const script=document.createElement('script');
    script.src='assets/app.bundle.js';
    script.onerror=failed;
    document.head.appendChild(script);
  }
  function failed(){
    const label=document.getElementById('opening');
    if(label)label.textContent='Couldn’t open the planner. Try the packaged menu or update Android System WebView.';
    const button=document.getElementById('recover');
    if(button)button.hidden=false;
  }
  document.getElementById('recover').onclick=async()=>{await store(null);location.reload();};
  window.addEventListener('error',failed);
  start().catch(failed);
})();
