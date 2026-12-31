import test from 'node:test';
import assert from 'node:assert/strict';
import {fixture} from './service-fixture.mjs';
import {profileDefaults,cleanProfile,maintenance,grams,macroEnergy,macroText,portionCarbs} from '../sync/profiles.mjs';
const admin='fake-admin'.repeat(6);
const plan={id:'2026-W53',prep:[],groceries:[{id:'g1',name:'Apples',amount:'2'}],meals:[{
 id:'salad',name:'Apple salad',date:'2026-12-30',slot:'Lunch',servings:2,ingredients:['2 apples'],
 methods:[{id:'original',label:'No cook',workingMinutes:3,totalMinutes:3,steps:['Wash and slice apples.']}],
 serve:'Serve in two bowls.',portions:{m1:{serving:'One bowl'}}}]};
function setup(){
 const {db,env,invoke}=fixture();
 const call=async(path,token,body,status=200,method,headers)=>{
   const r=await invoke(path,token,body,method,headers);
   assert.equal(r.status,status,path+' returned '+r.status);
   return r.json();
 };
 const create=(key,options={},status)=>call('/manage/homes',admin,{surname:'García',key,members:['Sam','Lee'],...options},status);
 const start=key=>call('/access',null,{surname:' garcía ',key});
 const sign=async(key,member='m1',pin='')=>(await call('/profile',(await start(key)).token,{member,pin})).token;
 const publish=(h,changes={},status)=>call('/manage/'+h.home+'/week/'+plan.id,admin,
   {home:h.home,previous:null,reviewed:true,profileVersion:0,week:plan,...changes},status);
 return {db,env,invoke,call,create,start,sign,publish};
}
test('same surname, same week, grocery and receipt IDs stay private. Planner review is scoped.',async()=>{
 const {create,start,sign,call,publish,db,invoke}=setup();
 const a=await create('TEST01'),b=await create('TEST02');
 assert.notEqual(a.home,b.home);
 await create('test01',{},409);
 await create('short',{},400);
 const staged=await start('test01');await call('/weeks',staged.token,null,401);
 const t=await sign('TEST01'),u=await sign('TEST02'),v=await sign('TEST01','m2');
 await call('/manage/homes',t,null,401);
 const result=await publish(a);
 await publish(b,{week:{...plan,home:a.home}},400);
 await publish(a,{},409);await publish(a,{previous:result.revision,reviewed:false},409);
 await publish(b,{week:{...plan,meals:[{...plan.meals[0],date:'2026-12-27'}]}},400);
 assert.equal((await call('/weeks',u)).weeks.length,0);
 await call('/weeks/'+plan.id,u,null,404);
 for(const token of [t,v])assert.equal((await call('/weeks/'+plan.id,token)).week.meals[0].name,'Apple salad');
 await call('/menu/'+'0'.repeat(64),t,null,403);
 await call('/app/latest',u,null,200,'GET',{'X-Shire-Cook':'m1'});
 const updated_at=new Date().toISOString();
 for(const [path,field,row] of [
  ['/household','rows',{kind:'buy',editor:'m1',mark:true,id:'buy/2026-W53/g1',name:'Apples',updated_at}],
  ['/servings','servings',{editor:'m1',id:'2026-W53/salad',count:1,updated_at}],
  ['/feedback','feedback',{rater:'m1',id:'meal:2026-W53:salad:m1',meal:'Apple salad',meal_key:'salad',week:plan.id,rating:10,notes:'Good',updated_at}]]){
    await call(path,t,{...row,home:b.home});
    await call(path,v,row,400);
    assert.equal((await call(path,v))[field].length,1);
    for(const token of [u,'fake-jake'])assert.equal((await call(path,token))[field].length,0);
 }
 const photo='/receipts/'+plan.id+'/'+'f'.repeat(32);
 const image=n=>Uint8Array.of(255,216,255,224,0,8,74,70,73,70,0,n,255,217);
 await call(photo,t,image(1),200,'POST',{'Content-Type':'image/jpeg','X-Shire-Cook':'m1'});
 await call(photo,u,null,404);await call(photo,'fake-jake',null,404);
 await call(photo,u,image(2),200,'POST',{'Content-Type':'image/jpeg','X-Shire-Cook':'m1'});
 await call(photo,v,null,403,'DELETE');
 await call(photo,u,null,200,'DELETE');
 const copy=await invoke('/manage/'+a.home+photo,admin);
 assert.deepEqual(new Uint8Array(await copy.arrayBuffer()),image(1));
 assert.equal((await call('/manage/'+b.home+'/review',admin)).records.length,0);
 assert.equal((await call('/manage/'+a.home+'/review',admin)).records.length,3);
 assert(!JSON.stringify(db.prepare('SELECT * FROM service_homes').all()).includes('TEST01'));
 await call('/logout',t,{});await call('/weeks',t,null,401);await call('/weeks',v);
 await call('/manage/'+a.home+'/access',admin,{key:'NEW123'});
 await call('/weeks',v,null,401);
 assert.equal((await call('/weeks',await sign('NEW123'))).weeks.length,1);
});
test('PIN enrollment, sign-in, expiry and planner reset. Only derived targets and preferences are stored.',async()=>{
 const {create,call,start,sign,db,publish}=setup();
 const a=await create('KEY123',{members:['Ren']});
 const {token}=await start('KEY123');
 const other=await start('KEY123');
 await call('/pin',token,{pin:'12'},400);
 await call('/pin',token,{pin:'234567'});
 await call('/weeks',other.token,null,401);
 const attempt=await start('KEY123');
 assert.equal(attempt.member,'');
 await call('/profile',attempt.token,{member:'m1',pin:'000000'},403);
 const t=await sign('KEY123','m1','234567');
 await call('/pin',t,{pin:'',current:'0000'},403);
 assert(!JSON.stringify(db.prepare('SELECT * FROM service_pins').all()).includes('234567'));
 const input={...profileDefaults(),likes:'Tart apples',allergyStatus:'listed',allergies:'Walnuts',weight:123.45};
 const v=await call('/preferences',t,{values:input,version:0});
 assert(!('weight' in v));assert.equal(v.version,1);assert.equal(v.calories,2000);
 await call('/preferences',token,{values:input,version:0},409);
 const path='/manage/'+a.home;
 await publish(a,{},409);
 await call(path+'/preferences/m1',admin,{values:{...input,likes:'Peaches'},version:1});
 assert.equal((await call('/preferences',t)).likes,'Peaches');
 await publish(a,{profileVersion:2});
 await call(path+'/reset-pin/m1',admin,{confirm:'m1'});await call('/session',t,null,401);
 const again=await start('KEY123');assert.equal(again.member,'m1');
 db.exec('UPDATE service_sessions SET expires=1');await call('/weeks',again.token,null,401);
 await call(path+'/access',admin,{enabled:false});await call('/access',null,{surname:'García',key:'KEY123'},401);
});
test('initial household, 1–64 roster and throttled sign-in',async()=>{
 const {call,create,sign}=setup();
 const home=await create('OWNER1',{original:true});
 assert(home.original);await create('OWNER2',{original:true},409);
 const t=await sign('OWNER1','Jake');assert((await call('/session',t)).original);
 await call('/weeks',t,null,401);
 await create('LARGE1',{members:Array.from({length:64},(_,i)=>'Member '+(i+1))});
 for(let i=0;i<19;i++)await call('/access',null,{surname:'nobody',key:'FAKE44'},401);
 await call('/access',null,{surname:'nobody',key:'FAKE44'},429);
});
test('macro calculator validates input and does not silently apply a deficit',()=>{
 assert.deepEqual(grams(2000,[20,50,30]),[100,250,67]);
 assert.throws(()=>cleanProfile({...profileDefaults(),split:[20,51,30]}));
 assert.throws(()=>maintenance({sex:'female',age:15,kg:60,cm:160,activity:1.2}));
 assert.equal(maintenance({sex:'female',age:35,kg:70,cm:165,activity:1.55}),2163);
});

