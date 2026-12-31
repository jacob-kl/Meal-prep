import test from 'node:test';
import assert from 'node:assert/strict';
import {fixture} from './service-fixture.mjs';
import {FamilyPlan as F} from '../sync/family.mjs';
import {validateWeek} from '../sync/service.mjs';
import {profileDefaults} from '../sync/profiles.mjs';
import {readFileSync} from 'node:fs';

const members=['Ari','Bo','Kim','Leo','Baby','Jules'].map((name,i)=>F.classify(
  {name,id:'m'+(i+1)},{role:['parent','adult','child','child','infant','teen'][i],age:[0,0,6,3,0,15][i],login:true}));
const profiles=members.map(m=>({...F.minor(m)?F.defaults():profileDefaults(),member:m.id,allergyStatus:'none'}));
const template=readFileSync('sync/console.js','utf8').split('function familyDraft')[1].split('function familyPreview')[0];
function example(){
  const review=structuredClone({members,profiles,records:[]});
  review.profiles[5].days[0][4]='school';
  const raw=new Function('F','review','return function familyDraft'+template)(F,review)('2026-W53','2026-12-28');
  const plan=()=>validateWeek(raw,review.members,review.profiles);
  return {review,raw,plan};
}
test('Measured plates update the batch, cooking directions and shopping for 100 combinations',()=>{
 const {review,plan}=example(),week=plan();
 for(const a of [50,75,100,125,150])for(const b of [50,75,100,125,150])for(const style of Object.keys(F.styles)){
   review.profiles[2].size=a;review.profiles[3].size=b;review.profiles[2].style=style;
   const actual=F.resolve(week,review),quantity=id=>actual.groceries.find(g=>g.id===id).required;
   assert.equal(quantity('chicken'),525+a+0.6*b);
   assert.equal(quantity('rice'),0.4*a+0.24*b);
   assert.equal(quantity('cabbage'),245+(style==='backup'?0:0.4*a)+0.2*b);
   assert.equal(actual.meals[0].servings,4);
   assert.match(actual.meals[0].methods[0].steps[0],/Kim/);
   assert.ok(!actual.meals[0].portions.m5);
 }
});
test('Alternating schedule and dated exceptions take precedence, including child-only meals',()=>{
 const {review,raw,plan}=example(),p=review.profiles[2];
 p.alternate=true;p.days[7][4]='away';
 assert.equal(F.schedule(p,'2027-01-04')[4],'away');
 assert.equal(F.schedule(p,'2026-12-28')[4],'home');
 p.exceptions['2026-12-28']=['home','skip','pack','skip','care','skip'];
 assert.equal(F.resolve(plan(),review).meals[0].parts.length,1);
 review.profiles[3].days[0][4]='pack';
 assert.equal(F.resolve(plan(),review).meals[0].parts[0].place,'pack');
 const m=raw.meals[0];m.base={};m.servings=0;m.portions={};
 raw.groceries=raw.groceries.filter(g=>['chicken','cabbage','apple','carrot','rice'].includes(g.id));
 review.profiles[3].days[0][4]='away';
 assert.equal(F.resolve(plan(),review).meals.length,0);
 assert.equal(F.resolve(plan(),review).groceries.length,0);
});
test('All variants and optional tastes are reviewed even on an away day',()=>{
 const {review,raw,plan}=example(),p=review.profiles[3];
 p.allergyStatus='unknown';assert.throws(plan,/allergies/);
 p.allergyStatus='listed';p.rules=[{food:'soy',rule:'review'}];assert.throws(plan,/precautions/);
 p.rules[0].rule='all';assert.throws(plan,/Excluded/);
 p.rules[0].rule='apart';assert.throws(plan,/separate/);
 raw.meals[0].separatePrep='Check labels and use dedicated tools.';plan();
 p.rules[0].food='carrot';assert.throws(plan,/Excluded/);
 p.rules[0].food='apple';assert.throws(plan,/Excluded/);
 p.rules=[];p.allergyStatus='none';p.intolerances='milk';assert.throws(plan,/intolerances/);
 raw.restrictionsReviewed=true;
 assert.equal(F.resolve({...plan(),approval:'old'},{...review,approval:'new'}),null);
 raw.meals[0].plates.m5=raw.meals[0].plates.m4;assert.throws(plan,/child or teen/);
});
test('Taste is separate from portion evidence and paused foods stay out',()=>{
 const full={finish:'left',reason:'full',size:100},more={finish:'more',size:100};
 assert.equal(F.advice([more,more],100),125);
 assert.equal(F.advice([full,full],100),75);
 for(const r of [{...full,reason:'texture'},{...full,reason:'unknown'},{...full,taste:'skipped'},{...full,taste:'disliked'}])
   assert.equal(F.advice([full,r],100),100);
 assert.equal(F.advice([full,{...full,size:75}],100),75);
 assert.equal(F.advice([more,more,{finish:'right',size:125}],100),125);
 const p={...F.defaults(),retry:true},rows=['2025-01-20','2025-08-31','2026-03-01'].map(date=>({date,food:'carrot',offer:'declined'}));
 assert.match(F.retry(p,'carrot',rows,'2026-02-01'),/2026-02-28/);
 assert.equal(F.retry(p,'carrot',rows,'2026-02-28'),'');
 assert.match(F.retry(p,'carrot',rows,'2026-12-30'),/Paused/);
});
test('A guardian controls child portions and access, teens have scoped preferences and feedback',async()=>{
 const {env,invoke}=fixture(),admin=env.SHIRE_ADMIN;
 async function call(path,token,body,status=200){
   const r=await invoke(path,token,body),data=await r.json();
   assert.equal(r.status,status,path+' '+JSON.stringify(data.error));return data;
 }
 const credentials={surname:'Green',key:'GREEN9'};
 const h=await call('/manage/homes',admin,{...credentials,members}),url='/manage/'+h.home;
 const access=()=>call('/access','',credentials),a=await access();
 assert.deepEqual(a.members.map(m=>m.id),['m1','m2']);
 await call('/profile',a.token,{member:'m3'},400);
 await call('/profile',a.token,{member:'m6'},400);
 const {token}=await call('/profile',a.token,{member:'m1'});
 await call('/pin',token,{pin:'4321'});
 const t=await call('/profile',(await access()).token,{member:'m6'});
 for(const p of profiles)await call(url+'/preferences/'+p.member,admin,{values:p,version:0});
 const review=await call(url+'/review',admin);
 assert.ok(!('calories' in review.profiles[2]));
 const draft=example().raw;
 const publish={week:draft,home:h.home,profileVersion:6,generation:review.generation,reviewed:true,previous:null};
 const {revision}=await call(url+'/week/'+draft.id,admin,publish);
 const change={op:'portion',week:draft.id,revision,meal:'mon-dinner',child:'m3',version:0,choiceVersion:0,size:125,style:'side'};
 await call('/family',t.token,change,403);
 await call('/family',t.token,{...change,child:'m6'},403);
 await call('/family',token,change);
 await call('/family',token,change,409);
 const rating={...change,op:'review',choiceVersion:1,finish:'left',reason:'texture',ingredient:'cabbage',notes:'Prefer softer'};
 const {record}=await call('/family',token,rating);
 assert.equal(record.size,125);
 assert.equal((await call('/family',t.token)).records.find(r=>r.kind==='review').notes,undefined);
 const own=await call('/family',t.token,{op:'profile',child:'m6',version:1,values:{...profiles[5],likes:'Ginger',size:150}});
 assert.equal(own.size,100);assert.equal(own.likes,'Ginger');
 await call('/family',t.token,{...rating,child:'m6',choiceVersion:0});
 const other=await call('/manage/homes',admin,{...credentials,key:'GREE99',members});
 assert.equal((await call('/manage/'+other.home+'/review',admin)).records.length,0);
 await call(url+'/roster',admin,{generation:review.generation,members:[...members,{name:'Lee',role:'infant'}]});
 await call('/family',token,undefined,401);
 await call('/family',t.token,undefined,401);
});

