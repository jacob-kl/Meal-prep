// Exercise the files from the signed APK against a disposable copy of the real
// Worker. The WebView message port, camera and Android OS are not emulated.
const assert=require('node:assert/strict'),fs=require('node:fs'),{execFileSync}=require('node:child_process');
const {JSDOM,VirtualConsole}=require('jsdom'), {indexedDB}=require('fake-indexeddb');
const {pathToFileURL}=require('node:url'), path=require('node:path'),{DatabaseSync}=require('node:sqlite');
const apk='mobile/out/The-Shire-Table.apk';
const read=file=>execFileSync('unzip',['-p',apk,'assets/'+file],{maxBuffer:20_000_000,encoding:'utf-8'});
const assertLoaded=async (test,message)=>{
 for(let i=0;i<150;i++){if(test())return;await new Promise(resolve=>setTimeout(resolve,25));}
 throw new Error(message);
};
const db=new DatabaseSync(':memory:');
db.exec(fs.readFileSync('sync/schema.sql','utf8'));
const DB={prepare(sql){return {bind(...args){return this.proxy(args)},proxy(args){const st=db.prepare(sql);return {run(){return st.run(...args)},all(){return {results:st.all(...args)}},first(){return st.get(...args)}}},all(){return this.proxy([]).all()},run(){return this.proxy([]).run()}}}};
const env={JAKE_CODE:'fake-jake',LAINE_CODE:'fake-laine',DB,HOUSEHOLD_REVIEW_CODE:'fake-review',
 MENUS:{fetch:async req=>new Response(fs.readFileSync('sync/menu-assets'+new URL(req.url).pathname))}};
