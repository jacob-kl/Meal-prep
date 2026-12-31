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
      <div className="choice-heading" style={{flexWrap:"wrap"}}><div><span className="shire-eyebrow">{meal.id}</span><h4><Favorite name={meal.name}/>{meal.name}</h4></div>
        <button className={selected?'shire-button selected':'shire-button'} aria-label={'Choose '+meal.id} aria-pressed={selected} onClick={onChoose}>{selected?'✓ Selected':'Choose'}</button></div>
    </MealHeading>
      <RecipeTiming recipe={meal}/>
      {meal.guestPlan&&<ServingControl meal={meal}/>}
    <p className="meal-description">{meal.description||meal.note}</p><MacroRow macros={meal.macros}/><ShireRecipeDetails meal={meal}/>
    {meal.guestPlan&&<TableTools meal={meal}/>}<MealRating mealKey={'choice_'+meal.id} mealName={meal.name}/>
  </article>;
}
function HobbitMenu({week,onWeekend,weeklyTab}) {
  const [day,setDay] = useState((week.laineChoiceDays||[0,1,2,3,4])[0]);
  const [sample,setSample] = useState(false);
  const {picks,save,temporary} = useWeekPicks(week);
  const selected = week.laineChoices.filter(s=>picks[day]?.[s.id]).length;
  return <section>
    <ShireHeading eyebrow="Laine’s table" title="A little of what you fancy.">Breakfast, Second Breakfast, Elevenses, Afternoon Tea and a smaller Supper: a little of what you fancy from the hobbit pantry.</ShireHeading>
    <ShireNote>Choose once in each slot. {week.plannedDays[(week.laineChoiceDays||[0])[0]]||'The first day'} begins with {week.laineChoices[0]?.options.length||5} options; used choices leave the later days’ menus. Picks save on this browser for this week.{temporary&&<strong> Browser storage is unavailable; these picks last for this visit only.</strong>}</ShireNote>
    <div className="day-tabs" role="group" aria-label="Meal choice day">{(week.laineChoiceDays||[0,1,2,3,4]).map(i=><button key={i} aria-label={week.plannedDays[i]+' choices'} aria-pressed={day===i} className={'shire-button'+(day===i?' selected':'')} onClick={()=>setDay(i)}>{week.plannedDays[i]}<small>{new Date(week.dayDates[i]+"T12:00:00").toLocaleDateString("en-US",{month:"short",day:"numeric"})}</small></button>)}</div>
    <div className="choice-status"><span role="status">{week.plannedDays[day]} · {selected}/4 choices made</span><button className="quiet-button" onClick={()=>{const next={...picks};delete next[day];save(next);}}>Clear this day</button></div>
    <div className="choice-columns">{week.laineChoices.map(slot=>{
      const options=availableWeekChoices(week,picks,day,slot.id);
      return <section key={slot.id} aria-label={slot.label+' options'} className="choice-slot"><div className="slot-heading"><h3>{slot.label}</h3><span>{options.length} choices</span></div><p className="muted">{slot.description}</p>
        {options.map(o=><ChoiceCard key={o.id} meal={o} slot={slot} selected={picks[day]?.[slot.id]===o.id} onChoose={()=>save(assignWeekPick(week,picks,day,slot.id,o.id))}/>)}</section>;
    })}</div>
    <div className="shire-note"><strong>Supper:</strong> {week.dinners[day].name}{(week.dinners[day].desserts||[]).map(d=>' + '+d.name).join('')}. See {weeklyTab} for serving portions.</div>
    <button className="shire-button" onClick={()=>setSample(!sample)} aria-expanded={sample}>View sample rotation</button>
    {sample&&<div className="table-scroll"><table className="shire-table"><thead><tr><th>Day</th>{week.laineChoices.map(s=><th key={s.id}>{s.label}</th>)}</tr></thead><tbody>{week.samplePicks.map((row,i)=><tr key={i}><th>{week.plannedDays[week.laineChoiceDays?.[i]??i]}</th>{week.laineChoices.map(s=><td key={s.id}>{row[s.id]} · {choiceOption(week,row[s.id]).name}</td>)}</tr>)}</tbody></table><p className="muted">Viewing this example does not select meals for you.</p></div>}
    <p className="muted">On weekends, Laine has Breakfast, Luncheon and Supper, with room left for unplanned snacks. {week.sharedDayNote || (week.unplannedSupperDays?.length?"Friday is breakfast and luncheon at home, then the gym party.":"Fridays off follow the same shared-meal pattern.")}</p><button className="shire-button" onClick={onWeekend}>See the weekend table</button>
  </section>;
}
function ShireLunch({lunch}) {
  const [count,setCount] = useState(lunch.batchDays);
  const [previewOne,setPreviewOne] = useState(false);
  const meal=lunch.originalBatch && previewOne?scaleForTable(lunch.originalBatch,0,true):lunch.guestPlan?lunch:{...lunch,ingredients:scaledLunchIngredients(lunch,count),steps:scaledLunchSteps(lunch,count)};
  return <article className="choice-card"><MealHeading photo={lunch.photo}><h3><Favorite name={lunch.name}/>{lunch.name}</h3></MealHeading>
      <RecipeTiming recipe={lunch}/><p className="muted">{lunch.note}</p><MacroRow macros={lunch.macros}/>
    {lunch.guestPlan?<><ServingControl meal={lunch}/><p className="muted">Nutrition is per container. The list covers {lunch.batchDays} portions.</p>
    {lunch.originalBatch&&<label className="portion-select">Recipe view <select aria-label="Lunch recipe display" value={previewOne?'one':'all'} onChange={e=>setPreviewOne(e.target.value==='one')}>
      <option value="all">Full batch · {lunch.batchDays} containers</option><option value="one">One container only · preview</option>
    </select></label>}</>:<>
    <label className="portion-select">Display ingredients for <select aria-label="Lunch portions" value={count} onChange={e=>setCount(Number(e.target.value))}>{[1,2,3,4].map(n=><option key={n} value={n}>{n} portion{n===1?'':'s'}</option>)}</select></label>
    <p className="muted">Nutrition is per container. The shopping list covers the {lunch.batchDays} planned portions.</p></>}<ShireRecipeDetails meal={meal}/>{lunch.guestPlan&&<TableTools meal={lunch} packed/>}<MealRating mealKey={'lunch_Jake_'+lunch.name} mealName={lunch.name}/></article>;
}
// A dinner follows its calendar date, even after a swap. The device's date
// can differ from UTC or from the menu being shopped for next week.
function supperDate(now=new Date()){
  const two=n=>String(n).padStart(2,'0');
  return now.getFullYear()+'-'+two(now.getMonth()+1)+'-'+two(now.getDate());
}
function useSupperDate(){
  const [today,setToday]=useState(()=>supperDate());
  useEffect(()=>{
    let timer;
    function refresh(){
      clearTimeout(timer);
      const now=new Date();
      setToday(supperDate(now));
      const midnight=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1);
      timer=setTimeout(refresh,midnight-now+50);
    }
    refresh();
    window.addEventListener('focus',refresh);
    document.addEventListener('visibilitychange',refresh);
    return ()=>{
      clearTimeout(timer);
      window.removeEventListener('focus',refresh);
      document.removeEventListener('visibilitychange',refresh);
    };
  },[]);
  return today;
}
function supperForDate(week,home,today){
  const matches=w=>w.dayDates?.includes(today)||w.dinners?.some(d=>d.date===today);
  const source=matches(week)?week:home.sourceWeeks?.find(matches);
  if(!source)return null;
  // When a new menu arrives early, retain any household changes to tonight's
  // recipe. Never apply the upcoming menu's shopping or swap controls to it.
  const menu=source===week||!source.guestServingVersion?source:
    projectMenu(source,home.portions,home.rows,home.db);
  const dinner=menu.dinners.find((d,i)=>(d.date||menu.dayDates?.[i])===today);
  return dinner?{menu,dinner}:null;
}
function SupperCards({week,dinner,readOnlyPlan=false}){
  return <>{[dinner,...(dinner.desserts||[])].map(meal=>
    <DinnerCard key={meal.id} dinner={meal} week={week} readOnlyPlan={readOnlyPlan}/>
  )}</>;
}
function TonightsSupper({week,onWeek}){
  const home=useContext(HouseholdContext);
  const today=useSupperDate();
  const current=supperForDate(week,home,today);
  const label=date=>new Date(date+'T12:00:00').toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'});
  if(!current)return <ShireNote>
    <p>No supper is listed for {label(today)}.</p>
    <button className="quiet-button" onClick={onWeek}>View the full supper menu</button>
  </ShireNote>;
  const {menu,dinner}=current;
  const otherWeek=menu.id!==week.id;
  return <FeedbackWeekContext.Provider value={menu.id}>
    {otherWeek&&<ShireNote>Tonight’s dinner is on the previous menu. <button className="quiet-button" onClick={onWeek}>
      View the week starting {label(week.dayDates[0])}</button></ShireNote>}
    <SupperCards key={today} week={menu} dinner={dinner} readOnlyPlan={otherWeek}/>
  </FeedbackWeekContext.Provider>;
}
function ShireWeekView({week}) {
  const [tab,setTab] = useState(0);
  const active=week.id===ACTIVE_WEEK_ID;
  const homeTab=week.sharedDayNote?'At home':'Weekend';
  const weeklyTab=active?'The Journey Ahead':'Supper';
  const tabs=[...(active?['Supper']:[]),weeklyTab,homeTab,'Jake','Laine','Prep'];
  const view=tabs[tab];
  const openHome=()=>setTab(tabs.indexOf(homeTab));
  return <div className="shire-week"><TabBar tabs={tabs} active={tab} setActive={setTab} weekly={active}/>
    {active&&view==='Supper'&&<TonightsSupper week={week} onWeek={()=>setTab(tabs.indexOf(weeklyTab))}/>}
    {view===weeklyTab&&<>
      <ShireHeading eyebrow={week.dateRange} title={active?'This week’s suppers.':'At the Shire table.'}>{week.subtitle}</ShireHeading>
      {active&&week.guestServingVersion&&<NextJourney week={week}/>}
      {week.dinners.map(d=><SupperCards key={d.id} dinner={d} week={week} readOnlyPlan={!active}/>)}
      <details className="choice-card"><summary>Flavor notes for future menus</summary><p>{week.feedbackNote}</p></details>
    </>}
    {view===homeTab&&<><ShireHeading eyebrow="Shared days at home" title={week.sharedDayNote?"At home together.":"The weekend table."}>{!week.guestServingVersion&&"Each soup is one luncheon for two, for that day only. "}{week.sharedDayNote || ("Saturday and Sunday’s three meals total about 1,200 calories, leaving roughly 300 for snacks against the 1,500-calorie planning reference. "+(week.unplannedSupperDays?.length?"Friday breakfast and lunch are planned; the gym party is not.":""))}</ShireHeading>{(week.laineSharedDays||[5,6]).map(day=><section key={day}><h3 className="weekend-heading">{week.plannedDays[day]} · {new Date(week.dayDates[day]+"T12:00:00").toLocaleDateString("en-US",{month:"short",day:"numeric"})}</h3>{week.weekendMeals.filter(m=>m.date?m.date===week.dayDates[day]:m.day.startsWith(week.plannedDays[day])).map(m=><DinnerCard key={m.id} dinner={m} week={week}/>)}{(week.weekendMiniMeals||[]).map(m=><MealCard key={day+m.id} meal={{...m,day:week.plannedDays[day]+' · '+(m.id.includes('second')?'Second Breakfast':'Afternoon Tea')}} personLabel="Laine 🍑"/>)}<ShireNote>{week.dinners[day].unplanned?<>Supper · {week.dinners[day].name}</>:<>Supper is {week.dinners[day].name}. See {weeklyTab} for the recipe.</>}</ShireNote></section>)}</>}
    {view==='Jake'&&<><ShireHeading eyebrow="Jake 🍆" title={week.guestServingVersion?"Lunches for the road.":`${week.jakeLunch.batchDays===3?"Three":"Four"} lunches for the road.`}>{week.lunchScheduleNote || `${week.jakeLunchDays.map(i=>week.plannedDays[i]).join(", ")}. Thursday is team lunch; no container is assigned.`}</ShireHeading>{week.jakeLunch?<ShireLunch lunch={week.jakeLunch}/>:week.calendar&&<TableTools packed/>}{(week.jakePlannedExtras||[]).map(m=><MealCard key={m.id} meal={m} personLabel="Jake 🍆"/>)}<>{week.jakeSnacks?.length>0&&<><h3 className="weekend-heading">Optional shake</h3>{week.jakeSnacks.map(m=><MealCard key={m.id} meal={m} personLabel="Jake 🍆"/>)}</>}</><ShireNote>{week.guestServingVersion||week.unplannedDays?.length?week.nutritionNote:<>The planned food totals 1,750–1,850 calories {week.unplannedSupperDays?.length?"on non-party days":"each day"}. Shakes and discretionary snacks are outside that plan. Thursday includes a 750-calorie team-luncheon allowance. {week.unplannedSupperDays?.length?"Friday’s party calories and macros are unknown.":""}</>}</ShireNote></>}
    {view==='Laine'&&(week.laineLeftoverDays?.length && !week.laineChoices.length
      ? <section>
          <ShireHeading eyebrow="Laine 🍑" title="Leftovers for the workdays">{week.laineDaytimeNote}</ShireHeading>
          <ShireNote>Shared breakfasts and fresh soup lunches resume on {week.plannedDays[week.laineSharedDays[0]]}. Find the full supper menu in {weeklyTab}.</ShireNote>
          <button className="shire-button" onClick={openHome}>See meals at home</button>
        </section>
      : <HobbitMenu week={week} weeklyTab={weeklyTab} onWeekend={openHome}/>)}
    {view==='Prep'&&<><ShireHeading eyebrow="Before the week begins" title="A little preparation.">{week.guestServingVersion?(week.jakeLunch?"Prepare the work lunches first. Make each soup on its own day.":"Make each soup on its own day."):week.unplannedDays?.length?"Prepare the three workdays first; make the shared holiday and weekend meals fresh.":"Sunday handles the early week; Wednesday refreshes Laine’s later meals. Packing and storage stay in this section."}</ShireHeading><article className="choice-card"><Steps items={week.prepPlan}/></article><ShireNote>All meat amounts are raw. Ground chicken and turkey: 165°F. Ground pork and beef: 160°F. Whole pork: 145°F and 3 minutes’ rest. Fish: 145°F. Reheated meals: 165°F.</ShireNote></>}
  </div>;
}
function ShireNutrition({week}) {
  const household=useContext(HouseholdContext);
  const [person,setPerson] = useState(globalThis.ShireMobile?.account?.member==='Jake'?'jake':'laine');
  const [sample,setSample] = useState(false);
  const {picks} = useWeekPicks(week);
  const rows=week.plannedDays.map((_,i)=>nutritionForWeekDay(week,person,i,picks,sample));
  const plannedRows=rows.filter(r=>!r.unplanned);
  const countedRows=plannedRows.filter(r=>!r.leftoversExcluded&&!r.omitted?.length);
  const hasLeftovers=countedRows.length!==plannedRows.length;
  const complete=countedRows.every(r=>r.complete);
  const total=sumMealMacros(countedRows.map(r=>({macros:r.total})));
  const average=Object.fromEntries(Object.entries(total).map(([k,v])=>[k,typeof v==='number'?v/Math.max(1,countedRows.length):v]));
  return <section><ShireHeading eyebrow="Nourishment" title="What’s on the table.">Net carbs and approximate food totals from the listed portions. {week.unplannedDays?.length?"Christmas Day is unplanned and excluded from averages.":week.unplannedSupperDays?.length?"Friday includes breakfast and lunch only; party food is not estimated. Averages include only listed food and the Thursday allowance.":""}</ShireHeading>
    <div className="button-row">{['jake','laine'].map(p=><button key={p} className={'shire-button'+(person===p?' selected':'')} onClick={()=>setPerson(p)}>{p==='jake'?'Jake 🍆':'Laine 🍑'}</button>)}</div>
    {household.targets?.member?.toLowerCase()===person&&<MemberTargets/>}
    {person==='laine'&&week.laineChoices.length>0&&<div className="button-row"><button className={'shire-button'+(!sample?' selected':'')} onClick={()=>setSample(false)}>Selected meals</button><button className={'shire-button'+(sample?' selected':'')} onClick={()=>setSample(true)}>Sample rotation</button></div>}
    <ShireNote>{week.guestServingVersion||week.unplannedDays?.length?week.nutritionNote:person==='jake'?'Planned food: 1,750–1,850 calories on planned days, excluding shakes. Thursday includes a 750-calorie team-lunch allowance; its protein and other macros are unknown, so those values show the known minimum.':sample?'The current sample rotation includes three meals on each weekend day, leaving snack room. Weekday picks can be reordered within their slots.':complete?'All weekday mini-meals are selected. Weekend totals include only Breakfast, Luncheon and Supper.':'Some weekday mini-meals are not selected. The table shows only selected meals and the fixed supper; incomplete days are marked.'}</ShireNote>
    <div className="table-scroll"><table className="shire-table"><thead><tr><th>Day</th><th>kcal</th><th>Protein</th><th>Net carbs</th><th>Total carbs</th><th>Fat</th><th>Status</th></tr></thead><tbody>{rows.map((r,i)=><tr key={i}><th>{r.day}</th>{['cal','protein','carbs','totalCarbs','fat'].map(k=><td key={k}>{r.unplanned?'—':<>{r.total.macrosPartial&&k!=='cal'?'≥':''}{Number(r.total[k]).toFixed(k==='cal'?0:1)}</>}</td>)}<td>{r.unplanned?'Unplanned':r.omitted?.length?r.omitted.join(' · '):r.leftoversExcluded?'Supper only · leftovers excluded':r.unplannedSupper?'Party food not included':r.calorieAllowance?'Includes lunch allowance':r.complete?(person==='laine'&&week.laineSharedDays.includes(i)?`${r.meals.length} meals`:'Planned'):`${r.missingChoices} mini-meals missing`}</td></tr>)}</tbody><tfoot><tr><th>{hasLeftovers?'Full days only':complete&&!week.unplannedSupperDays?.length?'Daily average':'Listed average'}</th>{['cal','protein','carbs','totalCarbs','fat'].map(k=><td key={k}>{average.macrosPartial&&k!=='cal'?'≥':''}{countedRows.length?average[k].toFixed(k==='cal'?0:1):'—'}</td>)}<td>{complete?`${countedRows.length} days`:'Partial'}</td></tr></tfoot></table></div>
    {plannedRows.map(r=><details className="choice-card" key={r.day}><summary>{r.day} · {r.omitted?.length?'Partial day':r.leftoversExcluded?"Supper only":"Included meals"}</summary>{r.meals.map((m,i)=><div key={i} className="nutrition-meal"><span>{m.name}</span><span>{m.macros.cal.toFixed(0)} kcal</span></div>)}</details>)}
    {person==='jake'&&week.guestServingVersion&&<details className="choice-card"><summary>Daily protein target</summary><ProteinSetting/></details>}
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

function ProvisionRow({item:i,state,mark,onMark}) {
  const [editing,setEditing]=useState(false);
  const [value,setValue]=useState('');
  const {done,revised,covered,gap,packs,cost,unknown}=state;
  const s=i.packSpec, check=()=>onMark(done?false:(s?state.mark:true));
  const supply=s?.pantry;
  return <div className={'provision'+(revised?' short':'')}>
    <label className={'shopping-row'+(done?' done':'')}>
      <input type="checkbox" checked={done} onChange={()=>{setEditing(false);check();}}/>
      <span>
        {revised?<><strong>{i.itemName} · {amountLabel(gap,i.unit)} more</strong>
          <small className="shopping-uses">{amountLabel(covered,i.unit)} covered of {amountLabel(i.recipeQuantity,i.unit)} needed</small>
          <small className="shopping-uses">{supply?'Check your supply first. If needed, buy ':'Buy '}{packs} × {s.packName} · about ${cost.toFixed(2)}</small>
        </>:<><PackagePlan item={i}/>
          {s&&<small className="shopping-uses">
            {done?'Covered · '+amountLabel(covered,i.unit):i.onHand?'Check supply':'Estimated $'+i.allowance.toFixed(2)}
            {!!i.carried&&' · Includes confirmed pantry stock'}
            {unknown&&' · Please recheck. Your old check had no quantity.'}
          </small>}
        </>}
        {i.pricing&&<small className="shopping-uses">{i.pricing.status==='pantry_check'?'Pantry check':`${i.pricing.status==='store_linked_ad'?'Advertised member price':'Unverified estimate'} · $${i.pricing.scenarioCost.toFixed(2)}`}{i.pricing.selected&&<> · {i.pricing.selected.purchase_description} · {i.pricing.selected.conditions} · through {i.pricing.selected.valid_through}</>}</small>}
        {i.uses?.length>0&&<small className="shopping-uses">Used in: {i.uses.join(" · ")}</small>}
      </span>
    </label>
    {s&&!!mark&&(editing?<form className="covered-edit" onSubmit={e=>{
      e.preventDefault();onMark(Number(value)>0?{covered:Number(value),unit:i.unit}:false);setEditing(false);
    }}>
      <label>Total on hand <input type="number" value={value} onChange={e=>setValue(e.target.value)}
        min="0" step="any" max="100000" required autoFocus/> {i.unit}</label>
      <button className="shire-button">Save</button>
      <button type="button" className="quiet-button" onClick={()=>setEditing(false)}>Cancel</button>
    </form>:<button className="quiet-button edit-covered" aria-label={'Edit quantity for '+i.itemName}
      onClick={()=>{setValue(servingNumber(covered));setEditing(true);}}>Edit amount</button>)}
  </div>;
}

function ShireShopping({week}) {
  const home=useContext(HouseholdContext);
  const {checks,added,clear,undo,legacy,canClear}=shoppingSnapshot(week,home.rows);
  useEffect(()=>{if(legacy.length&&home.migrate)home.migrate(legacy);},[week.id,legacy.length]);
  const [name,setName]=useState(''),[qty,setQty]=useState(''),[notice,tell]=useState('');
  const [hide,setHide]=useState(()=>fbRead('jl_hide_bought',false)===true);
  function add(e){
    e.preventDefault();
    if(!name.trim())return;
    const id=extraKey(week.id,name);
    if(added.some(r=>r.id===id)){tell('Already listed. Remove the old entry to change its quantity.');return;}
    home.save({id,kind:'extra',name:name.trim(),qty:qty.trim(),done:false,removed:false});
    tell('');setName('');setQty('');
  }
  const {rows,estimate,done,changed}=provisionSummary(week,checks);
  const [shortOnly,setShortOnly]=useState(false);
  useEffect(()=>{if(!changed)setShortOnly(false);},[changed]);
  const groups=Object.entries(week.shopping).map(([name,items])=>
    [name,shortOnly&&changed?items.filter(i=>rows[i.id].revised):items.filter(i=>!hide||!rows[i.id].done)]).filter(([,items])=>items.length);
  return <section><ShireHeading eyebrow="The provisions list" title="Enough for the week.">Recipe quantities in grams and pounds, with whole-package suggestions.</ShireHeading>
    <ShireNote>
      <strong>Target ${week.budget.targetLow}–${week.budget.targetHigh}.</strong>{' '}
      {week.budget.actualCheckout!=null && <>Recorded checkout ${week.budget.actualCheckout.toFixed(2)}. </>}
      Checked items, pantry stock and unpriced extras are excluded from the remaining estimate.
      {week.guestServingVersion&&<> Checks include the whole packs shown. Edit the amount if you bought a different size.</>}
      <details><summary>Budget assumptions</summary>
        <p>Current package estimate ${week.budget.packageCart.toFixed(2)} plus ${week.budget.buffer.toFixed(2)} buffer.</p>
        <p>{week.budget.basis}</p><p>{week.budget.packageSavings}</p>{week.guestServingVersion&&<p>Swaps and guest counts change the quantities. Entered prices and recent comparable prices can replace the menu estimate. See Grocery prices & spending for the basis.</p>}
      </details>
    </ShireNote>
    {week.budget.storePricing&&<ShireNote><strong>{week.budget.storePricing.store.retailer} #{week.budget.storePricing.store.store_id} · Conditional checkout ${week.budget.storePricing.estimate.toFixed(2)}</strong><p>Original allowance: ${week.budget.storePricing.baseline.toFixed(2)}. Shopping date: {week.budget.storePricing.shoppingDate}. Range ${week.budget.storePricing.low.toFixed(2)}–${week.budget.storePricing.high.toFixed(2)}.</p><p>{week.budget.storePricing.basis}</p><a href={week.budget.storePricing.adUrl} target="_blank" rel="noreferrer">Weekly ad</a></ShireNote>}
    <div className="choice-status shopping-status">
      <div role="status" aria-atomic="true">
        <strong>Estimated remaining ${estimate.remaining.toFixed(2)}</strong>
        {estimate.withBuffer>estimate.remaining && <> · ${estimate.withBuffer.toFixed(2)} with buffer</>}
        <div>{done}/{week.shoppingItems.length} checked{changed>0&&<> · <button className="quiet-button" aria-pressed={shortOnly}
          onClick={()=>setShortOnly(!shortOnly)}>{shortOnly?'Show all':'Show '+changed+' to top up'}</button></>}{estimate.restock>0 && <> · Optional pantry restock +${estimate.restock.toFixed(2)}</>}</div>
      </div>
      <div className="shop-actions">
        <label><input type="checkbox" checked={hide} onChange={e=>{setHide(e.target.checked);try{fbWrite('jl_hide_bought',e.target.checked);}catch{}}}/> Hide checked</label>
        {canClear&&<button className="quiet-button" onClick={()=>home.save(clear)}>Clear checks</button>}
        {undo&&<button className="quiet-button" onClick={()=>home.save(undo)}>Undo clear</button>}
      </div>
      <SharedListStatus home={home}/>
    </div>
    {week.guestServingVersion&&<BudgetPanel/>}
    {!groups.length&&hide&&<p className="muted">All recipe items are covered.</p>}
    {groups.map(([cat,items])=><section key={cat}>
      <h3 className="weekend-heading">{cat}</h3>
      {items.map(i=><ProvisionRow key={i.id} item={i} state={rows[i.id]} mark={checks[i.id]} onMark={v=>home.save(purchase(week.id,i,v))}/>)}
    </section>)}
    <ShireNote><strong>Pantry seasonings:</strong> {week.shoppingSeasonings}</ShireNote>
    <h3>Extra provisions</h3>
    {added.filter(i=>!hide||!i.done).map(i=><div className={'shopping-row'+(i.done?' done':'')} key={i.id}>
      <input aria-label={'Bought '+i.name} type="checkbox" checked={i.done} onChange={()=>home.save({...i,done:!i.done})}/>
      <span>{i.name}{i.qty?' — '+i.qty:''}</span>
      <button className="quiet-button" aria-label={'Remove '+i.name} onClick={()=>home.save({...i,removed:true})}>Remove</button>
    </div>)}
    <form className="extra-provisions" onSubmit={add}>
      <input aria-label="Extra provision" placeholder="Add an item" maxLength={100} value={name} onChange={e=>{setName(e.target.value);tell('');}}/>
      <input aria-label="Extra provision quantity" placeholder="Quantity" maxLength={80} value={qty} onChange={e=>setQty(e.target.value)}/>
      <button className="shire-button" type="submit">Add</button>
    </form>
    {notice&&<p className="muted" role="status">{notice}</p>}
    <ReceiptPanel week={week.id}/>
  </section>;
}
