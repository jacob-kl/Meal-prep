// Variations replace a complete cooking method for a known dish. Always start
// from the unscaled household recipe, then add guests once through servedWeek.
const variationStyles={
  '2026-12-28-dinner':'pepper', '2026-12-29-dinner':'lemon',
  '2026-12-30-dinner':'ginger', '2026-12-31-dinner':'dijon',
  '2027-01-01-dinner':'caper', '2027-01-02-lunch':'poblano',
  '2027-01-03-lunch':'thyme', '2027-01-03-dinner':'grits'
};
const alternateFoods={
  // New packs are planning estimates. Reuse the week's exact pack if present.
  loin:['Pork loin','Pork loin, raw',453.59,'1 lb',4.50],
  salmon:['Atlantic salmon (raw)','Atlantic salmon, raw',453.59,'1 lb fillet',12],
  ribeye:['Ribeye steak (raw, lean and fat)','Boneless ribeye, raw',453.59,'1 lb steak',17],
  // Week 46 pack estimate. Nutrition already allows for the bone in the raw weight.
  lamb:['Lamb shoulder chops (raw, bone-in)','Bone-in lamb shoulder chops',680.39,'1.5 lb pack',14],
  chicken:['Chicken thighs (boneless, skinless)','Boneless skinless thighs',453.59,'1 lb',4.75],
  groundchicken:['Plain ground chicken (raw)','Plain ground chicken',453.59,'1 lb tray',7],
  turkey:['Ground turkey 93/7','Ground turkey, 93% lean',453.59,'1 lb tray',8],
  broccoli:['Broccoli florets','Broccoli florets',340,'12 oz bag',3.5],
  beans:['Green beans','Green beans',340,'12 oz bag',3.5]
};
const swapId=meal=>'swap/'+(meal.swapKey||meal.guestPlan.key);
const proteinTarget=rows=>rows['protein/Jake']?.grams||203;
const findPlate=(week,id)=>[...week.dinners,...week.weekendMeals].find(m=>m.id===id);
const signedQty=(number,unit)=>((Math.abs(number)<.05)?'0':(number>0?'+':'−')+Number(Math.abs(number).toFixed(1)))+' '+unit;
function swapChoices(meal) {
  if(!meal?.guestPlan?.parts||meal.unplanned)return [];
  const type=meal.swapStyle||variationStyles[meal.id];
  const has=key=>meal.ingredients.some(i=>i.foodKey===key&&i.displayUnit==='g');
  const options=[];
  function add(changes,label,title,steps,divide,example,work,total,advancePrep,prep) {
    if(!changes.length||!changes.every(([a,b])=>has(a)&&!has(b)&&alternateFoods[b]))return;
    options.push({id:changes.map(([,b])=>b).join('-'),changes,label,title,steps,divide,example,
      timing:{workingMinutes:work,totalMinutes:total,...(advancePrep?{advancePrep}:{})},prep});
  }
  const [a,b]=meal.guestPlan.parts;
  const split=(food,rest)=>'For every '+a+' equal pieces of '+food+' on Jake’s plate, give Laine '+b+'. Divide '+rest+' the same way.';
  const pork=[['chicken','loin']];
  const porkStep='Cut {loin} g trimmed raw pork loin into even medallions. Season with pepper. Sear in the remaining oil in a wide skillet, turning until the centers reach 145°F. Rest at least 3 minutes before slicing.';
  if(type==='pepper'||type==='caper'){
    const pepper=type==='pepper',sides=pepper?'the kale and pepper sauce':'the zucchini and lemon-caper sauce';
    add(pork,'Pork loin',pepper?'Pork medallions with roasted peppers & Parmesan cream':'Lemon-caper pork with crisp Parmesan zucchini',
      [meal.guestPlan.method[0],porkStep,pepper?
       'Soften the garlic in the pan for 30 seconds. Add cream and roasted peppers. Simmer until thick, then stir in Parmesan off the heat. Slice the rested pork.':
       'Stir capers and cream into the hot skillet and scrape the pan. Simmer until thick. Off heat whisk in cold butter and lemon juice. Slice the rested pork.'],
      'Divide the sliced pork separately from '+sides+'.',split('pork',sides),22,38,'',
      type==='caper'?['Lay out the chicken and zucchini','Lay out the pork and zucchini']:null);
  }
  if(type==='ginger')add(pork,'Pork loin','Ginger pork, sesame cabbage & crisp bacon',[
    meal.guestPlan.method[0],
    'Cut {loin} g pork loin into even medallions. Brown in half the olive oil until 145°F at the center. Rest at least 3 minutes, then slice thinly.',
    'Sear shredded cabbage in the remaining oil. Add the ginger mixture and toss until glossy. Fold in the sliced pork and finish with crisp bacon.'],
    meal.guestPlan.divide,meal.guestPlan.plating.example,22,32);
  if(type==='poblano')add(pork,'Pork loin','Roasted poblano & pork chowder',[
    'Broil the poblano until blistered, 6–8 minutes. Cover 5 minutes, then peel, seed and dice.',
    'Cut {loin} g pork into medallions. Sear in butter to 145°F. Rest at least 3 minutes before dicing.',
    'Soften garlic and cumin in the pot. Add {broth} g broth, poblano and cream cheese. Blend smooth. Stir in cream and simmer until thick. Fold in diced pork and warm through.'],
    meal.guestPlan.divide,meal.guestPlan.plating.example,23,40);
  if(type==='thyme'){
    const from=has('turkey')?'turkey':'groundchicken',to=from==='turkey'?'groundchicken':'turkey';
    const meat=to==='turkey'?'turkey':'chicken';
    add([[from,to]],'Ground '+meat,'Thyme '+meat+' chowder with celery & bacon',[
      'Crisp the chopped bacon. Drain it and pour off the fat. Brown {'+to+'} g ground '+meat+' in small crumbles until 165°F. Remove it. Soften diced celery in butter with pepper and thyme for 4 minutes.',
      'Simmer cauliflower in {broth} g broth until tender, about 12 minutes. Blend smooth. Stir in cream and reduce uncovered until thick.',
      'Return the cooked '+meat+' to the soup and heat through. Stir in half the bacon, then top each bowl with the rest.'],
      meal.guestPlan.divide,meal.guestPlan.plating.example,20,38);
  }
  if(type==='grits')add([['shrimp','salmon']],'Salmon','Garlic butter salmon over cheddar cauliflower grits',[
    meal.guestPlan.method[0],
    'Dry {salmon} g salmon and season with smoked paprika and pepper. Sear in half the butter over medium heat, turning gently until the thickest part reaches 145°F.',
    'Transfer to a plate. Soften garlic in remaining butter for 30 seconds. Stir in lemon juice off the heat and drizzle over salmon.'],
    'Divide salmon, grits and garlic butter separately.',split('salmon','the grits and garlic butter'),22,35,
    'Thaw frozen salmon in the refrigerator as directed on the package.',['Sunday’s shrimp','Sunday’s salmon']);
  if(type==='lemon'||type==='dijon'){
    const lemon=type==='lemon', original=lemon?(has('salmon')?'salmon':'cod'):'steak';
    const origSide=has('broccoli')?'broccoli':'beans';
    const otherSide=origSide==='beans'?'broccoli':'beans';
    for(const meat of (lemon?[original,...(original==='cod'?['salmon']:[]),'ribeye']:[original,'ribeye','lamb'])){
      for(const veg of [origSide,otherSide]){
        const changes=[];
        if(meat!==original)changes.push([original,meat]);
        if(veg!==origSide)changes.push([origSide,veg]);
        const title={cod:'Cod',salmon:'Salmon',steak:'Sirloin',ribeye:'Ribeye',lamb:'Bone-in lamb shoulder chops'}[meat];
        const steak=meat==='steak'||meat==='ribeye',side=veg==='broccoli'?'broccoli':'green beans';
        const label=[meat!==original?title:'',veg!==origSide?side:''].filter(Boolean).join(' + ');
        const vegetable='Heat oven to 425°F. Dry the '+side+' and '+(veg==='broccoli'?'cut into small florets. ':'trim the ends. ')+
          'Toss with oil on {sheets}. Roast '+(veg==='broccoli'?'18–22':'16–20')+' minutes, turning halfway.';
        if(meat==='lamb'){
          const plating='Carve the meat off the bones and slice across the grain. '+split('lamb','the '+side+' and Dijon pan jus');
          add(changes,label,title+' with Dijon pan jus & roasted '+side,[
            vegetable+' Dissolve {bouillon} cube in {water} ml hot water.',
            'Pat {lamb} g raw bone-in lamb shoulder chops dry. Pepper both sides and brown in a hot skillet without crowding. Lower the heat and baste with half the butter.',
            'Cook to 145°F in the thickest part, checking away from the bone. Rest at least 3 minutes.',
            'Pour off excess fat, keeping the browned bits. Soften the garlic for 30 seconds. Add bouillon, scrape the pan and reduce by half. Stir in Dijon and cream. Simmer until the sauce coats a spoon, then whisk in the remaining butter off heat.'],
            plating,plating,24,42);
          continue;
        }
        let steps;
        if(lemon&&steak)steps=[vegetable,
          'Mix almond flour and Parmesan with half the melted butter. Spread thinly on parchment and bake 5–8 minutes until golden. Break into crumbs over the roasted '+side+'.',
          'Pat {ribeye} g ribeye dry. Season with pepper and sear in a hot skillet, turning until 145°F in the center. Rest at least 3 minutes before slicing.',
          'Reduce heat. Soften garlic in the remaining butter for 30 seconds. Stir in lemon juice off heat and spoon over the steak.'];
        else if(lemon)steps=[vegetable,
          'Pat {'+meat+'} g '+meat+' dry. Season with pepper. Melt half the butter and mix it with Parmesan and almond flour. Press over the fish.',
          'Roast the fish on a separate lined pan until the center reaches 145°F, about '+(meat==='salmon'?'12–16':'10–14')+' minutes. Soften the garlic in remaining butter and add lemon juice off the heat. Spoon around the crust.'];
        else steps=[vegetable+' Dissolve {bouillon} cube in {water} ml hot water.',
          'Pat {'+meat+'} g '+title.toLowerCase()+' dry. Pepper both sides. Sear in a hot skillet. Lower heat and baste with half the butter until 145°F. Rest at least 3 minutes.',
          'Soften the garlic in the skillet. Add bouillon and reduce by half. Stir in Dijon and cream, simmer until thick, then whisk in the last butter off heat. Slice the steak.'];
        const sauce=lemon?'lemon butter':'Dijon pan jus';
        add(changes,label,title+' with '+sauce+' & '+(lemon?'Parmesan almond ':'roasted ')+side,steps,
          'Weigh the '+title.toLowerCase()+' and '+side+' separately. Split the '+sauce+' in the same proportions.',
          split(title.toLowerCase(),'the '+side+' and '+sauce),steak?24:18,steak?42:36,
          steak?'':'Thaw frozen fish in the refrigerator according to package instructions.',
          lemon&&meat!==original?['Thaw Tuesday’s '+original+' as directed on the bag.',steak?'':'Thaw Tuesday’s salmon according to package instructions.']:null);
      }
    }
  }
  return options;
}
function substituteMeal(original,option,db){
  const foodQuantities={jake:{...original.foodQuantities.jake},laine:{...original.foodQuantities.laine}};
  const macros={jake:{...original.jake},laine:{...original.laine}};
  const ingredients=original.ingredients.map(i=>{
    const pair=option.changes.find(([from])=>i.foodKey===from);
    if(!pair)return i;
    const to=pair[1],[nutritionKey,itemName]=alternateFoods[to];
    const old=db[i.nutritionKey],next=db[nutritionKey];
    const grams=Math.round(i.quantity/old.serving_qty*old.cal*next.serving_qty/next.cal);
    const personQuantities={};
    for(const p of ['jake','laine']){
      const before=i.personQuantities[p],share=before/i.quantity;
      const amount=grams*share;
      personQuantities[p]=amount;
      delete foodQuantities[p][i.foodKey];foodQuantities[p][to]=amount;
      const delta=k=>amount*(next[k]||0)/next.serving_qty-before*(old[k]||0)/old.serving_qty;
      for(const k of ['cal','protein','fat','fiber'])macros[p][k]+=delta(k);
      macros[p].totalCarbs+=delta('carbs');
      macros[p].carbs=macros[p].totalCarbs-macros[p].fiber;
    }
    return {foodKey:to,nutritionKey,itemName,displayQuantity:grams,displayUnit:'g',quantity:grams,
      personQuantities,unit:next.serving_unit,item:itemName+' — '+grams+' g'};
  });
  const gp=original.guestPlan;
  return {...original,...macros,ingredients,foodQuantities,photo:null,timing:option.timing,
    note:'',description:'',name:option.title,steps:option.steps,stepSections:null,
    guestPlan:{...gp,macros:macros.jake,method:option.steps,divide:option.divide,plating:{...gp.plating,example:option.example}}};
}
function applyVariations(raw,rows,db){
  const byId=new Map(),moves=[],prepPlan=[...raw.prepPlan];
  function change(m){
    const options=swapChoices(m).filter(o=>o.changes.every(([from,to])=>
      db[m.ingredients.find(i=>i.foodKey===from).nutritionKey]?.cal>0&&db[alternateFoods[to][0]]?.cal>0));
    if(!options.length)return m;
    const record=rows[swapId(m)];
    const choice=options.find(o=>record?.source===m.name&&o.id===record.option);
    const result=choice?substituteMeal(m,choice,db):{...m};
    result.swap={selected:choice?.id||'',original:m.name,options:options.map(({id,label})=>({id,label}))};
    if(choice){
      byId.set(m.id,result);
      const use=journeyDays[raw.dayDates.indexOf(m.date)].slice(0,3)+' '+m.recipeCategory.toLowerCase();
      for(const [from,to] of choice.changes)moves.push({from,to,use});
      if(choice.prep)prepPlan.forEach((text,i)=>{prepPlan[i]=text.replace(...choice.prep).replace(/  +/g,' ');});
    }
    return result;
  }
  const dinners=raw.dinners.map(change),weekendMeals=raw.weekendMeals.map(change);
  const week={...raw,dinners,weekendMeals,prepPlan};
  if(!moves.length)return week;
  const shopping=Object.fromEntries(Object.entries(raw.shopping).map(([k,v])=>[k,v.map(r=>({...r,uses:[...r.uses]}))]));
  const items=new Map(Object.values(shopping).flat().map(i=>[i.id,i]));
  for(const {from,to,use} of moves){
    const src=items.get(from);
    src.uses=src.uses.filter(u=>u!==use);
    if(!items.has(to)){
      const [,itemName,packQty,packName,price]=alternateFoods[to];
      const cat=['broccoli','beans'].includes(to)?'Produce':'Meat & seafood';
      const next={id:to,itemName,unit:'g',uses:[],packSpec:{packQty,packName,price,stock:0,pantry:false,gramsPerUnit:1}};
      items.set(to,next);(shopping[cat]??=[]).push(next);
    }
    const dest=items.get(to);
    if(!dest.uses.includes(use))dest.uses.push(use);
  }
  const needed=new Set([...dinners,...dinners.flatMap(m=>m.desserts||[]),...weekendMeals,...(raw.jakeLunchDays.length?[raw.jakeLunch]:[]),
    ...(raw.jakePlannedExtras||[]),...raw.laineChoices.flatMap(s=>s.options)].flatMap(m=>(m?.ingredients||[]).map(i=>i.foodKey)));
  for(const category in shopping){
    shopping[category]=shopping[category].filter(i=>needed.has(i.id)).map(i=>({...i,mealUses:i.uses}));
    if(!shopping[category].length)delete shopping[category];
  }
  const nutritionDays={};
  for(const p of ['jake','laine'])nutritionDays[p]=raw.nutritionDays[p].map(day=>{
    const meals=day.meals.map(entry=>{
      const r=byId.get(entry.id);
      return r?{...entry,name:r.name,macros:r[p]}:entry;
    });
    return {...day,meals,plannedCalories:sumMealMacros(meals).cal};
  });
  return {...week,shopping,shoppingItems:Object.values(shopping).flat(),nutritionDays};
}
function projectMenu(raw,portions,rows,db) {
  if(!raw?.guestServingVersion)return raw;
  const base=applyVariations(raw,rows,db);
  const alt=rows['schedule/'+raw.id]?.entries?.length?applyCalendar(base,rows['schedule/'+raw.id],portions):base;
  const shopping=Object.fromEntries(Object.entries(alt.shopping).map(([cat,items])=>[cat,items.map(i=>priceForPlan(i,alt.id,rows))]));
  const result=servedWeek({...alt,shopping},portions,rows);
  // A partial reserve (such as this week's 400 g of pork) can turn into a
  // purchase. Keep it in the shopping aisle when a swap uses the reserve.
  const stock=result.shopping['On hand']||[];
  const toBuy=stock.filter(i=>!i.onHand);
  if(toBuy.length){
    const groups={...result.shopping,'On hand':stock.filter(i=>i.onHand)};
    for(const i of toBuy){
      const aisle=i.id==='loin'?'Meat & seafood':'Additional groceries';
      groups[aisle]=[...(groups[aisle]||[]),i];
    }
    if(!groups['On hand'].length)delete groups['On hand'];
    return {...result,shopping:groups,shoppingItems:Object.values(groups).flat()};
  }
  return result;
}
function cardChoice(meal,option) {
  return {kind:'swap',id:swapId(meal),name:meal.swap.original,source:meal.swap.original,option};
}
function dayProtein(week,meal,person='jake'){
  const day=week.dayDates.indexOf(meal.date);
  const result=nutritionForWeekDay(week,person,day,readWeekPicks(week));
  return {...result.total,complete:!!result.complete&&!result.leftoversExcluded&&!result.unplanned&&!result.unplannedSupper&&
    !result.calorieAllowance&&!result.total.macrosPartial};
}
function SwapNote({meal,week,home,prospective=false}){
  const source=findPlate(prospective?home.current:home.raw,meal.id);
  const active=home.targets?.member==='Jake'?home.targets:null;
  const day=dayProtein(week,meal),target=active?.grams[0]??proteinTarget(home.rows);
  const totalCarbs=active?.carbBasis==='total',carbs=totalCarbs?day.totalCarbs:day.carbs;
  const gap=target-day.protein;
  const diff=meal.jake.protein-source.jake.protein;
  const dayName=week.plannedDays[week.dayDates.indexOf(meal.date)];
  return <div className="swap-note" role="status">
    <strong>{dayName} · Jake</strong>
    <p>{signedQty(meal.jake.cal-source.jake.cal,'kcal')} · {signedQty(diff,'g protein')} vs. {prospective?'the current meal':'the original meal'}.</p>
    <p>{day.complete?<>{prospective?'This would put you ':'You’re '}{Math.abs(gap)<.05?'at your protein target':
      Number(Math.abs(gap).toFixed(1))+' g '+(gap>0?'under':'over')+' your '+target+' g protein target'} for {dayName}. {Number(day.protein.toFixed(1))} g planned before shakes.</>:
      <>Partial day · {Number(day.protein.toFixed(1))} g protein listed. Unplanned food and shakes are excluded.</>}</p>
    {carbs>(active?.grams[1]??20)&&<p>Check {totalCarbs?'total':'net'} carbs · {carbs.toFixed(1)} g in the listed meals.</p>}
  </div>;
}
function ProteinSetting(){
  const home=useContext(HouseholdContext);
  const value=proteinTarget(home.rows);
  const [input,set]=useState(null);
  if(globalThis.ShireMobile?.account?.original)return <p className="muted">
    {home.targets?.member==='Jake'?<>Jake’s daily protein target · {home.targets.grams[0]} g. Edit in Settings → Diet, macros &amp; food preferences.</>:
      'Open Jake’s profile to view or edit his targets in Settings.'}</p>;
  if(home.person!=='Jake')return <p className="muted">Jake’s protein target · {value} g. Choose Jake in Settings → Meal feedback to edit it.</p>;
  return <form className="field-row protein-setting" onSubmit={e=>{
    e.preventDefault();home.save({kind:'protein',id:'protein/Jake',name:'Daily protein',person:'Jake',grams:Number(input)});set(null);
  }}><label>Jake’s daily protein <input type="number" min={1} max={500} required value={input??value} onChange={e=>set(e.target.value)}/> g</label>
    {input!==null&&<button className="shire-button">Save target</button>}</form>;
}
function SwapPanel({meal,suggestion=null}){
  const home=useContext(HouseholdContext);
  const [pick,setPick]=useState(suggestion);
  useEffect(()=>{setPick(suggestion);},[meal.swap.selected,suggestion]);
  const {selected,options,original}=meal.swap;
  if(!home.raw||!home.current)return null;
  const draft=pick??selected;
  const change=cardChoice(meal,draft);
  const week=draft===selected?home.current:projectMenu(home.raw,home.portions,{...home.rows,[change.id]:change},home.db);
  const other=findPlate(week,meal.id);
  const cost=week.budget.packageCart-home.current.budget.packageCart;
  const current=home.current;
  return <div className="swap-area">
    <details className="swap-panel" open={suggestion!==null?true:undefined}>
      <summary>{selected?'Change or undo substitution':'Swap ingredients'}</summary>
      <label>Choose a variation<select aria-label={'Substitute in '+original} value={draft} onChange={e=>setPick(e.target.value)}>
        <option value="">Original · {original}</option>
        {options.map(o=><option key={o.id} value={o.id}>{o.label}</option>)}
      </select></label>
      {draft!==selected&&<>
        <strong>{other.name}</strong>
        <p>{other.ingredients.filter(i=>!meal.ingredients.some(a=>a.foodKey===i.foodKey)).map(i=>i.item).join(' · ')}</p>
        <p>Weekly groceries · ${week.budget.packageCart.toFixed(2)} ({Math.abs(cost)<.005?'no change':(cost>0?'+':'−')+'$'+Math.abs(cost).toFixed(2)})</p>
        <SwapNote meal={other} week={week} home={home} prospective/>
        <p>Laine · {signedQty(other.laine.cal-meal.laine.cal,'kcal')} · {signedQty(other.laine.protein-meal.laine.protein,'g protein')} vs. current</p>
        <div className="field-row"><button className="shire-button selected" onClick={()=>{home.save(change);setPick(null);}}>{draft?'Apply swap':'Restore original'}</button>
          <button className="quiet-button" onClick={()=>setPick(null)}>Cancel</button></div>
      </>}
      {selected&&draft===selected&&<button className="quiet-button" onClick={()=>{home.save(cardChoice(meal,''));setPick(null);}}>Restore original</button>}
      <ProteinSetting/>
      <small>Matches calories first using raw weights. Pack prices are estimates. Changes apply to this meal for both cooks.</small>
    </details>
    {selected&&draft===selected&&<SwapNote meal={meal} week={current} home={home}/>}
  </div>;
}
