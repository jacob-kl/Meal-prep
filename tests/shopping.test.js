const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const estimate = vm.runInNewContext(fs.readFileSync(require.resolve('../src/shoppingEstimate.js'),'utf8')+'\nshoppingEstimate');
const week = require('../weeks/2026-W52/week.json');
const checked = {};
function totals(remaining, withBuffer, restock) {
  assert.deepEqual({...estimate(week,checked)}, {remaining, withBuffer, restock});
}
totals(186.50,206.50,86);
checked.thigh = true;
totals(182.50,202.50,86);
checked.bacon = true;
totals(182.50,202.50,71);
checked.thigh = false;
totals(186.50,206.50,71);
for(const item of week.shoppingItems) checked[item.id] = true;
totals(0,0,0);
assert.equal(estimate(week,{}).remaining,186.50);
assert.equal(estimate({budget:{},shoppingItems:[{allowance:6,pricing:{scenarioCost:4.99}},{allowance:2}]},{}).remaining,6.99);