test('Only pending PINs explain a missing independent teen. Access is still checked on the server.',async()=>{
 const {env,invoke}=fixture();
 const send=async(path,key,body,status=200)=>{
   const r=await invoke(path,key,body);assert.equal(r.status,status,path);return r.json();
 };
 const people=[{name:'Alex',role:'parent'},{name:'Jo',role:'parent'},{name:'Sam',role:'teen',age:16,login:true},
   {name:'Lou',role:'child',age:7},{name:'Pat',role:'infant'}];
 const cred={surname:'Spruce',key:'SP1234'};
 const create=async(key,ms)=>send('/manage/homes',env.SHIRE_ADMIN,{...cred,key,members:ms});
 const start=(key=cred.key)=>send('/access',null,{...cred,key});
 const {home}=await create(cred.key,people);
 const first=await start();
 assert.equal(first.teenPinRequired,true);
 assert.deepEqual(first.members.map(m=>m.id),['m1','m2']);
 assert.equal(JSON.stringify(first).includes('Sam'),false);
 await send('/profile',first.token,{member:'m3'},400);
 const enroll=async(a,member)=>{
   const account=await send('/profile',a.token,{member});
   await send('/pin',account.token,{pin:'4321'});
 };
 await enroll(first,'m1');
 const second=await start();assert.equal(second.teenPinRequired,true);
 await enroll(second,'m2');
 const ready=await start();
 assert.ok(!ready.teenPinRequired);
 assert.deepEqual(ready.members.map(m=>m.id),['m1','m2','m3']);
 await send('/profile',ready.token,{member:'m3'});
 await send('/manage/'+home+'/reset-pin/m1',env.SHIRE_ADMIN,{confirm:'m1'});
 assert.equal((await start()).teenPinRequired,true);
 await create('SP1235',[people[0],people[2]]);
 const solo=await start('SP1235');
 assert.ok(!solo.member&&solo.teenPinRequired);
 assert.deepEqual(solo.members.map(m=>m.id),['m1']);
 await create('SP1236',[people[0],{...people[2],login:false}]);
 const managed=await start('SP1236');
 assert.ok(!managed.teenPinRequired&&managed.member==='m1');
 await create('SP1237',people.slice(0,2));
 assert.ok(!(await start('SP1237')).teenPinRequired);
});