test('the same member selection token cannot be exchanged twice',async()=>{
 const {create,start,invoke}=setup();
 await create('ONCE22');
 const {token}=await start('ONCE22');
 const results=await Promise.all(['m1','m2'].map(member=>invoke('/profile',token,{member})));
 assert.deepEqual(results.map(r=>r.status).sort(),[200,401]);
});

test('only the linked original household restores its archived preferences, once',async()=>{
 const {call,create,sign,db,invoke}=setup();
 const original=await create('ORIG01',{original:true});
 const customer=await create('DUP001',{members:['Jake','Laine']});
 const j=await sign('ORIG01','Jake'),l=await sign('ORIG01','Laine');
 const review='/manage/'+original.home+'/review';
 const [a,b]=await Promise.all([call('/preferences',j),call(review,admin)]);
 assert.equal(a.calories,2030);assert.equal(a.version,1);
 assert.deepEqual(a.grams,[203,20,126]);assert.deepEqual(a.split,[40,4,56]);assert.equal(a.fiber,12);
 assert.equal(a.carbBasis,'net');assert.equal(a.allergyStatus,'unknown');assert.match(a.notes,/shakes/);
 const other=await call('/preferences',l);
 assert.deepEqual(other,b.profiles[1]);
 assert.deepEqual(other.grams,[103,20,97]);assert.equal(other.calories,1363);assert.equal(other.fiber,14);
 assert.deepEqual(other.split,[30,6,64]);assert.match(other.likes,/Cauliflower/);
 assert.equal(db.prepare('SELECT count(*) n FROM service_profiles').get().n,2);
 const jane=await sign('DUP001');
 const unrelated=await call('/preferences',jane);
 assert.equal(unrelated.calories,2000);assert.equal(unrelated.carbBasis,'total');
 assert(!('previousPlan' in unrelated));
 const customerReview=await call('/manage/'+customer.home+'/review',admin);
 assert(!JSON.stringify(customerReview).includes('Cauliflower mash'));
 assert(!JSON.stringify(customerReview).includes('2030'));
 assert(!(await (await invoke('/profiles.js')).text()).includes('Cauliflower mash'));
 await call('/preferences',j,{values:{...a,grams:[188.5,25,102],carbBasis:'total',allergies:'Walnuts',allergyStatus:'listed'},version:1});
 const reread=(await call(review,admin)).profiles[0];
 assert.equal(reread.version,2);assert.equal(reread.allergies,'Walnuts');assert.equal(reread.carbBasis,'total');
 assert.deepEqual(reread.grams,[188.5,25,102]);assert.deepEqual(reread.previousPlan.grams,[203,20,126]);
 const {macroMode,carbBasis,fiber,...legacy}=a;
 await call('/preferences',j,{version:2,values:legacy},409);
 assert.deepEqual((await call('/preferences',j)).grams,[188.5,25,102]);
});
test('a saved 1.0.11 profile, including an explicit skip, is preserved on migration',async()=>{
 const {call,create,sign,db}=setup();
 const h=await create('ORIG02',{original:true});
 const {macroMode,carbBasis,fiber,...old}=profileDefaults();
 old.allergyStatus='listed';old.allergies='Milk';old.notes='Saved manually';old.grams=[100,250,67];
 const payload=JSON.stringify(old);
 db.prepare('INSERT INTO service_profiles VALUES (?, ?, ?, ?, ?)').run(h.home,'Jake',3,payload,Date.now());
 const j=await sign('ORIG02','Jake');
 const a=await call('/preferences',j);
 assert.equal(a.allergies,'Milk');assert.equal(a.notes,'Saved manually');
 assert.equal(a.version,3);assert.equal(a.calories,2000);assert.equal(a.carbBasis,'total');
 assert.deepEqual(a.previousPlan.grams,[203,20,126]);
 assert.equal(db.prepare('SELECT payload FROM service_profiles WHERE home=? AND member=?').get(h.home,'Jake').payload,payload);
 const saved=await call('/preferences',j,{values:{...old,notes:'Legacy edit'},version:3});
 assert.equal(saved.notes,'Legacy edit');assert.equal(saved.carbBasis,'total');
});
test('exact gram goals are independent of calorie rounding and net carbs require measured fiber',()=>{
 const p={...profileDefaults(),macroMode:'grams',carbBasis:'net',grams:[103,20,97],calories:1363,mode:'manual'};
 const clean=cleanProfile(p);
 assert.deepEqual(clean.grams,[103,20,97]);assert.equal(macroEnergy(clean.grams),1365);
 assert.deepEqual(clean.split,[30,6,64]);
 assert.deepEqual(cleanProfile({...p,calories:1500}).grams,clean.grams);
 assert.match(macroText(clean),/20 g net carbs/);
 assert.equal(portionCarbs({carbs:17.6,fiber:4.1},'net'),13.5);
 assert.equal(portionCarbs({carbs:17.6,fiber:4.1},'total'),17.6);
 assert.equal(portionCarbs({carbs:20},'net'),null);assert.equal(portionCarbs({carbs:20,fiber:0},'net'),20);
 assert.equal(portionCarbs({carbs:1,fiber:3},'net'),null);
 for(const values of [[0,20,97],[103,20,-1],[103,null,97],[103,20,NaN],[103,20,97.22],[103,20],[]])
   assert.throws(()=>cleanProfile({...p,grams:values}));
 for(const extra of [{macroMode:'weigh'},{carbBasis:'unknown'},{fiber:-1},{grams:['1',20,97]}])
   assert.throws(()=>cleanProfile({...p,...extra}));
 assert.deepEqual(cleanProfile({...p,macroMode:'percent',split:[30,6,64]}).grams,[102,20,97]);
});

