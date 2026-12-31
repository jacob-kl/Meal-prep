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
        if(reply.kind==='timerRefresh'){
          window.dispatchEvent(new Event('shire-timer-refresh'));
          return;
        }
        if(reply.kind==='appNetwork'){
          if(appConfig&&!document.hidden)checkApp(appConfig);
          return;
        }
        const callback=pending.get(reply.id);
        if (callback) callback(reply);
      };
      resolve(port);
    }
    window.addEventListener('message',connect);
  });
  const pending=new Map();
  let next=0;
  function send(msg,signal,progress) {
    return new Promise((resolve,reject)=>{
      const id=++next;
      let timeout=setTimeout(fail,45000);
      function clear() {
        pending.delete(id);
        clearTimeout(timeout);
        signal?.removeEventListener('abort',fail);
      }
      function fail() {clear();reject(Error('Connection unavailable'));}
      if (signal?.aborted) return fail();
      signal?.addEventListener('abort',fail,{once:true});
      pending.set(id,result=>{
        if(progress&&Number.isSafeInteger(result.progress)){
          clearTimeout(timeout);
          timeout=setTimeout(fail,45000);
          progress(result.progress);
          return;
        }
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
    if (closing||!url.startsWith(api+'/')) throw Error('Unknown service');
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
    if([401,403].includes(result.status)&&account?.token&&headers.get('Authorization')==='Bearer '+account.token&&result.status===401)leave(true);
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
  const phone=window.ShireMobile={api,request,exportFeedback,check,checkApp,importMenu,
    cookTimer(action,data){return send({...data,kind:'cookTimer',action});},
    discardPhoto(){send({kind:'discardPhoto'}).catch(()=>{});},
    subscribe(fn){listeners.add(fn);fn(phone.state);return ()=>listeners.delete(fn);}};
  function update(patch) {
    phone.state={...phone.state,...patch};
    for (const fn of listeners) fn(phone.state);
  }
  // The small version check is independent of menu delivery. APKs never travel through JS.
  let appConfig,appBusy=false,appAgain=false,appChecked=0,release=null;
  function appState(patch) {
    update({app:{...phone.state.app,...patch}});
  }
  function waiting(network) {
    appState({network,phase:'waiting',message:network==='offline'?'Offline. Downloads resume when you reconnect to Wi-Fi.':
      network==='wifi'?'Connection changed. Check again to retry.':
      'Waiting for unmetered Wi-Fi.'});
  }
  function validRelease(r) {
    return r?.packageName==='com.jacobkl.shiretable.home'&&Number.isSafeInteger(r.versionCode)&&
      r.versionCode>0&&r.versionCode<=999999999&&r.versionName==='1.0.'+r.versionCode&&
      Number.isSafeInteger(r.bytes)&&r.bytes>0&&r.bytes<=25*1024*1024&&
      typeof r.sha256==='string'&&/^[a-f0-9]{64}$/.test(r.sha256);
  }
  async function checkApp(config,action='auto') {
    if(appConfig!==config){
      appConfig=config;appChecked=0;release=null;
      update({app:{}});
    }
    if(appBusy){
      if(action==='auto')appAgain=true;
      return;
    }
    const previous=phone.state.app||{};
    const consent=action==='once'?previous.release:null;
    const installing=action==='install';
    if(action==='once'&&(!consent||previous.phase!=='waiting'))return;
    if(installing&&previous.phase!=='ready')return;
    appBusy=true;
    appState({busy:true});
    try{
      const info=await send({kind:'appInfo'});
      if(config!==appConfig)return;
      const {network,versionCode,versionName,cached}=info;
      const installAllowed=info.installAllowed;
      appState({network,versionName,samsung:info.samsung===true,installAllowed});
      if(action==='security'||action==='source'){
        await send({kind:'appSettings',screen:action});
        return;
      }
      if(!config?.code||!config.person){
        appState({phase:'local',message:'Connect in Meal feedback to receive app updates.'});
        return;
      }
      const ready=validRelease(cached)&&cached.versionCode>versionCode;
      if(installing){
        if(!ready||cached.sha256!==previous.release?.sha256)throw Error();
        const reply=await send({kind:'appInstall',sha256:cached.sha256});
        if(config!==appConfig)return;
        if(reply.result==='invalid'){
          appChecked=0;
          appState({phase:'error',release:null,message:'The saved update failed verification. Check again to download it.'});
        }else{
          appState({message:reply.result==='permission'?
            'Allow installs from The Shire Table in Android settings, then return and tap Install update.' :
            'Ready to install. Android will ask for confirmation.'});
        }
        return;
      }
      if(ready&&(!release||cached.versionCode>=release.versionCode))release=cached;
      const due=action==='check'||!appChecked||Date.now()-appChecked>=900000;
      if(!consent&&due&&network!=='offline'){
        try{
          const response=await request(api+'/app/latest',{headers:{
            Authorization:'Bearer '+config.code,'X-Shire-Cook':config.person}});
          if(config!==appConfig)return;
          if(!response.ok){
            if(!ready){
              const message=response.status===401||response.status===403?'Sign in again to check your access.':
                response.status===404||response.status===503?'App updates haven’t been published yet.':'Couldn’t check for updates. Try again later.';
              appState({phase:'error',release:null,message});
              release=null;
              return;
            }
          }else{
            const next=await response.json();
            if(config!==appConfig)return;
            if(!validRelease(next))throw Error();
            appChecked=Date.now();
            release=ready&&cached.versionCode>=next.versionCode?cached:next.versionCode>versionCode?next:null;
          }
        }catch(e){if(!ready)throw e;}
      }
      if(config!==appConfig)return;
      if(!release){
        appState({phase:'idle',release:null,message:network==='offline'?'Offline. Check again when connected.':'Your app is up to date.'});
        return;
      }
      appState({release});
      if(ready&&release.sha256===cached.sha256){
        appState({phase:'ready',message:previous.message&&previous.phase==='ready'&&action==='auto'&&previous.installAllowed===installAllowed?
          previous.message:'Verified and ready to install.'});
        return;
      }
      // A one-time tap authorizes exactly the file and network type shown on screen.
      const once=!!consent&&consent.sha256===release.sha256&&previous.network===network;
      if(network==='offline'||(network!=='wifi'&&!once))return waiting(network);
      appState({phase:'downloading',progress:0,message:'Downloading update…'});
      const download=await send({kind:'appDownload',release,once,network,
        auth:'Bearer '+config.code,cook:config.person},null,n=>{
          if(config===appConfig)appState({progress:n});
        });
      if(config!==appConfig)return;
      if(download.result==='ready')appState({phase:'ready',message:'Verified and ready to install.'});
      else if(download.result==='wait')waiting(download.network);
      else {appChecked=0;appState({phase:'error',message:'Update failed verification. Your installed app is unchanged.'});}
    }catch{
      if(config!==appConfig)return;
      appChecked=0;
      if(installing)appState({phase:'ready',message:'Couldn’t open the installer. Try again.'});
      else if(consent)appState({phase:'error',message:'The download stopped. Check again to retry or wait for Wi-Fi.'});
      else appState({phase:'error',message:'Couldn’t get the update. Your installed app still works. Try again later.'});
    }finally{
      appBusy=false;
      appState({busy:false});
      if(appAgain){appAgain=false;if(!document.hidden)checkApp(appConfig);}
    }
  }

  async function install(pack) {
    if(closing)return;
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
        update({message:'Sign in again to check your access.'});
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
  const accountKey='shire_session_v1',oldKey='jl_feedback_config_v2',by=id=>document.getElementById(id);
  const parse=k=>{try{return JSON.parse(localStorage.getItem(k));}catch{return null;}};
  let closing=false,account=null,provisional=null;
  function notice(message){if(by('opening'))by('opening').textContent=message;}
  function reveal(show){
    by('key').type=show?'text':'password';
    by('show').setAttribute('aria-label',(show?'Hide':'Show')+' household key');
    by('show').setAttribute('aria-pressed',String(show));
    by('slash').setAttribute('visibility',show?'visible':'hidden');
  }
  function showLogin(message=''){
    provisional=null;
    by('members').hidden=by('recover').hidden=by('another').hidden=true;
    by('members').replaceChildren();
    by('login').hidden=false;
    by('submit').disabled=false;
    by('key').value='';
    reveal(false);
    notice(message);
  }
  async function call(path,token,data){
    const res=await send({kind:'sync',path,method:data?'POST':'GET',auth:token?'Bearer '+token:'',
      type:'application/json',cook:'',body:data?JSON.stringify(data):''});
    if(res.status!==200)throw Object.assign(Error('Request failed'),{status:res.status});
    return JSON.parse(res.body);
  }
  // Only the signed-in member's local state is visible to React. Customer data
  // can never read or migrate the older unprefixed records.
  function scope(prefix){
    const keys=()=>Object.keys(localStorage).filter(k=>k.startsWith(prefix));
    return {
      getItem:k=>closing?null:localStorage.getItem(prefix+k),
      setItem:(k,v)=>{if(!closing)localStorage.setItem(prefix+k,v);},
      removeItem:k=>localStorage.removeItem(prefix+k),
      get length(){return keys().length;},
      key:n=>keys()[n]?.slice(prefix.length)||null
    };
  }
  function timeout(task,ms){return Promise.race([task.catch(()=>{}),new Promise(resolve=>setTimeout(resolve,ms))]);}
  async function leave(expired=false){
    if(closing)return;
    if(!expired&&!confirm('Log out on this phone? This stops cooking timers and removes the downloaded menu. Sync any pending changes first.'))return;
    closing=true;
    const active=account||provisional;
    localStorage.removeItem(accountKey);localStorage.removeItem(oldKey);
    localStorage.removeItem('member-targets');
    document.querySelectorAll('dialog[open]').forEach(d=>d.close());
    document.body.textContent='Signing out…';
    for(const key of Object.keys(localStorage)){
      if(key.startsWith('st.home.')||key.startsWith('jl_cook_'))localStorage.removeItem(key);
    }
    const jobs=[timeout(send({kind:'cookTimer',action:'logout'}),2000),timeout(store(null),2000)];
    if(active?.token)jobs.push(timeout(call('/logout',active.token,{}),3000));
    await Promise.all(jobs);
    location.replace('index.html');
  }
  phone.logout=()=>leave();
  phone.endFamilySession=()=>leave(true);
  phone.savePin=async(current,pin)=>{
    const info=await call('/pin',account.token,{current,pin});
    if(!closing){account.members=info.members;localStorage.setItem(accountKey,JSON.stringify(account));}
    return info;
  };
  phone.changeMember=async (member,pin)=>{
    if(closing||!account?.token||member===account.member)return;
    if(!confirm('Switch member on this phone? This stops active cooking timers. Sync pending edits first.'))return;
    const next=await call('/profile',account.token,{member,pin});
    if(closing)return;
    localStorage.setItem(accountKey,JSON.stringify(next));
    closing=true;
    for(const k of Object.keys(localStorage))if(k.startsWith('jl_cook_')||k.startsWith('st.home.')&&k.includes(':jl_cook_'))localStorage.removeItem(k);
    await timeout(send({kind:'cookTimer',action:'logout'}),2000);
    location.replace('index.html');
  };
  function loadApp(data){
    if(closing)return;
    window.MEAL_PLAN_DATA=data;
    const script=document.createElement('script');
    script.src='assets/app.bundle.js';
    script.onerror=failed;
    document.head.appendChild(script);
  }
  async function openPersonal(config,verified){
    let cached;
    try{const pack=await store();if(pack)cached=await validate(pack);}catch{}
    if(!verified||!cached){
      try{
        const res=await request(api+'/menu/'+(cached?.revision||'0'.repeat(64)),{headers:{
          Authorization:'Bearer '+config.code,'X-Shire-Cook':config.person}});
        if([401,403].includes(res.status))return leave(true);
        if(!res.ok)throw Error();
        const pack=await res.json();
        if(pack.revision!==cached?.revision){
          cached=await validate(pack);
          if(!closing)await store(cached);
        }
      }catch{if(!cached||!verified&&!parse('shire_migrated'))throw Error('Reconnect');}
    }
    if(closing)return;
    if(!verified)localStorage.setItem('shire_migrated','1');
    current=cached;
    update({week:current.menu.active,message:'Saved on this phone for offline use.'});
    loadApp(current.menu);
  }
  async function enter(info,fresh=false){
    account=info;
    if(!info.member||!info.members.some(m=>m.id===info.member)||!/^sh1\.[a-f0-9]{64}$/.test(info.token))throw Error();
    if(Date.now()>=info.expires)return leave(true);
    if(!fresh){
      try{
        const check=await call('/session',info.token);
        if(check.home!==info.home||check.member!==info.member||check.original!==info.original)return leave(true);
        Object.assign(info,check);
      }catch(e){if(e.status===401||e.status===403)return leave(true);}
    }
    if(closing)return;
    localStorage.setItem(accountKey,JSON.stringify(info));
    localStorage.removeItem(oldKey);
    phone.account=info;
    phone.config={person:info.member,url:api,code:info.token};
    setInterval(()=>{if(Date.now()>=info.expires)leave(true);},30000);
    document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()>=info.expires)leave(true);});
    if(info.original)return openPersonal(phone.config,true);
    phone.storage=scope('st.home.'+info.home+'.'+info.member+':');
    update({message:'Checking your household menu…'});
    loadApp({weeks:[],guide:{exceptions:{},prices:[],trips:[]},nutrition:{},recipeBook:[],photos:{}});
  }
  function choose(info){
    provisional=info;
    by('login').hidden=true;
    by('members').hidden=by('another').hidden=false;
    by('members').replaceChildren();
    const heading=document.createElement('p');
    heading.textContent='Who’s cooking in the '+info.surname+' household?';
    by('members').appendChild(heading);
    if(info.teenPinRequired===true){
      const hint=document.createElement('aside');
      hint.className='teen-pin-help';
      hint.setAttribute('role','status');
      const title=document.createElement('strong');
      title.textContent='All parents must set up a PIN before teen sign-in is available.';
      const steps=document.createElement('span');
      steps.textContent='Each parent can sign in and go to Settings → Set my PIN.';
      hint.append(title,steps);
      by('members').appendChild(hint);
    }
    const pass=document.createElement('input');
    pass.type='password';pass.inputMode='numeric';pass.autocomplete='off';pass.maxLength=8;
    pass.placeholder='Member PIN';pass.setAttribute('aria-label','Member PIN');
    pass.hidden=!info.members.some(m=>m.pin);by('members').appendChild(pass);
    for(const member of info.members){
      const button=document.createElement('button');
      button.className='shire-button';button.textContent=member.name+(member.pin?' · PIN':'');
      button.onclick=async()=>{
        if(member.pin&&!/^\d{4,8}$/.test(pass.value)){notice('Enter your PIN and choose your name.');pass.focus();return;}
        by('members').querySelectorAll('button').forEach(b=>b.disabled=true);
        by('another').hidden=true;
        try{
          const next=await call('/profile',info.token,{member:member.id,pin:pass.value});
          pass.value='';
          by('members').hidden=true;
          notice('Opening your menu…');
          await enter(next,true);
        }catch(e){
          if(account)failed();
          else if(e.status===403){choose(info);notice('Check your PIN and try again.');}
          else showLogin(e.status===429?'Too many PIN attempts. Try again in 15 minutes.':'Sign in again to choose a member.');
        }
      };
      by('members').appendChild(button);
    }
    notice('');
  }
  by('show').onclick=()=>reveal(by('key').type==='password');
  by('login').onsubmit=async e=>{
    e.preventDefault();
    const surname=by('surname').value.trim(),key=by('key').value.trim().toUpperCase();
    if(!surname||!/^[A-Z0-9]{6}$/.test(key))return notice('Enter your last name and six letters or numbers.');
    by('submit').disabled=true;reveal(false);notice('Signing in…');
    try{
      const next=await call('/access','',{surname,key});
      by('key').value='';
      if(!next.member)return choose(next);
      by('login').hidden=true;
      await enter(next,true);
    }catch(e){
      if(account)return failed();
      showLogin(e.status===429?'Too many attempts. Try again in 15 minutes.':e.status===401?
        'Check the last name and household key.':'Couldn’t connect. Check your internet connection and try again.');
    }
  };
  function failed(){
    if(!by('opening'))return;
    notice('Couldn’t open the planner. Connect to the internet and try again.');
    by('recover').hidden=by('another').hidden=false;
  }
  by('recover').onclick=()=>location.reload();
  by('another').onclick=()=>{if(provisional&&!account){call('/logout',provisional.token,{}).catch(()=>{});showLogin();}else leave();};
  async function start(){
    const existing=parse(accountKey),previous=parse(oldKey);
    if(existing)return enter(existing);
    if(previous?.code&&['Jake','Laine'].includes(previous.person)&&previous.url===api)return openPersonal(previous,false);
    showLogin();
  }
  start().catch(failed);
})();
