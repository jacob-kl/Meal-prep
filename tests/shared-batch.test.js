const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const week = require('../weeks/2026-W52/week.json');
const shared = [...week.dinners.filter(d => !d.unplanned),
  ...week.dinners.flatMap(d => d.desserts || []), ...week.weekendMeals];

test('shared ingredients show batch measures and retain individual nutrition quantities', () => {
  assert.equal(shared.length, 13);
  for (const meal of shared) {
    assert.ok(meal.serving.instructions, meal.name);
    assert.doesNotMatch(meal.steps.join(' '), /Jake|Laine|separated by portion|each portion|divide in two/i);
    for (const ing of meal.ingredients) {
      assert.doesNotMatch(ing.item, /Jake|Laine/);
      const {jake,laine} = ing.personQuantities;
      assert.ok(Math.abs(jake + laine - ing.quantity) < 1e-6);
      const [amount, unit] = ing.item.split(' — ')[1].split(/ (?=[a-z])/);
      const total = amount.split(' ').reduce((sum, part) => {
        const [n,d=1] = part.split('/');
        return sum + n/d;
      }, 0);
      assert.equal(total, ing.displayQuantity);
      assert.ok(unit === ing.displayUnit || unit === ing.displayUnit+'s');
    }
  }
  for (const soup of week.weekendMeals.filter(m => m.recipeCategory === 'Lunch')) {
    assert.equal(soup.serving.jakePercent, Math.round(100*soup.jake.cal/(soup.jake.cal+soup.laine.cal)));
  }
});

test('open dinner cards show timing, one method and serving guidance, with legacy fallback', () => {
  const context = {getT:()=>({}), useDark:()=>false, useState:()=>[true],
    useSubs:()=>({subs:{}}), React:{createElement(tag, props, ...children) {
      return typeof tag === 'function' ? tag({...props,children}) : children.flat(Infinity).join('');
    }}};
  vm.createContext(context);
  for (const file of ['mealChoices','servings','components']) {
    const source = fs.readFileSync(require.resolve('../src/'+file+'.js'), 'utf8');
    vm.runInContext(ts.transpile(source, {jsx:ts.JsxEmit.React, target:ts.ScriptTarget.ES2020}, file+'.jsx'), context);
  }
  context.MealRating = () => '';
  context.Favorite = () => '';
  const card = dinner => context.DinnerCard({dinner,week});
  const pork = card(week.dinners[0]);
  assert.match(pork, /Working.*Total.*Ingredients for two.*420 g.*Method.*three equal 140 g chops.*Serving.*Approximate.*Jake two chops and Laine one/);
  const soup = card(week.weekendMeals[1]);
  assert.match(soup, /Cream cheese — 30 g.*Serving.*Jake 59% · Laine 41%/);
  const legacy = card(require('../weeks/2026-W51/week.json').dinners[0]);
  assert.doesNotMatch(legacy, /Approximate portions|Ingredients for two/);
  assert.match(legacy, /Jake .*Laine /);
});
