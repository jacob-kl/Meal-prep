function useWeekPicks(week) {
  const [picks,setPicks] = useState(() => readWeekPicks(week));
  const [temporary,setTemporary] = useState(false);
  useEffect(() => {
    setPicks(readWeekPicks(week));
    const update = event => {
      if (event.type === 'storage' && event.key !== weekChoiceKey(week)) return;
      if (event.detail?.weekId && event.detail.weekId !== week.id) return;
      setPicks(event.detail?.picks || readWeekPicks(week));
    };
    window.addEventListener('storage', update);
    window.addEventListener('jl-meal-picks', update);
    return () => {window.removeEventListener('storage',update);window.removeEventListener('jl-meal-picks',update);};
  },[week.id]);
  const save = next => {
    try {localStorage.setItem(weekChoiceKey(week),JSON.stringify(next));setTemporary(false);}
    catch {setTemporary(true);}
    setPicks(next);
    window.dispatchEvent(new CustomEvent('jl-meal-picks',{detail:{weekId:week.id,picks:next}}));
  };
  return {picks,save,temporary};
}
function ShireNote({children}) {return <div className="shire-note">{children}</div>;}
function ShireHeading({eyebrow,title,children}) {
  return <header className="shire-heading"><div className="shire-eyebrow">{eyebrow}</div><h2>{title}</h2>{children&&<p>{children}</p>}</header>;
}
function ShireRecipeDetails({meal}) {
  return <div className="recipe-details"><details><summary>Ingredients</summary><IngList ingredients={meal.ingredients}/></details><details><summary>Method</summary><Steps items={meal.steps || []}/></details></div>;
}
function ChoiceCard({meal,slot,selected,onChoose}) {
  return <article className={'choice-card'+(selected?' selected':'')} data-choice={meal.id}>
    <MealHeading photo={meal.photo}>
      <div className="choice-heading" style={{flexWrap:"wrap"}}><div><span className="shire-eyebrow">{meal.id}</span><h4>{meal.name}</h4></div>
        <button className={selected?'shire-button selected':'shire-button'} aria-label={'Choose '+meal.id} aria-pressed={selected} onClick={onChoose}>{selected?'✓ Selected':'Choose'}</button></div>
    </MealHeading>
      <RecipeTiming recipe={meal}/>
    <p className="meal-description">{meal.description||meal.note}</p><MacroRow macros={meal.macros}/><ShireRecipeDetails meal={meal}/>
    <MealRating mealKey={'choice_'+meal.id} mealName={meal.name}/>
  </article>;
}
function HobbitMenu({week,onWeekend}) {
  const [day,setDay] = useState((week.laineChoiceDays||[0,1,2,3,4])[0]);
  const [sample,setSample] = useState(false);
  const {picks,save,temporary} = useWeekPicks(week);
  const selected = week.laineChoices.filter(s=>picks[day]?.[s.id]).length;
  return <section>
    <ShireHeading eyebrow="Laine’s table" title="A little of what you fancy.">Breakfast, Second Breakfast, Elevenses, Afternoon Tea and a smaller Supper: a little of what you fancy from the hobbit pantry.</ShireHeading>
    <ShireNote>Choose once in each slot. Monday begins with {week.laineChoices[0]?.options.length||5} options; used choices leave the later days’ menus. Picks save on this browser for this week.{temporary&&<strong> Browser storage is unavailable; these picks last for this visit only.</strong>}</ShireNote>
    <div className="day-tabs" role="group" aria-label="Meal choice day">{(week.laineChoiceDays||[0,1,2,3,4]).map(i=><button key={i} aria-label={week.plannedDays[i]+' choices'} aria-pressed={day===i} className={'shire-button'+(day===i?' selected':'')} onClick={()=>setDay(i)}>{week.plannedDays[i]}<small>{week.dayDates[i].slice(8)} Dec</small></button>)}</div>
    <div className="choice-status"><span role="status">{week.plannedDays[day]} · {selected}/4 choices made</span><button className="quiet-button" onClick={()=>{const next={...picks};delete next[day];save(next);}}>Clear this day</button></div>
    <div className="choice-columns">{week.laineChoices.map(slot=>{
      const options=availableWeekChoices(week,picks,day,slot.id);
      return <section key={slot.id} aria-label={slot.label+' options'} className="choice-slot"><div className="slot-heading"><h3>{slot.label}</h3><span>{options.length} choices</span></div><p className="muted">{slot.description}</p>
        {options.map(o=><ChoiceCard key={o.id} meal={o} slot={slot} selected={picks[day]?.[slot.id]===o.id} onChoose={()=>save(assignWeekPick(week,picks,day,slot.id,o.id))}/>)}</section>;
    })}</div>
    <div className="shire-note"><strong>Supper:</strong> {week.dinners[day].name}{(week.dinners[day].desserts||[]).map(d=>' + '+d.name).join('')}. Laine’s smaller quantities are on the Supper tab.</div>
    <button className="shire-button" onClick={()=>setSample(!sample)} aria-expanded={sample}>View sample rotation</button>
    {sample&&<div className="table-scroll"><table className="shire-table"><thead><tr><th>Day</th>{week.laineChoices.map(s=><th key={s.id}>{s.label}</th>)}</tr></thead><tbody>{week.samplePicks.map((row,i)=><tr key={i}><th>{week.plannedDays[i]}</th>{week.laineChoices.map(s=><td key={s.id}>{row[s.id]} · {choiceOption(week,row[s.id]).name}</td>)}</tr>)}</tbody></table><p className="muted">Viewing this example does not select meals for you.</p></div>}
    <p className="muted">On weekends, Laine has Breakfast, Luncheon and Supper, with room left for unplanned snacks. {week.sharedDayNote || (week.unplannedSupperDays?.length?"Friday is breakfast and luncheon at home, then the gym party.":"Fridays off follow the same shared-meal pattern.")}</p><button className="shire-button" onClick={onWeekend}>See the weekend table</button>
  </section>;
}
function ShireLunch({lunch}) {
  const [count,setCount] = useState(lunch.batchDays);
  const meal={...lunch,ingredients:scaledLunchIngredients(lunch,count),steps:scaledLunchSteps(lunch,count)};
  return <article className="choice-card"><MealHeading photo={lunch.photo}><h3>{lunch.name}</h3></MealHeading>
      <RecipeTiming recipe={lunch}/><p className="muted">{lunch.note}</p><MacroRow macros={lunch.macros}/>
    <label className="portion-select">Display ingredients for <select aria-label="Lunch portions" value={count} onChange={e=>setCount(Number(e.target.value))}>{[1,2,3,4].map(n=><option key={n} value={n}>{n} portion{n===1?'':'s'}</option>)}</select></label>
    <p className="muted">Nutrition is per container. The shopping list covers the {lunch.batchDays} planned portions.</p><ShireRecipeDetails meal={meal}/><MealRating mealKey={'lunch_Jake_'+lunch.name} mealName={lunch.name}/></article>;
}
function ShireWeekView({week}) {
  const [tab,setTab] = useState(0);
  const tabs=['Supper',week.sharedDayNote?'At home':'Weekend','Jake','Laine','Prep'];
  return <div className="shire-week"><TabBar tabs={tabs} active={tab} setActive={setTab}/>
    {tab===0&&<><ShireHeading eyebrow={week.dateRange} title="At the Shire table.">{week.subtitle}</ShireHeading>{week.dinners.map(d=><React.Fragment key={d.id}><DinnerCard dinner={d} week={week}/>{(d.desserts||[]).map(m=><DinnerCard key={m.id} dinner={m} week={week}/>)}</React.Fragment>)}<details className="choice-card"><summary>Flavor notes for future menus</summary><p>{week.feedbackNote}</p></details></>}
    {tab===1&&<><ShireHeading eyebrow="Shared days at home" title={week.sharedDayNote?"At home together.":"The weekend table."}>Each soup is one luncheon for two, for that day only. {week.sharedDayNote || ("Saturday and Sunday’s three meals total about 1,200 calories, leaving roughly 300 for snacks against the 1,500-calorie planning reference. "+(week.unplannedSupperDays?.length?"Friday breakfast and lunch are planned; the gym party is not.":""))}</ShireHeading>{(week.laineSharedDays||[5,6]).map(day=><section key={day}><h3 className="weekend-heading">{week.plannedDays[day]} · {week.dayDates[day].slice(8)} Dec</h3>{week.weekendMeals.filter(m=>m.day.startsWith(week.plannedDays[day])).map(m=><DinnerCard key={m.id} dinner={m} week={week}/>)}{(week.weekendMiniMeals||[]).map(m=><MealCard key={day+m.id} meal={{...m,day:week.plannedDays[day]+' · '+(m.id.includes('second')?'Second Breakfast':'Afternoon Tea')}} personLabel="Laine 🍑"/>)}<ShireNote>{week.dinners[day].unplanned?"Gym party; no planned supper.":<>Supper is {week.dinners[day].name}. See the Supper tab for the recipe.</>}</ShireNote></section>)}</>}
    {tab===2&&<><ShireHeading eyebrow="Jake 🍆" title={`${week.jakeLunch.batchDays===3?"Three":"Four"} lunches for the road.`}>{week.lunchScheduleNote || `${week.jakeLunchDays.map(i=>week.plannedDays[i]).join(", ")}. Thursday is team lunch; no container is assigned.`}</ShireHeading><ShireLunch lunch={week.jakeLunch}/>{(week.jakePlannedExtras||[]).map(m=><MealCard key={m.id} meal={m} personLabel="Jake 🍆"/>)}<>{week.jakeSnacks?.length>0&&<><h3 className="weekend-heading">Optional shake</h3>{week.jakeSnacks.map(m=><MealCard key={m.id} meal={m} personLabel="Jake 🍆"/>)}</>}</><ShireNote>{week.unplannedDays?.length?week.nutritionNote:<>The planned food totals 1,750–1,850 calories {week.unplannedSupperDays?.length?"on non-party days":"each day"}. Shakes and discretionary snacks are outside that plan. Thursday includes a 750-calorie team-luncheon allowance. {week.unplannedSupperDays?.length?"Friday’s party calories and macros are unknown.":""}</>}</ShireNote></>}
    {tab===3&&<HobbitMenu week={week} onWeekend={()=>setTab(1)}/>}
    {tab===4&&<><ShireHeading eyebrow="Before the week begins" title="A little preparation.">{week.unplannedDays?.length?"Prepare the three workdays first; make the shared holiday and weekend meals fresh.":"Sunday handles the early week; Wednesday refreshes Laine’s later meals. Packing and storage stay in this section."}</ShireHeading><article className="choice-card"><Steps items={week.prepPlan}/></article><ShireNote>All meat amounts are raw. Ground chicken and turkey: 165°F. Ground pork and beef: 160°F. Whole pork: 145°F and 3 minutes’ rest. Fish: 145°F. Reheated meals: 165°F.</ShireNote></>}
  </div>;
}
function ShireNutrition({week}) {
  const [person,setPerson] = useState('laine');
  const [sample,setSample] = useState(false);
  const {picks} = useWeekPicks(week);
  const rows=week.plannedDays.map((_,i)=>nutritionForWeekDay(week,person,i,picks,sample));
  const plannedRows=rows.filter(r=>!r.unplanned);
  const complete=plannedRows.every(r=>r.complete);
  const total=sumMealMacros(plannedRows.map(r=>({macros:r.total})));
  const average=Object.fromEntries(Object.entries(total).map(([k,v])=>[k,typeof v==='number'?v/Math.max(1,plannedRows.length):v]));
  return <section><ShireHeading eyebrow="Nourishment" title="What’s on the table.">Net carbs and approximate food totals from the listed portions. {week.unplannedDays?.length?"Christmas Day is unplanned and excluded from averages.":week.unplannedSupperDays?.length?"Friday includes breakfast and lunch only; party food is not estimated. Averages include only listed food and the Thursday allowance.":""}</ShireHeading>
    <div className="button-row">{['jake','laine'].map(p=><button key={p} className={'shire-button'+(person===p?' selected':'')} onClick={()=>setPerson(p)}>{p==='jake'?'Jake 🍆':'Laine 🍑'}</button>)}</div>
    {person==='laine'&&<div className="button-row"><button className={'shire-button'+(!sample?' selected':'')} onClick={()=>setSample(false)}>Selected meals</button><button className={'shire-button'+(sample?' selected':'')} onClick={()=>setSample(true)}>Sample rotation</button></div>}
    <ShireNote>{week.unplannedDays?.length?week.nutritionNote:person==='jake'?'Planned food: 1,750–1,850 calories on planned days, excluding shakes. Thursday includes a 750-calorie team-lunch allowance; its protein and other macros are unknown, so those values show the known minimum.':sample?'The current sample rotation includes three meals on each weekend day, leaving snack room. Weekday picks can be reordered within their slots.':complete?'All weekday mini-meals are selected. Weekend totals include only Breakfast, Luncheon and Supper.':'Some weekday mini-meals are not selected. The table shows only selected meals and the fixed supper; incomplete days are marked.'}</ShireNote>
    <div className="table-scroll"><table className="shire-table"><thead><tr><th>Day</th><th>kcal</th><th>Protein</th><th>Net carbs</th><th>Total carbs</th><th>Fat</th><th>Status</th></tr></thead><tbody>{rows.map((r,i)=><tr key={i}><th>{r.day}</th>{['cal','protein','carbs','totalCarbs','fat'].map(k=><td key={k}>{r.unplanned?'—':<>{r.total.macrosPartial&&k!=='cal'?'≥':''}{Number(r.total[k]).toFixed(k==='cal'?0:1)}</>}</td>)}<td>{r.unplanned?'Unplanned':r.unplannedSupper?'Party food not included':r.calorieAllowance?'Includes lunch allowance':r.complete?(person==='laine'&&week.laineSharedDays.includes(i)?`${r.meals.length} meals`:'Planned'):`${r.missingChoices} mini-meals missing`}</td></tr>)}</tbody><tfoot><tr><th>{complete&&!week.unplannedSupperDays?.length?'Daily average':'Listed average'}</th>{['cal','protein','carbs','totalCarbs','fat'].map(k=><td key={k}>{average.macrosPartial&&k!=='cal'?'≥':''}{average[k].toFixed(k==='cal'?0:1)}</td>)}<td>{complete?`${plannedRows.length} days`:'Partial'}</td></tr></tfoot></table></div>
    {plannedRows.map(r=><details className="choice-card" key={r.day}><summary>{r.day} · Included meals</summary>{r.meals.map((m,i)=><div key={i} className="nutrition-meal"><span>{m.name}</span><span>{m.macros.cal.toFixed(0)} kcal</span></div>)}</details>)}
    <details className="choice-card"><summary>Daily provisions</summary><ul>{(week.dailySupplements[person]||[]).map(s=><li key={s.name}>{s.name} — {s.desc}</li>)}</ul><p className="muted">Your existing supplement list; food totals above do not include supplements.</p></details>
  </section>;
}
function PackagePlan({item}) {
  const plan = item.pricing?.packagePlan;
  if (!plan) return item.display;
  const {product, packages, consumedGrams, consumedValue, remainingGrams, remainingValue} = plan;
  return <>
    {packages ? `Buy ${packages} × ${product.package_oz} oz` : 'Use pantry stock'} · {product.name}
    <small className="shopping-uses">Preferred · <a href={product.url} target="_blank" rel="noreferrer">Product #{product.product_id}</a> · {item.itemName} {item.grams} g</small>
    <small className="shopping-uses">Estimated use {Math.round(consumedGrams)} g {product.form} (${consumedValue.toFixed(2)}) · Left over {Math.round(remainingGrams)} g (${remainingValue.toFixed(2)})</small>
    <small className="shopping-uses">{plan.basis}</small>
  </>;
}

