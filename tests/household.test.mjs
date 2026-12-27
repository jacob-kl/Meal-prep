import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import ts from 'typescript';
import worker from '../sync/worker.mjs';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
const src=f=>read('src/'+f+'.js');
const url='https://test.example';
function service() {
  const db=new DatabaseSync(':memory:');
  db.exec(read('sync/schema.sql'));
  db.exec(read('sync/schema.sql'));
  const DB={prepare(query){const st=db.prepare(query);let args=[];return {
    bind(...v){args=v;return this;},run:()=>st.run(...args),first:()=>st.get(...args),all:()=>({results:st.all(...args)})
  };}};
  const env={DB,JAKE_CODE:'Jake-test',LAINE_CODE:'Laine-test',HOUSEHOLD_REVIEW_CODE:'review',
    EXPORT_CODE:'feedback',ALLOWED_ORIGINS:'https://app.example'};
  const network=(url,options)=>worker.fetch(new Request(url,options),env);
  const req=(route,code,method='GET',body,headers={})=>network(url+route,{method,body,
    headers:{Authorization:'Bearer '+code,...headers}});
  return {db,env,network,req};
}
const jpg=Uint8Array.of(255,216,255,224,0,8,74,70,73,70,0,0,255,217);
const path='/receipts/2026-W53', id='a'.repeat(32), photo=path+'/'+id;
const jpgHeaders={'Content-Type':'image/jpeg','X-Shire-Cook':'Jake'};
test('private photos are opt-in, scoped and excluded from the ratings export',async()=>{
  const {db,env,req}=service();
  const send=(body=jpg,headers=jpgHeaders)=>req(photo,'Jake-test','POST',body,headers);
  assert.equal((await req(path,'none')).status,401);
  for(const p of [path,photo,'/household'])assert.equal((await req(p,'feedback')).status,403);
  assert.equal((await req('/feedback','review')).status,401);
  assert.equal((await req(path,'review','POST')).status,403);
  assert.equal((await req(path,'Jake-test','GET',undefined,{Origin:'https://bad.example'})).status,403);
  const preflight=await req(path,'none','OPTIONS',undefined,{Origin:'https://app.example'});
  assert.match(preflight.headers.get('Access-Control-Allow-Methods'),/DELETE/);
  assert.match(preflight.headers.get('Access-Control-Allow-Headers'),/X-Shire-Cook/);
  assert.equal((await req(photo,'Laine-test','POST',jpg,jpgHeaders)).status,400);
  assert.equal((await send(jpg,{})).status,400);
  assert.equal((await send(new Uint8Array(1200001))).status,413);
  assert.equal((await send(new Uint8Array(50))).status,415);
  env.HOUSEHOLD_REVIEW_CODE='';
  assert.equal((await send()).status,503);
  env.HOUSEHOLD_REVIEW_CODE='review';
  assert.equal((await send()).status,200);
  assert.equal((await send()).status,200);
  const modified=jpg.slice();modified[8]=64;
  assert.equal((await send(modified)).status,409);
  const data=await (await req(path,'Laine-test')).json();
  assert.equal(data.receipts.length,1);
  assert.deepEqual(Object.keys(data.receipts[0]).sort(),['created','id','owner']);
  assert.equal((await req(photo.replace('W53','W52'),'review')).status,404);
  const result=await req(photo,'review');
  assert.equal(result.headers.get('cache-control'),'no-store');
  assert.equal(result.headers.get('content-type'),'image/jpeg');
  assert.deepEqual(new Uint8Array(await result.arrayBuffer()),jpg);
  assert.deepEqual((await (await req('/feedback','feedback')).json()).feedback,[]);
  assert.deepEqual((await (await req('/household','review')).json()).rows,[]);
  assert.equal((await req(photo,'review','DELETE')).status,403);
  assert.equal((await req(photo,'Laine-test','DELETE')).status,403);
  assert.equal((await req(photo,'Jake-test','DELETE')).status,200);
  assert.equal((await req(photo,'review')).status,404);
  await send();
  db.exec('UPDATE private_receipts SET created=1');
  assert.equal((await req(photo,'review')).status,404);
  assert.equal((await (await req(path,'review')).json()).receipts.length,0);
  await worker.scheduled({},env);
  assert.equal(db.prepare('SELECT count(*) AS n FROM private_receipts').get().n,0);
});
const item={id:'shrimp',itemName:'Peeled shrimp',unit:'g',recipeQuantity:800,allowance:22,
  packSpec:{packQty:453.59,stock:0,price:11,packName:'1 lb bag',pantry:false,gramsPerUnit:1}};
const helpers=vm.runInNewContext(src('servings')+'\n'+src('shoppingEstimate')+
  ';({provisionState,provisionSummary,nextShoppingWeek,servingCartItem,withCarryover})');
