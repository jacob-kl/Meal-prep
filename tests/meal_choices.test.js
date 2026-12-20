const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const week=JSON.parse(fs.readFileSync(path.join(root,'weeks/2026-W50/week.json'),'utf8'));
const ctx={};vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(root,'src/mealChoices.js'),'utf8'),ctx);
let picks={};
for(let day=0;day<5;day++){
  for(const slot of week.laineChoices){
    const options=ctx.availableWeekChoices(week,picks,day,slot.id);
    assert.equal(options.length,5-day);
    picks=ctx.assignWeekPick(week,picks,day,slot.id,options[0].id);
  }
}
// An earlier selection may move a future pick; it must not leave duplicates.
picks=ctx.assignWeekPick(week,picks,0,'breakfast','B5');
assert.equal(picks[0].breakfast,'B5');assert.equal(picks[4]?.breakfast,undefined);
const before=JSON.stringify(picks);
assert.equal(JSON.stringify(ctx.assignWeekPick(week,picks,1,'breakfast','B5')),before);
assert.equal(JSON.stringify(ctx.assignWeekPick(week,picks,1,'breakfast','invalid')),before);
const corrupt=ctx.normalizeWeekPicks(week,{0:{breakfast:'B1'},1:{breakfast:'B1'},2:{breakfast:'bogus'}});
assert.equal(corrupt[0].breakfast,'B1');assert.equal(corrupt[1],undefined);assert.equal(corrupt[2],undefined);
// Scaling changes food and seasonings, never safe cooking temperatures.
const scaled=ctx.scaledLunchIngredients(week.jakeLunch,3);
assert.equal(scaled.find(i=>i.foodKey==='chicken').quantity,1050);
assert.match(ctx.scaledLunchSteps(week.jakeLunch,3)[0],/1050 g chicken/);
assert.match(ctx.scaledLunchSteps(week.jakeLunch,3)[0],/165°F/);
assert.ok(!week.jakeLunch.ingredients.some(i=>i.foodKey==='cauli'));
assert.deepEqual(week.jakeLunchDays,[0,1,2,4]);assert.equal(week.jakeLunch.batchDays,4);
assert.ok(week.dinners[4].desserts[0].name.includes('Chocolate'));
assert.ok(week.dinners[5].ingredients.some(i=>i.foodKey==='cauli'));
for(const slot of week.laineChoices)for(const m of slot.options){
 assert.ok(!m.ingredients.some(i=>['chicken','pork','bacon'].includes(i.foodKey)),m.name);
}
assert.equal(week.budget.packageCart,week.shoppingItems.reduce((n,i)=>n+i.allowance,0));
assert.equal(week.budget.workingEstimate,week.budget.packageCart+week.budget.buffer);
for(const item of week.shoppingItems){assert.match(item.display,/\d+(?:\.\d+)? g \(\d+\.\d+ lbs\)/);assert.ok(Math.abs(item.lbs-item.grams/453.59237)<1e-8);}
// Missing picks must not silently become complete nutrition days.
assert.equal(ctx.nutritionForWeekDay(week,'laine',0,{},false).complete,false);
assert.equal(ctx.nutritionForWeekDay(week,'laine',0,{},false).missingChoices,4);
assert.equal(ctx.nutritionForWeekDay(week,'laine',0,week.samplePicks,false).complete,true);
assert.equal(ctx.nutritionForWeekDay(week,'jake',3,{},false).complete,true);
assert.equal(ctx.nutritionForWeekDay(week,'jake',3,{},false).total.macrosPartial,true);
assert.equal(ctx.formatButterTablespoons(14),'1 tbsp');
assert.equal(ctx.formatButterTablespoons(7),'1/2 tbsp');
assert.match(ctx.scaledLunchIngredients(week.jakeLunch,3).find(i=>i.foodKey==='butter').item,/3 tbsp/);
const allSoups=week.weekendMeals.filter(m=>m.servings);
assert.equal(allSoups.length,2);
for(const soup of allSoups)assert.equal(soup.servings.jake+soup.servings.laine,soup.servings.batch);
console.log('Passed choice depletion, duplicate handling, scaling, schedule, ingredient rules, budget, units and nutrition completeness checks.');

for(let day=0;day<7;day++){
 const row=ctx.nutritionForWeekDay(week,'jake',day,{},false);
 assert.ok(row.total.cal>=1750&&row.total.cal<=1850,day+': '+row.total.cal);
 assert.ok(!row.meals.some(m=>m.id==='w50-shake'));
 const supper=week.dinners[day].jake.cal+(week.dinners[day].desserts||[]).reduce((n,m)=>n+m.jake.cal,0);
 assert.ok(supper<=950,day+': supper '+supper);
 for(const m of row.meals)assert.ok(m.macros.cal<=950,m.name);
}
for(const day of [5,6]){
 const meals=week.nutritionDays.laine[day].meals;
 assert.equal(meals.length,3);assert.ok(Math.abs(meals.reduce((n,m)=>n+m.macros.cal,0)-1200)<25);
}
assert.equal(week.weekendMiniMeals.length,0);
for(const item of week.shoppingItems)assert.ok(item.uses.length>0,item.id);
const future={...week,laineChoiceDays:[0,1,2,3],laineSharedDays:[4,5,6]};
assert.equal(ctx.assignWeekPick(future,{},4,'breakfast','B1')[4],undefined);
console.log('Passed daily calorie range, 950-calorie meal ceiling, three-meal weekend, butter units, use labels and Friday-off choice rules.');

assert.match(week.dinners[2].name,/Ribeye/);
assert.ok(!week.shoppingItems.some(i=>i.id==='salmon'));
assert.equal(week.shoppingItems.find(i=>i.id==='ribeye').grams,335);
assert.equal(week.shoppingItems.find(i=>i.id==='ribeye').onHand,true);
assert.equal(week.shoppingItems.find(i=>i.id==='cream').onHand,true);
assert.equal(week.shoppingItems.find(i=>i.id==='broth').onHand,true);
assert.equal(week.dinners[2].foodQuantities.jake.beans,140);
assert.equal(week.dinners[2].foodQuantities.laine.beans,70);
assert.equal(week.budget.actualCheckout,208.90);
assert.ok(!week.dinners.some(m=>m.ingredients.some(i=>i.foodKey==='salmon')));
assert.ok(!week.nutritionDays.jake[2].meals.some(m=>/salmon/i.test(m.name)));
assert.ok(!week.nutritionDays.laine[2].meals.some(m=>/salmon/i.test(m.name)));
console.log('Passed ribeye substitution, pantry-only sauce, preserved green beans and receipt-state checks.');
