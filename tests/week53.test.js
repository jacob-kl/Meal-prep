const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = file => fs.readFileSync(path.resolve(__dirname, '..', file), 'utf8');
const w = JSON.parse(read('weeks/2026-W53/week.json'));

test('Week 53 is registered once and its offline menu is identical to the reviewed week', () => {
  const theme = read('src/theme.js');
  const registry = vm.runInNewContext(theme.match(/const WEEK_REGISTRY = (\[[\s\S]*?\]);/)[1]);
  assert.equal(registry.filter(entry => entry.id === w.id).length, 1);
  assert.equal(registry.find(entry => entry.id === w.id).label, w.label);
  const current = theme.match(/const CURRENT_WEEK_ID = "([^"]+)"/)[1];
  assert.equal(current, registry.at(-1).id);
  assert.ok(current >= w.id);
  const offline = read('offline.html');
  const payload = JSON.parse(offline.split('window.MEAL_PLAN_DATA=')[1].split(';</script>')[0]);
  assert.deepEqual(payload.weeks.filter(x => x.id === w.id), [w]);
  assert.ok(payload.weeks.some(x => x.id === '2026-W52'));
  const bundle = read('assets/app.bundle.js');
  new vm.Script(bundle);
  assert.ok(bundle.includes('const CURRENT_WEEK_ID = "'+current+'"'));
  assert.ok(offline.includes(bundle.trim().replace(/<\/script/gi,'<\\/script')));
  for (const feature of ['function SwapPanel(', 'function NextJourney(', 'function MarketLedger(',
      'function VisitingGuests(', 'function ReceiptPanel(', 'function shoppingSnapshot(']) {
    assert.ok(bundle.includes(feature), feature);
  }
  assert.ok(!bundle.includes('const SHIRE_PREVIEW = true'));
});

test('Week 53 preserves the workdays, shared meals, guests, equal dessert and pricing', () => {
  assert.deepEqual(w.dayDates, ['2026-12-28','2026-12-29','2026-12-30','2026-12-31','2027-01-01','2027-01-02','2027-01-03']);
  assert.deepEqual(w.jakeLunchDays, [0,1,2]);
  assert.equal(w.jakeLunch.batchDays, 3);
  assert.equal(w.jakeLunch.batchQuantities.loin, 400);
  assert.deepEqual(w.laineChoices, []);
  assert.deepEqual(w.laineChoiceDays, []);
  assert.deepEqual(w.laineLeftoverDays, [0,1,2]);
  assert.deepEqual(w.laineSharedDays, [3,4,5,6]);
  assert.deepEqual(w.unplannedDays, []);
  assert.deepEqual(w.unplannedSupperDays, []);
  for (const day of w.nutritionDays.laine.slice(0,3)) {
    assert.equal(day.leftoversExcluded, true);
    assert.deepEqual(day.meals.map(m=>m.id), [day.date+'-dinner']);
  }
  for (const person of ['jake','laine']) {
    for (const day of w.nutritionDays[person]) {
      const calories = day.meals.reduce((sum,m)=>sum+m.macros.cal,0);
      assert.ok(Math.abs(calories-day.plannedCalories)<1e-6, day.date+' '+person);
    }
  }
  const lunches = w.weekendMeals.filter(m=>m.recipeCategory==='Lunch');
  assert.deepEqual(lunches.map(m=>m.date),w.dayDates.slice(3));
  assert.ok(lunches.every(m=>/soup|chowder/i.test(m.name)));
  assert.deepEqual(w.dinners.map(m=>m.guestPlan.defaultCount), [0,0,0,0,2,2,2]);
  assert.deepEqual(lunches.map(m=>m.guestPlan.defaultCount), [0,0,2,2]);
  const dessert=w.dinners[4].desserts[0];
  assert.equal(dessert.guestPlan.defaultCount,2);
  assert.deepEqual(dessert.foodQuantities.jake,dessert.foodQuantities.laine);
  assert.equal(w.shoppingItems.length,41);
  assert.equal(w.budget.packageCart,230.66);
  assert.equal(Math.round(100*(w.budget.packageCart-w.budget.baseForTwo)),6488);
});
