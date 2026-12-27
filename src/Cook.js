// Only durations in the selected recipe become timers. Time ranges prompt at
// their lower bound. A running timer is an absolute deadline, not a tick count.
function recipeTimers(step){
  const found=[];
  const time=/(\d+(?:\.\d+)?)(?:\s*(?:–|-|to)\s*(\d+))?\s*(seconds?|secs?|minutes?|mins?|hours?|hrs?)\b/gi;
  for(const m of step.matchAll(time)){
    const unit=m[3][0].toLowerCase();
    const seconds=Number(m[1])*(unit==='h'?3600:unit==='m'?60:1);
    if(seconds>0)found.push({seconds,label:m[2]?'Check at '+m[1]+' '+m[3]:m[0]});
  }
  return found;
}
const kitchenAliases={loin:'loin|pork|medallions',beans:'green beans|beans',cauli:'cauliflower',cc:'cream cheese',
  choc:'chocolate|ganache',parm:'parmesan',flour:'almond flour|flour',pepper:'peppers?',radish:'radishes|radish',
  sweet:'sweetener|monk fruit',steak:'steak|sirloin',lamb:'lamb|chops?',zuc:'zucchini|boats',oil:'oil',egg:'eggs?|yolks?|whites?',
  pecan:'pecans?|nuts',chicken:'chicken|thighs',cod:'cod|fish',salmon:'salmon|fish',groundchicken:'chicken',poblano:'poblanos?'};
