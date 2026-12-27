// Week-scoped choices. Pure helpers are shared with the regression tests.
function normalizeWeekPicks(week, raw) {
  const result = {};
  for (const slot of week.laineChoices || []) {
    const valid = new Set(slot.options.map(o => o.id));
    const used = new Set();
    for (const day of (week.laineChoiceDays || [0,1,2,3,4])) {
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
  if (!Number.isInteger(day) || !(week.laineChoiceDays || [0,1,2,3,4]).includes(day)) return next;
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
  for (const m of meals) {if(m?.macros?.estimatedCaloriesOnly||m?.macros?.macrosPartial)sum.macrosPartial=true;for (const k of ['cal','protein','carbs','totalCarbs','fat','fiber']) sum[k] += Number(m?.macros?.[k]) || 0;}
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
  if (base.leftoversExcluded || base.unplanned || (week.unplannedDays || []).includes(day) || person === 'jake' || (week.laineSharedDays || [5,6]).includes(day) || sample) return {...base,total:sumMealMacros(base.meals)};
  const dinner = week.dinners[day];
  const meals = dinner.unplanned?[]:[{name:dinner.name,macros:dinner.laine}];
  for (const dessert of dinner.desserts || []) if(!dessert.unplanned)meals.push({name:dessert.name,macros:dessert.laine});
  let count = 0;
  for (const slot of week.laineChoices) {
    const option = choiceOption(week, picks?.[day]?.[slot.id]);
    if (option) { meals.push({name:option.name,macros:option.macros});count++; }
  }
  return {...base,meals,total:sumMealMacros(meals),complete:count===4&&!base.omitted?.length,missingChoices:4-count};
}
function scaledLunchIngredients(lunch, count) {
  const factor = count / lunch.batchDays;
  return lunch.ingredients.map(i => {
    const quantity = Math.round(i.quantity * factor * 100) / 100;
    if(i.displayQuantity!=null&&i.displayUnit){const displayQuantity=Math.round(i.displayQuantity*factor*100)/100;return {...i,quantity,displayQuantity,item:`${i.itemName} — ${displayQuantity} ${i.displayUnit}`};}
    return {...i, quantity, item:i.foodKey==='butter'?`${i.itemName} — ${formatButterTablespoons(quantity)}`:`${i.itemName} — ${quantity} ${i.unit}${['chicken','pork','turkey','beef'].includes(i.foodKey)?' raw':''}`};
  });
}
function scaledLunchSteps(lunch, count) {
  const f = count / lunch.batchDays;
  const values = {chicken:lunch.batchQuantities.chicken*f,paprika:Math.round(1.5*f*100)/100,oregano:Math.round(.75*f*100)/100,count,...Object.fromEntries(Object.entries(lunch.batchStepQuantities||{}).map(([k,v])=>[k,Math.round(v*f*100)/100]))};
  return lunch.batchMethodTemplates.map(s => s.replace(/\{(\w+)\}/g, (_, k) => values[k]));
}

// Recipe butter is sliced by the tablespoon. Nutrition quantities remain in grams.
function formatButterTablespoons(grams) {
  const eighths=Math.round(Number(grams)/14*8), whole=Math.floor(eighths/8), rest=eighths%8;
  const fractions=['','1/8','1/4','3/8','1/2','5/8','3/4','7/8'];
  return (whole?(String(whole)+(rest?' ':'')):'')+(fractions[rest]||(!whole?'0':''))+' tbsp';
}
function recipeIngredientText(ing) {
  if(!(ing.foodKey==='butter'||ing.nutritionKey==='Butter')||!['g','g_raw'].includes(ing.unit))return ing.item;
  const pq=ing.personQuantities||{};
  if(pq.jake!=null&&pq.laine!=null)return 'Butter — Jake '+formatButterTablespoons(pq.jake)+', Laine '+formatButterTablespoons(pq.laine);
  return 'Butter — '+formatButterTablespoons(ing.quantity);
}