test('Each ingredient accounts for the diners attending, including legacy equal splits and optional foods',()=>{
  const {review,raw,plan}=example(),meal=raw.meals[0];
  const resolve=()=>F.resolve(plan(),review).meals[0].plating;
  const row=key=>resolve().rows.find(r=>r.key===key);
  assert.deepEqual(row('chicken').shares.map(r=>r.n),[262.5,262.5,100,60]);
  assert.deepEqual(row('rice').shares.map(r=>r.n),[0,0,40,24]);
  assert.deepEqual(row('soy').shares.map(r=>r.n),[11,11,0,0]);
  const split=Object.fromEntries(Object.entries(meal.base).map(([k,v])=>[k,v/2]));
  meal.portions.m1.items={...split,chicken:300};
  assert.throws(plan,/every adult/);
  meal.portions.m2.items={...split,chicken:250};
  assert.throws(plan,/add up/);
  meal.portions.m2.items.chicken=225;
  assert.deepEqual(row('chicken').shares.map(r=>r.n),[300,225,100,60]);
  review.profiles[2].retry=true;
  review.records=[{kind:'portion',id:F.recId('portion',raw.id,meal.id,'m3'),child:'m3',style:'backup',size:150,
    recipeKey:meal.recipeKey,offer:true,food:'carrot'}];
  assert.deepEqual(row('carrot').shares.map(r=>r.n),[0,0,10,0]);
  assert.deepEqual(row('chicken').shares.map(r=>r.n),[300,225,150,60]);
  assert.deepEqual(row('cabbage').shares.map(r=>r.n),[122.5,122.5,0,20]);
  assert.ok(!resolve().guide.includes('carrot'));
  for(const r of resolve().rows){
    assert.ok(Math.abs(r.shares.reduce((n,x)=>n+x.percent,0)-100)<1e-6);
    assert.equal(r.shares.reduce((n,x)=>n+x.n,0),r.total);
  }
  review.profiles[3].days[0][4]='away';
  assert.ok(!row('chicken').shares.some(r=>r.id==='m4'));
});
test('US shopping labels preserve the source quantity, avoid density guesses and show small shortfalls',()=>{
  const show=(n,unit)=>F.shoppingAmount(n,{unit});
  assert.equal(show(2640,'g'),'5.82 lb · 2640 g');
  assert.equal(show(1,'kg'),'2.2 lb · 1 kg');
  assert.equal(show(1880,'mL'),'63.57 fl oz · 1880 mL');
  assert.equal(show(1,'L'),'33.81 fl oz · 1 L');
  assert.equal(show(1,'g'),'<0.01 lb · 1 g');
  assert.equal(show(1.5,'tsp'),'1.5 tsp');
  assert.equal(show(2,'cans'),'2 cans');
  assert.equal(F.shoppingAmount(1050,{unit:'g',buyAs:{unit:'eggs',grams:50}}),'21 eggs · 2.31 lb · 1050 g');
  assert.equal(F.shoppingAmount(483,{unit:'g',buyAs:{unit:'fl oz',grams:28}}),'≈ 17.25 fl oz · 483 g');
});
