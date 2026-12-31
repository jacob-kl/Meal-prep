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
const KitchenContext=createContext(null);
const cookVersion=meal=>[meal.name,meal.yieldCount,...meal.steps,...(meal.plating?[JSON.stringify(meal.plating)]:[])].join('|');
function timerToken(){
  return Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
}
function timerSnapshot(meal){
  // Keep only the step information needed to return from an alert, never recipe photos.
  const {name,yieldCount,steps,timing,serving,methodName,parallel}=meal;
  return {name,yieldCount,steps,timing,serving,methodName,parallel,...(meal.plating?{plating:meal.plating}:{}),ingredients:meal.ingredients.map(({foodKey,item})=>({foodKey,item}))};
}
function validCookSave(old,meal){
  return old?.version===cookVersion(meal)&&old.checked&&old.timers&&Number.isInteger(old.page)&&
    old.page>=0&&old.page<=meal.steps.length+1;
}
function KitchenProvider({children}){
  const phone=globalThis.ShireMobile;
  const [active,setActive]=useState(null);
  const [info,setInfo]=useState(null);
  const [,refreshMethods]=useState(0);
  const memory=useRef(new Map());
  const load=key=>memory.current.has(key)?memory.current.get(key):fbRead(key,null);
  function write(key,data){
    try{fbWrite(key,data);memory.current.delete(key);return true;}
    catch{memory.current.set(key,data);return false;}
  }
  function chooseMethod(meal,choice){
    const key=meal.cookKey,old=load(key);
    if(Object.keys(old?.timers||{}).length)return;
    const next=mealWithMethod(meal,choice);
    if(next.methodId===meal.methodId&&next.parallel===meal.parallel)return;
    const persisted=write(meal.methodKey,choice);
    if(active?.key===key||validCookSave(old,meal)){
      const checked=active?.key===key?active.state.checked:old.checked;
      const state={checked,timers:{},version:cookVersion(next),page:0};
      const saved=write(key,state);
      if(active?.key===key)setActive({key,meal:next,state,volatile:!saved||!persisted});
    }
    refreshMethods(n=>n+1);
  }
  function focus(token){
    if(!/^[a-f0-9]{32}$/.test(token))return;
    const keys=new Set(memory.current.keys());
    try{
      for(let i=0;i<localStorage.length;i++){
        const key=localStorage.key(i);
        if(key?.startsWith('jl_cook_'))keys.add(key);
      }
    }catch{}
    for(const key of keys){
      const saved=load(key),meal=saved?.timerRecipe;
      if(!meal||!Array.isArray(meal.steps)||!validCookSave(saved,meal))continue;
      const t=Object.values(saved.timers).find(t=>t.token===token);
      if(!t||!Number.isInteger(t.step)||t.step<1||t.step>meal.steps.length)continue;
      document.querySelector('#table-settings[open]')?.close();
      const state={...saved,page:t.step};
      setActive({meal,key,state,volatile:!write(key,state)});
      return;
    }
  }
  const command=useCallback(async (action,data={})=>{
    if(!phone?.cookTimer)return;
    try{
      const result=await phone.cookTimer(action,data);
      setInfo(result);
      if(result.focus)focus(result.focus);
    }catch{setInfo({access:'error',armed:[]});}
  },[phone]);
  useEffect(()=>{
    if(!phone?.cookTimer)return;
    const refresh=()=>command('status');
    refresh();
    window.addEventListener('shire-timer-refresh',refresh);
    return ()=>window.removeEventListener('shire-timer-refresh',refresh);
  },[phone,command]);
  function arm(t,meal){
    command('start',{token:t.token,until:t.until,step:t.step,recipe:meal.name,label:t.label});
  }
  function open(key,meal){
    const old=load(key);
    // Never replace a running session after a recipe swap or a guest-count change.
    if(Object.keys(old?.timers||{}).length&&!validCookSave(old,meal)&&old.timerRecipe&&validCookSave(old,old.timerRecipe))
      meal=old.timerRecipe;
    const state=validCookSave(old,meal)?{...old,timers:{...old.timers}}:
      {version:cookVersion(meal),checked:{},page:0,timers:{}};
    // Upgrade still-running foreground timers the first time an older session is resumed.
    let migrated=false;
    if(phone?.cookTimer)for(const [id,t] of Object.entries(state.timers)){
      if(!t.token&&t.until>Date.now()){
        state.timers[id]={...t,token:timerToken()};
        arm(state.timers[id],meal);
        migrated=true;
      }
    }
    if(migrated)state.timerRecipe=timerSnapshot(meal);
    setActive({key,meal,state,volatile:migrated?!write(key,state):memory.current.has(key)});
  }
  function store(state){
    const {key,meal}=active;
    if(phone?.cookTimer){
      const old=load(key);
      if(old?.version&&old.version!==state.version){
        for(const t of Object.values(old.timers||{}))if(t.token)command('cancel',{token:t.token});
      }
      if(Object.keys(state.timers).length)state.timerRecipe=state.timerRecipe||timerSnapshot(meal);
      else delete state.timerRecipe;
    }
    setActive({...active,state,volatile:!write(key,state)});
  }
  return <KitchenContext.Provider value={{load,open,chooseMethod,info,command,arm,native:!!phone?.cookTimer}}>
    {children}
    {active&&<CookingView key={active.key} meal={active.meal} state={active.state} save={store}
      volatile={active.volatile} quit={()=>setActive(null)} finish={()=>{write(active.key,null);setActive(null);}}/>}
  </KitchenContext.Provider>;
}

