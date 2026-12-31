// Private cross-device choices are independent of the public feedback export.
const HouseholdContext=createContext({rows:{},person:'',status:''});
const HOME_KEY='jl_household_v1';
const favoriteId=(person,name)=>'favorite/'+person+'/'+fbNorm(name);
const isReview=typeof SHIRE_PREVIEW!=='undefined'&&SHIRE_PREVIEW;
function useHousehold(config,shopping=false) {
  const [rows,setRows]=useState(()=>fbRead(HOME_KEY));
  const [lastSync,setLastSync]=useState('');
  const [status,setStatus]=useState('');
  const [volatile,setVolatile]=useState(false);
  const store=useRef(rows),busy=useRef(false),again=useRef(false),active=useRef(config);
  active.current=config;
  const {person,url,code}=config;
  const connected=!isReview&&url&&code&&(globalThis.ShireMobile?.account?.member===person&&!!person||['Jake','Laine'].includes(person));
  function persist(next) {
    store.current=next;
    setRows(next);
    try{fbWrite(HOME_KEY,next);setVolatile(false);}catch{setVolatile(true);}
  }
  function merge(list,remote=true) {
    let next=store.current;
    for(const row of list) {
      if(!row || !/^(favorite|stock|buy|clear|extra|plan|schedule|cooked|swap|protein|price|checkout)\//.test(row.id)||!fbTime(row))continue;
      const old=next[row.id];
      if(fbTime(row)>fbTime(old)||(fbTime(row)===fbTime(old)&&old.pending&&(remote||!row.pending))){
        if(next===store.current)next={...next};
        next[row.id]={...row,pending:remote?false:row.pending};
      }
    }
    if(next!==store.current)persist(next);
  }
  const sync=useCallback(async()=>{
    if(!connected)return;
    if(busy.current){again.current=true;return;}
    busy.current=true;
    async function request(row) {
      const response=await fetch(url.replace(/\/+$/,'')+'/household',{
        method:row?'POST':'GET',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(12000),
        headers:{Authorization:'Bearer '+code,'Content-Type':'application/json'},
        body:row?JSON.stringify({...row,editor:person}):undefined
      });
      if(!response.ok)throw Error();
      const data=await response.json();
      if(active.current!==config||data.person!==person)throw Error();
      return data;
    }
    try{
      merge((await request()).rows);
      for(const row of Object.values(store.current)) {
        if(!row.pending || (row.person&&row.person!==person))continue;
        if(active.current!==config)break;
        const result=await request(row);
        if(result.record?.id!==row.id||fbTime(result.record)<fbTime(row))throw Error();
        merge([result.record]);
      }
      if(active.current===config){setLastSync(new Date().toLocaleTimeString([], {hour:'numeric',minute:'2-digit',second:'2-digit'}));setStatus('');}
    }catch{
      if(active.current===config)setStatus('Sharing unavailable. Changes stay here until sync resumes.');
    }finally{
      busy.current=false;
      if(again.current){again.current=false;window.dispatchEvent(new Event('jl-home-refresh'));}
    }
  },[config,connected]);
  useEffect(()=>{
    function storage(e){if(e.key===HOME_KEY)merge(Object.values(fbRead(HOME_KEY)),false);}
    function refresh(){if(!document.hidden)sync();}
    const events=['focus','online','jl-home-refresh'];
    events.forEach(e=>window.addEventListener(e,refresh));
    window.addEventListener('storage',storage);
    document.addEventListener('visibilitychange',refresh);
    const timer=setInterval(refresh,shopping?8000:30000);
    sync();
    return ()=>{
      events.forEach(e=>window.removeEventListener(e,refresh));
      window.removeEventListener('storage',storage);
      document.removeEventListener('visibilitychange',refresh);
      clearInterval(timer);
    };
  },[sync,shopping]);
  function migrate(records) {
    const next={...store.current};
    for(const r of records)if(!next[r.id])next[r.id]={...r,updated_at:'2000-01-01T00:00:00.000Z',pending:!isReview};
    persist(next);
    sync();
  }
  function saveMany(changes) {
    const next={...store.current};
    for(const row of changes){
      const stamp=Math.max(Date.now(),fbTime(next[row.id])+1);
      next[row.id]={...row,updated_at:new Date(stamp).toISOString(),pending:!isReview};
    }
    persist(next);
    sync();
  }
  function save(row){saveMany([row]);}
  return {rows,save,saveMany,migrate,person,sync,connected,lastSync,status:volatile?'Device storage unavailable. Keep this tab open.':status||(isReview?'':!connected?'On this device only':'')};
}
function Favorite({name}) {
  const home=useContext(HouseholdContext);
  const [hint,show]=useState(false);
  const {person,rows}=home;
  const id=favoriteId(person,name), on=!!rows[id]?.starred;
  const label=person?(on?'Remove from ':'Add to ')+(globalThis.ShireMobile?.account?memberName(person):person)+'’s favorites':'Choose your name in Settings → Meal feedback to save favorites';
  return <><button className="favorite-star" type="button" aria-label={label+' · '+name} title={label}
    aria-pressed={on} onClick={()=>{
      if(!person){show(!hint);return;}
      home.save({kind:'favorite',id,person,name,starred:!on});
    }}>{on?'★':'☆'}</button>
    {hint&&!person&&<small className="favorite-hint" role="status">{label}.</small>}</>;
}
function CarryItem({item,saved,estimate,target,home}) {
  const [edit,setEdit]=useState(false);
  const [value,setValue]=useState('');
  const id='stock/'+target+'/'+item.id;
  const qty=saved?.qty||0;
  const record=n=>{home.save({kind:'stock',id,name:item.itemName,qty:n,unit:item.unit,required:item.recipeQuantity});setEdit(false);};
  return <div className="stock-row">
    <div><strong>{item.itemName}</strong>
      <small>{qty?'Saved for next week · '+amountLabel(qty,item.unit):'About '+amountLabel(estimate,item.unit)+' left'}</small>
      {qty>0&&saved.required!=null&&item.recipeQuantity>saved.required+1e-7&&
        <small>More is planned now. Check what’s left before shopping.</small>}
    </div>
    {edit?<form onSubmit={e=>{e.preventDefault();if(value!==''&&Number(value)>=0)record(Number(value));}}>
      <label><input type="number" step="any" min="0" max="100000" required autoFocus
        aria-label={'Remaining '+item.itemName+' in '+item.unit} value={value} onChange={e=>setValue(e.target.value)}/> {item.unit}</label>
      <button type="submit" className="shire-button">Save</button>
      <button type="button" className="quiet-button" onClick={()=>setEdit(false)}>Cancel</button>
    </form>:<div>
      <button className="shire-button" onClick={()=>{setValue(String(qty||estimate));setEdit(true);}}>{qty?'Edit':'Confirm amount'}</button>
      {qty>0&&<button className="quiet-button" onClick={()=>record(0)}>Remove</button>}
    </div>}
  </div>;
}
function Carryover({week}) {
  const home=useContext(HouseholdContext);
  if(!week?.guestServingVersion)return null;
  const items=[...week.shoppingItems,...releasedPurchases(home.raw||week,week,home.rows)];
  const {checks}=shoppingSnapshot({...week,shoppingItems:items},home.rows);
  const target=nextShoppingWeek(week.dayDates[0]);
  const entries=items.map(item=>{
    const state=provisionState(item,checks[item.id]);
    const saved=home.rows['stock/'+target+'/'+item.id];
    const estimate=state.done?Math.floor((state.covered-item.recipeQuantity+1e-7)*100)/100:0;
    return {item,saved,estimate};
  }).filter(r=>r.estimate>0||r.saved?.qty>0);
  const confirmed=entries.filter(e=>e.saved?.qty>0).length;
  return <details className="choice-card carryover">
    <summary>Save for next week{confirmed?' · '+confirmed+' confirmed':''}</summary>
    <p className="muted">Estimates use the packs you checked in Provisions, less this week’s recipes. Confirm what’s actually left when you’re done cooking. Only saved amounts count toward next week.</p>
    {!entries.length&&<p className="muted">Check off a package with some to spare to see it here.</p>}
    {entries.map(r=><CarryItem key={r.item.id} {...r} target={target} home={home}/>)}
    {home.status&&<small role="status">{home.status}</small>}
  </details>;
}
