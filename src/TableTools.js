function CalendarEditor({meal,packed,close}){
  const home=useContext(HouseholdContext);
  const {current,raw,rows}=home;
  const [day,setDay]=useState(raw.jakeLunchDays[0]);
  const slot=packed?workKey(day):meal.slotId||meal.id;
  const entry=calendarEntries(raw,rows[calendarId(raw)]).find(e=>e.slot===slot);
  const [action,choose]=useState('');
  const [target,move]=useState('');
  const [note,write]=useState('');
  const [dessert,also]=useState(false);
  if(!entry)return null;
  const options=packed?[]:calendarMeals(current).filter(m=>m.recipeCategory===meal.recipeCategory&&
    (m.slotId||m.id)!==slot&&(m.slotId||m.guestPlan?.parts));
  const changed=action&&(action!=='move'||target);
  let change=changed?editCalendar(raw,rows,slot,action,target,note):null;
  const sweet=meal?.desserts?.[0];
  const pair=sweet&&['out','skip','leftovers'].includes(action)&&!sweet.unplanned;
  if(pair&&dessert)change=editCalendar(raw,{...rows,[change.id]:change},sweet.slotId||sweet.id,action);
  const trial=change?projectMenu(raw,home.portions,{...rows,[change.id]:change},home.db):null;
  const affected=trial?calendarMeals(trial).filter(m=>[slot,target].includes(m.slotId||m.id)):[];
  const cost=w=>provisionSummary(w,shoppingSnapshot(w,rows).checks).estimate.remaining;
  const diff=trial?roundMoney(cost(trial)-cost(current)):0;
  return <div className="table-form">
    <strong>Change of plans</strong>
    {packed&&<label>Work lunch<select value={day} onChange={e=>{setDay(+e.target.value);choose('');write('');}}>
      {raw.jakeLunchDays.map(d=><option key={d} value={d}>{raw.plannedDays[d]}</option>)}</select></label>}
    <p>{entry.mode==='cook'?(packed?raw.jakeLunch.name:meal.name):calendarModes[entry.mode]+(entry.note?' · '+entry.note:'')}</p>
    <div className="table-actions">{[...(options.length?[['move','Move or swap']]:[]),...Object.entries(calendarModes)].map(([k,v])=>
      k===entry.mode&&k!=='leftovers'?null:<button type="button" key={k} aria-pressed={k===action} className={'shire-button'+(k===action?' selected':'')}
      onClick={()=>{choose(k);write(entry.note);also(false);}}>{k==='cook'?'Restore recipe':v}</button>)}</div>
    {action==='move'&&<label>Trade places with<select value={target} onChange={e=>move(e.target.value)}>
      <option value="">Choose a day…</option>
      {options.map(m=><option value={m.slotId||m.id} key={m.id}>{m.day.split(' ·')[0]} · {m.name}</option>)}
    </select></label>}
    {action==='leftovers'&&<label>What’s on hand? <small>Optional</small>
      <input maxLength={180} placeholder="Extra pork loin" value={note} onChange={e=>write(e.target.value)}/></label>}
    {pair&&<label><input type="checkbox" checked={dessert} onChange={e=>also(e.target.checked)}/> Include dessert in this change</label>}
    {action==='move'&&<small>Guests and desserts stay on their dates. Ingredient swaps travel with the recipe.</small>}
    {!packed&&entry.recipe!==slot&&<small>Originally scheduled for {calendarLabel(calendarMeals(raw).find(m=>m.id===entry.recipe))}.</small>}
    {trial&&<div className="table-outlook" role="status">
      {affected.map(m=><p key={m.id}><b>{m.day.split(' ·')[0]}</b> · {m.name}{m.yieldCount?' · '+m.yieldCount+' plates':''}</p>)}
      {packed&&<p>{trial.jakeLunch?.batchDays||0} packed portions</p>}
      {action==='move'&&affected.map(m=><small key={m.date}>{m.day.split(' ·')[0]} · {['jake','laine'].map(p=>{
        const total=dayProtein(trial,m,p);
        return (p==='jake'?'Jake ':'Laine ')+Math.round(total.cal)+' kcal'+(total.complete?'':' listed');
      }).join(' · ')}</small>)}
      <p>Groceries left to buy · <b>{cash(cost(trial))}</b> {diff?'('+ (diff<0?'−':'+')+cash(Math.abs(diff))+')':'(unchanged)'}</p>
      {action!=='move'&&action!=='cook'&&action!=='reset'&&<small>Off-menu food stays out of nutrition totals. Check Pantry for any purchased ingredients left over.</small>}
      {action==='reset'&&<p>This restores all dates and meals. Guest counts, substitutions and notes stay saved.</p>}
    </div>}
    <div className="table-actions">
      {trial&&<button type="button" className="shire-button selected" onClick={()=>{home.save(change);close();}}>{action==='reset'?'Confirm reset':'Apply change'}</button>}
      <button type="button" className="quiet-button" onClick={close}>Cancel</button>
      {current.calendar&&action!=='reset'&&<button type="button" className="quiet-button" onClick={()=>choose('reset')}>Reset weekly schedule…</button>}
    </div>
  </div>;
}
function TableTools({meal,packed=false,calendar=false}){
  const home=useContext(HouseholdContext),week=useContext(FeedbackWeekContext);
  const [panel,set]=useState('');
  if(!home.current?.guestServingVersion||week!==home.current.id)return null;
  const toggle=name=>set(panel===name?'':name);
  const close=()=>set('');
  const id=meal?.slotId||meal?.id;
  const key=home.rows[calendarId(home.current)]?.updated_at||'';
  const log=meal&&home.rows[cookingKey(week,meal,home.person)];
  return <div className="table-tools">
    <div className="table-actions">
      {meal?.steps?.length>0&&!meal.unplanned&&<CookButton meal={meal} week={week}/>}
      {(packed||calendar)&&<button type="button" className="tool-link" aria-expanded={panel==='plans'} onClick={()=>toggle('plans')}>Change of plans</button>}
      {meal&&!meal.unplanned&&<button type="button" className="tool-link" aria-expanded={panel==='log'} onClick={()=>toggle('log')}>{log?.result?'✓ ':''}What we made</button>}
    </div>
    {panel==='plans'&&<CalendarEditor key={key+id} meal={meal} packed={packed} close={close}/>}
    {panel==='log'&&<KitchenLog key={week+id+home.person} meal={meal} home={home} close={close}/>}
  </div>;
}