function CookButton({meal,week}){
  const key=meal.cookKey||'jl_cook_'+week+'_'+meal.id;
  const {open,load}=useContext(KitchenContext);
  return <button type="button" className="cook-open" onClick={()=>open(key,meal)}>
    {validCookSave(load(key),meal)||Object.keys(load(key)?.timers||{}).length?'Resume cooking':'Cook'}
  </button>;
}
function TimerAccess({settings=false}){
  const {info,command}=useContext(KitchenContext);
  const [now,setNow]=useState(Date.now);
  const testUntil=info?.testUntil||0;
  useEffect(()=>{
    if(!settings||!testUntil)return;
    setNow(Date.now());
    const tick=setInterval(()=>{
      const t=Date.now();setNow(t);
      if(t>=testUntil){clearInterval(tick);command('status');}
    },250);
    return ()=>clearInterval(tick);
  },[settings,testUntil,command]);
  const ready=info?.access==='ready';
  const action={notifications:'Allow notifications',alarms:'Allow alarms & reminders',channel:'Turn on timer alerts',
    ready:'Sound & vibration',error:'Retry'}[info?.access];
  const message={notifications:'Allow notifications for alerts when your screen is locked.',
    alarms:'Allow Alarms & reminders so Android can alert you on time.',
    channel:'Cooking timer notifications are turned off.',error:'Couldn’t confirm background alerts.',
    ready:info?.silent?'Timer notifications are set to silent.':'Android will alert you even with the screen locked.'}[info?.access];
  const seconds=Math.max(0,Math.ceil((testUntil-now)/1000));
  return <div className="timer-access">
    <small>{message||'Checking timer access…'}{!settings&&!ready?' Keep Cook open for now.':''}</small>
    <div className="button-row">
      {settings&&ready&&(seconds?
        <button className="shire-button" onClick={()=>command('cancel',{token:'test'})}>Cancel test · {seconds}s</button>:
        <button className="shire-button selected" onClick={()=>command('test')}>Test in 10 seconds</button>)}
      {action&&<button className={ready?'quiet-button':'shire-button'} onClick={()=>command(info.access==='error'?'status':'enable')}>{action}</button>}
    </div>
    {settings&&ready&&<small>{info.floating==='on'?
      seconds?'Switch apps now to see the floating timer.':'Start a test, then switch apps to try the floating timer.':
      seconds?'Lock your screen now to try the alert.':'Start a test, then lock your phone. Sound follows your Android settings.'}</small>}
  </div>;
}
function FloatingTimerControl({settings=false}){
  const {info,command}=useContext(KitchenContext);
  const status=info?.floating;
  if(!status||(!settings&&status==='on'))return null;
  const label={off:'Float over other apps',hidden:'Show floating timer',permission:'Allow display over apps',
    error:'Retry floating timer'}[status];
  const note={off:'See the countdown when you switch apps. Android will ask for permission to appear on top.',
    permission:'In Android settings, select The Shire Table and allow it to appear on top.',
    on:'Tap the time to return to the app. Drag to move. Tap the timer count to switch timers or × to hide them. Timers keep running.',
    hidden:'Hidden for now. Your timers are still running. The display returns when you start a new timer.',
    error:'Couldn’t open the floating timer. Check “Appear on top” for The Shire Table in Android settings.'}[status];
  if(!settings)return <button type="button" className="quiet-button float-shortcut"
    onClick={()=>command('floatEnable')}>{label}</button>;
  return <div className="timer-access float-settings">
    <b>Floating timer{status==='on'?' · On':''}</b>
    <small>{note}</small>
    <div className="button-row">
      {label&&<button type="button" className="shire-button" onClick={()=>command('floatEnable')}>{label}</button>}
      {status!=='off'&&<button type="button" className="quiet-button" onClick={()=>command('floatDisable')}>Turn off floating timer</button>}
    </div>
  </div>;
}
function TimerSettings(){
  const {info}=useContext(KitchenContext);
  return <details className="choice-card timer-settings" name="table-option">
    <summary>Cooking timers <span>{!info?'Checking…':info.access==='ready'?
      info.silent?'Background alerts · silent':'Background alerts on':'Set up background alerts'}</span></summary>
    <TimerAccess settings/>
    <FloatingTimerControl settings/>
  </details>;
}
function CookingView({meal,state,save,quit,finish,volatile}){
  const {native,info,command,arm}=useContext(KitchenContext);
  const modal=useRef(null),lit=useKitchenScreen();
  const [now,setNow]=useState(Date.now);
  const {page,checked,timers}=state;
  const end=meal.steps.length+1,step=meal.steps[page-1],running=Object.keys(timers).length>0;
  const prep=meal.plating?.prep[page-1-meal.plating.offset];
  const pending=Object.values(timers).filter(t=>t.until>now);
  const needsSetup=native&&info?.access!=='ready'&&(pending.length>0||step&&recipeTimers(step).length>0);
  const scheduled=native&&pending.length>0&&pending.every(t=>info?.armed?.includes(t.token));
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
    if(t){
      if(native){t.token=timerToken();arm(t,meal);}
      next[id]=t;
    }else{
      if(next[id]?.token)command('cancel',{token:next[id].token});
      delete next[id];
    }
    setNow(Date.now());change({timers:next});
  }
  return <dialog ref={modal} className="cooking-room" aria-label={'Cooking '+meal.name} onCancel={e=>{e.preventDefault();quit();}}>
    <div className="cook-main">
      <div className="cook-top"><span className="shire-eyebrow">At the hearth · {meal.yieldCount} portions</span>
        <button className="quiet-button" onClick={quit}>Save & close</button></div>
      <h2>{meal.name}</h2>
      {page===0&&meal.methods?<CookingMethodPicker meal={meal} inCook/>:
        meal.methodName&&<span className="cook-device">{meal.methodName}{meal.parallel?' · Two zones':''}</span>}
      <div className="cook-progress">{Array.from({length:end+1},(_,i)=><span key={i} className={i<=page?'filled':''}/>)}</div>
      {Object.entries(timers).map(([id,t])=>{
        const seconds=Math.max(0,Math.ceil((t.until-now)/1000));
        return <div key={id} className={'cook-clock'+(seconds?'':' finished')}>
          <span>Step {t.step} · {t.label}</span><b role={seconds?'timer':'alert'}>{seconds?clockText(seconds):'Check now'}</b>
          <button className="quiet-button" onClick={()=>timer(id,null)}>{seconds?'Cancel':'Dismiss'}</button></div>;
      })}
      {page===0?<><h3>Gather your ingredients</h3>
        {!meal.methods&&meal.timing?.advancePrep&&<p className="table-outlook">{meal.timing.advancePrep}</p>}
        {meal.plating&&<details><summary>Serve by eye</summary><ServingGuide plating={meal.plating}/></details>}
        {meal.ingredients.map((i,n)=><label className="cook-check" key={n}>
          <input type="checkbox" checked={!!checked[n]} onChange={()=>change({checked:{...checked,[n]:!checked[n]}})}/>
          <span>{i.item}</span></label>)}</>:page===end?<><h3>Time to serve</h3>
          {meal.plating?<><ServingGuide plating={meal.plating}/><ServingLines text={meal.serving.instructions}/>
            <details><summary>All ingredients</summary><FamilyIngredients meal={meal}/></details></>:
            <><p className="cook-instruction">{meal.serving?.comparison||meal.serving?.shares||'Divide into '+meal.yieldCount+' equal portions.'}</p>
            <p>{meal.serving?.instructions}</p></>}</>:<>
        <h3>Step {page} of {end-1}{prep?' · Plan ahead':''}</h3>
        {prep?<ServingPrep plating={meal.plating} part={prep}/>:
          meal.plating?<div className="cook-instruction"><ServingLines text={step}/></div>:<p className="cook-instruction">{step}</p>}
        <div className="table-actions">{recipeTimers(step).map((t,n)=>{
          const id=page+'_'+n;
          return <button className="shire-button" key={id} disabled={!!timers[id]} onClick={()=>timer(id,{until:Date.now()+t.seconds*1000,step:page,label:t.label})}>
            {timers[id]?'Running':'Start timer'} · {t.label}</button>;
        })}</div>
        {ingredientsAtStep(meal,step).length>0&&<div className="table-outlook"><b>In this step · recipe totals</b>
          {ingredientsAtStep(meal,step).map(i=><p key={i.foodKey}>{i.item}</p>)}</div>}
        {meal.plating&&<details key={'guide'+page}><summary>Serve by eye</summary><ServingGuide plating={meal.plating}/></details>}
        <details key={'foods'+page}><summary>All ingredients</summary><FamilyIngredients meal={meal}/></details>
      </>}
      <div className="cook-footer">
        <div className="table-actions">
          {page>0&&<button className="shire-button" onClick={()=>change({page:page-1})}>Back</button>}
          <button className="shire-button selected" disabled={page===end&&running} onClick={()=>page===end?finish():change({page:page+1})}>
            {page===end?'Finish cooking':page===0?'Start cooking':page===end-1?'Serve':'Next step'}</button>
        </div>
        {needsSetup?<TimerAccess/>:<small>{lit?'Screen stays awake':'Screen follows your device settings'} · {pending.length?
          scheduled?(info.silent?'Silent background alerts on.':'Background alerts on.')+
            (info.floating==='on'?' Switch apps to see the timer.':' You can close Cook.'):
          'Keep this view open for timer alerts.':isReview?'Progress lasts until refresh.':'Progress saved on this device.'}</small>}
        {native&&pending.length>0&&<FloatingTimerControl/>}
        {page===end&&running&&<small>Dismiss or cancel timers to finish.</small>}
        {volatile&&<small>Storage unavailable. Keep this tab open.</small>}
      </div>
    </div>
  </dialog>;
}
