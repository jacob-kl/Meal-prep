const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const week=JSON.parse(fs.readFileSync(path.join(root,'weeks/2026-W50/week.json'),'utf8'));
const ctx={};vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(root,'js/mealChoices.js'),'utf8'),ctx);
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
assert.equal(scaled.find(i=>i.foodKey==='chicken').quantity,900);
assert.match(ctx.scaledLunchSteps(week.jakeLunch,3)[0],/900 g chicken/);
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
assert.equal(ctx.nutritionForWeekDay(week,'jake',3,{},false).complete,false);
const allSoups=week.weekendMeals.filter(m=>m.servings);
assert.equal(allSoups.length,2);
for(const soup of allSoups)assert.equal(soup.servings.jake+soup.servings.laine,soup.servings.batch);
console.log('Passed choice depletion, duplicate handling, scaling, schedule, ingredient rules, budget, units and nutrition completeness checks.');
