// Service menus have a roster and dated recipe cards. Use the existing feedback,
// photo, shopping, cooking and timer logic with the signed-in member's storage.
function memberName(id){
  return globalThis.ShireMobile?.account?.members.find(m=>m.id===id)?.name||id;
}
function AccountPanel(){
  const phone=globalThis.ShireMobile,a=phone.account;
  const [error,setError]=useState(''),[member,select]=useState(a?.member);
  const [locked,setLocked]=useState(()=>a?.members.find(m=>m.id===a.member)?.pin);
  const problem=e=>setError(e.status===403?'Check the PIN.':e.status===429?'Too many attempts. Wait 15 minutes.':'Reconnect and try again.');
  async function save(e,remove=false){
    e.preventDefault();
    const f=e.currentTarget.closest('form'),fields=f.elements;
    const value=remove?'':fields.next.value;
    if(!remove&&(!/^\d{4,8}$/.test(value)||fields.confirmation.value!==value))return setError('Enter the same 4–8 digits twice.');
    if(remove&&!confirm('Remove your PIN? Anyone signed into the household can select your profile.'))return;
    try{
      await phone.savePin(fields.current?.value||'',value);
      f.reset();setLocked(!remove);setError(remove?'PIN removed.':'PIN saved. Other devices must sign in to this profile again.');
    }catch(e){problem(e);}
  }
  return <section className="choice-card account-panel">
    <div className="shire-eyebrow">{a?a.surname+' household':'Existing household'}</div>
    {a&&<><p>Signed in as <b>{memberName(a.member)}</b></p>
    {a.members.filter(FamilyPlan.login).length>1&&<details name="table-option" onToggle={e=>{if(!e.currentTarget.open){select(a.member);setError('');}}}>
      <summary>Switch member</summary>
      <form className="profile-fields" autoComplete="off" onSubmit={e=>{
        e.preventDefault();
        const field=e.currentTarget.elements.memberPin;
        phone.changeMember(member,field?.value||'').catch(problem);
        if(field)field.value='';
      }}>
        <label>Member<select value={member} onChange={e=>{select(e.target.value);setError('');}}>
          {a.members.filter(FamilyPlan.login).map(m=><option key={m.id} value={m.id}>{m.name}</option>)}</select></label>
        {member!==a.member&&a.members.find(m=>m.id===member)?.pin&&<label>Member PIN<input type="password" name="memberPin" inputMode="numeric" maxLength={8} required/></label>}
        <button disabled={member===a.member} className="shire-button">Switch member</button>
      </form>
    </details>}
    <details name="table-option" onToggle={e=>{if(!e.currentTarget.open)e.currentTarget.querySelector('form').reset();setError('');}}>
      <summary>{locked?'Change my PIN':'Set my PIN'}</summary>
      <form className="profile-fields" autoComplete="off" onSubmit={save}>
        <small>Optional · 4–8 digits. A PIN protects profile selection. Household ratings, menus and groceries stay shared. Ask your planner for a reset if you forget it.</small>
        {locked&&<label>Current PIN<input type="password" inputMode="numeric" name="current" maxLength={8}/></label>}
        <label>New PIN<input type="password" inputMode="numeric" name="next" maxLength={8}/></label>
        <label>Confirm PIN<input type="password" inputMode="numeric" name="confirmation" maxLength={8}/></label>
        <div className="button-row"><button className="shire-button selected">Save PIN</button>
        {locked&&<button className="quiet-button" type="button" onClick={e=>save(e,true)}>Remove PIN</button>}</div>
      </form>
    </details></>}
    {error&&<small role="status">{error}</small>}
    {!a&&<small>Set up your household key with your planner before logging out.</small>}
    <button className="shire-button" onClick={phone.logout}>Log out</button>
  </section>;
}
function MemberSync(){
  const fb=useContext(FeedbackContext);
  const count=fbPending(fb.local,fb.acks,fb.config.person).length;
  return <details className="choice-card"><summary>Meal feedback · {memberName(fb.config.person)}</summary>
    <p>{count} pending · {fb.status}</p>
    <p className="muted">Ratings and notes are visible to your household and planner.</p>
    <button className="shire-button" onClick={fb.sync}>Sync now</button>
  </details>;
}
function familyDate(date=new Date()){
  return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
}
function familyLabel(date){
  return new Date(date+'T12:00:00').toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'});
}
function familyWeek(){
  const now=new Date(),d=new Date(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()));
  d.setUTCDate(d.getUTCDate()+4-(d.getUTCDay()||7));
  return d.getUTCFullYear()+'-W'+String(Math.ceil(((d-Date.UTC(d.getUTCFullYear(),0,1))/86400000+1)/7)).padStart(2,'0');
}
function useFamilyMenu(config){
  const [pack,setPack]=useState(()=>fbRead('menu',null));
  const [weeks,setWeeks]=useState(()=>fbRead('weeks',[]));
  const [status,setStatus]=useState('Checking for a menu…'),[busy,setBusy]=useState(false);
  const live=useRef(pack),pending=useRef(false),pinned=useRef('');
  const check=useCallback(async choice=>{
    if(pending.current)return;
    pending.current=true;setBusy(true);
    const get=async path=>{
      const response=await fetch(config.url+path,{headers:{Authorization:'Bearer '+config.code,'X-Shire-Cook':config.person},cache:'no-store'});
      if(!response.ok)throw Error();
      return response.json();
    };
    try{
      const rows=(await get('/weeks')).weeks;
      setWeeks(rows);
      const target=choice||pinned.current||rows.find(w=>w.week<=familyWeek())?.week||rows.at(-1)?.week;
      const match=rows.find(w=>w.week===target);
      if(!match){
        live.current=null;setPack(null);localStorage.removeItem('menu');
        setStatus('Your planner hasn’t posted a menu yet. Check back soon.');
      }else{
        let next=live.current;
        if(target!==next?.week.id||match.revision!==next.revision){
          next=await get('/weeks/'+target);
          if(next.week?.id!==target||next.revision!==match.revision)throw Error();
          const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(next.week)));
          if(Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('')!==match.revision)throw Error();
          setPack(next);live.current=next;
        }
        if(choice)pinned.current=choice;
        try{
          fbWrite('menu',next);fbWrite('weeks',rows);
          setStatus('Menu up to date · Available offline');
        }catch{setStatus('Menu open. Free space to save it for offline use.');}
      }
    }catch{setStatus(live.current?'Can’t refresh. Showing your saved menu.':'Connect to the internet to load your first menu.');}
    finally{pending.current=false;setBusy(false);}
  },[config]);
  useEffect(()=>{
    const refresh=()=>{if(!document.hidden){check();globalThis.ShireMobile.checkApp(config);}};
    refresh();
    const timer=setInterval(refresh,15*60000);
    document.addEventListener('visibilitychange',refresh);window.addEventListener('online',refresh);
    return ()=>{clearInterval(timer);document.removeEventListener('visibilitychange',refresh);window.removeEventListener('online',refresh);};
  },[check,config]);
  return {week:pack?.week,revision:pack?.revision,weeks,status,busy,check};
}
function FamilyRecipe({recipe,week,batchPage=false}){
  const {load}=useContext(KitchenContext);
  const {person}=useContext(HouseholdContext);
  const methodKey='jl_device_'+week+'_'+recipe.id,cookKey='jl_cook_'+week+'_'+recipe.id;
  const enrich=o=>({...o,timing:{...o.timing,advancePrep:recipe.advancePrep}});
  const methods=recipe.methods.map(o=>({...enrich(o),parallel:o.parallel?enrich(o.parallel):null}));
  const serving=recipe.portions[person]?.serving;
  const meal=mealWithMethod({...recipe,methods,methodKey,cookKey,yieldCount:recipe.servings,
    ingredients:recipe.ingredients.map(item=>({item})),serving:{comparison:serving?'Your portion · '+serving:'',instructions:recipe.serve}},load(methodKey));
  return <article className="choice-card family-meal" id={recipe.boxes&&batchPage?'batch-'+recipe.id:undefined} tabIndex={recipe.boxes&&batchPage?-1:undefined}>
    <div className="shire-eyebrow">{recipe.boxes?'Batch meal prep · ':''}{recipe.slot} · {recipe.servings} {recipe.boxes?(recipe.servings===1?'container':'containers'):(recipe.servings===1?'portion':'portions')}</div>
    {recipe.packing?.map(line=><p key={line}>{line}</p>)}
    {!!recipe.packed?.length&&<small>Pack to go for {recipe.packed.join(', ')}</small>}
    <h3><Favorite name={recipe.name}/>{recipe.name}</h3>
    {methods.length===1?<small>{methods[0].label}{methods[0].detail?' · '+methods[0].detail:''}</small>:<CookingMethodPicker meal={meal}/>}
    <RecipeTiming recipe={meal}/>
    {meal.plating?<details className="serving-toggle"><summary>Serve by eye</summary>
      <ServingGuide plating={meal.plating}/><ServingLines text={recipe.serve}/>
    </details>:serving&&<p><strong>{memberName(person)}</strong> · {serving}</p>}
    {!!recipe.parts?.length&&<details className="family-plates"><summary>Family portions &amp; feedback · {recipe.parts.length}</summary>
      {recipe.parts.map(part=><FamilyPlate key={part.id} part={part} meal={recipe} week={week}/>)}
    </details>}
    <div className="table-actions"><CookButton meal={meal} week={week}/></div>
    <details className="family-ingredients"><summary>Ingredients</summary><FamilyIngredients meal={meal}/></details>
    <details><summary>Steps &amp; serving</summary><FamilyDirections meal={meal}/></details>
    <details><summary>Rate this meal</summary><MealRating mealKey={recipe.id} mealName={recipe.name}/></details>
  </article>;
}
function FamilyShopping({week}){
  const home=useContext(HouseholdContext),[hide,setHide]=useState(false),[extra,setExtra]=useState('');
  const prefix='buy/'+week.id+'/';
  const covered=g=>{const mark=home.rows[prefix+g.id]?.mark;return mark?.unit===g.unit?mark?.covered||0:0};
  const mark=g=>week.family?covered(g)>=g.required:home.rows[prefix+g.id]?.mark===true;
  const groups=[...new Set(week.groceries.map(g=>g.group))];
  const extras=Object.values(home.rows).filter(r=>r.id.startsWith('extra/'+week.id+'/')&&!r.removed);
  function save(e){
    e.preventDefault();const name=extra.trim();if(!name)return;
    const id='extra/'+week.id+'/'+name.toLowerCase().normalize('NFKC').replace(/\s+/g,' ').replaceAll('/','∕');
    home.save({id,kind:'extra',name,qty:'',done:false,removed:false});setExtra('');
  }
  return <div className="choice-card family-groceries">
    <h3>Provisions</h3>
    <p>{week.groceries.filter(mark).length} of {week.groceries.length} checked · {home.status||(Object.values(home.rows).some(r=>r.pending)?'Sync pending':home.lastSync?'Synced '+home.lastSync:'Connecting…')}</p>
    <label><input type="checkbox" checked={hide} onChange={()=>setHide(!hide)}/> Hide checked</label>
    {groups.map(group=><section key={group}><h4>{group}</h4>
      {week.groceries.filter(g=>g.group===group&&(!hide||!mark(g))).map(g=><label key={g.id}>
        <input type="checkbox" checked={mark(g)} onChange={()=>home.save({kind:'buy',id:prefix+g.id,name:g.name,mark:week.family&&!mark(g)?{unit:g.unit,covered:g.required}:!mark(g)})}/>
        <span>{g.name}<small>{week.family?FamilyPlan.shoppingAmount(g.required,g):g.amount}</small>
          {week.family&&!mark(g)&&covered(g)>0&&<small className="serving-needed">Still need {FamilyPlan.shoppingAmount(g.required-covered(g),g)}</small>}</span></label>)}</section>)}
    <h4>Extras</h4>
    {extras.filter(r=>!hide||!r.done).map(r=><div className="button-row" key={r.id}><label><input type="checkbox" checked={r.done} onChange={()=>home.save({...r,done:!r.done})}/>{r.name}</label>
      <button className="quiet-button" onClick={()=>home.save({...r,removed:true})}>Remove</button></div>)}
    <form className="button-row" onSubmit={save}><input placeholder="Add an item" aria-label="Extra grocery item" value={extra} maxLength={80} onChange={e=>setExtra(e.target.value)}/><button className="shire-button">Add</button></form>
    <ReceiptPanel week={week.id}/>
  </div>;
}
// ISO week one contains January 4. Use UTC for labels, even across a DST or year boundary.
function familyRange(id){
  const [year,n]=id.split('-W').map(Number);
  const jan4=new Date(Date.UTC(year,0,4));
  const first=new Date(Date.UTC(year,0,4-(jan4.getUTCDay()+6)%7+7*(n-1)));
  const last=new Date(+first+6*86400000);
  const month=d=>d.toLocaleDateString('en-US',{timeZone:'UTC',month:'short'});
  return month(first)+' '+first.getUTCDate()+'–'+(first.getUTCMonth()===last.getUTCMonth()?'':month(last)+' ')+last.getUTCDate();
}
function FamilyWeekPicker({menu}){
  const current=menu.week.id;
  const list=useRef(null);
  const group=(title,test)=>{
    const rows=menu.weeks.filter(w=>test(w.week));
    if(!rows.length)return null;
    return <section aria-label={title}>
      <h3>{title}</h3>
      {rows.map(({week})=><button type="button" key={week} disabled={menu.busy} onClick={()=>{
        list.current.open=false;
        list.current.querySelector('summary').focus({preventScroll:true});
        menu.check(week);
      }}>
        <span>{familyRange(week)}</span><small>{week}</small>
      </button>)}
    </section>;
  };
  return <details className="family-week-picker" ref={list} onKeyDown={e=>{
    if(e.key==='Escape'){list.current.open=false;list.current.querySelector('summary').focus();}
  }}>
    <summary aria-label={'Menu week · '+current+' · '+familyRange(current)}>
      <b>{familyRange(current)}</b> <span>{current}</span>
    </summary>
    {group('Later weeks',id=>id>current)}
    {group('Previous weeks',id=>id<current)}
    {!menu.weeks.some(w=>w.week!==current)&&<p>This is the only menu published so far.</p>}
    <small>Open another week while connected. The last menu you opened is saved on this device.</small>
  </details>;
}
function BatchShortcuts({batches,onOpen}){
  if(!batches?.length)return null;
  const days=dates=>{
    const label=d=>familyLabel(d).split(',')[0];
    return dates.length>=3&&Date.parse(dates.at(-1))-Date.parse(dates[0])===(dates.length-1)*86400000?
      label(dates[0])+'–'+label(dates.at(-1)):dates.map(label).join(', ');
  };
  return <section className="batch-shortcuts" aria-label="Batch meal prep">
    {batches.map(m=><button type="button" key={m.id} onClick={()=>onOpen(m.id)}>
      <span className="shire-eyebrow">Batch meal prep · {m.servings} {m.servings===1?'container':'containers'}</span>
      <strong>{m.name}</strong>
      {m.boxes.map(b=><span className="batch-person" key={b.id}>{b.name} · {m.slot} · {days(b.dates)}</span>)}
      <span className="batch-link">Open batch recipe <span aria-hidden="true">→</span></span>
    </button>)}
  </section>;
}
function FamilyWeek({week,tab,onBatch}){
  const home=useContext(HouseholdContext);
  const [date,setDate]=useState(()=>week.dates.includes(familyDate())?familyDate():week.meals[0]?.date||week.dates[0]);
  const [filter,setFilter]=useState('');
  const [expanded,expand]=useState({});
  const dishes=week.meals.filter(m=>m.date===date);
  const cards=items=>items.map(m=>m.batch?
    <article className="choice-card family-prepped" key={m.id}>
      <div className="shire-eyebrow">{m.slot} · Meal prep</div>
      <h3>{m.name}</h3><p>{m.forNames.join(', ')} · {m.forNames.length===1?'One container':'One container each'}</p>
      <button className="quiet-button" type="button" onClick={()=>onBatch(m.batch.id)}>Open batch recipe</button>
    </article>:<FamilyRecipe key={m.id} recipe={m} week={week.id}/>);
  const recipes=[...week.meals.filter(m=>!m.batch),...(week.batches||[])];
  const favorites=recipes.filter(m=>home.rows[favoriteId(home.person,m.name)]?.starred);
  if(tab==='Provisions')return <FamilyShopping week={week}/>;
  const shortcuts=<BatchShortcuts batches={week.batches} onOpen={onBatch}/>;
  if(tab==='Prep')return <>
    {week.batches?.map(m=><FamilyRecipe key={m.id} recipe={m} week={week.id} batchPage/>)}
    <div className="choice-card"><h3>Plan ahead</h3>{week.prep.map((p,i)=><p key={i}>{p}</p>)}
      {week.meals.some(m=>m.advancePrep)&&<details><summary>Recipe reminders</summary>
        {week.meals.filter(m=>m.advancePrep).map(m=><p key={m.id}><b>{familyLabel(m.date)} · {m.name}</b><br/>{m.advancePrep}</p>)}
      </details>}
      {!week.prep.length&&!week.meals.some(m=>m.advancePrep)&&<p>No advance prep listed.</p>}</div></>;
  if(tab==='Recipe Book')return <><input className="family-search" placeholder="Search this week’s recipes" value={filter} onChange={e=>setFilter(e.target.value)}/>
    {favorites.length>0&&!filter&&<><h3>Your favorites</h3>{cards(favorites)}<h3>All recipes</h3></>}
    {cards(recipes.filter(m=>m.name.toLowerCase().includes(filter.trim().toLowerCase())))}</>;
  if(tab==='The week')return <>{shortcuts}{week.dates.map(d=>{
    const items=week.meals.filter(m=>m.date===d),open=!!expanded[d];
    return <section key={d} className="family-day">
      <button type="button" aria-expanded={open} aria-controls={'day-'+d}
        onClick={()=>expand(old=>({...old,[d]:!old[d]}))}>
        <span>{familyLabel(d)}{d===familyDate()?' · Today':''}</span>
        <small>{items.length===1?'1 meal':items.length+' meals'}</small>
      </button>
      <div id={'day-'+d} hidden={!open}>{open&&(items.length?cards(items):<p>No meals scheduled.</p>)}</div>
    </section>;
  })}</>;
  return <>
    {tab==='Meals'&&shortcuts}
    <div className="family-days">{week.dates.map(d=><button key={d} aria-pressed={d===date} aria-label={familyLabel(d)} onClick={()=>setDate(d)}>
      {familyLabel(d).slice(0,2)}<b>{Number(d.slice(-2))}</b></button>)}</div>
    {!dishes.length&&<p className="choice-card">No meals scheduled for {familyLabel(date)}.</p>}
    {tab==='Meals'?cards(dishes):<FamilyNutrition dishes={dishes} date={date} home={home}/>}
  </>;
}
function FamilyNutrition({dishes,date,home}){
  const net=home.targets?.carbBasis==='net';
  const basis=net?'net':'total';
  const format=n=>Number(n.toFixed(1));
  dishes=dishes.filter(m=>!!m.portions[home.person]);
  const portions=dishes.map(m=>m.portions[home.person]);
  const carbs=p=>portionCarbs(p,basis);
  function lines(p){
    if(!p)return '';
    const amount=carbs(p);
    return [p.calories!=null?p.calories+' kcal':'',p.protein!=null?p.protein+' g protein':'',
      amount!=null?format(amount)+' g '+basis+' carbs':net&&p.carbs!=null?'Net carbs unavailable':'',
      net&&p.carbs!=null?p.carbs+' g total carbs':'',p.fat!=null?p.fat+' g fat':'',
      p.fiber!=null?p.fiber+' g fiber':''].filter(Boolean).join(' · ');
  }
  function sum(get,unit){
    const values=portions.map(get);
    return values.every(Number.isFinite)?format(values.reduce((a,b)=>a+b,0))+' '+unit:'';
  }
  const totals=[sum(p=>p?.calories,'kcal'),sum(p=>p?.protein,'g protein'),
    sum(carbs,'g '+basis+' carbs'),sum(p=>p?.fat,'g fat'),sum(p=>p?.fiber,'g fiber')].filter(Boolean);
  return <div className="choice-card"><h3>{memberName(home.person)} · {familyLabel(date)}</h3>
    {!dishes.length&&<p>No portions scheduled for you.</p>}
    {dishes.map((m,i)=><section key={m.id}><h4>{m.name}</h4>
      <p>{portions[i]?.serving||m.serve}</p><p>{lines(portions[i])}</p></section>)}
    {!!dishes.length&&!!totals.length&&<p><b>Planned meals · {totals.join(' · ')}</b></p>}
    {net&&portions.some(p=>carbs(p)==null)&&<small>Net carbs need both total carbs and fiber for each meal. The daily net total is unavailable.</small>}
  </div>;
}
function FamilyApp(){
  const phone=globalThis.ShireMobile,account=phone.account;
  const [dark,setDark]=useState(()=>fbRead(DARK_KEY,window.matchMedia('(prefers-color-scheme: dark)').matches));
  const [tab,setTab]=useState('Meals');
  const fb=useContext(FeedbackContext),home=useHousehold(fb.config,tab==='Provisions');
  const actor=account.members.find(m=>m.id===account.member),young=FamilyPlan.minor(actor);
  const targets=useMemberTargets(young?null:fb.config);
  const menu=useFamilyMenu(fb.config),enabled=FamilyPlan.family(account.members);
  const measured=enabled||!!menu.week?.family;
  const service=useFamilyPlates(fb.config,measured);
  const week=measured===!!menu.week?.family?FamilyPlan.resolve(menu.week,service.state):null;
  const family=enabled?{actor,week,service,revision:menu.revision}:null;
  const hasBatch=!!week?.batches?.length;
  const tabs=hasBatch?['Meals','The week','Prep','Provisions','Nourishment','Recipe Book']:
    ['Meals','The week','Provisions','Nourishment','Recipe Book','Prep'];
  const openBatch=id=>{
    setTab('Prep');
    requestAnimationFrame(()=>{
      const panel=document.getElementById('batch-'+id);
      panel?.focus({preventScroll:true});
      panel?.scrollIntoView({block:'start'});
    });
  };
  useEffect(()=>{document.body.className=dark?'dark':'light';},[dark]);
  return <DarkCtx.Provider value={dark}><HouseholdContext.Provider value={{...home,targets,family}}><KitchenProvider>
    <main className="shire-app family-app">
      <div className="table-header"><div><div className="shire-eyebrow">The Shire Table · {memberName(home.person)}</div>
        <h1>{account.surname} <i>household</i></h1></div><div className="header-tools">
          <DarkToggle dark={dark} setDark={setDark}/><TableSettings config={fb.config} familyMenu={menu}/></div></div>
      <div className="family-bar">
        {menu.week&&<FamilyWeekPicker key={menu.week.id} menu={menu}/>}
        <span role="status">{menu.status}</span>
        <button className="quiet-button" disabled={menu.busy} onClick={()=>{service.refresh();menu.check()}}>Refresh</button>
      </div>
      {service.status&&<p role="status">{service.status}</p>}
      {week?.notices?.map((note,i)=><p key={i} className="table-outlook" role="status">{note}</p>)}
      {week&&!measured&&<small>Fixed menu · Schedule changes are saved for the next plan. Portions and shopping stay as published.</small>}
      {menu.week&&!week&&<p role="alert">{measured&&!service.state?'Connect to load current family settings.':'Menu paused. Ask the planner to review the roster and restrictions and republish.'}</p>}
      {!young&&<WaterTracker/>}
      {week?<FeedbackWeekContext.Provider value={week.id}>
        <nav className="family-tabs">{tabs.filter(t=>!young||t!=='Nourishment').map(t=>
          <button key={t} aria-pressed={t===tab} onClick={()=>setTab(t)}>{hasBatch&&t==='Prep'?'Batch prep':t}</button>)}</nav>
        {tab==='Nourishment'&&<MemberTargets/>}<FamilyWeek key={week.id} week={week} tab={tab} onBatch={openBatch}/>
      </FeedbackWeekContext.Provider>:<section className="choice-card"><h2>Welcome, {memberName(home.person)}</h2>
        <p>Your weekly meals and grocery list will appear here when your planner publishes them.</p></section>}
      <footer className="shire-footer"><FooterArt viewBox="460 33 240 204"/><span>May every road lead back to the Shire in time for supper.</span><FooterArt viewBox="36 20 240 204"/></footer>
    </main>
  </KitchenProvider></HouseholdContext.Provider></DarkCtx.Provider>;
}
function MemberPreferences({config}){
  const el=useRef(null),[open,setOpen]=useState(false);
  useEffect(()=>{
    if(!open)return;
    const root=el.current;
    let closed=false;
    async function requestProfile(value){
      const r=await fetch(config.url+'/preferences',{method:value?'POST':'GET',
        headers:{Authorization:'Bearer '+config.code,'Content-Type':'application/json'},body:value?JSON.stringify(value):undefined});
      if(!r.ok)throw Error(r.status===409?'Profile changed elsewhere. Close and reopen to review.':'Reconnect and try again.');
      const saved=await r.json();
      if(!closed){
        window.dispatchEvent(new CustomEvent('targets-changed',{detail:saved}));
        if(value)window.dispatchEvent(new Event('schedule-changed'));
      }
      return saved;
    }
    root.textContent='Loading profile…';
    requestProfile().then(data=>{
      if(!closed)showProfileEditor(root,data,(values,version)=>requestProfile({values,version}),FamilyPlan,!globalThis.ShireMobile.account.original);
    }).catch(()=>{if(!closed)root.textContent='Connect to the internet to edit your profile.';});
    return ()=>{closed=true;root.replaceChildren();};
  },[open,config]);
  return <details className="choice-card" name="table-option" onToggle={e=>{if(e.target===e.currentTarget)setOpen(e.currentTarget.open);}}>
    <summary>Diet, macros &amp; food preferences</summary><div ref={el}/></details>;
}
// Scope cached targets to the signed-in member. Original menus share a storage
// area, so never use the global key from 1.0.11 to populate a member card.
function useMemberTargets(config){
  const account=globalThis.ShireMobile?.account;
  const key=account?.original?'st.home.'+account.home+'.'+account.member+':targets-v2':'targets-v2';
  const [data,set]=useState(()=>account?fbRead(key,null):null);
  useEffect(()=>{
    if(!account||!config?.code)return;
    let closed=false;
    function accept(profile){
      if(closed||profile?.member!==account.member||!Array.isArray(profile.grams))return;
      const {member,version,diet,calories,grams,carbBasis='total',fiber,allergies}=profile;
      const next={member,version,diet,calories,grams,carbBasis,fiber,allergies};
      set(old=>old?.version>version?old:next);
      try{
        if((fbRead(key,null)?.version??-1)<=version)fbWrite(key,next);
      }catch{}
    }
    const updated=e=>accept(e.detail);
    const refresh=async()=>{
      if(document.hidden)return;
      try{
        const response=await fetch(config.url+'/preferences',{headers:{Authorization:'Bearer '+config.code},cache:'no-store'});
        if(response.ok)accept(await response.json());
      }catch{}
    };
    window.addEventListener('targets-changed',updated);
    window.addEventListener('online',refresh);
    document.addEventListener('visibilitychange',refresh);
    refresh();
    return ()=>{
      closed=true;
      window.removeEventListener('targets-changed',updated);
      window.removeEventListener('online',refresh);
      document.removeEventListener('visibilitychange',refresh);
    };
  },[config,account,key]);
  return data;
}
function MemberTargets(){
  const {targets:data}=useContext(HouseholdContext);
  return data?<aside className="choice-card member-targets"><div className="shire-eyebrow">Daily target · {data.diet}</div>
    <p>{data.calories} kcal · {macroText(data)}</p>
    {data.allergies&&<p><strong>Food allergies</strong> · {data.allergies}. Verify meals and labels before cooking.</p>}</aside>:null;
}
