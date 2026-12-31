// Only used for customer families. Use the current member’s scoped cache.
function useFamilyPlates(config,enabled){
  const [state,setState]=useState(()=>enabled?fbRead('family-v1',null):null);
  const [status,setStatus]=useState(''),inFlight=useRef(false),order=useRef(0);
  const auth={Authorization:'Bearer '+config.code,'Content-Type':'application/json'};
  function update(next){
    setState(next);
    try{fbWrite('family-v1',next);}catch{setStatus('Free phone storage to keep family choices offline.')}
  }
  const refresh=useCallback(async()=>{
    if(!enabled||document.hidden||inFlight.current)return;
    const n=++order.current;
    try{
      const r=await fetch(config.url+'/family',{headers:auth,cache:'no-store'});
      if(r.status===401)return globalThis.ShireMobile.endFamilySession();
      if(!r.ok)throw Error();
      const result=await r.json();
      if(n===order.current){setStatus('');update(result)}
    }catch{if(n===order.current)setStatus('Offline. Reconnect to verify restrictions and save family changes.')}
  },[config.code,config.url,enabled]);
  useEffect(()=>{
    if(!enabled)return;
    refresh();
    const timer=setInterval(refresh,30000);
    window.addEventListener('online',refresh);window.addEventListener('schedule-changed',refresh);
    document.addEventListener('visibilitychange',refresh);
    return ()=>{order.current++;clearInterval(timer);window.removeEventListener('online',refresh);window.removeEventListener('schedule-changed',refresh);document.removeEventListener('visibilitychange',refresh)};
  },[enabled,refresh]);
  async function save(data){
    if(inFlight.current)throw Error('Wait for the current change to finish.');
    order.current++;inFlight.current=true;
    try{
      const res=await fetch(config.url+'/family',{method:'POST',headers:auth,body:JSON.stringify(data)});
      if(!res.ok)throw Error(res.status===409?'Changed elsewhere. Refresh before saving.':res.status===403?'Parent access required.':'Check the settings and reconnect before saving.');
      const saved=await res.json();
      if(saved.signedOut){globalThis.ShireMobile.endFamilySession();return saved}
      if(saved.record){
        const rec=saved.record;
        update({...state,records:[...state.records.filter(r=>r.id!==rec.id),rec]});
      }
      return saved;
    }finally{inFlight.current=false;refresh()}
  }
  return {state,status,refresh,save};
}
function YoungProfile({member,initial,parent,service}){
  const ref=useRef(),[message,set]=useState('');
  const [open,expand]=useState(false);
  useEffect(()=>{
    if(!open||!initial)return;
    const root=ref.current;
    showFamilyEditor(root,member,initial,async(values,version)=>{
      const saved=await service.save({op:'profile',child:member.id,values,version});
      set('Profile saved.');return saved;
    },!parent);
    return ()=>root.replaceChildren();
  },[open,member.id,initial?.version]);
  async function access(){
    if(!confirm('Change teen access and sign out the household? Everyone will need to sign in again.'))return;
    try{await service.save({op:'login',child:member.id,enabled:!member.login})}catch(e){set(e.message)}
  }
  return <details onToggle={e=>expand(e.currentTarget.open)}>
    <summary>{member.name} · {FamilyPlan.label(member)}</summary>
    {parent&&member.role==='teen'&&<><button className="shire-button" onClick={access}>{member.login?'Manage without a teen login':'Enable teen sign-in'}</button>
    <small>All parents must set PINs before teen sign-in is available.</small></>}
    <div ref={ref}/>{message&&<small role="status">{message}</small>}
  </details>;
}
function FamilyProfiles(){
  const {family}=useContext(HouseholdContext);
  if(!family)return null;
  const {service,actor}=family,parent=actor.role==='parent';
  if(!parent&&!FamilyPlan.minor(actor))return null;
  return <details name="table-option" className="choice-card young-profiles">
    <summary>{parent?'Children, teens & schedules':'My food preferences'}</summary>
    {service.state?service.state.members.filter(m=>FamilyPlan.minor(m)&&(parent||m.id===actor.id)).map(m=>
      <YoungProfile key={m.id} member={m} parent={parent} service={service} initial={service.state.profiles.find(p=>p.member===m.id)}/>
    ):<small>Connect to load profiles.</small>}
    <small>{service.status||'Changes sync to your planner. Changes to restrictions require a fresh menu review.'}</small>
  </details>;
}
function FamilyRating({part,save,canEdit,meal,family}){
  const F=FamilyPlan,initial=part.rating||{};
  const [form,update]=useState(initial),[message,set]=useState(''),[busy,working]=useState(false);
  const patch=(k,v)=>{update(old=>({...old,[k]:v,...(k==='taste'&&v==='skipped'?{finish:'',reason:'',ingredient:''}:{}),
    ...(k==='reason'||k==='finish'?{ingredient:''}:{}),...(k==='finish'?{reason:''}:{})}));set('')};
  const buttons=(label,k,opts)=><fieldset className="family-rate"><legend>{label}</legend>
    {Object.entries(opts).map(([value,name])=><button key={value} type="button" className={'shire-button'+(form[k]===value?' selected':'')}
    disabled={busy} aria-pressed={form[k]===value} onClick={()=>patch(k,form[k]===value?'':value)}>{name}</button>)}</fieldset>;
  async function submit(){
    if(!form.taste&&!form.finish&&!form.notes&&!form.offer)return set('Choose a response or add a note.');
    working(true);
    try{
      await save({op:'review',version:part.reviewVersion,taste:form.taste,finish:form.finish,reason:form.reason,ingredient:form.ingredient,
        notes:form.notes||'',offer:form.offer});
      set('Feedback saved.');
    }catch(e){set(e.message)}finally{working(false)}
  }
  const next=form.finish&&form.taste!=='skipped'?F.advice([...part.previous,{...form,size:part.size}],part.size):part.size;
  const [override,setOverride]=useState(null);
  const chosen=override??next;
  const food=part.plate.offer?.food;
  const pause=food&&part.offered&&form.offer==='declined'?F.retry(
    family.service.state.profiles.find(p=>p.member===part.id),food,
    [...family.service.state.records.filter(r=>r.kind==='review'&&r.child===part.id&&r.date<meal.date),{date:meal.date,food,offer:'declined'}],new Date(Date.parse(meal.date)+86400000).toISOString().slice(0,10)):'';
  return <details className="child-feedback"><summary>{memberName(part.id)} · {part.rating?'Review feedback':'Rate this plate'}</summary>
    {buttons('How did it go?','taste',F.taste)}
    {form.taste!=='skipped'&&buttons('Finished the meal?','finish',F.finish)}
    {form.finish==='left'&&<>
      <label>Why was some left?<select value={form.reason||'unknown'} onChange={e=>patch('reason',e.target.value)}>
        {Object.entries(F.reasons).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
      {['taste','texture'].includes(form.reason)&&<label>Which food?<select value={form.ingredient||''} onChange={e=>patch('ingredient',e.target.value)}>
        <option value="">Unsure</option>{Object.keys(part.amounts).map(k=><option key={k} value={k}>{family.week.catalog.get(k).name}</option>)}</select></label>}
    </>}
    {part.offered&&buttons('Optional taste · '+food,'offer',F.tries)}
    {pause&&<small>{pause}</small>}
    <label>Notes<input maxLength={500} value={form.notes||''} onChange={e=>patch('notes',e.target.value)}/></label>
    <div className="actions"><button className="shire-button selected" disabled={busy} onClick={submit}>Save feedback</button></div>
    {message&&<small role="status">{message}</small>}
    <div className="family-advice"><b>Next time · {next}%</b>
      {part.rating&&<small>Saved · {part.rating.size}% · {F.finish[part.rating.finish]||F.taste[part.rating.taste]||'Notes'}</small>}
      <small>{form.taste==='skipped'||form.finish==='left'&&form.reason!=='full'?'Taste or texture feedback won’t reduce a portion.':
      next!==part.size?'Two recent responses at this amount agree.':'Two matching responses at this portion can change the next suggestion.'}</small>
      {part.previous.map(r=><small key={r.id}>{r.date} · {r.size}% · {F.taste[r.taste]} {F.finish[r.finish]} {F.reasons[r.reason]}</small>)}
      {canEdit&&<details><summary>Preview next serving</summary>
        <label>Try a different amount<select value={chosen} onChange={e=>setOverride(Number(e.target.value))}>
          {[50,75,100,125,150].map(n=><option key={n} value={n}>{n}%</option>)}</select></label>
        {Object.entries(part.plate.options[part.style].items).map(([k,n])=>{
          const g=family.week.catalog.get(k),qty=n*chosen/100;
          const total=family.week.groceries.find(v=>v.id===k).required-part.amounts[k]+qty;
          return <small key={k}>{g.name} · {F.format(qty,g)} · {F.shoppingAmount(total,g)} on this list with that change</small>;
        })}
        <small>Preview only. Adjust the next meal when it appears. This week’s groceries stay unchanged.</small></details>}
    </div>
  </details>;
}
function FamilyPlate({part,meal,week}){
  const {family}=useContext(HouseholdContext);
  const {actor,service,revision}=family,F=FamilyPlan;
  const canEdit=actor.role==='parent';
  const [error,set]=useState(''),[busy,working]=useState(false);
  const save=data=>service.save({week,revision,meal:meal.id,child:part.id,choiceVersion:part.choiceVersion,...data});
  async function change(delta){
    working(true);set('');
    try{await save({op:'portion',version:part.choiceVersion,size:part.size,style:part.style,offer:part.offered,...delta})}
    catch(e){set(e.message)}finally{working(false)}
  }
  const name=memberName(part.id);
  return <section className="child-plate">
    <div className="plate-title"><b>{name}{part.place==='pack'?' · Pack to go':''}</b>
      <div className="plate-amount">
      {canEdit&&<button className="shire-button" aria-label={'Less for '+name} disabled={busy||part.size<=50} onClick={()=>change({size:part.size-25})}>−</button>}
      <output>{part.size}%</output>
      {canEdit&&<button className="shire-button" aria-label={'More for '+name} disabled={busy||part.size>=150} onClick={()=>change({size:part.size+25})}>+</button>}
      </div></div>
    <details className="serving-reference"><summary>Ingredient amounts</summary>
      <ServingLines text={part.serving}/></details>
    {busy&&<small role="status">Saving portion and groceries…</small>}
    {canEdit&&<>
      <label>Serving style<select aria-label={'Plate for '+name} value={part.style} disabled={busy} onChange={e=>change({style:e.target.value})}>
        {Object.keys(part.plate.options).map(k=><option key={k} value={k}>{F.styles[k]}</option>)}</select></label>
      <small>Suggested prep · {part.suggested}% of the planned amount. Changes update Provisions.</small>
      {part.plate.offer&&(part.blocked?<small>{part.plate.offer.food} · {part.blocked}</small>:
        <label className="taste-offer"><input type="checkbox" checked={part.offered} disabled={busy} onChange={e=>change({offer:e.target.checked})}/>Offer {part.plate.offer.food} on the side</label>)}
      {error&&<small role="alert">{error}</small>}
    </>}
    <ServingLines text={part.prep}/>
    {(canEdit||actor.id===part.id)&&<FamilyRating key={part.choiceVersion+'-'+part.reviewVersion} {...{part,save,canEdit,meal,family}}/>}
  </section>;
}
