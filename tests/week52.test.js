const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');const w=JSON.parse(fs.readFileSync(path.join(root,'weeks/2026-W52/week.json'),'utf8'));
const c={};vm.createContext(c);vm.runInContext(fs.readFileSync(path.join(root,'src/mealChoices.js'),'utf8'),c);
assert.deepEqual(w.laineChoiceDays,[0,1,2]);assert.deepEqual(w.laineSharedDays,[3,5,6]);assert.deepEqual(w.jakeLunchDays,[0,1,2]);assert.deepEqual(w.unplannedDays,[4]);
assert.equal(w.dinners.filter(d=>!d.unplanned).length,6);assert.equal(w.dinners[4].ingredients,undefined);assert.equal(w.dinners[4].unplanned,true);assert.equal(w.dinners[3].desserts.length,1);assert.match(w.dinners[3].desserts[0].name,/Vanilla-butter almond shortbread/);assert.equal(w.weekendMeals.length,6);assert.ok(!w.weekendMeals.some(m=>m.day.startsWith('Friday')));assert.equal(w.weekendMeals.filter(m=>m.recipeCategory==='Lunch'&&m.servings.batch===2).length,3);
let picks={};for(let day=0;day<3;day++)for(const slot of w.laineChoices){let opts=c.availableWeekChoices(w,picks,day,slot.id);assert.equal(opts.length,3-day);picks=c.assignWeekPick(w,picks,day,slot.id,opts[0].id);}
assert.equal(c.assignWeekPick(w,picks,4,'breakfast','B1')[4],undefined);for(const p of ['jake','laine'])for(const sample of [false,true]){let day=c.nutritionForWeekDay(w,p,4,{},sample);assert.equal(day.unplanned,true);assert.equal(day.meals.length,0);}
assert.equal(c.nutritionForWeekDay(w,'laine',0,{},false).complete,false);assert.equal(c.nutritionForWeekDay(w,'laine',0,picks,false).complete,true);
assert.equal(c.nutritionForWeekDay(w,'jake',3,{},false).meals.length,4);assert.equal(c.nutritionForWeekDay(w,'laine',3,{},false).meals.length,4);
assert.ok(Math.abs(w.shoppingItems.reduce((n,i)=>n+i.allowance,0)-186.50)<1e-8);assert.equal(w.budget.workingEstimate,206.5);assert.equal(w.budget.fullRestockEstimate,272.5);
const q=c.scaledLunchIngredients(w.jakeLunch,1);assert.equal(q.find(i=>i.foodKey==='loin').displayQuantity,233.33);assert.equal(q.find(i=>i.foodKey==='bacon').displayQuantity,15);assert.equal(q.find(i=>i.foodKey==='butter').displayQuantity,.25);assert.match(c.scaledLunchSteps(w.jakeLunch,1)[0],/0.67 tsp smoked paprika/);assert.ok(c.scaledLunchSteps(w.jakeLunch,3).every(x=>!x.includes('{')));
const active=w.dinners.filter(d=>!d.unplanned);const dessert=w.dinners[3].desserts[0];const all=[...active,...w.weekendMeals,dessert,...w.laineChoices.flatMap(s=>s.options),...w.jakePlannedExtras,w.jakeLunch];const needs={};for(const m of all){for(const i of m.ingredients){assert.ok(!/cinnamon/i.test(i.itemName));needs[i.foodKey]=(needs[i.foodKey]||0)+i.displayQuantity*(m===w.jakePlannedExtras[0]?3:1);}}
for(const i of w.shoppingItems)assert.ok(Math.abs(needs[i.id]-i.recipeQuantity)<1e-7,i.id);assert.equal(Object.keys(needs).length,w.shoppingItems.length);
for(const meal of all){
  assert.ok(meal.photo.alt.includes(meal.name));
  assert.ok(fs.statSync(path.join(root,meal.photo.src)).size>0);
}
const db=JSON.parse(fs.readFileSync(path.join(root,'data/nutrition.json'),'utf8'));for(const m of all)for(const i of m.ingredients)assert.ok(db[i.nutritionKey],i.nutritionKey);
const offline=fs.readFileSync(path.join(root,'offline.html'),'utf8');let data=JSON.parse(offline.split('window.MEAL_PLAN_DATA=')[1].split(';</script>')[0]);assert.ok(data.weeks.length>=24);assert.deepEqual(data.weeks.find(x=>x.id===w.id),JSON.parse(JSON.stringify(w),(k,v)=>k==='photo'?undefined:v));assert.ok(data.preferences.feedback.length);
console.log('Week 52: passed holiday schedule, cinnamon-free recipe ingredients, choice depletion, shopping and portion sums, budget, nutrition, and offline snapshot tests.');
assert.equal(w.jakeLunch.batchQuantities.loin,700);
assert.equal(w.jakeLunch.batchQuantities.bacon,45);
assert.ok(!w.jakeLunch.ingredients.some(i=>i.foodKey==='thigh'));
const lunchCalories=w.jakeLunch.ingredients.reduce((sum,i)=>sum+i.quantity*db[i.nutritionKey].cal/db[i.nutritionKey].serving_qty,0)/3;
assert.ok(Math.abs(w.jakeLunch.macros.cal-lunchCalories)<1e-5);
for(const day of w.jakeLunchDays){
  const row=w.nutritionDays.jake[day];
  assert.deepEqual(row.meals.find(m=>m.id===w.jakeLunch.id).macros,w.jakeLunch.macros);
  assert.ok(Math.abs(row.plannedCalories-row.meals.reduce((sum,m)=>sum+m.macros.cal,0))<1e-5);
}
assert.deepEqual(Object.values(w.shopping).flat(),w.shoppingItems);
