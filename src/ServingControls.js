const ServingContext=React.createContext(null);
const PORTIONS_KEY='jl_shared_servings_v1';
function validPortion(row) {
  return row && typeof row.id==='string' && /^\d{4}-W\d{2}\/[\w-]{1,100}$/.test(row.id)
    && Number.isInteger(row.count) && row.count>=0 && row.count<=12 && fbTime(row)>0
    && (row.id.endsWith('/__visit') ? validVisitRange(row) && Number.isSafeInteger(row.cutoff) &&
      row.cutoff>=0 && row.cutoff<=fbTime(row) && typeof row.restore==='boolean' :
      row.follow===undefined||typeof row.follow==='boolean');
}
function useSharedServings(config) {
  const [rows,setRows]=useState(()=>fbRead(PORTIONS_KEY));
  const [status,setStatus]=useState('');
  const store=useRef(rows), inFlight=useRef(false), rerun=useRef(false);
  const active=useRef(config);
  active.current=config;
  const connected=config.url && config.code && ['Jake','Laine'].includes(config.person);
  function update(row) {
    const next={...store.current,[row.id]:row};
    store.current=next;
    setRows(next);
    try {fbWrite(PORTIONS_KEY,next);}
    catch {setStatus('Browser storage unavailable. Keep this page open until synced.');}
  }
  function accept(remote) {
    if(!validPortion(remote)) throw Error('Invalid guest data');
    const local=store.current[remote.id];
    if(!local || fbTime(remote)>fbTime(local) ||
       (fbTime(remote)===fbTime(local) && (local.pending || local.count!==remote.count ||
        local.start!==remote.start || local.end!==remote.end || local.cutoff!==remote.cutoff ||
        local.restore!==remote.restore || local.follow!==remote.follow))) {
      update({...remote,pending:false});
    }
  }
  const sync=useCallback(async()=>{
    if(!connected) return;
    if(inFlight.current){rerun.current=true;return;}
    inFlight.current=true;
    setStatus('Syncing guest counts…');
    const request=async row=>{
      const res=await fetch(config.url.replace(/\/+$/,'')+'/servings',{
        method:row?'POST':'GET',cache:'no-store',signal:AbortSignal.timeout(12000),
        headers:{Authorization:'Bearer '+config.code,'Content-Type':'application/json'},
        body:row?JSON.stringify({id:row.id,count:row.count,updated_at:row.updated_at,editor:config.person,
          start:row.start,end:row.end,restore:row.restore,cutoff:row.cutoff,follow:row.follow}):undefined
      });
      if(!res.ok)throw Error('HTTP '+res.status);
      const data=await res.json();
      if(active.current!==config||data.person!==config.person)throw Error('Check sync settings');
      return data;
    };
    try {
      // Verify the active identity before submitting pending offline changes.
      const data=await request();
      if(!Array.isArray(data.servings))throw Error('Invalid guest data');
      data.servings.forEach(accept);
      for(const row of Object.values(store.current).filter(r=>r.pending)) {
        if(active.current!==config)break;
        const {record}=await request(row);
        if(record?.id!==row.id||!validPortion(record)||
           (row.follow!==undefined && record.follow===undefined))throw Error('Missing acknowledgement');
        accept(record);
      }
      if(active.current===config) setStatus('Guest counts synced · '+new Date().toLocaleTimeString());
    }catch(e){
      if(active.current===config)setStatus('Guest sync unavailable. Changes pending on this device. '+e.message);
    }finally{
      inFlight.current=false;
      if(rerun.current){rerun.current=false;window.dispatchEvent(new Event('jl-guest-retry'));}
    }
  },[config,connected]);
  useEffect(()=>{
    function refresh(event) {
      if(event.key!==PORTIONS_KEY)return;
      const changes=fbRead(PORTIONS_KEY);
      const next={...store.current};
      for(const r of Object.values(changes)){
        if(validPortion(r) && fbTime(r)>=fbTime(next[r.id]))next[r.id]=r;
      }
      store.current=next;setRows(next);
    }
    function visible(){if(!document.hidden)sync();}
    window.addEventListener('storage',refresh);
    window.addEventListener('online',sync);
    window.addEventListener('focus',visible);
    window.addEventListener('jl-guest-retry',sync);
    document.addEventListener('visibilitychange',visible);
    sync();
    const timer=setInterval(visible,30000);
    return ()=>{
      clearInterval(timer);
      window.removeEventListener('storage',refresh);
      window.removeEventListener('online',sync);
      window.removeEventListener('focus',visible);
      window.removeEventListener('jl-guest-retry',sync);
      document.removeEventListener('visibilitychange',visible);
    };
  },[sync]);
  function write(record) {
    if(!validPortion(record))return;
    update(record);
    sync();
  }
  function change(id,count,follow=false) {
    const visit=store.current[id.split('/')[0]+'/__visit'];
    const updated_at=new Date(Math.max(Date.now(),fbTime(store.current[id])+1,fbTime(visit)+1)).toISOString();
    write({id,count,updated_at,pending:true,...(follow?{follow:true}:{})});
  }
  function schedule(visit,range,keep=true,restore=false) {
    if(!validVisitRange(range))return;
    const latest=Math.max(fbTime(store.current[visit.id]),...Object.keys(visit.perMeal).map(k=>fbTime(store.current[k])));
    const stamp=Math.max(Date.now(),latest+1);
    write({id:visit.id,start:range.start,end:range.end,count:range.count,restore,
      cutoff:keep&&!restore&&range.count>0?visit.cutoff:stamp,updated_at:new Date(stamp).toISOString(),pending:true});
  }
  return {rows,change,schedule,sync,status:connected?status:'Guest counts are local. Connect both devices in Settings → Meal feedback to share them.'};
}
function ServingControl({meal}){
  const svc=useContext(ServingContext);
  const T=getT(useDark());
  const [open,setOpen]=useState(false);
  const p=meal.guestPlan;
  if(!svc||!p||meal.guests==null)return null;
  const goal=meal.scheduledGuests??p.defaultCount;
  const individual=meal.scheduledGuests==null;
  const setCount=n=>{setOpen(false);svc.change(p.key,n,!individual&&n===goal);};
  const reset=(meal.customGuests||meal.guests!==goal) &&
    <button type="button" className="quiet-button" onClick={()=>setCount(goal)}>
      {individual?'Reset to '+goal:'Use schedule ('+(goal?'+'+goal:'none')+')'}
    </button>;
  const invite=!meal.guests&&<label className="hobbit-invite">
    <input type="checkbox" checked={open} aria-label={'Invite a hobbit for '+meal.name}
      onChange={e=>setOpen(e.target.checked)}/>Invite a hobbit
  </label>;
  if(invite&&!open)return <div className="hobbit-line">{invite}{reset}</div>;
  return <div style={{margin:'12px 0',padding:'10px 12px',background:T.accentSoft,borderRadius:12,color:T.accent}}>
    <div style={{display:'flex',gap:10,alignItems:'center',flexWrap:'wrap',fontSize:14}}>
      {invite||<strong>Extra servings</strong>}
      <select aria-label={'Extra servings for '+meal.name} value={meal.guests}
        onChange={e=>setCount(Number(e.target.value))}
        style={{fontSize:16,padding:'7px 12px',borderRadius:9,background:T.card,color:T.text,border:'1px solid '+T.border}}>
        {Array.from({length:13},(_,i)=><option key={i} value={i}>{i?'+'+i:'None'}</option>)}
      </select>
      <span>{meal.yieldCount} total</span>
      {reset}
    </div>
    <div style={{fontSize:12,lineHeight:1.6,marginTop:5}}>
      {meal.guests>0 ? <>Each extra · {Math.round(p.macros.cal)} kcal · {p.macros.totalCarbs.toFixed(1)} g total carbs · {p.macros.carbs.toFixed(1)} g net. </> : null}
      {p.parts?.every(part=>part===p.parts[0])?'Everyone gets the same serving. ':
        p.parts && p.parts[0]===p.parts[2]?'Each extra serving matches Jake’s portion. ':'Each extra is one more portion of this recipe. '}
      Provisions update automatically. {svc.rows[p.key]?.pending?'Pending sync.':''}
    </div>
  </div>;
}
function VisitForm({visit,svc}){
  const [draft,setDraft]=useState(()=>visitDraft(visit.range));
  const [keep,setKeep]=useState(true);
  const {start,end,count}=draft;
  const range={start,end,count};
  const edit=(field,value)=>setDraft(visitSelection(visit.days,draft,field,value));
  const valid=validVisitRange(range);
  const selected=valid?visit.slots.filter(s=>s.slot>=start&&s.slot<=end):[];
  const planned=selected.filter(s=>!visit.paused?.has(s.plans[0].key));
  const desserts=selected.flatMap(s=>s.plans.slice(1)).filter(p=>!visit.paused?.has(p.key)).length;
  const exceptions=visit.overrides.length;
  const changed=count!==visit.range.count||start!==visit.range.start||end!==visit.range.end;
  const ready=valid&&(count?changed||(!keep&&exceptions>0):visit.active.length>0||changed);
  const endpoint=(edge,title)=>{
    const day=draft[edge+'Day'];
    const {label,meals}=visit.days[day];
    return <div role="group" aria-label={title+' meal'} className="visit-endpoint">
      <label>{title} meal
        <select aria-label={title+' day'} value={day} onChange={e=>edit(edge+'Day',Number(e.target.value))}>
          {visit.days.map((d,i)=><option key={i} value={i}>{d.label}</option>)}
        </select>
      </label>
      <div className="visit-ticks">
        {VISIT_MEALS.map((name,kind)=>{
          const available=meals.includes(kind);
          return <label key={name} className={available?'':'unavailable'}>
            <input type="checkbox" aria-label={title+' meal, '+label+' '+name.toLowerCase()}
              disabled={!available} checked={available&&draft[edge]===day*3+kind}
              onChange={e=>edit(edge,e.target.checked?kind:null)}/>
            {name}
          </label>;
        })}
      </div>
    </div>;
  };
  const noMeals=[draft.startDay,draft.endDay].find(day=>!visit.days[day].meals.length);
  return <form className="visit-form" onSubmit={e=>{
    e.preventDefault();
    if(ready)svc.schedule(visit,range,keep);
  }}>
    <div className="visit-fields">
      {endpoint('start','First')}
      {endpoint('end','Last')}
      <label className="visit-count">Extra guests<select value={count} onChange={e=>edit('count',Number(e.target.value))}>
        {Array.from({length:13},(_,n)=><option key={n} value={n}>{n||'None'}</option>)}
      </select></label>
    </div>
    <p className="muted" aria-live="polite">{noMeals!==undefined?
      'No shared meals on '+visit.days[noMeals].label+'. Choose another day.':
      !valid?'Select one meal for each day.':count?
      <>{planned.length} shared {planned.length===1?'meal':'meals'}{desserts?' and '+desserts+(desserts===1?' dessert':' desserts'):''}. {visit.paused?.size?'Off-menu meals stay excluded. ':''}Adjust any meal on its card.</>:
      'Clear this week’s shared guest counts, including individual changes.'}</p>
    {exceptions>0&&range.count>0&&<label className="visit-keep">
      <input type="checkbox" checked={keep} onChange={e=>setKeep(e.target.checked)}/>
      Keep {exceptions} individual {exceptions===1?'change':'changes'}, even outside the visit
    </label>}
    <div className="visit-actions">
      <button type="submit" className="shire-button selected" disabled={!ready}>{range.count?'Apply schedule':'Clear guests'}</button>
      {(visit.changed||visit.customRange||exceptions>0)&&
        <button type="button" className="quiet-button" onClick={()=>svc.schedule(visit,visit.defaults,false,true)}>Restore planned meals</button>}
    </div>
  </form>;
}
function VisitingGuests({week}){
  const svc=useContext(ServingContext);
  const visit=week.visit;
  if(!svc||!visit)return null;
  return <details className="choice-card visit-panel" name="table-option">
    <summary>Visiting guests <span>{visitSummary(visit)}</span></summary>
    <VisitForm key={visit.id+visit.version} visit={visit} svc={svc}/>
    <ServingStatus week={week}/>
  </details>;
}
function ServingStatus(){
  const svc=useContext(ServingContext);
  return <div className="visit-status">
    <span role="status" className="muted">{svc.status}</span>
    <button className="quiet-button" onClick={svc.sync}>Sync servings</button>
  </div>;
}