test('a manually saved swap protein target is honored only during the initial import',async()=>{
 const {call,create,sign,db}=setup();
 await create('LEGACY',{original:true});
 const j=await sign('LEGACY','Jake');
 const write=n=>db.prepare('INSERT OR REPLACE INTO household VALUES(?,?,?)')
   .run('protein/Jake',new Date().toISOString(),JSON.stringify({grams:n}));
 write(209);
 const imported=await call('/preferences',j);
 assert.deepEqual(imported.grams,[209,20,126]);
 assert.equal(imported.previousPlan.grams[0],203);
 write(190);
 assert.deepEqual((await call('/preferences',j)).grams,[209,20,126]);
});

test('Adult schedules sync without sharing private details and survive old clients',async()=>{
 const {call,create,sign}=setup();
 const house=await create('PREP01'),one=await sign('PREP01'),two=await sign('PREP01','m2');
 const p=await call('/preferences',one),route='/manage/'+house.home+'/preferences/m1';
 p.notes='Only for my planner';p.mealSchedule.days[0][2]='prep';
 const first=await call(route,admin,{version:0,values:p});
 assert.equal((await call('/preferences',one)).mealSchedule.days[0][2],'prep');
 const {mealSchedule,...old}=first;
 await call('/preferences',one,{version:1,values:{...old,likes:'Apples'}});
 const shared=await call('/family',two);
 assert.equal(shared.schedules.m1.days[0][2],'prep');
 assert(!JSON.stringify(shared).includes('Only for my planner'));
 assert(!JSON.stringify(shared).includes('calories'));
 await call(route,admin,{version:1,values:p},409);
 p.mealSchedule.days[0][2]='anything';
 await call('/preferences',one,{version:2,values:p},400);
 assert.equal((await call('/preferences',one)).mealSchedule.days[0][2],'prep');
});
