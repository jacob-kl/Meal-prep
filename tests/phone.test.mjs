import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { makeMenu } from '../scripts/phone-menu.cjs';
import worker from '../sync/worker.mjs';

const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const menuPack=makeMenu();
const other='0'.repeat(64);
const current=menuPack.revision;
function service(){
  const reads=[];
  const env={JAKE_CODE:'a-test',LAINE_CODE:'b-test',EXPORT_CODE:'export-test',HOUSEHOLD_REVIEW_CODE:'review-test',
    MENUS:{fetch:async request=>{
      assert.equal(request.headers.has('Authorization'),false);
      const path=new URL(request.url).pathname;
      reads.push(path);
      return Response.json(path==='/revision.json'?{revision:current}:menuPack);
    }}};
  const call=(path,code='a-test',cook='Jake',method='GET')=>worker.fetch(new Request('https://example.invalid/'+path,
    {method,headers:{Authorization:'Bearer '+code,'X-Shire-Cook':cook}}),env);
  return {call,reads,env};
}

test('phone release carries the approved active week, nutrition and local photos without raw feedback or receipts',()=>{
  const {menu,revision}=menuPack;
  const current=read('src/theme.js').match(/const CURRENT_WEEK_ID = "([^"]+)"/)[1];
  assert.equal(menu.active,current);
  assert.equal(menu.weeks.at(-1).id,current);
  assert.deepEqual(menu.weeks.at(-1),JSON.parse(read('weeks/'+current+'/week.json')));
  assert.deepEqual(menu.nutrition,JSON.parse(read('data/nutrition.json')));
  assert.deepEqual(Object.keys(menu).sort(),['active','guide','nutrition','photos','recipeBook','schema','weeks']);
  assert.equal(createHash('sha256').update(JSON.stringify(menu)).digest('hex'),revision);
  assert.ok(Object.values(menu.photos).length>0);
  for(const url of Object.values(menu.photos))assert.match(url,/^data:image\/webp;base64,UklGR/);
  assert.ok(menu.weeks.every((w,i)=>!i||menu.weeks[i-1].id<w.id));
  assert.ok(!JSON.stringify(menu).includes('private_receipts'));
});

test('phone menu files cannot be read directly or by mismatched, export or review logins',async()=>{
  const {call,reads}=service();
  const path='menu/'+other;
  for(const file of ['menu.json','revision.json','menu/bad'])assert.equal((await call(file)).status,404);
  assert.equal((await call(path,'unknown')).status,401);
  assert.equal((await call(path,'review-test')).status,401);
  for (const code of ['b-test','export-test']) assert.equal((await call(path,code)).status,403);
  assert.equal((await call(path,'a-test','Jake','POST')).status,405);
  assert.deepEqual(reads,[]);
  assert.match(read('sync/wrangler.example.toml'),/run_worker_first\s*=\s*true/);
});

test('only changed menus need the full download and missing assets leave the existing menu usable',async()=>{
  const {call,reads,env}=service();
  const unchanged=await call('menu/'+current,'b-test','Laine');
  assert.equal(unchanged.status,200);
  assert.deepEqual(await unchanged.json(),{revision:current});
  assert.deepEqual(reads,['/revision.json']);
  const response=await call('menu/'+other);
  assert.equal(response.status,200);
  assert.equal(response.headers.get('cache-control'),'no-store');
  assert.equal((await response.json()).revision,current);
  assert.deepEqual(reads,['/revision.json','/revision.json','/menu.json']);
  delete env.MENUS;
  assert.equal((await call('menu/'+current)).status,503);
});

test('Android app and shared client agree on service, launch origin and file types',()=>{
  const boot=read('mobile/web/boot.js');
  const client=read('mobile/android/src/HouseholdClient.java');
  const host=read('mobile/android/src/TableActivity.java');
  assert.ok(client.includes(boot.match(/const api = '([^']+)'/)[1]));
  assert.doesNotMatch(boot+client+host,/github\.io|addJavascriptInterface|file:\/\//);
  assert.match(host,/https:\/\/appassets.androidplatform.net/);
  assert.match(host,/ACTION_IMAGE_CAPTURE/);
  assert.match(host,/ACTION_OPEN_DOCUMENT/);
  const manifest=read('mobile/android/AndroidManifest.xml');
  assert.deepEqual([...manifest.matchAll(/<uses-permission android:name="([^"]+)"/g)].map(m=>m[1]),['android.permission.INTERNET',
    'android.permission.ACCESS_NETWORK_STATE','android.permission.REQUEST_INSTALL_PACKAGES',
    'android.permission.POST_NOTIFICATIONS','android.permission.SCHEDULE_EXACT_ALARM','android.permission.VIBRATE','android.permission.SYSTEM_ALERT_WINDOW']);
  assert.match(manifest,/android:name="\.CookingTimers" android:exported="false"/);
  assert.match(boot,/kind:'cookTimer'/);
  assert.match(manifest,/android:allowBackup="false"/);
});

function appService() {
  const {call,reads,env}=service();
  const binary=Buffer.from('Synthetic app fixture');
  const release={packageName:'com.jacobkl.shiretable.home',versionCode:6,versionName:'1.0.6',
    sha256:createHash('sha256').update(binary).digest('hex'),bytes:binary.length};
  env.MENUS={fetch:async req=>{
    assert.equal(req.headers.has('Authorization'),false);
    assert.equal(req.headers.has('X-Shire-Cook'),false);
    const file=new URL(req.url).pathname;
    reads.push(file);
    if(file==='/android-release.json')return Response.json({...release,ignored:'private'});
    if(file==='/android-release.apk')return new Response(binary,{headers:{'Content-Length':binary.length}});
    return new Response(null,{status:404});
  }};
  return {call,reads,env,binary,release};
}
test('private app assets require a matching cook and code and have no direct route',async()=>{
  const {call,reads,release}=appService();
  for(const file of ['android-release.json','android-release.apk','app/bad','app/latest.apk'])
    assert.equal((await call(file)).status,404);
  for(const path of ['app/latest','app/'+release.sha256]){
    for(const code of ['','wrong','review-test'])assert.equal((await call(path,code)).status,401);
    for(const code of ['b-test','export-test'])assert.equal((await call(path,code)).status,403);
    assert.equal((await call(path,'a-test','Jake','POST')).status,405);
  }
  assert.deepEqual(reads,[]);
});
test('release checks only read metadata, stale links fail and the signed file streams separately',async()=>{
  const {call,reads,binary,release}=appService();
  assert.deepEqual(await (await call('app/latest')).json(),release);
  assert.equal((await call('app/'+other)).status,409);
  assert.deepEqual(reads,['/android-release.json','/android-release.json']);
  const apk=await call('app/'+release.sha256,'b-test','Laine');
  assert.equal(apk.status,200);
  assert.equal(apk.headers.get('Cache-Control'),'no-store');
  assert.equal(apk.headers.get('Content-Type'),'application/vnd.android.package-archive');
  assert.deepEqual(Buffer.from(await apk.arrayBuffer()),binary);
});
test('release endpoint fails closed with the wrong app, missing binding or invalid release data',async()=>{
  const {call,env,release}=appService();
  for(const [field,value] of Object.entries({bytes:260000000,versionCode:-1,versionName:'wrong',packageName:'another.app',sha256:'invalid'})){
    const original=release[field];release[field]=value;
    assert.equal((await call('app/latest')).status,503);
    release[field]=original;
  }
  release.bytes++;
  assert.equal((await call('app/'+release.sha256)).status,503);
  delete env.MENUS;
  assert.equal((await call('app/latest')).status,503);
});
