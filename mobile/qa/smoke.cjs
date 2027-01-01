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
const installed=Number(process.env.VERSION_CODE||17);
const release={versionCode:installed,versionName:'1.0.'+installed,bytes:4000000,sha256:'a'.repeat(64),packageName:'com.jacobkl.shiretable.home'};
const env={JAKE_CODE:'fake-jake',LAINE_CODE:'fake-laine',DB,HOUSEHOLD_REVIEW_CODE:'fake-review',
 MENUS:{fetch:async req=>new URL(req.url).pathname==='/android-release.json'?Response.json(release):
   new Response(fs.readFileSync('sync/menu-assets'+new URL(req.url).pathname))}};
const open=async (worker,who,restart=false)=>{
 const errors=[],requests=[],v=new VirtualConsole();
 v.on("jsdomError",e=>{errors.push(e.message);console.error('DOM error',e.message.slice(0,220))});
 const {window:w}=new JSDOM(read('index.html'),{url:'https://appassets.androidplatform.net/index.html',runScripts:'outside-only',pretendToBeVisual:true,virtualConsole:v});
 const d=w.document;
 // jsdom lacks the native modal methods. Chromium tests cover focus and dismissal.
 w.HTMLDialogElement.prototype.showModal=function(){this.setAttribute('open','');};
 w.HTMLDialogElement.prototype.close=function(){this.removeAttribute('open');this.dispatchEvent(new w.Event('close'));};
 Object.assign(w,{indexedDB,Request,Response,Headers,TextEncoder,TextDecoder,AbortSignal,Blob,matchMedia:()=>({matches:false}),fetch:async()=>{throw Error('Unexpected direct network request');}});
 Object.defineProperty(w.crypto,'subtle',{value:crypto.subtle});
 if(restart){w.localStorage.setItem('shire_migrated','1');env.MENUS.fetch=async()=>new Response('{}',{status:503});}
 if(who)w.localStorage.setItem('jl_feedback_config_v2',JSON.stringify({person:who,url:"https://shire-meal-feedback.jacob-kl.workers.dev",code:'fake-'+who.toLowerCase()}));
 const append=d.head.appendChild.bind(d.head);
 d.head.appendChild=el=>{append(el);if(el.tagName==='SCRIPT')w.eval(read(new URL(el.src).pathname.slice(1)));return el;};
 const device={network:'mobile',downloads:[],installs:[],cached:null};
 const port={postMessage:async payload=>{
   const msg=JSON.parse(payload);
   const reply=values=>port.onmessage({data:JSON.stringify({id:msg.id,status:200,...values})});
   if(msg.kind==='cookTimer')return reply({access:'ready',armed:[],testUntil:0,floating:'off'});
   if(msg.kind==='appSettings')return reply({result:'settings',screen:device.settings=msg.screen});
   if(msg.kind==='appInfo')return reply({samsung:device.samsung,installAllowed:!!device.allowed,versionCode:installed,versionName:'1.0.'+installed,network:device.network,cached:device.cached});
   if(msg.kind==='appDownload'){
     assert.equal(msg.auth,'Bearer fake-'+who.toLowerCase());
     assert.equal(msg.cook,who);
     device.downloads.push({once:msg.once,network:msg.network,sha256:msg.release.sha256});
     if(device.interrupt){device.interrupt=false;device.network='mobile';return reply({result:'wait',network:'mobile'});}
     if(device.fail){device.fail=false;return reply({result:'invalid'});}
     device.cached=msg.release;
     return reply({result:'ready'});
   }
   if(msg.kind==='appInstall'){
     assert.equal(msg.sha256,device.cached.sha256);
     device.installs.push(msg.sha256);
     return reply({result:device.installs.length===1?'permission':'submitted'});
   }
   requests.push(msg.path);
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
 if(!who){
    await assertLoaded(()=>!d.querySelector('#login').hidden,'Missing household sign-in');
    assert(!w.MEAL_PLAN_DATA);
    assert.equal(requests.length,0);
    assert(!d.body.textContent.includes('Jake'));
    return {w,d,requests};
 }
 await assertLoaded(()=>d.querySelector('footer'),'No footer. '+d.body.textContent.slice(0,200));
 const settings=d.getElementById('table-settings');
 assert(settings&&!settings.open);
 assert.equal(settings.querySelectorAll('.settings-body > details').length,5);
 assert(settings.querySelector('.phone-menus')&&settings.querySelector('.visit-panel'));
 if(restart)return {w,d};
 await assertLoaded(()=>d.body.textContent.includes('This menu is up to date.'),'Menu error '+d.body.textContent.slice(0,620));

 await assertLoaded(()=>w.ShireMobile.state.app?.phase==='idle','App version check failed');
 for(const path of ['/feedback','/household','/servings','/app/latest'])assert(requests.includes(path),path);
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
 return {w,d,requests,device,network:net=>{
   device.network=net;
   port.onmessage({data:JSON.stringify({kind:'appNetwork'})});
 }};
};
(async()=>{
 const worker=(await import(pathToFileURL(path.resolve('sync/worker.mjs')))).default;
 const offline=await open(worker,null);
 offline.w.close();
 console.log('Clean install displays only sign-in.');
 const first=await open(worker,'Jake');
 const water=first.d.querySelector('.water-log');
 assert(water.querySelector('#water-glasses').hidden);
 water.querySelector('.water-add').click();
 await assertLoaded(()=>water.querySelector('.water-amount').textContent==='16 of 128 oz','Water quick add failed');
 water.querySelector('.water-undo').click();
 await assertLoaded(()=>water.querySelector('.water-amount').textContent==='0 of 128 oz','Water undo failed');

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
 const current=JSON.parse(fs.readFileSync('sync/menu-assets/menu.json','utf8'));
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
 // New binaries are never installed just because an update is ready.
 const phone=other.w.ShireMobile, device=other.device;
 const provide=n=>Object.assign(release,{versionCode:n,versionName:'1.0.'+n,sha256:n.toString(16).padStart(64,'0')});
 const check=async()=>{
   await tap('Check for app updates');
   await assertLoaded(()=>!phone.state.app.busy,'App check never finished');
 };
 const button=text=>[...other.d.querySelectorAll('.app-updates button')].find(el=>el.textContent===text&&!el.disabled);
 const tap=async text=>{await assertLoaded(()=>button(text),'Missing action '+text);button(text).click();};
 device.samsung=true;
 provide(installed+1);
 await check();
 assert.equal(phone.state.app.phase,'waiting');
 assert.equal(device.downloads.length,0);
 await assertLoaded(()=>other.d.querySelector('#menu-ready'),'No update badge');
 other.d.querySelector('.settings-trigger').click();
 assert(other.d.querySelector('.app-updates[open]'));
 assert(other.d.querySelector('.app-updates summary').textContent.includes('4.0 MB'));
 await tap('Wait for Wi-Fi');
 assert(!other.d.querySelector('#table-settings').open);
 assert.equal(device.downloads.length,0);
 other.d.querySelector('.settings-trigger').click();
 await tap('Use mobile data this time');
 await assertLoaded(()=>phone.state.app.phase==='ready','Download did not stage');
 assert.deepEqual(device.downloads,[{once:true,network:'mobile',sha256:release.sha256}]);
 assert.equal(device.installs.length,0);
 await tap('Open install permission');
 await assertLoaded(()=>device.settings==='source'&&!phone.state.app.busy,'Missing Android permission shortcut');
 assert(other.d.querySelector('.install-help').textContent.includes('Auto Blocker'));
 await tap('Open security settings');
 await assertLoaded(()=>device.settings==='security'&&!phone.state.app.busy,'Missing Samsung settings shortcut');
 assert.equal(device.installs.length,0);
 await tap('Install update');
 await assertLoaded(()=>phone.state.app.message.includes('Allow installs'),'No permission guidance');
 device.allowed=true;
 await check();
 assert(!button('Open install permission'));
 await tap('Install update');
 await assertLoaded(()=>device.installs.length===2,'Manual install not requested');
 provide(installed+2);
 await check();
 assert.equal(phone.state.app.phase,'waiting');
 assert.equal(device.downloads.length,1);
 device.interrupt=true;
 other.network('wifi');
 await assertLoaded(()=>device.downloads.length===2&&phone.state.app.phase==='waiting','Wi-Fi loss did not pause transfer');
 assert.equal(device.downloads[1].once,false);
 assert.equal(device.downloads[1].network,'wifi');
 other.network('metered');
 await assertLoaded(()=>button('Use metered Wi-Fi this time'),'Metered network did not wait');
 assert.equal(device.downloads.length,2);
 other.network('wifi');
 await assertLoaded(()=>phone.state.app.phase==='ready','Wi-Fi did not automatically resume');
 assert.equal(device.downloads.length,3);
 assert.equal(device.downloads[2].once,false);
 assert.equal(device.installs.length,2);
 provide(installed+3);
 device.fail=true;
 await check();
 assert.equal(phone.state.app.phase,'error');
 assert.equal(device.installs.length,2);
 assert(!device.downloads.at(-1).once);
 console.log('App updates passed: size, one-use mobile data, Wi-Fi loss, metered pause, retry, verification failure and explicit install.');
 first.w.close();other.w.close();
 const restarted=await open(worker,'Jake',true);
 assert.equal(restarted.w.MEAL_PLAN_DATA.weeks.at(-1).subtitle,'test revision');
 restarted.w.close();
 console.log('New menu opened offline after a simulated restart');
})().then(()=>process.exit(0)).catch(e=>{console.error(String(e.stack||e).slice(0,780));process.exit(1)});
