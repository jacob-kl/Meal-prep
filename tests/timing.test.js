const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const week = require('../weeks/2026-W52/week.json');
const custard = require('../weeks/2026-W51/week.json').dinners[3].desserts[0];

test('Week 52 estimates cover every recipe including duplicate snack cards', () => {
  const recipes = [...week.dinners.filter(d => !d.unplanned), ...week.weekendMeals,
    ...week.dinners.flatMap(d => d.desserts || []), week.jakeLunch,
    ...week.laineChoices.flatMap(s => s.options), ...week.extras, ...week.jakePlannedExtras];
  for (const recipe of recipes) {
    const {workingMinutes, totalMinutes} = recipe.timing;
    assert.ok(Number.isInteger(workingMinutes) && workingMinutes > 0, recipe.name);
    assert.ok(Number.isInteger(totalMinutes) && totalMinutes >= workingMinutes, recipe.name);
  }
  assert.equal(week.dinners[4].timing, undefined);
  assert.match(week.dinners[3].desserts[0].timing.advancePrep, /cool/);
});

test('timing renders durations and advance notice, and skips legacy data', () => {
  const source = fs.readFileSync(require.resolve('../src/components.js'), 'utf8');
  const js = ts.transpile(source, {jsx:ts.JsxEmit.React, target:ts.ScriptTarget.ES2020}, 'components.jsx');
  const context = {getT:()=>({}), useDark:()=>false,
    React:{createElement:(_tag,_props,...children)=>children.join('')}};
  vm.runInNewContext(js, context);
  const render = recipe => context.RecipeTiming({recipe});
  assert.equal(render({}), null);
  assert.equal(render({timing:{workingMinutes:10}}), null);
  assert.match(render(custard), /Working 20 minTotal 3 hr 15 minPlan ahead.*Chill at least 2 hours/);
  assert.match(render(week.jakeLunch), /Working 35 minTotal 50 minFor 3 portions/);
  assert.doesNotMatch(render(week.jakeLunch), /Plan ahead/);
});
