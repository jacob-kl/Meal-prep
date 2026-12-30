import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import vm from 'node:vm';
import ts from 'typescript';
import assert from 'node:assert/strict';
import test from 'node:test';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
const guide=createRequire(import.meta.url)('../scripts/market-data.cjs')();
const ctx={React:{createContext:()=>({})},createContext:()=>({}),TABLE_GUIDE:guide,localStorage:{getItem:()=>null}};
vm.createContext(ctx);
for(const f of ['Preferences','servings','mealChoices','Household','shoppingEstimate','ShoppingSync','Journey','Market','Swaps','Calendar','CookingMethods','Cook','Taste','Budget']){
  vm.runInContext(ts.transpile(read('src/'+f+'.js'),{jsx:ts.JsxEmit.React,target:ts.ScriptTarget.ES2020},f+'.jsx'),ctx);
}
const raw=JSON.parse(read('weeks/2026-W53/week.json')),db=JSON.parse(read('data/nutrition.json'));
const snapshot=JSON.stringify(raw);
const home=(rows={},portions={})=>({raw,rows,portions,db,current:ctx.projectMenu(raw,portions,rows,db)});
const add=(rows,r)=>({...rows,[r.id]:r});
const edit=(rows,slot,action,to='',note='')=>add(rows,ctx.editCalendar(raw,rows,slot,action,to,note));
const base=home().current;
const [mon,tue,wed,thu,fri,sat,sun]=raw.dinners;
const dessert=fri.desserts[0];
const all=vm.runInContext('calendarMeals',ctx);
const near=(n,expected)=>assert(Math.abs(n-expected)<1e-5,n+' vs '+expected);
function reconcile(w){
  const qty={};
  const recipes=[...all(w),w.jakeLunch,...w.jakePlannedExtras];
  for(const m of recipes)for(const i of m?.ingredients||[]){
    qty[i.foodKey]=(qty[i.foodKey]||0)+i.displayQuantity*(m.days?.length||1);
  }
  assert.equal(Object.keys(qty).length,w.shoppingItems.length);
  for(const item of w.shoppingItems){
    assert(item.recipeQuantity>0&&item.uses.length,item.id);
    near(item.recipeQuantity,qty[item.id]);
  }
  for(const p of ['jake','laine'])for(const day of w.nutritionDays[p]){
    near(day.plannedCalories,day.meals.reduce((s,m)=>s+m.macros.cal,0));
  }
  assert.equal(JSON.stringify(raw),snapshot);
}
test('exchanging meals preserves calendar guests, dessert, prep, both nutrition ledgers and buy tags',()=>{
  const rows=edit({},tue.id,'move',fri.id);
  const w=home(rows).current;
  assert.equal(w.dinners[4].name,tue.name);
  assert.equal(w.dinners[4].guests,2);assert.equal(w.dinners[1].guests,0);
  assert.equal(w.dinners[4].date,fri.date);
  assert.equal(w.dinners[4].desserts[0].id,dessert.id);
  assert.match(w.prepPlan.join(' '),/Fri Jan 1 · Dinner • Thaw frozen cod/);
  assert.doesNotMatch(w.prepPlan.join(' '),/Thaw Tuesday/);
  assert.equal(w.shoppingItems.find(i=>i.id==='cod').uses.join(),'Fri dinner');
  for(const p of ['laine','jake'])near(w.nutritionDays[p][4].plannedCalories,raw.nutritionDays[p][4].plannedCalories-fri[p].cal+tue[p].cal);
  reconcile(w);
  const changed=ctx.cardChoice(w.dinners[4],'salmon');
  const after=home(add(rows,changed),{[fri.guestPlan.key]:{count:1}}).current;
  assert.equal(after.dinners[4].guests,1);
  assert.equal(after.dinners[4].swap.selected,'salmon');
  assert.equal(after.shoppingItems.find(i=>i.id==='salmon').uses.join(),'Fri dinner');
  reconcile(after);
  const original=home(edit(rows,mon.id,'reset')).current;
  assert.equal(original.budget.packageCart,230.66);assert.equal(original.dinners[4].name,fri.name);
});
test('each shared slot can be omitted and restored, and every same-kind exchange reconciles',()=>{
  for(const source of all(raw)){
    const rows=edit({},source.id,'leftovers','','Pork loin');
    const w=home(rows).current;
    const meal=all(w).find(m=>m.slotId===source.id);
    assert(meal.unplanned);assert.equal(meal.note,'Pork loin');
    assert.equal(ctx.dayProtein(w,meal).complete,false);
    reconcile(w);assert.equal(home(edit(rows,source.id,'cook')).current.budget.packageCart,230.66);
    for(const target of all(raw).filter(t=>t.recipeCategory===source.recipeCategory&&t.date>source.date)){
      const next=home(edit({},source.id,'move',target.id)).current;
      assert.equal(all(next).find(m=>m.id===target.id).date,source.date);
      reconcile(next);
    }
  }
});
test('off-menu Friday with dessert excluded preserves Saturday guests without charging for Friday',()=>{
  const rows=edit(edit({},fri.id,'out'),dessert.id,'skip');
  const w=home(rows).current;
  assert.equal(w.dinners[5].guests,2);
  assert.equal(w.nutritionDays.jake[4].meals.length,2);
  assert.doesNotMatch(w.prepPlan.join(' '),/chocolate|ganache/);
  assert.equal(ctx.visitSummary(w.visit),'2 from Sat breakfast to Sun dinner');
  const moved=home(edit(rows,tue.id,'move',fri.id)).current;
  assert.equal(moved.dinners[1].mode,'out');assert.equal(moved.dinners[4].name,tue.name);
  reconcile(w);reconcile(moved);
});
test('all three packed days adjust the one work batch, including removal of the final lunch',()=>{
  let rows={};
  for(let d=0;d<3;d++){
    rows=edit(rows,'packed-'+d,'out');
    const w=home(rows).current;
    near(w.shoppingItems.find(i=>i.id==='loin')?.recipeQuantity||0,400*(2-d)/3);
    assert.equal(w.jakeLunch?.batchDays||0,2-d);
    assert(!w.nutritionDays.jake[d].meals.some(m=>m.id===raw.jakeLunch.id));
    assert.equal(w.nutritionDays.laine[d].meals.length,1);
    reconcile(w);
  }
  assert.doesNotMatch(home(rows).current.prepPlan.join(' '),/raw loin/);
  const back=home(edit(rows,'packed-1','cook')).current;
  assert.equal(back.jakeLunch.batchDays,1);reconcile(back);
});
test('checked cod remains available for carryover after eating out and never returns to the shopping list',()=>{
  const cod=base.shoppingItems.find(i=>i.id==='cod');
  const mark=ctx.provisionState(cod,false).mark;
  const buy=ctx.purchase(raw.id,cod,mark);
  const h=home(edit(add({},buy),tue.id,'out'));
  assert(!h.current.shoppingItems.some(i=>i.id==='cod'));
  const extra=ctx.releasedPurchases(raw,h.current,h.rows);
  assert.equal(extra.length,1);assert.equal(extra[0].recipeQuantity,0);
  const {checks}=ctx.shoppingSnapshot({...h.current,shoppingItems:extra},h.rows);
  assert.equal(ctx.provisionState(extra[0],checks.cod).covered,mark.covered);
  assert(ctx.budgetBaseline(h).committed>0);
});
test('package search finds the non-additive savings frontier and honors guest changes and checked purchases',()=>{
  const current=home();
  const result=ctx.searchBaskets(current,200);
  // Six Dijon combinations now include lamb with either of the two sides.
  const combinations=all(current.current).reduce((n,m)=>n*(1+(m.swap?.options.length||0)),1);
  assert.equal(combinations,2304);
  assert.equal(result.count,combinations);assert.equal(result.best,207.16);assert.equal(result.cut,false);
  assert.equal(result.chosen.length,7);
  assert.equal(result.alternatives.find(x=>x.options.length===3).total,211.66);
  for(const cap of [200,210,215,225,235]){
    const opt=ctx.searchBaskets(current,cap);
    const next=ctx.budgetTrial(current,opt.chosen.map(x=>x.change));
    near(next.budget.packageCart,opt.best);reconcile(next);
    if(cap===235)assert.equal(opt.chosen.length,0);
  }
  const shrimp=base.shoppingItems.find(i=>i.id==='shrimp');
  const purchase=ctx.purchase(raw.id,shrimp,ctx.provisionState(shrimp,false).mark);
  const h=home(edit(add({},purchase),mon.id,'move',fri.id),{[sun.guestPlan.key]:{count:3}});
  const best=ctx.searchBaskets(h,20);
  const trial=ctx.budgetTrial(h,best.chosen.map(x=>x.change));
  const left=ctx.provisionSummary(trial,ctx.shoppingSnapshot(trial,h.rows).checks).estimate.remaining;
  near(best.best,left+ctx.budgetBaseline(h).committed);
});
test('cooking mode offers only actual durations and keeps raw ingredient quantities',()=>{
  assert.equal(ctx.recipeTimers('425°F · 145°F · 200 g · 3 pieces').length,0);
  assert.equal(Array.from(ctx.recipeTimers('Sear 10–14 minutes. Rest for 30 seconds. Chill for 2 hours.'),t=>t.seconds).join(','),'600,30,7200');
  assert(ctx.ingredientsAtStep(base.dinners[1],base.dinners[1].steps[0]).some(i=>i.foodKey==='cod'));
  for(const m of all(base))assert.doesNotMatch(m.serving.instructions,/weigh/i);
});
test('saved notes include substitutions, repeat preference and independent kitchen identities',()=>{
  const m=base.dinners[1],change=ctx.cardChoice(m,'ribeye');
  const steak=home(add({},change)).current.dinners[1];
  const f={result:'changed',notes:'Extra garlic',repeat:'yes',minutes:'24',reheat:'yes'};
  const j=ctx.cookingRecord(raw.id,steak,'Jake',f),l=ctx.cookingRecord(raw.id,steak,'Laine',{...f,repeat:'no'});
  assert.notEqual(j.id,l.id);assert.equal(j.option,'ribeye');assert.equal(j.source,tue.name);
  const replay=ctx.savedDish(j,[raw],db);
  assert.equal(replay.name,steak.name);
  assert.deepEqual(replay.steps,steak.steps);
  assert.equal(replay.yieldCount,steak.yieldCount);
  const rows=add(add({},j),l);
  const dish={obj:steak,name:steak.name,weeksAgo:5,themes:['Beef']};
  assert(!ctx.rankDishes([dish],rows,[],'Together')[0].suggest);
  const personal=ctx.rankDishes([dish],rows,[],'Jake')[0];
  assert(personal.suggest&&personal.reheats&&!personal.both);
  assert(!ctx.rankDishes([{...dish,weeksAgo:0}],rows,[],'Jake')[0].suggest);
});
test('Provisions offers budget comparisons in the regular planner without a preview label',()=>{
  const ui={
    React:{createElement:(type,props,...children)=>({type,props,children})},
    useState:first=>[typeof first==='function'?first():first,()=>{}],
    useEffect:()=>{},useContext:()=>home(),HouseholdContext:{},
    ReceiptPanel:()=>null,SharedListStatus:()=>null,MarketLedger:()=>null,
    fbRead:(_,initial)=>initial,shoppingSnapshot:ctx.shoppingSnapshot,
    provisionSummary:ctx.provisionSummary,isReview:false
  };
  const source=read('src/Budget.js')+'\n'+read('src/ShireWeek.js');
  vm.runInNewContext(ts.transpile(source,{jsx:ts.JsxEmit.React,target:ts.ScriptTarget.ES2020},'planner.jsx'),ui);
  const view=ui.ShireShopping({week:base});
  assert.ok(view.children.some(node=>node?.type===ui.BudgetPanel));
  const panel=ui.BudgetPanel();
  assert.equal(panel.type,'details');
  const summary=panel.children.find(n=>n.type==='summary');
  assert.match(JSON.stringify(summary),/Try a grocery budget/);
  assert.doesNotMatch(JSON.stringify(summary),/Preview/);
});