function ingredientsAtStep(meal,text){
  return meal.ingredients.filter(i=>{
    const words=kitchenAliases[i.foodKey]||i.foodKey;
    return words&&/^[a-z |?]+$/i.test(words)&&new RegExp('\\b(?:'+words+')\\b','i').test(text);
  });
}
function clockText(seconds){
  return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
}
function useKitchenScreen(){
  const [lit,set]=useState(false);
  useEffect(()=>{
    let live=true,lock;
    async function hold(){
      if(!live||document.hidden||!navigator.wakeLock||lock&&!lock.released)return;
      try{
        const handle=await navigator.wakeLock.request('screen');
        if(!live){handle.release();return;}
        lock=handle;set(true);
        handle.addEventListener('release',()=>{if(live&&handle===lock)set(false);});
      }catch{if(live)set(false);}
    }
    hold();document.addEventListener('visibilitychange',hold);
    return ()=>{live=false;document.removeEventListener('visibilitychange',hold);lock?.release().catch(()=>{});};
  },[]);
  return lit;
}
function CookButton({meal,week}){
  const key='jl_cook_'+week+'_'+meal.id;
  const version=[meal.name,meal.yieldCount,...meal.steps].join('|');
  return <CookSession key={key+version} meal={meal} storageKey={key} version={version}/>;
}
function CookSession({meal,storageKey,version}){
  const [open,show]=useState(false);
  const [saved,save]=useState(()=>{const old=fbRead(storageKey);
    return old.version===version&&old.checked&&old.timers&&Number.isInteger(old.page)&&old.page>=0&&old.page<=meal.steps.length+1?old:null;});
  const [volatile,warn]=useState(false);
  function store(data){
    save(data);
    try{fbWrite(storageKey,data);}catch{warn(true);}
  }
  return <>
    <button type="button" className="cook-open" onClick={()=>show(true)}>{saved?'Resume cooking':'Cook'}</button>
    {open&&<CookingView meal={meal} state={saved||{version,checked:{},page:0,timers:{}}}
      save={store} volatile={volatile} quit={()=>show(false)} finish={()=>{store(null);show(false);}}/>}
  </>;
}
function CookingView({meal,state,save,quit,finish,volatile}){
  const modal=useRef(null),lit=useKitchenScreen();
  const [now,setNow]=useState(Date.now);
  const {page,checked,timers}=state;
  const end=meal.steps.length+1,step=meal.steps[page-1],running=Object.keys(timers).length>0;
  const change=patch=>save({...state,...patch});
  useEffect(()=>{
    const el=modal.current,overflow=document.body.style.overflow;
    el.showModal();document.body.style.overflow='hidden';
    return ()=>{el.close();document.body.style.overflow=overflow;};
  },[]);
  useEffect(()=>{modal.current.scrollTop=0;},[page]);
  useEffect(()=>{if(running){const tick=setInterval(()=>setNow(Date.now()),400);return ()=>clearInterval(tick);}},[running]);
  function timer(id,t){
    const next={...timers};
    if(t)next[id]=t;else delete next[id];
    setNow(Date.now());change({timers:next});
  }
  return <dialog ref={modal} className="cooking-room" aria-label={'Cooking '+meal.name} onCancel={e=>{e.preventDefault();quit();}}>
    <div className="cook-main">
      <div className="cook-top"><span className="shire-eyebrow">At the hearth · {meal.yieldCount} portions</span>
        <button className="quiet-button" onClick={quit}>Save & close</button></div>
      <h2>{meal.name}</h2>
      <div className="cook-progress">{Array.from({length:end+1},(_,i)=><span key={i} className={i<=page?'filled':''}/>)}</div>
      {Object.entries(timers).map(([id,t])=>{
        const seconds=Math.max(0,Math.ceil((t.until-now)/1000));
        return <div key={id} className={'cook-clock'+(seconds?'':' finished')}>
          <span>Step {t.step} · {t.label}</span><b role={seconds?'timer':'alert'}>{seconds?clockText(seconds):'Check now'}</b>
          <button className="quiet-button" onClick={()=>timer(id,null)}>{seconds?'Cancel':'Dismiss'}</button></div>;
      })}
      {page===0?<><h3>Gather your ingredients</h3>
        {meal.timing?.advancePrep&&<p className="table-outlook">{meal.timing.advancePrep}</p>}
        {meal.ingredients.map((i,n)=><label className="cook-check" key={n}>
          <input type="checkbox" checked={!!checked[n]} onChange={()=>change({checked:{...checked,[n]:!checked[n]}})}/>
          <span>{i.item}</span></label>)}</>:page===end?<><h3>Time to serve</h3>
          <p className="cook-instruction">{meal.serving?.comparison||meal.serving?.shares||'Divide into '+meal.yieldCount+' equal portions.'}</p>
          <p>{meal.serving?.instructions}</p></>:<>
        <h3>Step {page} of {end-1}</h3><p className="cook-instruction">{step}</p>
        <div className="table-actions">{recipeTimers(step).map((t,n)=>{
          const id=page+'_'+n;
          return <button className="shire-button" key={id} disabled={!!timers[id]} onClick={()=>timer(id,{until:Date.now()+t.seconds*1000,step:page,label:t.label})}>
            {timers[id]?'Running':'Start timer'} · {t.label}</button>;
        })}</div>
        {ingredientsAtStep(meal,step).length>0&&<div className="table-outlook"><b>In this step · recipe totals</b>
          {ingredientsAtStep(meal,step).map(i=><p key={i.foodKey}>{i.item}</p>)}</div>}
        <details><summary>All ingredients</summary>{meal.ingredients.map((i,n)=><p key={n}>{i.item}</p>)}</details>
      </>}
      <div className="cook-footer">
        <div className="table-actions">
          {page>0&&<button className="shire-button" onClick={()=>change({page:page-1})}>Back</button>}
          <button className="shire-button selected" disabled={page===end&&running} onClick={()=>page===end?finish():change({page:page+1})}>
            {page===end?'Finish cooking':page===0?'Start cooking':page===end-1?'Serve':'Next step'}</button>
        </div>
        <small>{lit?'Screen stays awake':'Screen follows your device settings'} · {running?'Keep this view open for timer alerts.':isReview?'Progress lasts until refresh.':'Progress saved on this device.'}</small>
        {page===end&&running&&<small>Dismiss or cancel timers to finish.</small>}
        {volatile&&<small>Storage unavailable. Keep this tab open.</small>}
      </div>
    </div>
  </dialog>;
}
