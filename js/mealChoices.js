// Week-scoped choices. Pure helpers are shared with the regression tests.
function normalizeWeekPicks(week, raw) {
  const result = {};
  for (const slot of week.laineChoices || []) {
    const valid = new Set(slot.options.map(o => o.id));
    const used = new Set();
    for (let day = 0; day < 5; day++) {
      const code = raw?.[day]?.[slot.id];
      if (valid.has(code) && !used.has(code)) {
        (result[day] ||= {})[slot.id] = code;
        used.add(code);
      }
    }
  }
  return result;
}
function availableWeekChoices(week, picks, day, slotId) {
  const slot = (week.laineChoices || []).find(s => s.id === slotId);
  const used = new Set(Array.from({length:day}, (_, i) => picks?.[i]?.[slotId]).filter(Boolean));
  return (slot?.options || []).filter(o => !used.has(o.id));
}
function assignWeekPick(week, raw, day, slotId, code) {
  const next = normalizeWeekPicks(week, raw);
  if (!Number.isInteger(day) || day < 0 || day > 4) return next;
  if (!availableWeekChoices(week, next, day, slotId).some(o => o.id === code)) return next;
  next[day] = {...next[day], [slotId]:code};
  // Moving a future selection to an earlier day clears that future duplicate.
  for (let later=day+1; later<5; later++) {
    if (next[later]?.[slotId] === code) delete next[later][slotId];
  }
  return normalizeWeekPicks(week, next);
}
function sumMealMacros(meals) {
  const sum = {cal:0,protein:0,carbs:0,totalCarbs:0,fat:0,fiber:0,netCarbs:true};
  for (const m of meals) for (const k of ['cal','protein','carbs','totalCarbs','fat','fiber']) sum[k] += Number(m?.macros?.[k]) || 0;
  return sum;
}
function weekChoiceKey(week) { return 'jl_meal_choices_' + week.id; }
function readWeekPicks(week) {
  try { return normalizeWeekPicks(week, JSON.parse(localStorage.getItem(weekChoiceKey(week)) || '{}')); }
  catch { return {}; }
}
function choiceOption(week, id) {
  return (week.laineChoices || []).flatMap(s => s.options).find(o => o.id === id);
}
function nutritionForWeekDay(week, person, day, picks, sample=false) {
  const base = week.nutritionDays[person][day];
  if (person === 'jake' || day >= 5 || sample) return {...base,total:sumMealMacros(base.meals)};
  const dinner = week.dinners[day];
  const meals = [{name:dinner.name,macros:dinner.laine}];
  for (const dessert of dinner.desserts || []) meals.push({name:dessert.name,macros:dessert.laine});
  let count = 0;
  for (const slot of week.laineChoices) {
    const option = choiceOption(week, picks?.[day]?.[slot.id]);
    if (option) { meals.push({name:option.name,macros:option.macros});count++; }
  }
  return {...base,meals,total:sumMealMacros(meals),complete:count===4,missingChoices:4-count};
}
function scaledLunchIngredients(lunch, count) {
  const factor = count / lunch.batchDays;
  return lunch.ingredients.map(i => {
    const quantity = Math.round(i.quantity * factor * 100) / 100;
    return {...i, quantity, item:`${i.itemName} — ${quantity} ${i.unit}${['chicken','pork','turkey','beef'].includes(i.foodKey)?' raw':''}`};
  });
}
function scaledLunchSteps(lunch, count) {
  const f = count / lunch.batchDays;
  const values = {chicken:lunch.batchQuantities.chicken*f,paprika:Math.round(1.5*f*100)/100,oregano:Math.round(.75*f*100)/100,count};
  return lunch.batchMethodTemplates.map(s => s.replace(/\{(\w+)\}/g, (_, k) => values[k]));
}
