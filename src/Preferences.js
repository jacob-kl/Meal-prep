// Feedback is local-first; the optional Worker syncs independent person/meal records.
const FeedbackWeekContext=React.createContext(null);
const FeedbackContext=React.createContext(null);
const FB_KEY='jl_feedback_v2', FB_CONFIG='jl_feedback_config_v2', FB_ACK='jl_feedback_ack_v2';
const fbRead=(key,fallback={})=>{try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}};
const fbWrite=(key,value)=>localStorage.setItem(key,JSON.stringify(value));
const fbNorm=s=>String(s||'').normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const fbId=(week,key,person)=>'meal:'+encodeURIComponent(week)+':'+encodeURIComponent(key)+':'+person;
const fbTime=r=>Date.parse(r?.updated_at||'')||0;
const fbMerge=(a,b)=>{const result={...a};for(const r of b){if(!result[r.id]||fbTime(r)>fbTime(result[r.id]))result[r.id]=r;}return result;};
const fbPending=(rows,acks,person)=>Object.values(rows).filter(r=>r.rater===person && acks[r.id]!==r.updated_at);
function fbDownload(data,name){
  if(globalThis.ShireMobile) return globalThis.ShireMobile.exportFeedback(data);
  const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)+'\n'],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function FeedbackProvider({children}){
  const [config,setConfig]=useState(()=>globalThis.ShireMobile?.config||fbRead(FB_CONFIG));
  const [local,setLocal]=useState(()=>fbRead(FB_KEY));
  const [acks,setAcks]=useState(()=>fbRead(FB_ACK));
  const [seed,setSeed]=useState(()=>window.MEAL_PLAN_DATA?.preferences?.feedback||[]);
  const [status,setStatus]=useState('');const busy=useRef(false);
  useEffect(()=>{if(window.MEAL_PLAN_DATA)return;fetch('data/preferences.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json();}).then(d=>setSeed(d.feedback||[])).catch(()=>setStatus('Historical feedback unavailable; local feedback still works.'));},[]);
  useEffect(()=>{const handler=e=>{if(e.key===FB_KEY)setLocal(fbRead(FB_KEY));if(e.key===FB_ACK)setAcks(fbRead(FB_ACK));};window.addEventListener('storage',handler);return()=>window.removeEventListener('storage',handler);},[]);
  function configure(c){fbWrite(FB_CONFIG,c);setConfig(c);setStatus('Settings saved.');}
  const sync=useCallback(async()=>{
    if(busy.current||!config.url||!config.code||(!globalThis.ShireMobile?.account&&!['Jake','Laine'].includes(config.person)))return;
    busy.current=true;setStatus('Syncing…');
    try{
      const pending=fbPending(fbRead(FB_KEY),fbRead(FB_ACK),config.person);
      const url=config.url.replace(/\/+$/,'')+'/feedback';
      const headers={'Authorization':'Bearer '+config.code,'Content-Type':'application/json'};
      const request=async(method,body)=>{const res=await fetch(url,{method,headers,body:body?JSON.stringify(body):undefined,cache:'no-store'});if(!res.ok)throw Error('HTTP '+res.status);return res.json();};
      // Send one at a time: acknowledgement only follows a successful write.
      for(const r of pending){const response=await request('POST',r);if(response.person!==config.person||response.record?.id!==r.id)throw Error('Wrong identity or invalid acknowledgement');const current=fbRead(FB_KEY);const next=fbMerge(current,[response.record]);if(current[r.id]?.updated_at===r.updated_at)next[r.id]=response.record;fbWrite(FB_KEY,next);setLocal(next);const ack={...fbRead(FB_ACK),[r.id]:response.record.updated_at};fbWrite(FB_ACK,ack);setAcks(ack);}
      const remote=await request('GET');if(remote.person!==config.person)throw Error('Access code belongs to another person');
      if(!Array.isArray(remote.feedback))throw Error('Invalid response');
      const next=fbMerge(fbRead(FB_KEY),remote.feedback);const ack={...fbRead(FB_ACK)};for(const r of remote.feedback)ack[r.id]=r.updated_at;
      fbWrite(FB_KEY,next);fbWrite(FB_ACK,ack);setLocal(next);setAcks(ack);setStatus('Synced · '+new Date().toLocaleTimeString());
    }catch(e){setStatus('Sync unavailable: '+e.message+'. Saved feedback remains on this device.');}finally{busy.current=false;}
  },[config]);
  useEffect(()=>{sync();const online=()=>sync();window.addEventListener('online',online);const timer=setInterval(sync,60000);return()=>{window.removeEventListener('online',online);clearInterval(timer);};},[sync]);
  function save(r){const next={...fbRead(FB_KEY),[r.id]:r};fbWrite(FB_KEY,next);setLocal(next);setStatus('Saved on this device.');sync();}
  const all=fbMerge(Object.fromEntries(seed.map(r=>[r.id,r])),Object.values(local));
  return <FeedbackContext.Provider value={{config,configure,local,acks,rows:Object.values(all),status,sync,save}}>{children}</FeedbackContext.Provider>;
}
function FeedbackSettings(){
  const fb=useContext(FeedbackContext);const T=getT(useDark());
  const [person,setPerson]=useState(fb.config.person||'');const [url,setUrl]=useState(fb.config.url||'');const [code,setCode]=useState(fb.config.code||'');const [msg,setMsg]=useState('');const [showCode,setShowCode]=useState(false);
  function apply(){try{
    setShowCode(false);
    if(globalThis.ShireMobile){
      if(!person)throw Error('Choose a person.');
      fb.configure({person,url:code.trim()?globalThis.ShireMobile.api:'',code:code.trim()});
      setMsg(code.trim()?'Saved.':'Only on this phone.');
      return;
    }
    if(url.trim()){const u=new URL(url.trim());if(u.protocol!=='https:'||u.username||u.password||u.search||u.hash)throw Error('Enter an HTTPS Worker URL without credentials or query.');}if((url.trim()&&!code.trim())||(!url.trim()&&code.trim()))throw Error('Enter both URL and access code, or leave both blank.');if(!person)throw Error('Choose a person.');fb.configure({person,url:url.trim().replace(/\/+$/,''),code:code.trim()});setMsg('Saved.');}catch(e){setMsg(e.message);}}
  const pending=fbPending(fb.local,fb.acks,fb.config.person).length;
  const style={width:'100%',boxSizing:'border-box',padding:8,margin:'5px 0 10px',background:T.card,color:T.text,border:`1px solid ${T.border}`,borderRadius:8};
  return <details className="choice-card" name="table-option" onToggle={e=>{if(!e.currentTarget.open)setShowCode(false);}}><summary>Meal feedback <span>{fb.config.person||'Choose your name'}{pending?' · '+pending+' unsynced':''}</span></summary>
    <p className="muted">Set your identity once on this phone. Ratings and optional notes are saved separately. Feedback syncs when connected; no GitHub credentials required.</p>
    <label>Who is rating?<select style={style} value={person} onChange={e=>setPerson(e.target.value)}><option value="">Select</option><option>Jake</option><option>Laine</option></select></label>
    {!globalThis.ShireMobile&&<label>Shared sync URL<input style={style} type="url" value={url} onChange={e=>setUrl(e.target.value)} placeholder="https://…workers.dev"/></label>}
    <div>
      <label htmlFor="personal-access-code">Personal access code</label>
      <div style={{position:'relative',margin:'5px 0 10px'}}>
        <input id="personal-access-code" style={{...style,margin:0,paddingRight:56,minHeight:44}} type={showCode?'text':'password'} autoComplete="off" autoCapitalize="none" spellCheck={false} value={code} onChange={e=>setCode(e.target.value)}/>
        <button type="button" aria-label={showCode?'Hide personal access code':'Show personal access code'} title={showCode?'Hide access code':'Show access code'} onClick={()=>setShowCode(v=>!v)} style={{position:'absolute',right:2,top:'50%',transform:'translateY(-50%)',width:44,height:44,display:'grid',placeItems:'center',padding:4,border:0,borderRadius:8,background:'transparent',color:T.text,cursor:'pointer'}}>
          <svg width="34" height="28" viewBox="0 0 36 30" fill="none" aria-hidden="true">
            <path d="M3 15c3-3 3-7 7-9l-1 4 5-4 3 4 4-5 3 5 4-3c0 4 3 5 5 8-4 5-9 8-15 8S7 20 3 15Z" fill="#a83e21" stroke="#78321f" strokeWidth="1.2" strokeLinejoin="round"/>
            <path d="M4.5 16Q18 4 31.5 16 18 27 4.5 16Z" fill="#f4b34c" stroke="#d76d2b" strokeWidth="1.3"/>
            <path d="M8 16Q18 8 28 16 18 23 8 16Z" fill="#ffd78a"/>
            <path d="M18 9c-3 4-3 10 0 14 3-4 3-10 0-14Z" fill="#381d19"/>
            {showCode&&<path d="M5 27 31 3" stroke={T.card} strokeWidth="5" strokeLinecap="round"/>}
            {showCode&&<path d="M5 27 31 3" stroke={T.text} strokeWidth="2.5" strokeLinecap="round"/>}
          </svg>
        </button>
      </div>
    </div>
    <div style={{display:'flex',gap:8,flexWrap:'wrap'}}><button className="shire-button" onClick={apply}>Save settings</button><button className="shire-button" onClick={fb.sync}>Sync now</button><button className="shire-button" onClick={()=>fbDownload({schema_version:1,export_type:'meal_feedback',feedback:[...Object.values(fbRead('jl_feedback_v1')),...Object.values(fb.local)],legacy_ratings:fbRead('jl_ratings')},'meal-feedback-'+new Date().toISOString().slice(0,10)+'.json')}>Export feedback</button></div>
    <p role="status" className="muted">{msg} {fb.status}</p><p className="muted">Notes may become public in the GitHub repository. The access code is stored on this device only; do not share it or commit it.</p>
  </details>;
}
