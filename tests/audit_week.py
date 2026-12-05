"""Reconcile every Week 50 recipe with its shopping quantities."""
import json
from collections import defaultdict
from pathlib import Path

week = json.loads((Path(__file__).resolve().parents[1] / 'weeks/2026-W50/week.json').read_text())
total = defaultdict(float)
def add(foods, multiplier=1):
    for key, value in foods.items():
        total[key] += value * multiplier
for meal in week['dinners']:
    for person in ['jake', 'laine']:
        add(meal['foodQuantities'][person])
    for dessert in meal.get('desserts', []):
        for person in ['jake', 'laine']:
            add(dessert['foodQuantities'][person])
for slot in week['laineChoices']:
    for meal in slot['options']:
        add(meal['foodQuantities'])
add(week['jakeLunch']['foodQuantities'], 4)
for meal in week.get('jakePlannedExtras', []):
    add(meal['foodQuantities'], len(meal.get('days', [])))
for meal in week['weekendMeals']:
    for person in ['jake', 'laine']:
        add(meal['foodQuantities'][person])
for meal in week['weekendMiniMeals']:
    add(meal['foodQuantities'], 2)
assert set(total) == {item['id'] for item in week['shoppingItems']}
for item in week['shoppingItems']:
    assert abs(total[item['id']] - item['recipeQuantity']) < 1e-6, item['id']
assert week['budget']['packageCart'] == sum(item['allowance'] for item in week['shoppingItems'])
print(f"Reconciled all recipes against {len(total)} shopping quantities; package cart ${week['budget']['packageCart']}, working estimate ${week['budget']['workingEstimate']}.")