const open=async (worker,who)=>{
 const errors=[],requests=[],v=new VirtualConsole();
 v.on("jsdomError",e=>{errors.push(e.message);console.error('DOM error',e.message.slice(0,220))});
 const {window:w}=new JSDOM(read('index.html'),{url:'https://appassets.androidplatform.net/index.html',runScripts:'outside-only',pretendToBeVisual:true,virtualConsole:v});
 const d=w.document;
 // jsdom lacks the native modal methods. Chromium tests cover focus and dismissal.
 w.HTMLDialogElement.prototype.showModal=function(){this.setAttribute('open','');};
 w.HTMLDialogElement.prototype.close=function(){this.removeAttribute('open');this.dispatchEvent(new w.Event('close'));};
 Object.assign(w,{indexedDB,Request,Response,Headers,TextEncoder,TextDecoder,AbortSignal,Blob,matchMedia:()=>({matches:false}),fetch:async url=>{assert.equal(url,'menu.json');return new Response(read(url));}});
 Object.defineProperty(w.crypto,'subtle',{value:crypto.subtle});
 if(who)w.localStorage.setItem('jl_feedback_config_v2',JSON.stringify({person:who,url:"https://shire-meal-feedback.jacob-kl.workers.dev",code:'fake-'+who.toLowerCase()}));
 const append=d.head.appendChild.bind(d.head);
 d.head.appendChild=el=>{append(el);if(el.tagName==='SCRIPT')w.eval(read(new URL(el.src).pathname.slice(1)));return el;};
 const port={postMessage:async payload=>{
   const msg=JSON.parse(payload); requests.push(msg.path);
   const headers={Authorization:msg.auth,'Content-Type':msg.type};
   if(msg.cook)headers['X-Shire-Cook']=msg.cook;
   const body=msg.body?(msg.type==="image/jpeg"?Buffer.from(msg.body,"base64"):msg.body):undefined;
   const req=new Request('https://service.invalid'+msg.path,{method:msg.method,body,headers});
   const res=await worker.fetch(req,env);
   if(!res.ok)console.error(req.method,msg.path.slice(0,16),res.status);
   const type=res.headers.get('Content-Type');
   const data=type==='image/jpeg'?Buffer.from(await res.arrayBuffer()).toString('base64'):await res.text();
   port.onmessage({data:JSON.stringify({id:msg.id,status:res.status,body:data,type})});
 }};
 w.eval(read('boot.js'));
 w.dispatchEvent(new w.MessageEvent('message',{data:'shire-android',ports:[port]}));
 await assertLoaded(()=>d.querySelector('footer'),'No footer. '+d.body.textContent.slice(0,200));
 const settings=d.getElementById('table-settings');
 assert(settings&&!settings.open);
 assert.equal(settings.querySelectorAll('.settings-body > details').length,3);
 assert(settings.querySelector('.phone-menus')&&settings.querySelector('.visit-panel'));
 if(!who) {
    assert.equal(requests.length,0);
    assert.equal(d.querySelectorAll('.supper-tabs button').length,6);
    assert(d.body.textContent.includes('Menus on this phone'));
    assert.deepEqual(errors,[]);
    return {w,d,requests};
 }
 await assertLoaded(()=>d.body.textContent.includes('This menu is up to date.'),'Menu error '+d.body.textContent.slice(0,620));
 for(const path of ['/feedback','/household','/servings'])assert(requests.includes(path),path);
 assert.equal(d.querySelectorAll('.main-tabs button').length,6);
 assert.equal(d.querySelectorAll('.shire-footer svg').length,2);
 assert(!d.querySelector('input[type=url]'));
 d.querySelector('.settings-trigger').click();
 assert(settings.open);
 const field=settings.querySelector('#personal-access-code');
 assert.equal(field.type,'password');
 const panel=field.closest('details');
 panel.open=true;
 const show=()=>panel.querySelector('button[aria-label="Show personal access code"]').click();
 show();
 await assertLoaded(()=>field.type==='text','Access code did not reveal');
 assert.equal(field.value,'fake-'+who.toLowerCase());
 panel.querySelector('button[aria-label="Hide personal access code"]').click();
 await assertLoaded(()=>field.type==='password','Access code did not hide');
 show();
 await assertLoaded(()=>field.type==='text','Access code did not reveal again');
 settings.querySelector('.settings-close').click();
 assert(!settings.open);
 await assertLoaded(()=>!panel.open&&field.type==='password','Access code visible after closing settings');
 assert.equal(field.value,'fake-'+who.toLowerCase());
 assert(!d.body.textContent.includes('Sharing unavailable'));
 async function tab(n) {
    d.querySelectorAll('.main-tabs button')[n].click();
    await new Promise(resolve=>setTimeout(resolve,80));
    assert(d.querySelector('footer'));
 }
 for(const n of [1,2,3,4,5,0,1])await tab(n);
 const details=d.querySelector('details.receipt-panel');
 assert(details);details.open=true;
 await assertLoaded(()=>requests.some(p=>p.startsWith('/receipts/')),'Receipt inbox not requested');
 assert.equal(d.querySelectorAll('.receipt-panel input[type=file]').length,2);
 assert(!d.body.textContent.includes('Couldn’t reach the private inbox'));
 assert.deepEqual(errors,[]);
 console.log(who,'opened packaged app, 6 tabs, menu, sync and receipt inbox checked');
 return {w,d,requests};
};
(async()=>{
 const worker=(await import(pathToFileURL(path.resolve('sync/worker.mjs')))).default;
 const offline=await open(worker,null);
 offline.w.close();
 console.log('First launch without a code or server rendered the menu');
 const first=await open(worker,'Jake');
 const checks=()=>[...first.d.querySelectorAll('.shopping-row input[type=checkbox]')];
 assert(checks().length>0);
 checks()[0].click();
 await assertLoaded(()=>db.prepare('SELECT count(*) AS n FROM household').get().n,'No grocery update reached D1');
 const other=await open(worker,'Laine');
 await assertLoaded(()=>other.d.querySelector('.shopping-row input[type=checkbox]')?.checked,'Missing check on second phone');
 console.log('Grocery edit propagated from Jake to Laine using real local Worker + temporary SQLite.');
 const jpg=Uint8Array.of(255,216,255,224,0,8,74,70,73,70,0,0,255,217);
 const p=first.w.ShireMobile, q=other.w.ShireMobile;
 const photo='/receipts/2026-W53/'+'a'.repeat(32);
 const req=await p.request(p.api+photo,{method:'POST',headers:{Authorization:'Bearer fake-jake','Content-Type':'image/jpeg','X-Shire-Cook':'Jake'},body:new Blob([jpg],{type:'image/jpeg'})});
 assert.equal(req.status,200);
 const resp=await q.request(q.api+photo,{headers:{Authorization:'Bearer fake-laine','X-Shire-Cook':'Laine'}});
 assert.deepEqual(new Uint8Array(await resp.arrayBuffer()),jpg);
 console.log('Synthetic receipt bytes round-tripped between profiles');
 const current=JSON.parse(read('menu.json'));
 const pack=structuredClone(current);
 pack.menu.weeks.at(-1).subtitle='test revision';
 await p.importMenu(new Blob([JSON.stringify(pack)]));
 assert.equal(p.state.pending,undefined);
 assert.match(p.state.message,/hasn’t changed/);
 pack.revision=require('node:crypto').createHash('sha256').update(JSON.stringify(pack.menu)).digest('hex');
 first.w.confirm=()=>true;
 await p.importMenu(new Blob([JSON.stringify(pack)]));
 assert.equal(p.state.pending,true);
 await assertLoaded(()=>first.d.querySelector('#menu-ready'),'Menu update missing from Settings');
 assert(!first.d.querySelector('#table-settings').open);
 first.d.querySelector('.settings-trigger').click();
 assert(first.d.querySelector('#table-settings[open] .phone-menus[open]'));
 assert.equal(first.d.querySelector('.phone-menus button').textContent,'Open updated menu');
 console.log('Invalid file rejected, valid file stored and staged without interrupting the page');
 first.w.close();other.w.close();
 const restarted=await open(worker,null);
 assert.equal(restarted.w.MEAL_PLAN_DATA.weeks.at(-1).subtitle,'test revision');
 restarted.w.close();
 console.log('New menu opened offline after a simulated restart');
})().then(()=>process.exit(0)).catch(e=>{console.error(String(e.stack||e).slice(0,780));process.exit(1)});
