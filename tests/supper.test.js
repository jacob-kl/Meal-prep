const assert=require('node:assert/strict');
const test=require('node:test');
const vm=require('node:vm');
const fs=require('node:fs');
const ts=require('typescript');
const week=require('../weeks/2026-W53/week.json');
const prior=require('../weeks/2026-W52/week.json');
const read=name=>fs.readFileSync(require.resolve('../src/'+name+'.js'),'utf8');
const ctx={CURRENT_WEEK_ID:week.id, FeedbackWeekContext:{Provider:'feedback'},HouseholdContext:{},
  React:{createElement:(type,props,...children)=>({type,props:props||{},children:children.flat()})},
  useDark:()=>false,getT:()=>({}),useEffect:()=>{},NextJourney:()=>{},ServingControl:()=>{}};
vm.createContext(ctx);
for(const file of ['components','ShireWeek']){
  vm.runInContext(ts.transpile(read(file),{jsx:ts.JsxEmit.React,target:ts.ScriptTarget.ES2020},file+'.jsx'),ctx);
}
const home={sourceWeeks:[prior,week]};
function nodes(root,type){
  if(!root||typeof root!=='object')return [];
  return [...(root.type===type?[root]:[]),...root.children.flatMap(n=>nodes(n,type))];
}
test('today follows the local date and the calendar slot, including earlier menus and off nights',()=>{
  for(const [i,date] of week.dayDates.entries()){
    assert.equal(ctx.supperForDate(week,home,date).dinner,week.dinners[i]);
  }
  const archived=ctx.supperForDate(week,home,'2026-12-27');
  assert.equal(archived.menu,prior);
  assert.equal(archived.dinner,prior.dinners[6]);
  assert.equal(ctx.supperForDate(week,home,'2027-01-04'),null);
  const moved={...week,dinners:[{...week.dinners[4],date:week.dayDates[0]}]};
  assert.equal(ctx.supperForDate(moved,home,week.dayDates[0]).dinner.id,week.dinners[4].id);
  const out={...week,dinners:[{...week.dinners[0],name:'Eating out',unplanned:true}]};
  assert.equal(ctx.supperForDate(out,home,week.dayDates[0]).dinner.name,'Eating out');
  const fake={getFullYear:()=>2026,getMonth:()=>11,getDate:()=>31,toISOString:()=>'2027-01-01T07:59:00Z'};
  assert.equal(ctx.supperDate(fake),'2026-12-31');
});
test('Supper renders one dinner plus its dessert and attributes feedback to the right week',()=>{
  ctx.useContext=()=>home;
  for(const [date,menu,n] of [['2026-12-27',prior,1],['2026-12-29',week,1],['2027-01-01',week,2]]){
    ctx.useState=()=>[date];
    const tree=ctx.TonightsSupper({week});
    assert.equal(tree.props.value,menu.id);
    const entry=nodes(tree,ctx.SupperCards)[0];
    assert.equal(entry.props.readOnlyPlan,menu!==week);
    const cards=nodes(ctx.SupperCards(entry.props),ctx.DinnerCard);
    assert.equal(cards.length,n);
    assert(cards.every(card=>card.props.dinner.date===date));
  }
});
test('the weekly map opens all seven dinners, preserves navigation and leaves history on the full week',()=>{
  let index=0;
  ctx.useState=()=>[index,i=>{index=i;}];
  const show=(w=week)=>ctx.ShireWeekView({week:w});
  const tabOptions=nodes(show(),ctx.TabBar)[0].props;
  assert.deepEqual(Array.from(tabOptions.tabs),['Supper','The Journey Ahead','At home','Jake','Laine','Prep']);
  assert.equal(nodes(show(),ctx.TonightsSupper).length,1);
  assert.equal(nodes(show(),ctx.SupperCards).length,0);
  const buttons=nodes(ctx.TabBar(tabOptions),'button');
  assert.equal(buttons.length,6);
  assert.equal(buttons[0].props['aria-pressed'],true);
  assert.equal(buttons[1].children[0].children[0].type().type,'svg');
  buttons[1].props.onClick();
  assert.equal(nodes(show(),ctx.NextJourney).length,1);
  assert.deepEqual(nodes(show(),ctx.SupperCards).map(n=>n.props.dinner.date),week.dayDates);
  buttons[4].props.onClick();
  nodes(show(),'button').find(b=>b.children.includes('See meals at home')).props.onClick();
  assert.equal(index,2);
  assert.equal(nodes(show(),ctx.DinnerCard).length,week.weekendMeals.length);
  index=0;
  assert.equal(nodes(show(prior),ctx.SupperCards).length,7);
  assert.equal(nodes(show(prior),ctx.TonightsSupper).length,0);
});
test('midnight, resuming a background tab and leaving the page update or clean up the date timer',()=>{
  let now=new Date(2026,11,31,23,59,59,990).getTime(),date,timer;
  const events={};
  const listeners={addEventListener:(key,fn)=>events[key]=fn,removeEventListener:key=>delete events[key]};
  ctx.window=ctx.document=listeners;
  ctx.Date=class extends Date{constructor(...args){super(...(args.length?args:[now]));}};
  ctx.setTimeout=(fn,ms)=>timer={fn,ms};
  ctx.clearTimeout=()=>{timer=null;};
  ctx.useState=init=>[init(),value=>date=value];
  let cleanup;
  ctx.useEffect=f=>cleanup=f();
  ctx.useSupperDate();
  assert.equal(date,'2026-12-31');
  assert(timer.ms>0&&timer.ms<1000);
  now+=timer.ms;timer.fn();
  assert.equal(date,'2027-01-01');
  now+=86400000;events.visibilitychange();
  assert.equal(date,'2027-01-02');
  now+=86400000;events.focus();
  assert.equal(date,'2027-01-03');
  cleanup();
  assert.equal(timer,null);assert.deepEqual(events,{});
});