test('additional guests use package surplus first and only add the shortfall to the remaining estimate',()=>{
  const {provisionState,provisionSummary}=helpers;
  const {mark}=provisionState(item,null);
  assert.equal(mark.covered,907.18);
  const state=(q,m=mark)=>provisionSummary({budget:{buffer:25},shoppingItems:[{...item,recipeQuantity:q}]},{shrimp:m});
  assert.equal(state(902).done,1);
  assert.equal(state(902).estimate.remaining,0);
  const more=state(1000);
  assert.equal(more.done,0);assert.equal(more.changed,1);
  assert.ok(Math.abs(more.rows.shrimp.gap-92.82)<1e-6);
  assert.equal(more.estimate.remaining,11);
  assert.equal(state(1100,more.rows.shrimp.mark).done,1);
  assert.equal(state(600).done,1);
  assert.equal(state(900,800).estimate.remaining,11);
  assert.equal(state(800,true).rows.shrimp.unknown,true);
  assert.equal(state(800,{unit:'egg',covered:1000}).done,0);
  const stocked={...item,recipeQuantity:400,packSpec:{...item.packSpec,stock:400}};
  const stockMark=provisionState(stocked,null).mark;
  assert.equal(stockMark.covered,400);
  assert.equal(provisionState({...stocked,recipeQuantity:470},stockMark).packs,1);
  const pantry={...item,allowance:0,packSpec:{...item.packSpec,pantry:true}};
  assert.equal(provisionState(pantry,0).item.allowance,0);
  assert.equal(provisionState(pantry,500).item.restockAllowance,11);
});
test('only confirmed matching quantities count once across an ISO year boundary',()=>{
  const {nextShoppingWeek,withCarryover,servingCartItem}=helpers;
  assert.equal(nextShoppingWeek('2026-12-28'),'2027-W01');
  assert.equal(nextShoppingWeek('2027-01-04'),'2027-W02');
  const row={...item,packSpec:{...item.packSpec,stock:300}};
  const stock={'stock/2027-W01/shrimp':{qty:360,unit:'g',name:item.itemName}};
  const cart=(w,r=row)=>servingCartItem(withCarryover(r,w,stock),800);
  assert.equal(cart('2027-W01').packSpec.stock,360);assert.equal(cart('2027-W01').allowance,11);
  assert.equal(cart('2027-W02').allowance,22);
  assert.equal(cart('2027-W01',{...row,unit:'lb'}).allowance,22);
  assert.equal(cart('2027-W01',{...row,itemName:'Shrimp paste'}).allowance,22);
});
function ui(person,network,extra={}) {
  const storage=new Map(),config={url,code:person+'-test',person};
  let states=[],index=0,offline=false;
  const context={React:{createContext:()=>({}),createElement:(tag,props,...children)=>({tag,props,children})},
    createContext:()=>({}),useState(init){const n=index++;if(!(n in states))states[n]=typeof init==='function'?init():init;
      return [states[n],value=>states[n]=value];},useRef(v){return states[index++]??={current:v};},
    useEffect:()=>{},useCallback:f=>f,AbortSignal,Event,window:{dispatchEvent:()=>{}},
    localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},
    fetch:(...args)=>offline?Promise.reject(Error()):network(...args),...extra};
  vm.createContext(context);
  for(const f of ['Preferences','ServingControls','Household','ShoppingSync','Journey','Receipts']){
    vm.runInContext(ts.transpile(src(f),{jsx:ts.JsxEmit.React,target:ts.ScriptTarget.ES2020},f+'.jsx'),context);
  }
  return {context,config,render:()=>{index=0;return context.useHousehold(config);},
    reset:()=>{index=0;},offline:flag=>offline=flag,remount:()=>{states=[];}};
}
test('favorites survive repeats and stay independent, stock syncs after reconnect',async()=>{
  const {network,req}=service(),j=ui('Jake',network),l=ui('Laine',network);
  const fav=(person,starred)=>({kind:'favorite',person,starred,name:'Pork & Kale',id:'favorite/'+person+'/pork kale'});
  const flush=()=>new Promise(resolve=>setTimeout(resolve,25));
  j.render().save(fav('Jake',true));await flush();
  assert.equal(vm.runInContext("favoriteId('Jake','  Pork & KALE ')",j.context),fav('Jake').id);
  await l.render().sync();assert.equal(l.render().rows[fav('Jake').id].starred,true);
  l.render().save(fav('Laine',true));await flush();
  const bad={...fav('Jake',false),editor:'Laine',updated_at:new Date().toISOString()};
  assert.equal((await req('/household','Laine-test','POST',JSON.stringify(bad))).status,400);
  j.render().save(fav('Jake',false));await flush();
  const stock={id:'stock/2027-W01/cc',kind:'stock',unit:'g',qty:160,name:'Cream cheese'};
  j.offline(true);j.render().save(stock);await flush();j.remount();
  assert.equal(j.render().rows[stock.id].pending,true);
  j.offline(false);await j.render().sync();await l.render().sync();
  assert.equal(l.render().rows[stock.id].qty,160);
  assert.equal(l.render().rows[fav('Jake').id].starred,false);
  assert.equal(l.render().rows[fav('Laine').id].starred,true);
  assert.equal((await (await req('/household','review')).json()).rows.length,3);
  assert.equal((await req('/household','review','POST',JSON.stringify(bad))).status,403);
  const badStock={...stock,editor:'Jake',qty:-5,updated_at:new Date().toISOString()};
  assert.equal((await req('/household','Jake-test','POST',JSON.stringify(badStock))).status,400);
  const sent=await j.context.receiptRequest(j.config,'2026-W53','POST',id,new Blob([jpg],{type:'image/jpeg'}));
  assert.equal(sent.receipt.owner,'Jake');
  assert.equal((await l.context.receiptRequest(l.config,'2026-W53')).receipts.length,1);
});
function tags(node,tag) {
  if(!node||typeof node!=='object')return [];
  if(Array.isArray(node))return node.flatMap(n=>tags(n,tag));
  return [...(node.tag===tag?[node]:[]),...tags(node.children,tag)];
}
test('the invitation opens harmlessly, applies one meal and still allows restoring an override',()=>{
  const calls=[],svc={rows:{},change:(...args)=>calls.push(args)};
  const {context,reset}=ui('Jake',null,{useContext:()=>svc,getT:()=>({}),useDark:()=>false});
  const meal={guests:0,scheduledGuests:0,name:'Soup',guestPlan:{key:'2026-W53/soup',defaultCount:0,parts:[3,2,3]}};
  const render=()=>{reset();return context.ServingControl({meal});};
  assert.equal(tags(render(),'select').length,0);
  tags(render(),'input')[0].props.onChange({target:{checked:true}});
  assert.equal(calls.length,0);
  tags(render(),'select')[0].props.onChange({target:{value:'1'}});
  assert.deepEqual(calls,[['2026-W53/soup',1,false]]);
  meal.scheduledGuests=2;meal.customGuests=true;
  tags(render(),'button')[0].props.onClick();
  assert.deepEqual(calls.at(-1),['2026-W53/soup',2,true]);
});
test('receipt crop is re-encoded without original bytes and preview cannot transmit',async()=>{
  const calls=[];
  const canvas={getContext:()=>({fillRect(){},drawImage:(...args)=>calls.push(args)}),
    toBlob:(resolve,mime)=>resolve(new Blob([jpg],{type:mime}))};
  const {context,config}=ui('Jake',()=>assert.fail('Network used in preview'),{SHIRE_PREVIEW:true,
    document:{createElement:tag=>{assert.equal(tag,'canvas');return canvas;}}});
  const photo=await context.prepareReceipt({naturalWidth:900,naturalHeight:4000},10,20);
  assert.equal(photo.type,'image/jpeg');
  assert.deepEqual(calls[0].slice(1,5),[0,400,900,2800]);
  await assert.rejects(context.receiptRequest(config,'2026-W53','POST',id,photo),/Connect/);
});

