import {readFileSync,existsSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import test from 'node:test';
import ts from 'typescript';
import worker from '../sync/worker.mjs';
const src=name=>readFileSync(new URL('../src/'+name+'.js',import.meta.url),'utf8');
const path=['../weeks/2026-W53/week.json','../.meal-planner/2026-W53/week.json']
  .map(f=>new URL(f,import.meta.url)).find(f=>existsSync(f));
const w=path&&JSON.parse(readFileSync(path));
const helpers=vm.runInNewContext(src('servings')+';({servedWeek,scaleForTable,visitDraft,visitSelection,visitSummary,validVisitRange})');
const {servedWeek}=helpers;
const recipes=w=>[...w.dinners,...w.dinners.flatMap(r=>r.desserts||[]),...w.weekendMeals,
  ...w.laineChoices.flatMap(s=>s.options),w.jakeLunch,...w.jakePlannedExtras];
test('W53 defaults, dates, pantry, weekly food totals and shopping agree with the review',{skip:!w},()=>{
  assert.deepEqual(w.dayDates,['2026-12-28','2026-12-29','2026-12-30','2026-12-31','2027-01-01','2027-01-02','2027-01-03']);
  const view=servedWeek(w,{});
  assert.equal(view.budget.packageCart,w.budget.packageCart);
  for(const [n,i] of view.shoppingItems.entries()){
    const original=w.shoppingItems[n];
    assert.equal(i.recipeQuantity,original.recipeQuantity,i.id);
    assert.equal(i.package,original.package,i.id);
    assert.equal(i.allowance,original.allowance,i.id);
  }
  assert.equal(view.shoppingItems.find(i=>i.id==='loin').allowance,0);
  assert.equal(view.jakeLunch.batchDays,3);
  assert.equal(view.jakeLunch.batchQuantities.loin,400);
  assert.deepEqual(view.jakeLunchDays,[0,1,2]);
  assert.equal(view.jakeLunch.guests,0);
  const one=helpers.scaleForTable(w.jakeLunch,0,true);
  assert.equal(one.yieldCount,1);
  assert.ok(Math.abs(one.ingredients.find(i=>i.foodKey==='loin').displayQuantity-400/3)<1e-7);
  assert.match(view.prepPlan[0],/400 g raw loin/);
  assert.match(view.prepPlan[0],/3 containers/);
  assert.equal(view.weekendMeals.filter(r=>r.recipeCategory==='Lunch').length,4);
  for(const r of recipes(view)){
    const guests=r.date>'2027-01-01'||(r.date==='2027-01-01'&&['Dinner','Dessert'].includes(r.recipeCategory));
    assert.equal(r.guests,guests?2:0,r.name);
  }
  const rows=Object.fromEntries(recipes(w).map(r=>[r.guestPlan.key,{count:0}]));
  assert.equal(servedWeek(w,rows).budget.packageCart,w.budget.baseForTwo);
  for(const p of ['jake','laine'])for(const day of w.nutritionDays[p]){
    assert.ok(day.meals.reduce((sum,m)=>sum+m.macros.carbs,0)<=20);
    if(p==='jake')assert.ok(day.plannedCalories>=1750&&day.plannedCalories<=1850);
  }
  for(const date of w.dayDates.slice(-2)){
    const meals=recipes(view).filter(r=>r.date===date);
    const sum=k=>meals.reduce((s,r)=>s+r.guestPlan.macros[k],0);
    assert.equal(meals.length,3);
    assert.equal(sum('cal'),w.nutritionDays.jake.find(d=>d.date===date).plannedCalories);
    assert.ok(sum('carbs')<=20);
  }
});
test('every guest setting changes only the selected meal and its ingredient demand',{skip:!w},()=>{
  const before=JSON.stringify(w),base=servedWeek(w,{});
  for(const [index,r] of recipes(w).entries())for(let count=0;count<=12;count++){
    const p=r.guestPlan, view=servedWeek(w,{[p.key]:{count}}), changed=recipes(view)[index];
    assert.equal(changed.yieldCount,p.baseCount+count);
    assert.equal(changed.guests,count);
    if(r.jake){
      assert.deepEqual(p.macros,r.jake);
      assert.equal(p.parts[0],p.parts[2]);
      assert.ok(Math.abs(p.perGuest-r.serving.jakePercent/100)<1e-9);
      for(const [i,item] of changed.ingredients.entries()){
        const original=r.ingredients[i];
        const extra=original.personQuantities.jake*count;
        assert.ok(Math.abs(item.quantity-original.quantity-extra)<1e-7,r.name+' '+item.foodKey);
        assert.ok(Math.abs(item.displayQuantity-original.displayQuantity-count*r.foodQuantities.jake[item.foodKey])<1e-7);
        assert.equal(item.personQuantities.laine,original.personQuantities.laine);
      }
      if(r.recipeCategory==='Dessert'){
        assert.deepEqual(changed.laine,changed.jake);
        assert.equal(changed.serving.comparison,(count+2)+' equal portions');
        assert.equal(changed.serving.shares,undefined);
        assert.ok(changed.serving.instructions.includes('Fill '+(count+2)+' cups to the same weight'));
        assert.doesNotMatch(changed.serving.instructions,/Jake|Laine|two-thirds|%/);
        assert.deepEqual(changed.foodQuantities.laine,changed.foodQuantities.jake);
      }else if(count){
        const company=count===1?'the guest':count===2?'both guests':'the '+count+' guests';
        assert.ok(changed.serving.instructions.startsWith('Jake and '+company+' get equal portions.'));
        const expected=p.parts[0]===2?'half':'two-thirds';
        assert.equal(changed.serving.comparison,'Laine’s portion is '+expected+' the size of Jake’s.');
        assert.equal(changed.serving.shares,undefined);
        assert.doesNotMatch(JSON.stringify(changed.serving),/%|\d+\/\d+|Set aside/);
      }else{
        assert.doesNotMatch(changed.serving.instructions,/guest|\d+\/\d+/);
        assert.equal(changed.serving.comparison,undefined);
        assert.equal(changed.serving.shares,p.parts[0]===2?'Jake 2/3 · Laine 1/3':'Jake 60% · Laine 40%');
      }
    }
    assert.doesNotMatch(changed.steps.join(' ')+changed.serving.instructions,/\{|undefined|NaN/);
    assert.equal(changed.jake,r.jake);assert.equal(changed.laine,r.laine);
    for(const [n,row] of view.shoppingItems.entries()){
      const expected=base.shoppingItems[n].recipeQuantity+(count-p.defaultCount)*p.perGuest*
        r.ingredients.filter(i=>i.foodKey===row.id).reduce((s,i)=>s+i.displayQuantity,0);
      assert.ok(Math.abs(expected-row.recipeQuantity)<1e-6,r.name+' '+row.id);
    }
  }
  assert.equal(JSON.stringify(w),before);
  assert.ok(servedWeek(w,{[w.jakeLunch.guestPlan.key]:{count:1}}).shoppingItems.find(i=>i.id==='loin').allowance>0);
  assert.equal(servedWeek({id:'legacy'},{}).id,'legacy');
});
async function household(){
  const {DatabaseSync}=await import('node:sqlite');
  const db=new DatabaseSync(':memory:');
  db.exec(readFileSync(new URL('../sync/schema.sql',import.meta.url),'utf8'));
  const DB={prepare(query){const st=db.prepare(query);let args=[];return {
    bind(...v){args=v;return this;},run:()=>st.run(...args),first:()=>st.get(...args),all:()=>({results:st.all(...args)})
  };}};
  const env={DB,JAKE_CODE:'jake-test',LAINE_CODE:'laine-test',EXPORT_CODE:'read-only',ALLOWED_ORIGINS:'https://example.org'};
  return (url,options)=>worker.fetch(new Request(url,options),env);
}
const endpoint='https://worker.example/servings';
const call=(fetch,code,row)=>fetch(endpoint,{method:row?'POST':'GET',headers:{Authorization:'Bearer '+code},body:row?JSON.stringify(row):undefined});
test('one shared record, independent of feedback, with authentication and stale write protection',async()=>{
  const fetch=await household();
  const row={id:'2026-W53/fri-dinner',editor:'Jake',count:2,updated_at:'2026-01-01T12:00:00.000Z'};
  assert.equal((await call(fetch,'invalid')).status,401);
  assert.equal((await call(fetch,'read-only')).status,403);
  assert.equal((await call(fetch,'laine-test',row)).status,400);
  for(const count of [-1,13,0.5,'3',null])assert.equal((await call(fetch,'jake-test',{...row,count})).status,400);
  assert.equal((await call(fetch,'jake-test',row)).status,200);
  assert.equal((await (await call(fetch,'laine-test')).json()).servings[0].count,2);
  const later={...row,editor:'Laine',count:0,updated_at:'2026-01-02T12:00:00.000Z'};
  assert.equal((await call(fetch,'laine-test',later)).status,200);
  assert.equal((await (await call(fetch,'jake-test',row)).json()).record.count,0);
  const exported=await fetch('https://worker.example/feedback',{headers:{Authorization:'Bearer read-only'}});
  assert.deepEqual((await exported.json()).feedback,[]);
});
// Run the real local-first hook with separate device storage and a shared in-memory Worker.
function device(person,network) {
  const storage=new Map(),config={person,url:'https://worker.example',code:person.toLowerCase()+'-test'};
  let index=0,states=[],up=true,callbacks={};
  const ctx={React:{createContext:()=>({})},useState(init){const n=index++;
      if(!(n in states))states[n]=typeof init==='function'?init():init;
      return [states[n],value=>states[n]=value];},
    useRef(init){return states[index++]??={current:init};},
    useCallback:f=>f,useEffect:()=>{},AbortSignal,Event,
    localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},
    window:{dispatchEvent:e=>callbacks[e.type]?.()},
    fetch:(...args)=>up?network(...args):Promise.reject(Error('offline'))};
  vm.createContext(ctx);
  for(const file of ['Preferences','servings','ServingControls'])vm.runInContext(ts.transpile(src(file),{jsx:ts.JsxEmit.React,target:ts.ScriptTarget.ES2020},file+'.jsx'),ctx);
  function render(){index=0;return ctx.useSharedServings(config);}
  callbacks['jl-guest-retry']=()=>render().sync();
  return {render,offline:()=>up=false,online:()=>up=true,remount:()=>{states=[];}};
}
test('Jake and Laine share counts, persist offline and resolve concurrent meal edits',async()=>{
  const network=await household(),j=device('Jake',network),l=device('Laine',network);
  const key='2026-W53/fri-dinner', other='2026-W53/fri-dessert';
  const flush=()=>new Promise(resolve=>setTimeout(resolve,35));
  j.render().change(key,4);await flush();
  await l.render().sync();assert.equal(l.render().rows[key].count,4);
  l.offline();l.render().change(key,0);await flush();l.remount();
  assert.equal(l.render().rows[key].pending,true);
  j.render().change(other,6);await flush();
  l.online();await l.render().sync();await j.render().sync();
  assert.equal(j.render().rows[key].count,0);assert.equal(l.render().rows[other].count,6);
  assert.equal(l.render().rows[key].pending,false);
  j.render().change(other,2);j.render().change(other,1);await flush();
  await l.render().sync();assert.equal(l.render().rows[other].count,1);
});
test('Week 53 excludes Laine’s workday leftovers and scales Friday dinner separately',{skip:!w},()=>{
  assert.deepEqual(w.laineChoiceDays,[]);
  assert.deepEqual(w.laineChoices,[]);
  assert.deepEqual(w.samplePicks,[]);
  assert.deepEqual(w.laineLeftoverDays,[0,1,2]);
  for(const i of w.laineLeftoverDays){
    const day=w.nutritionDays.laine[i];
    assert.equal(day.leftoversExcluded,true);
    assert.equal(day.complete,false);
    assert.deepEqual(day.meals.map(m=>m.id),[w.dinners[i].id]);
  }
  assert.ok(!w.shoppingItems.some(i=>i.uses.includes('Laine choices')));
  const two=servedWeek(w,{[w.dinners[4].guestPlan.key]:{count:0}});
  assert.equal(two.dinners[4].yieldCount,2);
  assert.equal(two.dinners[4].desserts[0].yieldCount,4);
  assert.ok(two.budget.packageCart<w.budget.packageCart);
});

test('Friday recipes give Jake and both visitors equal servings, even if breakfast is added',{skip:!w},()=>{
  const friday=servedWeek(w,{}).dinners[4];
  assert.equal(friday.yieldCount,4);
  assert.match(friday.steps.join(' '),/858 g chicken/);
  assert.match(friday.serving.instructions,/3 equal slices of chicken on Jake’s plate, give Laine 2/);
  assert.equal(friday.serving.comparison,'Laine’s portion is two-thirds the size of Jake’s.');
  const waffles=w.weekendMeals.find(r=>r.id==='2027-01-01-breakfast');
  for(let count=0;count<=12;count++){
    const v=servedWeek(w,{[waffles.guestPlan.key]:{count}});
    const current=v.weekendMeals.find(r=>r.id===waffles.id);
    const eggs=current.ingredients.find(i=>i.foodKey==='egg');
    const need=2+1.2*count, whole=Math.floor(need+1e-9), grams=Math.round(50*(need-whole));
    assert.ok(Math.abs(eggs.displayQuantity-need)<1e-7);
    assert.ok(current.steps.join(' ').includes('Separate '+whole+' eggs.'));
    if(grams){
      assert.ok(eggs.item.includes(grams+' g beaten egg'));
      assert.ok(current.steps.join(' ').includes('stir '+grams+' g of it into the yolks'));
    }else assert.doesNotMatch(eggs.item,/beaten/);
    const row=v.shoppingItems.find(i=>i.id==='egg');
    assert.ok(row.display.includes(Math.ceil(need+27-1e-9)+' eggs'));
    assert.equal(row.package,Math.ceil((27+need)/12)+' x dozen');
  }
});

test('Sunday switches between household percentages and a comparison per plate',{skip:!w},()=>{
  const key=w.dinners[6].guestPlan.key;
  for(const count of [0,2,1,5,12,0]){
    const dinner=servedWeek(w,{[key]:{count}}).dinners[6];
    if(!count){
      assert.equal(dinner.serving.shares,'Jake 60% · Laine 40%');
      assert.match(dinner.serving.instructions,/shrimp and cauliflower grits separately/);
    }else{
      assert.match(dinner.serving.comparison,/two-thirds/);
      assert.match(dinner.serving.instructions,/3 similar-sized shrimp on Jake’s plate, give Laine 2/);
      assert.match(dinner.serving.instructions,/grits and garlic butter/);
    }
  }
});

test('Friday dessert stays full size for everyone independently of the dinner count',{skip:!w},()=>{
  const dinner=w.dinners[4],dessert=dinner.desserts[0];
  assert.equal(w.standingPreferences.equalDessertPortions,true);
  assert.deepEqual(dessert.guestPlan.parts,[1,1,1]);
  assert.equal(dessert.guestPlan.perGuest,0.5);
  assert.equal(dessert.serving.jakePercent,50);
  assert.ok(Math.abs(dessert.jake.cal-247.2)<1e-6);
  assert.equal(dessert.foodQuantities.laine.choc,19.2);
  const friday=w.nutritionDays.laine[4];
  assert.ok(Math.abs(friday.plannedCalories-1295.308)<1e-6);
  assert.deepEqual(friday.meals.find(m=>m.id===dessert.id).macros,dessert.jake);
  for(const guests of [2,0,1,3,4,12,2]){
    const v=servedWeek(w,{[dessert.guestPlan.key]:{count:guests}});
    const pots=v.dinners[4].desserts[0],cups=guests+2;
    assert.equal(v.dinners[4].yieldCount,4);
    assert.equal(pots.yieldCount,cups);
    assert.ok(pots.steps.join(' ').includes('among '+cups+' small cups'));
    for(const ing of pots.ingredients){
      assert.ok(Math.abs(ing.displayQuantity/cups-dessert.foodQuantities.jake[ing.foodKey])<1e-7);
    }
    const choc=v.shoppingItems.find(i=>i.id==='choc');
    assert.ok(Math.abs(choc.recipeQuantity-19.2*cups)<1e-6);
    assert.equal(choc.allowance,4.5*Math.ceil(19.2*cups/100));
  }
});

test('a visit covers only inclusive shared meals, with dessert attached to dinner',{skip:!w},()=>{
  const base=servedWeek(w,{}),{slots,id,range}=base.visit;
  assert.deepEqual({...range},{start:14,end:20,count:2});
  assert.equal(helpers.visitSummary(base.visit),'2 from Fri dinner to Sun dinner');
  assert.equal(slots.length,15);
  assert.equal(base.visit.active.length,7);
  assert.deepEqual(Array.from(base.visit.days,d=>d.label),['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']);
  assert.deepEqual(Array.from(base.visit.days,d=>Array.from(d.meals)),[[2],[2],[2],[0,1,2],[0,1,2],[0,1,2],[0,1,2]]);
  for(const a of slots)for(const b of slots.filter(m=>m.slot>=a.slot)){
    const schedule={[id]:{start:a.slot,end:b.slot,count:3}};
    const result=servedWeek(w,schedule);
    const individual={};
    const meals=new Map(recipes(result).map(r=>[r.guestPlan.key,r]));
    for(const {slot,plans} of slots){
      const count=slot>=a.slot&&slot<=b.slot?3:0;
      for(const p of plans){
        const meal=meals.get(p.key);
        assert.equal(meal.guests,count);
        assert.equal(meal.scheduledGuests,count);
        assert.equal(meal.yieldCount,count+2);
        individual[p.key]={count};
      }
    }
    assert.equal(result.jakeLunch.batchDays,3);
    assert.ok(result.jakePlannedExtras.every(m=>m.guests===0));
    const separate=servedWeek(w,individual);
    assert.equal(result.budget.packageCart,separate.budget.packageCart);
    assert.deepEqual(result.shoppingItems,separate.shoppingItems);
  }
  const one=servedWeek(w,{[id]:{start:14,end:14,count:1}});
  assert.equal(helpers.visitSummary(one.visit),'1 for Fri dinner');
  assert.equal(one.dinners[4].desserts[0].guests,1);
  assert.equal(one.dinners[5].guests,0);
  assert.equal(servedWeek(w,{'2027-W01/__visit':{start:2,end:20,count:12}}).budget.packageCart,w.budget.packageCart);
  const none=servedWeek(w,{[id]:{...range,count:0}});
  assert.equal(none.budget.packageCart,w.budget.baseForTwo);
  assert.equal(helpers.visitSummary(none.visit),'None planned');
});
test('the Worker accepts only a bounded visit and validates per-meal reset records',async()=>{
  const fetch=await household(),stamp=new Date(Date.now()-5000).toISOString();
  const visit={id:'2026-W53/__visit',editor:'Jake',start:14,end:20,count:2,cutoff:0,restore:false,updated_at:stamp};
  for(const patch of [{start:15,end:13},{start:-1},{end:21},{start:1.2},{count:13},{cutoff:-1},
    {cutoff:Date.now()},{restore:'true'},{end:undefined},{follow:true},{id:'2026-W53/other'}]){
    assert.equal((await call(fetch,'jake-test',{...visit,...patch})).status,400);
  }
  assert.equal((await call(fetch,'read-only',visit)).status,403);
  assert.equal((await call(fetch,'laine-test',visit)).status,400);
  assert.equal((await call(fetch,'jake-test',visit)).status,200);
  const {servings}=await (await call(fetch,'laine-test')).json();
  assert.deepEqual(servings,[visit]);
  const later={...visit,start:16,updated_at:new Date().toISOString(),editor:'Laine'};
  await call(fetch,'laine-test',later);
  const stale=await (await call(fetch,'jake-test',visit)).json();
  assert.deepEqual(stale.record,later);
});
test('scheduled visits sync in one row and keep individual edits across offline changes',{skip:!w},async()=>{
  const network=await household(),j=device('Jake',network),l=device('Laine',network);
  const state=d=>servedWeek(w,d.render().rows);
  const settled=async d=>{
    for(let i=0;i<120;i++){
      if(!Object.values(d.render().rows).some(r=>r.pending))return;
      await new Promise(resolve=>setTimeout(resolve,10));
    }
    assert.fail('Guest edits did not sync');
  };
  const key=w.dinners[4].desserts[0].guestPlan.key;
  j.render().schedule(state(j).visit,{start:12,end:18,count:3});
  await settled(j);await l.render().sync();
  assert.equal(Object.keys(l.render().rows).length,1);
  assert.equal(state(l).dinners[4].guests,3);
  assert.equal(state(l).dinners[4].desserts[0].guests,3);
  assert.equal(state(l).dinners[6].guests,0);
  assert.equal(state(l).budget.packageCart,state(j).budget.packageCart);
  l.render().change(key,0);
  await settled(l);await j.render().sync();
  assert.equal(state(j).dinners[4].desserts[0].guests,0);
  assert.equal(state(j).visit.overrides.length,1);
  j.offline();
  j.render().schedule(state(j).visit,{start:14,end:20,count:4});
  await new Promise(resolve=>setTimeout(resolve,15));
  j.remount();
  assert.equal(state(j).dinners[4].guests,4);
  assert.equal(state(j).dinners[4].desserts[0].guests,0);
  j.online();await j.render().sync();await l.render().sync();
  assert.equal(state(l).dinners[4].guests,4);
  assert.equal(state(l).dinners[4].desserts[0].guests,0);
  l.render().change(key,4,true);
  await settled(l);await j.render().sync();
  assert.equal(state(j).visit.overrides.length,0);
  j.render().schedule(state(j).visit,{start:14,end:14,count:1});
  await settled(j);await l.render().sync();
  assert.equal(state(l).dinners[4].desserts[0].guests,1);
  l.render().change(key,5);
  await settled(l);await j.render().sync();
  j.render().schedule(state(j).visit,{start:14,end:20,count:2},false);
  await settled(j);await l.render().sync();
  assert.equal(state(l).dinners[4].desserts[0].guests,2);
  assert.equal(state(l).visit.overrides.length,0);
  l.render().change(key,3);
  await settled(l);await j.render().sync();
  j.render().schedule(state(j).visit,{start:14,end:20,count:0});
  await settled(j);await l.render().sync();
  assert.equal(state(l).budget.packageCart,w.budget.baseForTwo);
  l.render().schedule(state(l).visit,state(l).visit.defaults,false,true);
  await settled(l);await j.render().sync();
  assert.equal(state(j).visit.changed,false);
  assert.equal(state(j).budget.packageCart,w.budget.packageCart);
  assert.equal(state(j).dinners[4].desserts[0].guests,2);
});

test('the collapsed guest panel applies only on submit and can restore the meal plan',{skip:!w},()=>{
  const store=[],calls=[];
  let index=0;
  const svc={schedule:(...args)=>calls.push(args)};
  const ctx={React:{createContext:()=>({}),createElement:(tag,props,...children)=>({tag,props,children})},
    useState:v=>{const k=index++;if(!(k in store))store[k]=typeof v==='function'?v():v;return [store[k],next=>{store[k]=next;}];},
    useContext:()=>svc};
  vm.createContext(ctx);
  vm.runInContext(src('servings'),ctx);
  vm.runInContext(ts.transpile(src('ServingControls'),{jsx:ts.JsxEmit.React,target:ts.ScriptTarget.ES2020},'controls.jsx'),ctx);
  const base=servedWeek(w,{}),panel=ctx.VisitingGuests({week:base});
  assert.equal(panel.tag,'details');
  assert.ok(!panel.props.open);
  assert.equal(panel.children[0].tag,'summary');
  function form(visit=base.visit){index=0;return ctx.VisitForm({visit,svc});}
  function all(el,tag){
    if(!el||typeof el!=='object')return [];
    if(Array.isArray(el))return el.flatMap(n=>all(n,tag));
    return [...(el.tag===tag?[el]:[]),...all(el.children,tag)];
  }
  const choose=(field,n)=>all(form(),'select')[field].props.onChange({target:{value:String(n)}});
  const submit=()=>form().props.onSubmit({preventDefault(){}});
  const values=()=>all(form(),'select').map(el=>el.props.value);
  const tick=(idx,checked=true)=>all(form(),'input')[idx].props.onChange({target:{checked}});
  const checks=()=>all(form(),'input').map(el=>el.props.checked);
  const unavailable=()=>all(form(),'input').map(el=>el.props.disabled);
  assert.deepEqual(values(),[4,6,2]);
  assert.deepEqual(checks(),[false,false,true,false,false,true]);
  assert.equal(all(form(),'button')[0].props.disabled,true);
  for(const dayMenu of all(form(),'select').slice(0,2)){
    const options=all(dayMenu,'option');
    assert.deepEqual(options.map(o=>o.children[0]),['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']);
    assert.ok(options.every(o=>!o.props.disabled));
  }
  assert.ok(all(form(),'input').every(el=>el.props.type==='checkbox'));
  choose(0,0);
  assert.deepEqual(unavailable(),[true,true,false,false,false,false]);
  assert.deepEqual(checks(),[false,false,true,false,false,true]);
  tick(0);tick(1);
  assert.deepEqual(checks(),[false,false,true,false,false,true]);
  choose(1,0);
  assert.deepEqual(unavailable(),[true,true,false,true,true,false]);
  choose(1,6);
  choose(0,3);
  assert.ok(unavailable().every(x=>!x));
  tick(0);tick(4);
  assert.deepEqual(checks(),[true,false,false,false,true,false]);
  tick(0,false);
  assert.equal(all(form(),'button')[0].props.disabled,true);
  submit();
  assert.equal(calls.length,0);
  choose(0,1);
  assert.deepEqual(checks(),[false,false,true,false,true,false]);
  choose(0,5);
  choose(1,5);
  assert.deepEqual(checks(),[false,true,false,false,true,false]);
  tick(0);
  choose(2,3);
  assert.deepEqual(values(),[5,5,3]);
  assert.equal(calls.length,0);
  assert.equal(all(form(),'button')[0].props.disabled,false);
  submit();
  assert.deepEqual({...calls[0][1]},{start:15,end:16,count:3});
  const edited=servedWeek(w,{[base.visit.id]:calls[0][1]});
  const restore=all(form(edited.visit),'button').find(b=>b.props.type==='button');
  restore.props.onClick();
  assert.equal(calls[1][3],true);
  assert.deepEqual({...calls[1][1]},{...base.visit.defaults});
});

test('day and meal controls reach every valid interval and reject unavailable meals',{skip:!w},()=>{
  const {days,slots,range}=servedWeek(w,{}).visit;
  let tested=0;
  for(const a of slots)for(const b of slots.filter(s=>s.slot>=a.slot)){
    let x=helpers.visitDraft(range);
    for(const [name,v] of [['startDay',Math.floor(a.slot/3)],['start',a.slot%3],
                           ['endDay',Math.floor(b.slot/3)],['end',b.slot%3]]){
      x=helpers.visitSelection(days,x,name,v);
    }
    assert.equal(x.start,a.slot);
    assert.equal(x.end,b.slot);
    assert.ok(helpers.validVisitRange(x));
    tested++;
  }
  assert.equal(tested,120);
  const example=structuredClone(w);
  example.dinners[1].unplanned=true;
  example.weekendMeals=example.weekendMeals.filter(m=>m.date!=='2026-12-31'||m.recipeCategory!=='Lunch');
  const other=servedWeek(example,{}).visit.days;
  assert.equal(other.length,7);
  assert.deepEqual([...other[1].meals],[]);
  assert.deepEqual([...other[3].meals],[0,2]);
  const blank=helpers.visitSelection(other,helpers.visitDraft(range),'startDay',1);
  assert.equal(blank.start,null);
  assert.equal(helpers.validVisitRange(blank),false);
  for(let meal=0;meal<=2;meal++)assert.equal(helpers.visitSelection(other,blank,'start',meal),blank);
  const recovered=helpers.visitSelection(other,blank,'startDay',3);
  assert.equal(recovered.start,9);
  assert.equal(helpers.visitSelection(other,recovered,'start',1),recovered);
  assert.equal(helpers.visitSelection(other,recovered,'endDay',7),recovered);
});
