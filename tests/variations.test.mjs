import {readFileSync,existsSync} from 'node:fs';
import {createRequire} from 'node:module';
import vm from 'node:vm';
import ts from 'typescript';
import assert from 'node:assert/strict';
import test from 'node:test';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
const require=createRequire(import.meta.url);
const guide=require('../scripts/market-data.cjs')();
const ctx={React:{createContext:()=>({})},createContext:()=>({}),TABLE_GUIDE:guide,localStorage:{getItem:()=>null}};
vm.createContext(ctx);
for(const f of ['Preferences','servings','mealChoices','Household','shoppingEstimate','ShoppingSync','Journey','Market','Swaps']){
  vm.runInContext(ts.transpile(read('src/'+f+'.js'),{jsx:ts.JsxEmit.React,target:ts.ScriptTarget.ES2020},f+'.jsx'),ctx);
}
const get=key=>vm.runInContext(key,ctx);
const week=['weeks/2026-W53/week.json','.meal-planner/2026-W53/week.json'].find(f=>existsSync(new URL('../'+f,import.meta.url)));
const db=JSON.parse(read('data/nutrition.json')),raw=week&&JSON.parse(read(week));
const menu=(rows={},guests={})=>ctx.projectMenu(raw,guests,rows,db);
const snapshot=JSON.stringify(raw);
const plate=get('findPlate');
const near=(a,b,eps=1e-6)=>assert.ok(Math.abs(a-b)<eps,a+' differs from '+b);
test('ISO rollover, author-specific questionnaires and a single visitor meal',()=>{
  assert.equal(ctx.journeyWeek('2027-01-03').id,'2026-W53');
  assert.equal(ctx.journeyWeek('2027-01-04').id,'2027-W01');
  assert.equal(ctx.journeyWeek('2027-01-10').first,'2027-01-04');
  assert.equal(ctx.journeyWeek('2027-01-10').last,'2027-01-10');
  assert.equal(ctx.journeyWeek('2027-01-11').id,'2027-W02');
  assert.equal(ctx.journeyEdge({start:0,end:5},'start',8).end,8);
  assert.notEqual(get('planKey')('2027-W01','Jake'),get('planKey')('2027-W01','Laine'));
  assert.match(guide.exceptions['2027-W01'].notes,/grilled cabbage steaks/);
});
test('price comparisons use measured quantities, matching products and separate rewards',()=>{
  const item={id:'chicken',itemName:'Thighs',unit:'g',packSpec:{packQty:500,price:5}};
  const row=(w,amount,reward=0)=>({kind:'price',name:'Thighs',unit:'g',id:'price/2026-W'+w+'/chicken',
    size:1000,paid:amount,reward});
  const rows={a:row(50,6,2),b:row(51,10),c:{...row(52,18),unit:'lb'},d:row(53,14,1)};
  const priced=ctx.priceForPlan(item,'2026-W53',rows);
  near(priced.priceInfo.typical,4.5);near(priced.priceInfo.last.paid,7);
  near(priced.packSpec.price,7.5);assert.ok(priced.priceInfo.high);
  assert.equal(ctx.priceForPlan(item,'2026-W51',rows).priceInfo.typical,null);
  assert.equal(ctx.priceForPlan(item,'2026-W52',rows).packSpec.price,4.5);
  assert.ok(guide.trips.length>=6);
  assert.equal(guide.trips.find(x=>x.week==='2026-W49').rewards,25);
  assert.equal(guide.trips.find(x=>x.week==='2026-W51').storeSavings,54.33);
  assert.ok(!guide.prices.some(r=>/thighs/i.test(r.name)&&r.week==='2026-W52'));
  const history=ctx.checkoutHistory({a:{id:'checkout/2026-W52',kind:'checkout',paid:123}});
  assert.deepEqual(Array.from(history.filter(h=>h.week==='2026-W52'),h=>h.paid),[123]);
});
test('each supported variation matches calories before guest scaling and reconciles both cooks and cart',{skip:!raw},()=>{
  const base=menu(),totals={};
  near(base.budget.packageCart,230.66);near(base.budget.baseForTwo,165.78);near(base.budget.guestCost,64.88);
  let count=0;
  for(const m of [...base.dinners,...base.weekendMeals]){
    for(const option of m.swap?.options||[]){
      ++count;
      const row=ctx.cardChoice(m,option.id);totals[row.id]=row;
      const shared={[row.id]:row};
      for(const n of [0,1,2,12]){
        const trial=menu(shared,{[m.guestPlan.key]:{count:n}});
        const meal=plate(trial,m.id);
        assert.equal(meal.guests,n);assert.equal(meal.swap.selected,option.id);
        assert.doesNotMatch(meal.steps.join(' ')+meal.serving.instructions,/undefined|NaN|\{\w+\}/);
        for(const person of ['jake','laine']){
          near(meal[person].cal,m[person].cal,1.5);
          for(const field of ['cal','protein','fat','fiber']){
            const calculated=meal.ingredients.reduce((sum,i)=>sum+i.personQuantities[person]*
              (db[i.nutritionKey][field]||0)/db[i.nutritionKey].serving_qty,0);
            near(calculated,meal[person][field],.001);
          }
          const idx=trial.dayDates.indexOf(meal.date);
          const saved=trial.nutritionDays[person][idx].meals.find(r=>r.id===meal.id);
          assert.equal(saved.name,meal.name);
          near(saved.macros.protein,meal[person].protein);
        }
        for(const i of meal.ingredients){
          near(i.quantity,(n+1)*i.personQuantities.jake+i.personQuantities.laine);
          assert.ok(trial.shoppingItems.some(x=>x.id===i.foodKey));
        }
        near(meal.guestPlan.macros.protein,meal.jake.protein);
        near(trial.budget.packageCart,trial.shoppingItems.reduce((a,i)=>a+i.allowance,0));
        near(trial.budget.baseForTwo+trial.budget.guestCost,trial.budget.packageCart);
        assert.equal(new Set(trial.shoppingItems.map(i=>i.id)).size,trial.shoppingItems.length);
      }
    }
  }
  assert.ok(count>=14);
  const many=menu(totals);
  const needed={};
  for(const meal of [...many.dinners,...many.weekendMeals,...many.dinners.flatMap(m=>m.desserts||[]),many.jakeLunch,...many.jakePlannedExtras])
    for(const i of meal.ingredients)needed[i.foodKey]=(needed[i.foodKey]||0)+i.displayQuantity;
  assert.equal(Object.keys(needed).length,many.shoppingItems.length);
  for(const i of many.shoppingItems)near(i.recipeQuantity,needed[i.id]);
  assert.doesNotMatch(many.prepPlan.join(' '),/Tuesday’s cod|Sunday’s shrimp|chicken and zucchini/);
  assert.equal(JSON.stringify(raw),snapshot);
});
test('switch salmon to ribeye, update target and restore default without drift',{skip:!raw},()=>{
  const first=menu(),cod=first.dinners[1],id=get('swapId')(cod);
  const salmon=menu({[id]:ctx.cardChoice(cod,'salmon')});
  const beef=menu({[id]:ctx.cardChoice(salmon.dinners[1],'ribeye')});
  assert.ok(!beef.shoppingItems.some(i=>i.id==='salmon'||i.id==='cod'));
  assert.match(beef.dinners[1].steps.join(' '),/145°F.*Rest at least 3 minutes/);
  assert.doesNotMatch(beef.dinners[1].steps.join(' '),/cod|fish|salmon/i);
  near(salmon.dinners[1].jake.cal,beef.dinners[1].jake.cal,1);
  const delta=beef.dinners[1].jake.protein-salmon.dinners[1].jake.protein;
  near(delta,-5.7,.1);
  const day=ctx.dayProtein(beef,beef.dinners[1]);
  near(day.protein-ctx.dayProtein(salmon,salmon.dinners[1]).protein,delta);
  near(get('proteinTarget')({})-day.protein,108.7,.1);
  assert.equal(get('proteinTarget')({'protein/Jake':{grams:215}}),215);
  assert.ok(!ctx.dayProtein(beef,beef.dinners[1],'laine').complete);
  const restored=menu({[id]:ctx.cardChoice(beef.dinners[1],'')});
  assert.equal(JSON.stringify(first),JSON.stringify(restored));
  const ideas=ctx.cheaperSwaps({current:first,raw,portions:{},rows:{},db});
  assert.ok(ideas.length>0&&ideas.every(i=>i.saving>0));
});
