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

test('timing panel keeps both accessible icon labels and optional plan-ahead note together', () => {
  const source=fs.readFileSync(require.resolve('../src/components.js'),'utf8');
  const js=ts.transpile(source,{jsx:ts.JsxEmit.React,target:ts.ScriptTarget.ES2020},'components.jsx');
  const themeContext={React:{createContext:()=>({})}};
  vm.runInNewContext(fs.readFileSync(require.resolve('../src/theme.js'),'utf8'),themeContext);
  let dark=false;
  const context={getT:themeContext.getT,useDark:()=>dark,
    React:{createElement:(tag,props,...children)=>({tag,props:props||{},children})}};
  vm.runInNewContext(js,context);
  const descendants=node=>node&&typeof node==='object'&&node.tag
    ? [node,...node.children.flatMap(descendants)] : [];
  const text=node=>node&&typeof node==='object'&&node.tag
    ?node.children.map(text).join(''):typeof node==='string'||typeof node==='number'?String(node):'';
  for(dark of [false,true]){
    const T=themeContext.getT(dark);
    const panel=context.RecipeTiming({recipe:custard});
    assert.equal(panel.props.className,'recipe-timing');
    assert.equal(panel.props.style.background,T.goldSoft);
    assert.equal(panel.props.style.color,T.text);
    assert.equal(panel.props.style.borderLeft,'3px solid '+T.gold);
    const nodes=descendants(panel);
    const icons=nodes.filter(n=>n.tag==='svg');
    assert.deepEqual(icons.map(i=>i.props['data-timing-icon']),['chef-hat','clock']);
    for(const icon of icons){
      assert.equal(icon.props['aria-hidden'],'true');
      assert.equal(icon.props.focusable,'false');
      assert.equal(icon.props.style.color,T.gold);
      assert.equal(icon.props.style.flexShrink,0);
    }
    const times=nodes.find(n=>n.props.className==='recipe-timing-durations');
    assert.equal(times.props.style.flexWrap,'wrap');
    assert.match(text(times),/Working 20 minTotal 3 hr 15 min/);
    const advance=nodes.find(n=>n.props.className==='recipe-timing-advance');
    assert.match(text(advance),/Plan ahead.*Chill at least 2 hours/);
    assert.equal(advance.props.style.borderTop,'1px solid '+T.divider);
    assert.equal(descendants(advance).find(n=>n.tag==='strong').props.style.color,T.gold);
    const ordinary=context.RecipeTiming({recipe:week.jakeLunch});
    assert.equal(ordinary.props.style.background,T.goldSoft);
    assert.match(text(ordinary),/For 3 portions/);
    assert.equal(descendants(ordinary).some(n=>n.props.className==='recipe-timing-advance'),false);
    assert.equal(ordinary.props.style.borderLeft,'3px solid transparent');
    const whitespace=context.RecipeTiming({recipe:{timing:{workingMinutes:10,totalMinutes:12,advancePrep:'   '}}});
    assert.equal(descendants(whitespace).some(n=>n.props.className==='recipe-timing-advance'),false);
  }
  assert.equal(context.RecipeTiming({recipe:{timing:{workingMinutes:20,totalMinutes:10}}}),null);
});
