// Recipe quantities in storage are always for the original cook(s). Each extra
// shared portion matches Jake. Never rescale temperatures or cooking times.
function servingCount(recipe, rows) {
  const p = recipe.guestPlan, n = rows[p.key]?.count;
  return Number.isInteger(n) && n >= 0 && n <= 12 ? n : p.defaultCount;
}
function servingNumber(n) { return String(Math.round(n * 1000) / 1000); }
function amountLabel(q, unit) {
  return servingNumber(q)+' '+unit+(['egg','clove','cube'].includes(unit) && Math.abs(q-1)>1e-7 ? 's' : '');
}
function scaleForTable(recipe, guests, singleContainer=false) {
  const p = recipe.guestPlan;
  if (!p) return recipe;
  const size = singleContainer ? 1 : p.baseCount + guests;
  const scale = singleContainer ? 1/p.baseCount : 1 + guests*p.perGuest;
  const values = {count:size, trays:Math.ceil(size/3), water:servingNumber(p.water*scale)};
  values.sheets=values.trays===1?'one sheet pan':values.trays+' sheet pans';
  values.skillets=values.trays===1?'one shallow ovenproof skillet':values.trays+' shallow ovenproof skillets';
  const ingredients = recipe.ingredients.map(i => {
    const q=i.displayQuantity*scale;
    values[i.foodKey]=servingNumber(q);
    let amount=amountLabel(q,i.displayUnit);
    if(i.displayUnit==='egg'){
      const whole=Math.floor(q+1e-9),extra=Math.round((q-whole)*50*1e6)/1e6;
      values.separateEggs='Separate '+amountLabel(whole,'egg')+'.';
      if(extra>0){
        amount=amountLabel(whole,'egg')+' + '+servingNumber(extra)+' g beaten egg';
        values.separateEggs+=' Beat one more egg separately and stir '+servingNumber(extra)+' g of it into the yolks.';
      }
    }
    return {...i, quantity:i.quantity*scale, displayQuantity:q, item:i.itemName+' — '+amount};
  });
  const fill = text=>text.replace(/\{(\w+)\}/g, (_,key)=>values[key]).replace('Divide into 1 equal portions.', 'Fill one container.');
  const steps = p.method.map(fill).map(s=>singleContainer?s.replace('Divide into 1 equal portions.', 'Fill one container.'):s);
  if (size>4) steps.unshift('Use extra pans or cook in waves so the food fits in one layer. Allow extra time. Keep the same temperature and check each batch separately.');
  const serving={instructions:fill(p.divide)};
  if (p.parts) {
    const cue=p.plating;
    if(p.parts.every(part=>part===p.parts[0])){
      serving.comparison=size+' equal portions';
      serving.instructions=serving.instructions.replace('to the same weight','evenly');
    } else if(guests){
      const company=guests===1?'the guest':guests===2?'both guests':'the '+guests+' guests';
      serving.comparison=cue.comparison;
      serving.instructions='Jake and '+company+' get equal portions. '+(cue.example||serving.instructions);
    } else {
      serving.shares=cue.pair;
      if(/^Weigh .* separately\./.test(serving.instructions))
        serving.instructions=serving.instructions.replace(/^Weigh /,'Divide ');
      else if(cue.example)serving.instructions=cue.example;
    }
  } else if(guests && !steps.includes(serving.instructions) && !recipe.batchDays) steps.push(serving.instructions);
  return {...recipe,ingredients,steps,serving,guests,yieldCount:size,
    ...(p.devices?{methodVariables:values}:{}),
    ...(recipe.batchDays ? {batchDays:size,originalBatch:recipe} : {})};
}
function servingCartItem(row,q) {
  const s=row.packSpec, grams=q*s.gramsPerUnit;
  const packs=Math.max(0,Math.ceil((q-s.stock)/s.packQty-1e-9));
  const cost=Math.round(packs*s.price*100)/100;
  let pack=packs?packs+' x '+s.packName:'Use stock';
  if(s.stock) pack=amountLabel(Math.min(q,s.stock),row.unit)+' from stock'+(packs?' + '+pack:'');
  if(s.pantry && packs) pack='Check stock, '+pack+' if out';
  const lbs=grams/453.59237;
  const mass=servingNumber(grams)+' g ('+lbs.toFixed(3)+' lb)';
  let amount=amountLabel(q,row.unit);
  if(row.unit==='egg')amount=amountLabel(Math.ceil(q-1e-9),'egg')+' (about '+servingNumber(grams)+' g used / '+lbs.toFixed(2)+' lb)';
  else if(row.unit==='g')amount=mass;
  else if(grams)amount+=' / '+mass;
  return {...row,recipeQuantity:q,grams:grams||null,lbs:grams?lbs:null,package:pack,
    allowance:s.pantry?0:cost,restockAllowance:s.pantry?cost:0,onHand:s.pantry||!packs,
    display:row.itemName+' — '+amount+'. '+pack,pricing:null};
}
// One visit per ISO week. Stable meal positions are Mon breakfast (0) through
// Sun dinner (20). Dessert follows dinner unless its own control is changed.
function validVisitRange(v){
  return !!v && Number.isInteger(v.start) && Number.isInteger(v.end) &&
    v.start>=0 && v.start<=v.end && v.end<=20 && Number.isInteger(v.count) && v.count>=0 && v.count<=12;
}
const VISIT_MEALS=['Breakfast','Lunch','Dinner'];
function visitSlots(week){
  const slots=[];
  const recipes=[...week.weekendMeals,...week.dinners];
  for(const meal of recipes){
    const day=week.dayDates.indexOf(meal.date), kind=VISIT_MEALS.indexOf(meal.recipeCategory);
    if(day<0||kind<0||!meal.guestPlan?.parts||meal.unplanned)continue;
    const date=new Date(meal.date+'T12:00:00');
    const plans=[meal,...(meal.desserts||[])].filter(r=>r.guestPlan?.parts).map(r=>r.guestPlan);
    slots.push({slot:day*3+kind,plans,
      short:date.toLocaleDateString('en-US',{weekday:'short'})+' '+VISIT_MEALS[kind].toLowerCase()});
  }
  return slots.sort((a,b)=>a.slot-b.slot);
}
function weekVisit(week,rows){
  const slots=visitSlots(week);
  if(!slots.length)return null;
  const days=week.dayDates.map((date,day)=>({
    label:new Date(date+'T12:00:00').toLocaleDateString('en-US',{weekday:'long'}),
    meals:slots.filter(s=>Math.floor(s.slot/3)===day).map(s=>s.slot%3)
  }));
  const id=week.id+'/__visit';
  const planned=slots.filter(s=>s.plans.some(p=>p.defaultCount>0));
  const defaults={start:(planned[0]||slots[0]).slot,end:(planned[planned.length-1]||slots[slots.length-1]).slot,
    count:planned[0]?.plans.find(p=>p.defaultCount>0)?.defaultCount||0};
  const row=rows[id];
  const useRange=validVisitRange(row)&&!row.restore&&
    slots.some(s=>s.slot===row.start)&&slots.some(s=>s.slot===row.end);
  const range=useRange?{start:row.start,end:row.end,count:row.count}:defaults;
  const perMeal={},overrides=[];
  for(const {slot,plans} of slots)for(const p of plans){
    const scheduled=useRange?(slot>=range.start&&slot<=range.end?range.count:0):p.defaultCount;
    const saved=rows[p.key];
    const custom=!!saved&&!saved.follow&&Number.isInteger(saved.count)&&saved.count>=0&&saved.count<=12&&
      (!row?.cutoff||Date.parse(saved.updated_at)>row.cutoff);
    const count=custom?saved.count:scheduled;
    if(custom)overrides.push(p.key);
    perMeal[p.key]={scheduled,custom,count};
  }
  const active=slots.filter(s=>s.plans.some(p=>perMeal[p.key].count>0));
  const changed=slots.some(s=>s.plans.some(p=>perMeal[p.key].count!==p.defaultCount));
  return {id,slots,days,range,defaults,perMeal,overrides,changed,active,customRange:!!useRange,
          version:row?.updated_at||'',cutoff:row?.cutoff||0};
}
function visitSummary(visit){
  if(!visit.active.length)return 'None planned';
  const first=visit.active[0], last=visit.active[visit.active.length-1];
  const regular=visit.active.flatMap(s=>s.plans.map(p=>visit.perMeal[p.key].count));
  const between=visit.slots.filter(s=>s.slot>=first.slot&&s.slot<=last.slot);
  if(visit.active.length!==between.length||!regular.every(n=>n===regular[0])){
    return 'Custom counts · '+visit.active.length+(visit.active.length===1?' meal':' meals');
  }
  return regular[0]+(first===last?' for '+first.short:' from '+first.short+' to '+last.short);
}
// Keep an incomplete day/meal choice local to the form. The shared value is
// still the same inclusive pair of meal positions used by the scheduler.
function visitDraft(range){
  return {...range,startDay:Math.floor(range.start/3),endDay:Math.floor(range.end/3)};
}
function visitSelection(days,draft,field,value){
  if(field==='count')return Number.isInteger(value)&&value>=0&&value<=12?{...draft,count:value}:draft;
  const edge=field==='startDay'||field==='start'?'start':'end';
  const other=edge==='start'?'end':'start';
  const next={...draft};
  if(field===edge+'Day'){
    if(!Number.isInteger(value)||!days[value])return draft;
    next[field]=value;
    const choices=days[value].meals;
    const previous=draft[edge]===null?null:draft[edge]%3;
    // Keep the chosen meal if the new day offers it. A dinner-only day
    // automatically selects Dinner even when the previous meal was Breakfast.
    const kind=choices.includes(previous)?previous:edge==='start'?choices[0]:choices[choices.length-1];
    next[edge]=kind==null?null:value*3+kind;
  }else if(field===edge){
    const day=draft[edge+'Day'];
    if(value!==null&&!days[day].meals.includes(value))return draft;
    next[edge]=value===null?null:day*3+value;
  }else return draft;
  // Both day lists always include the whole week, even for a one-meal visit.
  if(next.startDay>next.endDay||(next.start!==null&&next.end!==null&&next.start>next.end)){
    next[other+'Day']=next[edge+'Day'];
    next[other]=next[edge];
  }
  return next;
}
// Inventory is confirmed for a particular ISO week, ingredient and unit.
// The draft may already account for this stock. Never add it a second time.
function withCarryover(item,weekId,inventory) {
  const saved=inventory['stock/'+weekId+'/'+item.id];
  if(!saved || saved.unit!==item.unit || saved.name!==item.itemName || !Number.isFinite(saved.qty)
    || saved.qty<=item.packSpec.stock) return item;
  return {...item,carried:saved.qty,packSpec:{...item.packSpec,stock:saved.qty}};
}
function servedWeek(week, rows, inventory={}) {
  if(!week?.guestServingVersion) return week;
  const totals=new Map(), baseTotals=new Map(), byId=new Map(), visit=week.calendarVisit||weekVisit(week,rows);
  function serve(recipe, repeats=1) {
    if(!recipe?.guestPlan) return recipe;
    for(const i of recipe.ingredients)baseTotals.set(i.foodKey,(baseTotals.get(i.foodKey)||0)+i.displayQuantity*repeats);
    const setting=visit?.perMeal[recipe.guestPlan.key];
    const meal=scaleForTable(recipe,setting?.count??servingCount(recipe,rows));
    if(setting) {meal.scheduledGuests=setting.scheduled;meal.customGuests=setting.custom;}
    for(const i of meal.ingredients) totals.set(i.foodKey,(totals.get(i.foodKey)||0)+i.displayQuantity*repeats);
    byId.set(meal.id,meal);
    return meal;
  }
  const dinners=week.dinners.map(d=>({...serve(d),desserts:(d.desserts||[]).map(r=>serve(r))}));
  const weekendMeals=week.weekendMeals.map(r=>serve(r));
  const laineChoices=week.laineChoices.map(s=>({...s,options:s.options.map(r=>serve(r))}));
  const jakeLunch=week.jakeLunchDays.length?serve(week.jakeLunch):week.jakeLunch;
  const jakePlannedExtras=(week.jakePlannedExtras||[]).map(r=>serve(r,r.days.length));
  const extras=(week.extras||[]).map(r=>byId.get(r.id)||r);
  const prepPlan=(week.prepPlan||[]).map((line,i)=>{
    const format=week.prepRecipes?.[i];
    if(!format) return line;
    const meal=byId.get(format.recipe);
    if(!meal)return '';
    const values=Object.fromEntries(meal.ingredients.map(a=>[a.foodKey,servingNumber(a.displayQuantity)]));
    values.count=meal.yieldCount;
    return format.text.replace(/\{(\w+)\}/g,(_,k)=>values[k]).replace('1 containers promptly','1 container promptly');
  });
  if(week.id==='2026-W53')for(let i=0;i<prepPlan.length;i++)prepPlan[i]=prepPlan[i].replace('Weigh each empty soup pot before filling it. Subtract the pot weight from the full weight before splitting the finished soup. ','');
  const shopping=Object.fromEntries(Object.entries(week.shopping).map(([group,items])=>[
    group,items.map(i=>servingCartItem(withCarryover(i,week.id,inventory),Number((totals.get(i.id)||0).toFixed(8))))]));
  const shoppingItems=Object.values(shopping).flat();
  const packageCart=shoppingItems.reduce((sum,i)=>sum+Math.round(i.allowance*100),0)/100;
  const baseForTwo=shoppingItems.reduce((sum,i)=>sum+Math.round(servingCartItem(i,baseTotals.get(i.id)).allowance*100),0)/100;
  const guestCost=Math.round((packageCart-baseForTwo)*100)/100;
  const subtitle=visit?.changed?'':week.subtitle;
  return {...week,visit,subtitle,dinners,weekendMeals,laineChoices,jakeLunch,jakePlannedExtras,extras,prepPlan,
    shopping,shoppingItems,budget:{...week.budget,baseForTwo,guestCost,packageCart,workingEstimate:packageCart+week.budget.buffer}};
}