function ShireShopping({week}) {
  const key='jl_shop_'+week.id;
  const [checked,setChecked]=useState(()=>{try{return JSON.parse(localStorage.getItem(key)||'{}');}catch{return {};}});
  const addedKey='jl_added_'+week.id;
  const [added,setAdded]=useState(()=>{try{return JSON.parse(localStorage.getItem(addedKey)||'[]');}catch{return [];}});
  const [name,setName]=useState('');const [qty,setQty]=useState('');
  const save=(next)=>{setChecked(next);try{localStorage.setItem(key,JSON.stringify(next));}catch{}};
  const saveAdded=(next)=>{setAdded(next);try{localStorage.setItem(addedKey,JSON.stringify(next));}catch{}};
  const estimate=shoppingEstimate(week,checked);
  const done=week.shoppingItems.filter(i=>checked[i.id]).length;
  return <section><ShireHeading eyebrow="The provisions list" title="Enough for the week.">Recipe quantities in grams and pounds, with whole-package suggestions.</ShireHeading>
    <ShireNote>
      <strong>Target ${week.budget.targetLow}–${week.budget.targetHigh}.</strong>{' '}
      {week.budget.actualCheckout!=null && <>Recorded checkout ${week.budget.actualCheckout.toFixed(2)}. </>}
      Checked items, pantry stock and unpriced extras are excluded from the remaining estimate.
      <details><summary>Budget assumptions</summary>
        <p>Original package allowance ${week.budget.packageCart.toFixed(2)} plus ${week.budget.buffer.toFixed(2)} buffer.</p>
        <p>{week.budget.basis}</p><p>{week.budget.packageSavings}</p>
      </details>
    </ShireNote>
    {week.budget.storePricing&&<ShireNote><strong>{week.budget.storePricing.store.retailer} #{week.budget.storePricing.store.store_id} · Conditional checkout ${week.budget.storePricing.estimate.toFixed(2)}</strong><p>Original allowance: ${week.budget.storePricing.baseline.toFixed(2)}. Shopping date: {week.budget.storePricing.shoppingDate}. Range ${week.budget.storePricing.low.toFixed(2)}–${week.budget.storePricing.high.toFixed(2)}.</p><p>{week.budget.storePricing.basis}</p><a href={week.budget.storePricing.adUrl} target="_blank" rel="noreferrer">Weekly ad</a></ShireNote>}
    <div className="choice-status shopping-status">
      <div role="status" aria-atomic="true">
        <strong>Estimated remaining ${estimate.remaining.toFixed(2)}</strong>
        {estimate.withBuffer>estimate.remaining && <> · ${estimate.withBuffer.toFixed(2)} with buffer</>}
        <div>{done}/{week.shoppingItems.length} checked{estimate.restock>0 && <> · Optional pantry restock +${estimate.restock.toFixed(2)}</>}</div>
      </div>
      <button className="quiet-button" onClick={()=>save({})}>Clear checks</button>
    </div>
    {Object.entries(week.shopping).map(([cat,items])=><section key={cat}><h3 className="weekend-heading">{cat}</h3>{items.map(i=><label className={'shopping-row'+(checked[i.id]?' done':'')} key={i.id}><input type="checkbox" checked={!!checked[i.id]} onChange={()=>save({...checked,[i.id]:!checked[i.id]})}/><span><PackagePlan item={i}/>{i.pricing&&<small className="shopping-uses">{i.pricing.status==='pantry_check'?'Pantry check':`${i.pricing.status==='store_linked_ad'?'Advertised member price':'Unverified estimate'} · $${i.pricing.scenarioCost.toFixed(2)}`}{i.pricing.selected&&<> · {i.pricing.selected.purchase_description} · {i.pricing.selected.conditions} · through {i.pricing.selected.valid_through}</>}</small>}{i.uses?.length>0&&<small className="shopping-uses">Used in: {i.uses.join(" · ")}</small>}</span></label>)}</section>)}
    <ShireNote><strong>Pantry seasonings:</strong> {week.shoppingSeasonings}</ShireNote>
    <h3>Extra provisions</h3>{added.map(i=><div className="shopping-row" key={i.id}><input aria-label={'Bought '+i.text} type="checkbox" checked={!!i.count} onChange={()=>saveAdded(added.map(x=>x.id===i.id?{...x,count:x.count?0:1}:x))}/><span>{i.text}{i.qty?' — '+i.qty:''}</span><button className="quiet-button" aria-label={'Remove '+i.text} onClick={()=>saveAdded(added.filter(x=>x.id!==i.id))}>Remove</button></div>)}
    <form className="extra-provisions" onSubmit={e=>{e.preventDefault();if(!name.trim())return;saveAdded([...added,{id:Date.now(),text:name.trim(),qty:qty.trim(),count:0}]);setName('');setQty('');}}><input aria-label="Extra provision" placeholder="Add an item" value={name} onChange={e=>setName(e.target.value)}/><input aria-label="Extra provision quantity" placeholder="Quantity" value={qty} onChange={e=>setQty(e.target.value)}/><button className="shire-button" type="submit">Add</button></form>
  </section>;
}