test('equipment choices preserve the original and all shopping, portion and nutrition data across swaps',()=>{
  const supported=[...raw.dinners,raw.weekendMeals.find(m=>m.id==='2027-01-02-lunch')];
  for(const source of supported){
    for(const swap of [null,...ctx.swapChoices(source)]){
      const recipe=swap?ctx.substituteMeal(source,swap,db):source;
      for(const guests of [0,2,12]){
        const meal=ctx.scaleForTable(recipe,guests),snapshot=JSON.stringify(meal);
        const methods=ctx.recipeMethods(meal);
        assert.equal(methods[0]?.steps,meal.steps,recipe.name);
        assert.equal(methods[0].timing,meal.timing);
        assert(methods.some(m=>m.id==='air'),recipe.name);
        for(const {id,parallel} of methods.slice(1)){
          for(const zones of parallel?[true,false]:[false]){
            const choice=ctx.mealWithMethod({...meal,methods},{id,parallel:zones});
            assert.notDeepEqual(choice.steps,meal.steps);
            assert(choice.timing.totalMinutes>=choice.timing.workingMinutes);
            assert.equal(choice.timing.advancePrep,meal.timing.advancePrep);
            assert.doesNotMatch(choice.steps.join(' '),/undefined|NaN|[{}]|\boven\b|\bbroil\b/i);
            for(const key of ['ingredients','serving','jake','laine','foodQuantities','yieldCount'])assert.equal(choice[key],meal[key]);
          }
        }
        assert.equal(JSON.stringify(meal),snapshot);
      }
    }
  }
  assert.equal(ctx.recipeMethods(ctx.scaleForTable({...tue,id:'unknown'},0)).length,0);
  assert.equal(ctx.recipeMethods({unplanned:true}).length,0);
  reconcile(base);
});
test('a moved cod recipe uses its new guest count and the right vegetable, fish and recheck timers',()=>{
  const dinner=home(edit({},tue.id,'move',fri.id)).current.dinners[4];
  const methods=ctx.recipeMethods(dinner),meal={...dinner,methods};
  const single=ctx.mealWithMethod(meal,{id:'air'}),dual=ctx.mealWithMethod(meal,{id:'air',parallel:true});
  assert.equal(dual.yieldCount,4);
  near(dinner.ingredients.find(i=>i.foodKey==='cod').displayQuantity,1050);
  assert.match(dual.steps[0],/1050 g thawed cod/);
  assert.equal(dual.timing.totalMinutes,26);
  assert.equal(single.timing.totalMinutes,39);
  assert.equal(ctx.recipeTimers(dual.steps[2])[0].seconds,600);
  for(const step of [dual.steps[3],single.steps[2]]){
    assert.match(step,/400°F.*12–16 minutes.*145°F/);
    assert.deepEqual(Array.from(ctx.recipeTimers(step),t=>t.seconds),[720,120]);
  }
  assert.equal(ctx.mealWithMethod(meal,{id:'unknown'}).steps,dinner.steps);
  assert.equal(ctx.mealWithMethod(meal,{id:'pan',parallel:true}).parallel,false);
  assert.equal(ctx.timerSnapshot(dual).parallel,true);
  assert.equal(ctx.timerSnapshot(dual).methodName,'Air fryer');
  const version=vm.runInContext('cookVersion',ctx);
  assert.equal(version(ctx.timerSnapshot(dual)),version(dual));
  assert.notEqual(version(single),version(dual));
});
test('downloaded recipes can opt into scaled methods while malformed and unmatched variants stay hidden',()=>{
  const option={id:'air',label:'Air fryer',detail:'Cook the cod separately.',method:['Pat {cod} g cod dry.'],workingMinutes:12,totalMinutes:25};
  const config={original:'Oven',options:[option,option,{...option,id:'grill',label:'Grill',method:['Use {missing} g.']}]};
  const recipe={...tue,id:'future',guestPlan:{...tue.guestPlan,devices:{base:config}}};
  const methods=ctx.recipeMethods(ctx.scaleForTable(recipe,0));
  assert.equal(methods.length,2);
  assert.equal(methods[1].steps[0],'Pat 450 g cod dry.');
  assert.equal(ctx.recipeMethods(ctx.scaleForTable({...recipe,swap:{selected:'salmon'}},0)).length,0);
  assert.equal(ctx.recipeMethods(ctx.scaleForTable(recipe,3))[1].steps[0],'Pat 1350 g cod dry.');
  config.options=[{...option,workingMinutes:35},null];
  assert.equal(ctx.recipeMethods(ctx.scaleForTable(recipe,0)).length,0);
});