test('two shoppers merge purchases, extras and offline changes, then undo only what was cleared',async()=>{
  const {network}=service(),j=ui('Jake',network),l=ui('Laine',network);
  const week={id:'2026-W53',shoppingItems:[item,{...item,id:'cod',itemName:'Cod'}]};
  const snap=device=>device.context.shoppingSnapshot(week,device.render().rows);
  const save=async(d,r)=>{
    d.render().save(r);
    await new Promise(resolve=>setTimeout(resolve,20));
    await d.render().sync();
  };
  const buy=(id,amount)=>({id:'buy/'+week.id+'/'+id,kind:'buy',name:id,mark:{unit:'g',covered:amount}});
  const extra={id:'extra/2026-W53/paper towels',kind:'extra',name:'Paper towels',qty:'2 rolls',done:false,removed:false};
  await save(j,buy('shrimp',908));
  await l.render().sync();assert.equal(snap(l).checks.shrimp.covered,908);
  l.offline(true);
  await save(l,extra);await save(l,buy('cod',454));l.remount();
  assert.equal(snap(l).added[0].qty,'2 rolls');
  await save(j,buy('shrimp',1000));
  l.offline(false);await l.render().sync();await j.render().sync();
  assert.equal(snap(j).checks.cod.covered,454);assert.equal(snap(l).checks.shrimp.covered,1000);
  assert.equal(snap(j).added.length,1);
  await save(j,{...extra,done:true});await l.render().sync();
  assert.equal(snap(l).added[0].done,true);
  await save(j,snap(j).clear);await l.render().sync();
  assert.equal(snap(l).canClear,false);assert.equal(snap(l).added[0].done,false);
  assert.equal(Object.keys(snap(l).checks).length,0);
  await save(l,buy('cod',700));await save(j,snap(j).undo);
  await l.render().sync();assert.equal(snap(l).checks.cod.covered,700);
  assert.equal(snap(l).checks.shrimp.covered,1000);assert.equal(snap(l).added[0].done,true);
  await save(l,{...extra,removed:true});await j.render().sync();assert.equal(snap(j).added.length,0);
  assert.equal(snap(j).undo,null);
  assert.equal(j.context.shoppingSnapshot({...week,id:'2027-W01'},j.render().rows).canClear,false);
});
test('private planning authorizes separate authors, shared changes and validated numbers',async()=>{
  const {req}=service();
  const send=(person,row)=>req('/household',person+'-test','POST',JSON.stringify({
    editor:person,name:'Test',updated_at:new Date().toISOString(),...row}));
  const form={friday:'Yes',team:'No',off:[0,1],guests:2,start:0,end:5,
    use:'400 g loin',avoid:'',request:'Cabbage steaks',occasion:'',budget:'',other:''};
  for(const person of ['Jake','Laine']){
    const row={kind:'plan',person,id:'plan/2027-W01/'+person,form};
    assert.equal((await send(person,row)).status,200);
    assert.equal((await send(person==='Jake'?'Laine':'Jake',row)).status,400);
    for(const invalid of [{off:[3,3]},{start:8},{end:21},{guests:-1},{friday:'tomorrow'},{request:'x'.repeat(601)}])
      assert.equal((await send(person,{...row,form:{...form,...invalid}})).status,400);
  }
  const protein={kind:'protein',id:'protein/Jake',person:'Jake',grams:203};
  assert.equal((await send('Laine',protein)).status,400);
  assert.equal((await send('Jake',{...protein,grams:0})).status,400);
  assert.equal((await send('Jake',protein)).status,200);
  const quote={id:'price/2026-W53/chicken',kind:'price',unit:'g',size:454,regular:8,paid:4,reward:1};
  assert.equal((await send('Jake',quote)).status,200);
  for(const bad of [{size:0},{regular:-1},{reward:5},{paid:'3.00'}])
    assert.equal((await send('Jake',{...quote,...bad})).status,400);
  assert.equal((await send('Laine',{id:'checkout/2026-W53',kind:'checkout',paid:200,guestCost:40,cart:205,rewards:null,storeSavings:23})).status,200);
  assert.equal((await send('Jake',{id:'swap/2026-W53/2026-12-29-dinner',kind:'swap',source:'Cod',option:'ribeye'})).status,200);
  assert.equal((await send('Jake',{id:'clear/2026-W53',kind:'clear',mask:{'buy/2027-W01/cod':'12345'},previous:null})).status,400);
  const got=await (await req('/household','review')).json();
  assert.equal(got.rows.filter(r=>r.kind==='plan').length,2);
  assert.equal(got.rows.find(r=>r.kind==='swap').option,'ribeye');
  assert.equal(got.rows.find(r=>r.kind==='checkout').paid,200);
  assert.equal((await (await req('/feedback','feedback')).json()).feedback.length,0);
});
test('the household shares a full exchange and private cooking notes, with one author per note',async()=>{
  const {req}=service();
  const send=(person,record)=>req('/household',person+'-test','POST',JSON.stringify({
    ...record,editor:person,updated_at:new Date().toISOString()
  }));
  const entries=['mon','fri'].map((slot,i)=>({slot,recipe:i?'mon':'fri',mode:'cook',note:''}));
  const schedule={kind:'schedule',name:'Calendar',id:'schedule/2026-W53',entries};
  assert.equal((await send('Jake',schedule)).status,200);
  assert.equal((await send('Laine',{...schedule,entries:entries.slice(1)})).status,400);
  const row={kind:'cooked',id:'cooked/2026-W53/Jake_cod',recipe:'cod',source:'Cod',name:'Ribeye',person:'Jake',
    day:'Tuesday',option:'ribeye',guests:0,portions:2,minutes:20,result:'changed',notes:'Try more garlic',repeat:'yes',reheat:''};
  assert.equal((await send('Jake',row)).status,200);
  assert.equal((await send('Laine',row)).status,400);
  assert.equal((await send('Jake',{...row,minutes:-1})).status,400);
  const records=(await (await req('/household','Laine-test')).json()).rows;
  assert.equal(records.find(r=>r.kind==='cooked').notes,row.notes);
  assert.deepEqual(records.find(r=>r.kind==='schedule').entries,entries);
  assert.equal((await req('/household','feedback')).status,403);
});
