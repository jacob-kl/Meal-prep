// Calendar slots own guests and dates. Recipe IDs own substitutions and notes.
// Keep a swap in one household row so no phone can observe half an exchange.
const calendarModes={cook:'Cook as planned',leftovers:'Using leftovers',out:'Eating out',skip:'Skip this meal'};
const calendarId=w=>'schedule/'+w.id;
const calendarMeals=w=>[...w.dinners,...w.weekendMeals,...w.dinners.flatMap(m=>m.desserts||[])];
const calendarLabel=m=>new Date(m.date+'T12:00:00').toLocaleDateString('en-US',{weekday:'short'})+' '+m.recipeCategory.toLowerCase();
const workKey=d=>'packed-'+d;
function calendarEntries(w,record){
  const slots=calendarMeals(w).filter(m=>m.guestPlan?.parts);
  const defs=new Map(slots.map(m=>[m.id,m.recipeCategory]));
  for(const d of w.jakeLunchDays)defs.set(workKey(d),'Packed '+d);
  const original=Array.from(defs.keys(),slot=>({slot,recipe:slot,mode:'cook',note:''}));
  if(!Array.isArray(record?.entries))return original;
  const map=new Map(record.entries.map(e=>[e.slot,e]));
  const result=original.map(e=>map.get(e.slot)||e);
  if(map.size!==record.entries.length||new Set(result.map(e=>e.recipe)).size!==defs.size||
    record.entries.some(e=>!defs.has(e.slot)||defs.get(e.slot)!==defs.get(e.recipe)||
      !Object.hasOwn(calendarModes,e.mode)||typeof e.note!=='string'||e.note.length>180))return original;
  return result;
}
function editCalendar(w,rows,slot,action,target='',note=''){
  const id=calendarId(w),entries=calendarEntries(w,rows[id]).map(e=>({...e}));
  const a=entries.find(e=>e.slot===slot);
  if(action==='move'){
    const b=entries.find(e=>e.slot===target);
    // Move into an off night by trading places with the off-night marker.
    const family=id=>calendarMeals(w).find(m=>m.id===id)?.recipeCategory;
    if(!a||!b||a===b||!family(a.slot)||family(a.slot)!==family(b.slot))throw Error('Choose a matching meal.');
    for(const field of ['recipe','mode','note'])[a[field],b[field]]=[b[field],a[field]];
  }else if(action!=='reset'){
    a.mode=action;a.note=action==='leftovers'?note.trim().slice(0,180):'';
  }
  return {id,kind:'schedule',name:'Meal calendar',entries:action==='reset'?[]:
    entries.filter(e=>e.recipe!==e.slot||e.mode!=='cook')};
}
function applyCalendar(w,record,portions){
  const entries=calendarEntries(w,record);
  if(!entries.some(e=>e.recipe!==e.slot||e.mode!=='cook'))return w;
  const state=new Map(entries.map(e=>[e.slot,e]));
  const original=calendarMeals(w),source=new Map(original.map(m=>[m.id,m]));
  const scheduled=new Map();
  function place(slot){
    const e=state.get(slot.id);
    if(!e)return slot;
    const r=source.get(e.recipe);
    const where={slotId:slot.id,date:slot.date,day:slot.day,recipeCategory:slot.recipeCategory,mode:e.mode,
      movedFrom:slot.id===r.id?'':calendarLabel(r),heldName:r.name};
    const meal=e.mode!=='cook'?{...where,id:r.id,name:calendarModes[e.mode],note:e.note,unplanned:true}:
      {...r,...where,note:where.movedFrom?'':r.note,desserts:[],swapKey:r.guestPlan.key,guestPlan:{...r.guestPlan,
        key:slot.guestPlan.key,defaultCount:slot.guestPlan.defaultCount}};
    scheduled.set(slot.id,meal);
    return meal;
  }
  const dinners=w.dinners.map(m=>({...place(m),desserts:(m.desserts||[]).map(place)}));
  const weekendMeals=w.weekendMeals.map(place);
  const jakeLunchDays=w.jakeLunchDays.filter(d=>state.get(workKey(d)).mode==='cook');
  const removed=w.jakeLunchDays.length-jakeLunchDays.length;
  let jakeLunch=w.jakeLunch;
  if(removed&&jakeLunch){
    const n=jakeLunchDays.length;
    if(!n)jakeLunch=null;
    else{
      const factor=n/w.jakeLunchDays.length;
      jakeLunch={...jakeLunch,batchDays:n,note:'Pack for '+jakeLunchDays.map(d=>w.plannedDays[d]).join(', ')+'.',
        guestPlan:{...jakeLunch.guestPlan,baseCount:n,perGuest:1/n},
        ingredients:jakeLunch.ingredients.map(i=>({...i,quantity:i.quantity*factor,displayQuantity:i.displayQuantity*factor}))};
    }
  }
  const nutritionDays={};
  for(const p of ['jake','laine'])nutritionDays[p]=w.nutritionDays[p].map((day,d)=>{
    const omitted=[];
    const meals=day.meals.flatMap(m=>{
      if(p==='jake'&&m.id===w.jakeLunch?.id&&!jakeLunchDays.includes(d)){
        omitted.push('Lunch · '+calendarModes[state.get(workKey(d)).mode]);return [];
      }
      const r=scheduled.get(m.id);
      if(!r)return [m];
      if(r.unplanned){omitted.push(r.recipeCategory+' · '+r.name);return [];}
      return [{...m,id:r.id,name:r.name,macros:r[p]}];
    });
    return {...day,meals,omitted,complete:day.complete&&!omitted.length,plannedCalories:sumMealMacros(meals).cal};
  });
  // Rebuild uses from the actual recipes, preserving personal snacks and batch tags.
  const oldTags=new Set(original.map(calendarLabel));
  const uses=new Map();
  for(const r of scheduled.values())for(const i of r.ingredients||[]){
    if(!uses.has(i.foodKey))uses.set(i.foodKey,new Set());
    uses.get(i.foodKey).add(calendarLabel(r));
  }
  const shopping={};
  for(const [cat,items] of Object.entries(w.shopping)){
    const list=items.map(i=>{
      const tags=[...i.uses.filter(t=>!oldTags.has(t)&&(jakeLunch||t!=='Jake lunches')),...(uses.get(i.id)||[])];
      return {...i,uses:tags,mealUses:tags};
    }).filter(i=>i.uses.length);
    if(list.length)shopping[cat]=list;
  }
  const prepPlan=[],prepRecipes={};
  // Week 53's combined notes mention particular days. Replace dated shared prep
  // with the selected recipes' own timing, leaving work prep and storage intact.
  w.prepPlan.forEach((line,i)=>{
    const rule=w.prepRecipes?.[i];
    if(rule?.recipe===w.jakeLunch?.id&&!jakeLunch)return;
    if(!rule&&/^(Monday night|Friday morning|Weekend) •/.test(line)&&w.id==='2026-W53')return;
    if(rule)prepRecipes[prepPlan.length]=rule;
    prepPlan.push(line);
  });
  if(w.id==='2026-W53')prepPlan.push('Throughout the week • Split bacon by recipe and freeze later portions. Keep opened broth chilled. Make each soup fresh.');
  for(const date of w.dayDates)for(const r of scheduled.values())if(r.date===date&&r.timing?.advancePrep){
    prepPlan.push(r.day+' • '+r.timing.advancePrep);
  }
  const visit=weekVisit(w,portions);
  if(visit){
    const live=new Set([...scheduled.values()].map(m=>m.guestPlan?.key));
    visit.paused=new Set([...visit.slots.flatMap(s=>s.plans)].filter(p=>!live.has(p.key)).map(p=>p.key));
    visit.active=visit.active.map(s=>({...s,plans:s.plans.filter(p=>live.has(p.key))})).filter(s=>s.plans.some(p=>visit.perMeal[p.key].count));
  }
  return {...w,dinners,weekendMeals,jakeLunch,jakeLunchDays,prepPlan,prepRecipes,nutritionDays,
    calendar:entries,calendarVisit:visit,shopping,shoppingItems:Object.values(shopping).flat(),
    subtitle:'The week reflects your changes. Guest counts stay with the day.',
    lunchScheduleNote:removed?(jakeLunch?'Packed lunches · '+jakeLunchDays.map(d=>w.plannedDays[d]).join(', '):'No packed lunches this week.'):w.lunchScheduleNote,
    nutritionNote:'Totals cover listed food only. Days with meals off the menu are excluded from full-day averages. Shakes and unlisted leftovers are separate.'};
}
// Keep purchases available to the existing carryover form even when a change
// eliminates the ingredient from every recipe. Never estimate unconfirmed stock.
function releasedPurchases(raw,week,rows){
  const known=new Map(raw.shoppingItems.map(i=>[i.id,i]));
  for(const [id,[,itemName,packQty,packName,price]] of Object.entries(alternateFoods)){
    if(!known.has(id))known.set(id,{id,itemName,unit:'g',packSpec:{packQty,packName,price,pantry:false,stock:0,gramsPerUnit:1}});
  }
  const present=new Set(week.shoppingItems.map(i=>i.id));
  return [...known.values()].filter(i=>!present.has(i.id)&&rows['buy/'+week.id+'/'+i.id]?.mark)
    .map(i=>({...i,recipeQuantity:0,uses:[]}));
}
