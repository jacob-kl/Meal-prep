// ── Rating Slider ─────────────────────────────────────────────────────
function MealRating({ mealKey, mealName }) {
  const T = getT(useDark());
  const fb=useContext(FeedbackContext), week=useContext(FeedbackWeekContext);
  const person=fb.config.person;
  const identity=fbId(week,mealKey,person);
  const existing=fb.rows.find(r=>r.id===identity);
  const historical=fb.rows.filter(r=>r.week===week && (r.meal_key===mealKey || (!r.meal_key && fbNorm(r.meal)===fbNorm(mealName))) && r.id!==identity);
  const legacyRatings=fbRead('jl_ratings');const legacy=legacyRatings[mealKey]??legacyRatings[week+'_'+mealKey];
  const [pending,setPending]=useState(null), [note,setNote]=useState(null);
  const [dragging,setDragging]=useState(false), [showSaved,setShowSaved]=useState(false), [error,setError]=useState('');
  const [btn]=useState(()=>SUBMIT_BTNS[Math.floor(Math.random()*SUBMIT_BTNS.length)]);
  const trackRef=useRef(null),timerRef=useRef(null);
  useEffect(()=>{setPending(null);setNote(null);setShowSaved(false);setError('');},[identity]);
  useEffect(()=>()=>clearTimeout(timerRef.current),[]);
  const saved=existing?.rating??null, draft=pending??saved, notes=note??existing?.notes??'';
  const isChanged=(pending!==null&&pending!==saved)||(note!==null&&note!==(existing?.notes||''));
  const enabled=!!week && (['Jake','Laine'].includes(person)||!!person&&globalThis.ShireMobile?.account?.member===person);
  if(!week)return null; // Recipe book is not a dated meal occurrence.

  const valFromE = e => {
    if(!trackRef.current) return 0;
    const r = trackRef.current.getBoundingClientRect();
    const cx = e.touches ? e.touches[0].clientX : e.clientX;
    return Math.round(Math.max(0,Math.min(1,(cx-r.left)/r.width))*10);
  };
  const onStart = e => { if(!enabled)return; setDragging(true); setPending(valFromE(e)); };
  const onMove  = e => { if(!dragging) return; e.preventDefault(); setPending(valFromE(e)); };
  const onEnd   = () => setDragging(false);
  const commit=()=>{
    if(!enabled){setError('Choose your name in Settings → Meal feedback first.');return;}
    if(draft===null&&!notes.trim()){setError('Enter a rating or note first.');return;}
    try{fb.save({id:identity,week,meal_key:mealKey,meal:mealName||mealKey,rater:person,rating:draft,notes:notes.trim(),tags:[],source:'App feedback',updated_at:new Date().toISOString()});setPending(null);setNote(null);setError('');clearTimeout(timerRef.current);setShowSaved(true);timerRef.current=setTimeout(()=>setShowSaved(false),2200);}catch(e){setError('Not saved: '+e.message);}
  };
  const ratingClr = v => v==null?T.textLight:v<=3?"#c05050":v<=6?T.gold:T.green;
 
  return (
    <div style={{marginTop:14,paddingTop:12,borderTop:`1px solid ${T.divider}`}}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:10}}>
        <span style={{fontSize:11,color:T.textLight,fontFamily:"'DM Mono',monospace",letterSpacing:"0.08em",textTransform:"uppercase"}}>Rate this meal {person?" · "+(globalThis.ShireMobile?.account?memberName(person):person):""}</span>
        <span style={{fontSize:11,fontWeight:500,color:showSaved?T.green:ratingClr(draft??null),transition:"color 0.2s",fontStyle:draft==null?"italic":"normal"}}>
          {showSaved?"✓ saved on device":draft!=null?`${draft}/10 — ${RATING_LABELS[draft]}`:"drag to score"}
        </span>
      </div>
      <div ref={trackRef} style={{position:"relative",height:36,cursor:"ew-resize",userSelect:"none",touchAction:"none"}}
        role="slider" tabIndex={enabled?0:-1} aria-label="Meal rating" aria-valuemin={0} aria-valuemax={10} aria-valuenow={draft??5} aria-disabled={!enabled} onKeyDown={e=>{if(!enabled)return;const v=draft??5;const next={ArrowLeft:v-1,ArrowDown:v-1,ArrowRight:v+1,ArrowUp:v+1,Home:0,End:10}[e.key];if(next!==undefined){e.preventDefault();setPending(Math.max(0,Math.min(10,next)));}}} onMouseDown={onStart} onMouseMove={onMove} onMouseUp={onEnd} onMouseLeave={onEnd}
        onTouchStart={onStart} onTouchMove={onMove} onTouchEnd={onEnd}>
        <div style={{position:"absolute",top:"50%",left:0,right:0,height:6,transform:"translateY(-50%)",background:T.divider,borderRadius:3}}>
          {draft!=null&&<div style={{height:"100%",width:`${(draft/10)*100}%`,background:`linear-gradient(to right,#c05050,${T.gold},${T.green})`,borderRadius:3,opacity:isChanged?0.6:1,transition:dragging?"none":"width 0.1s"}}/>}
        </div>
        {Array.from({length:11},(_,i)=>(
          <div key={i} style={{position:"absolute",top:"50%",left:`${(i/10)*100}%`,transform:"translate(-50%,-50%)",width:i===0||i===10?3:2,height:i===0||i===10?12:7,background:T.divider,borderRadius:1}}/>
        ))}
        {draft!=null
          ?<div style={{position:"absolute",top:"50%",left:`${(draft/10)*100}%`,transform:"translate(-50%,-50%)",width:22,height:22,borderRadius:"50%",background:isChanged?"#e8c87a":ratingClr(draft),border:"2px solid white",boxShadow:"0 2px 8px rgba(0,0,0,0.2)",transition:dragging?"none":"left 0.1s,background 0.2s",zIndex:2,display:"flex",alignItems:"center",justifyContent:"center"}}>
              <span style={{fontSize:9,fontWeight:700,color:"white",fontFamily:"monospace"}}>{draft}</span>
            </div>
          :<div style={{position:"absolute",top:"50%",left:"50%",transform:"translate(-50%,-50%)",width:22,height:22,borderRadius:"50%",background:T.divider,border:`2px dashed ${T.textLight}`,zIndex:2}}/>
        }
      </div>
      <div style={{display:"flex",justifyContent:"space-between",marginTop:2,marginBottom:10}}>
        <span style={{fontSize:9,color:T.textLight,fontFamily:"monospace"}}>0</span>
        <span style={{fontSize:9,color:T.textLight,fontFamily:"monospace"}}>10</span>
      </div>
      {!enabled&&<p className="muted">Choose your name in Settings → Meal feedback to rate.</p>}
      {historical.map(r=><div key={r.id} style={{fontSize:11,color:T.textMid,marginBottom:4}}>{(globalThis.ShireMobile?.account?memberName(r.rater):r.rater)||'Historical (rater unknown)'}: {r.rating==null?'note only':r.rating+'/10'}{r.notes?' · '+r.notes:''}</div>)}
      {!existing&&Number.isInteger(legacy)&&legacy>=0&&legacy<=10&&<div style={{fontSize:11,color:T.textMid}}>Previous device rating: {legacy}/10 (week/rater unverified). {enabled&&<button className="quiet-button" onClick={()=>setPending(legacy)}>Use as my rating</button>}</div>}
      {enabled&&<details style={{marginTop:8,color:T.textMid}}><summary style={{cursor:'pointer',fontSize:12}}>{notes?'Notes (saved or edited)':'Add notes (optional)'}</summary><textarea aria-label="Meal feedback notes" rows={3} maxLength={4000} value={notes} onChange={e=>setNote(e.target.value)} placeholder="Flavor, portion, reheating, texture, or what to change…" style={{width:'100%',boxSizing:'border-box',padding:8,marginTop:8,background:T.card,color:T.text,border:`1px solid ${T.border}`,borderRadius:8,font:'inherit'}}/></details>}
      {isChanged&&enabled&&<div style={{display:'flex',justifyContent:'flex-end',gap:10,marginTop:8}}><button className="quiet-button" onClick={()=>{setPending(null);setNote(null);setError('');}}>Cancel</button><button className="shire-button" onClick={commit}>{btn} · Save feedback</button></div>}
      {existing&&<div style={{fontSize:11,color:T.textLight,marginTop:5}}>{fb.acks[existing.id]===existing.updated_at?'Synced':fb.local[existing.id]?'Saved locally · pending sync':'In repository'}</div>}
      {error&&<p role="alert" className="muted">{error}</p>}
    </div>
  );
}
 
// ── Water Tracker ─────────────────────────────────────────────────────
function WaterGlass({ full, onClick, index }) {
  const T = getT(useDark());
  const W=32,H=44;
  return (
    <button type="button" onClick={onClick} aria-pressed={!full} aria-label={`Glass ${index+1}, ${WATER_OZ_EACH} oz`} title={full?`Tap when you drink glass ${index+1}`:"Tap to undo"}
      style={{background:"none",border:"none",padding:4,display:"flex",flexDirection:"column",alignItems:"center",gap:3}}>
      <svg aria-hidden="true" width={W} height={H} viewBox={`0 0 ${W} ${H}`} fill="none">
        <clipPath id={`gc${index}`}><path d={`M5 3 L${W-5} 3 L${W-6.5} ${H-3} L6.5 ${H-3} Z`}/></clipPath>
        <rect x="0" y={full?6:H+2} width={W} height={H} fill="#7ab8d8" fillOpacity="0.85" clipPath={`url(#gc${index})`} style={{transition:"y 0.35s cubic-bezier(.4,0,.2,1)"}}/>
        {full&&<line x1="7" y1="10" x2={W-7} y2="10" stroke="#a8d4ea" strokeWidth="1" strokeOpacity="0.6"/>}
        <path d={`M4 3 L${W-4} 3 L${W-6} ${H-3} L6 ${H-3} Z`} fill="none" stroke={full?"#5a9ec0":T.text} strokeWidth={full?1.5:2} strokeLinejoin="round"/>
        {!full&&<text x={W/2} y={H/2+5} textAnchor="middle" fontSize="12" fill={T.text} fontWeight="bold">✓</text>}
      </svg>
      <span style={{fontSize:10,color:full?T.blue:T.textMid,fontFamily:"monospace"}}>{(index+1)*WATER_OZ_EACH} oz</span>
    </button>
  );
}
// Keep the previous eight-glass record. Remount the log on the local date change,
// including when the phone resumes after midnight with the app still open.
function WaterTracker() {
  const today=useSupperDate();
  return <WaterLog key={today}/>;
}
function WaterLog() {
  const T=getT(useDark());
  const [expanded,setExpanded]=useState(()=>{
    try{return localStorage.getItem('jl_water_expanded')==='true';}catch{return false;}
  });
  const [glasses,setGlasses]=useState(loadWater);
  const [previous,setPrevious]=useState(null);
  const next=glasses.indexOf(true);
  const drunk=glasses.filter(g=>!g).length;
  const oz=drunk*WATER_OZ_EACH;
  function change(updated,undo=false){
    setPrevious(undo?null:glasses);
    setGlasses(updated);
    saveWater(updated);
  }
  function toggle(index){
    change(glasses.map((full,i)=>index===i?!full:full));
  }
  function expand(){
    setExpanded(!expanded);
    try{localStorage.setItem('jl_water_expanded',String(!expanded));}catch{}
  }
  return <section aria-label="Water tracker" className="water-log" style={{'--water':T.blue,'--water-soft':T.blueSoft}}>
    <div className="water-row">
      <button type="button" className="water-toggle" aria-controls="water-glasses" aria-expanded={expanded} onClick={expand}>
        <span className="water-title">The Shire’s waters
          <svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16">
            <path d="M3 6l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </span>
        <span className="water-amount" aria-live="polite">{oz} of {WATER_TOTAL_OZ} oz{next<0?' · Goal met':''}</span>
      </button>
      {previous&&<button className="water-undo" type="button" onClick={()=>change(previous,true)}
        aria-label="Undo last water change" title="Undo last water change">
        <svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 5L4 10l5 5M5 10h9a6 6 0 0 1 0 12h-2" transform="translate(0 -1.5)"/>
        </svg>
      </button>}
      <button className="water-add" type="button" onClick={()=>toggle(next)} disabled={next<0}
        aria-label={'Add '+WATER_OZ_EACH+' oz of water'}>+{WATER_OZ_EACH} oz</button>
    </div>
    <div className="water-progress" aria-hidden="true">
      {glasses.map((_,i)=><span key={i} className={i<drunk?'logged':''}/>)}
    </div>
    <div id="water-glasses" hidden={!expanded}>
      <div className="water-grid">
        {glasses.map((full,i)=><WaterGlass key={i} index={i} full={full} onClick={()=>toggle(i)}/>)}
      </div>
      <div className="water-help">
        <span>{next<0?'All eight glasses logged.':(WATER_TOTAL_OZ-oz)+' oz to go.'} Tap a glass to adjust.</span>
        {drunk>0&&<button className="quiet-button" type="button" onClick={()=>change(Array(WATER_GLASSES).fill(true))}>Reset</button>}
      </div>
    </div>
  </section>;
}

// ── Macro Water-Level Cells ───────────────────────────────────────────
function WaterCell({ label, value, unit, pct, color, bg, dark }) {
  const clamp = Math.min(Math.max(pct,0),100);
  const wc = color+"55", wc2 = color+"33";
  const [anim, setAnim] = useState(false);
  useEffect(()=>{const t=setTimeout(()=>setAnim(true),80);return()=>clearTimeout(t);},[pct]);
  return (
    <div style={{position:"relative",overflow:"hidden",background:bg,borderRadius:10,height:88}}>
      {/* Water fill */}
      <div style={{position:"absolute",bottom:0,left:0,right:0,height:anim?`${clamp}%`:"0%",transition:"height 1.1s cubic-bezier(.4,0,.2,1)"}}>
        {/* Wave */}
        <div style={{position:"absolute",top:-8,left:0,width:"200%",height:14}}>
          <svg viewBox="0 0 200 14" width="100%" height="14" preserveAspectRatio="none" style={{display:"block",animation:"wave1 2.8s linear infinite"}}>
            <path d="M0 7 C25 1,50 13,75 7 S125 1,150 7 S175 13,200 7 L200 14 L0 14 Z" fill={wc}/>
          </svg>
          <svg viewBox="0 0 200 14" width="100%" height="14" preserveAspectRatio="none" style={{display:"block",position:"absolute",top:0,left:0,animation:"wave2 3.6s linear infinite",opacity:0.5}}>
            <path d="M0 7 C30 13,60 1,90 7 S140 13,170 7 S185 1,200 7 L200 14 L0 14 Z" fill={wc2}/>
          </svg>
        </div>
        <div style={{position:"absolute",inset:0,top:14,background:color+"18"}}/>
      </div>
      {/* Content */}
      <div style={{position:"relative",zIndex:2,padding:"12px 14px",height:"100%",display:"flex",flexDirection:"column",justifyContent:"space-between"}}>
        <div style={{fontSize:9,fontFamily:"'DM Mono',monospace",textTransform:"uppercase",letterSpacing:"0.12em",color:color,opacity:0.85}}>{label}</div>
        <div style={{display:"flex",alignItems:"baseline",gap:3}}>
          <span style={{fontSize:24,fontFamily:"'Lora',serif",color,fontWeight:500,lineHeight:1}}>{value}</span>
          <span style={{fontSize:10,color:color,opacity:0.6,fontFamily:"'DM Mono',monospace"}}>{unit}</span>
        </div>
        <div style={{height:2,background:"rgba(0,0,0,0.08)",borderRadius:2,overflow:"hidden"}}>
          <div style={{height:"100%",width:`${clamp}%`,background:color,borderRadius:2,transition:"width 1.1s cubic-bezier(.4,0,.2,1)"}}/>
        </div>
      </div>
    </div>
  );
}
 
// ── Sub Dropdown ──────────────────────────────────────────────────────
function SubDropdown({ ing }) {
  const T = getT(useDark());
  const { subs, setSub } = useSubs();
  const { openKey, setOpenKey } = useDrop();
  const ref = useRef(null);
  const isOpen = openKey===ing.subKey;
  const cur = subs[ing.subKey]||"default";
  const [ms, setMs] = useState({});
  const toggle = () => {
    if(!isOpen&&ref.current){const r=ref.current.getBoundingClientRect();const below=window.innerHeight-r.bottom;const mh=Math.min(280,44+ing.substitutions.length*52);setMs({top:Math.max(8,below>mh?r.bottom+6:r.top-mh-6),left:Math.min(r.left,window.innerWidth-230)});}
    setOpenKey(isOpen?null:ing.subKey);
  };
  return (
    <div style={{display:"inline-block"}}>
      <button ref={ref} onClick={toggle} style={{background:"none",border:`1px solid ${T.border}`,borderRadius:5,color:T.textLight,padding:"1px 7px",fontSize:10,marginLeft:6}}>{isOpen?"▲":"▼"} swap</button>
      {isOpen&&(
        <div style={{position:"fixed",...ms,zIndex:1000,background:T.card,border:`1px solid ${T.gold}`,borderRadius:12,padding:6,width:220,boxShadow:"0 8px 32px rgba(0,0,0,0.18)"}}>
          <div onClick={()=>{setSub(ing.subKey,null);setOpenKey(null);}} style={{padding:"9px 12px",fontSize:12,cursor:"pointer",borderRadius:8,color:cur==="default"?T.green:T.textMid,background:cur==="default"?T.greenSoft:"none"}}>
            {ing.item} <span style={{color:T.textLight,fontSize:10}}>(original)</span>
          </div>
          {ing.substitutions.map(s=>(
            <div key={s.id} onClick={()=>{setSub(ing.subKey,s.id);setOpenKey(null);}} style={{padding:"9px 12px",fontSize:12,cursor:"pointer",borderRadius:8,color:cur===s.id?T.green:T.textMid,background:cur===s.id?T.greenSoft:"none"}}>
              {s.item}{s.note&&<div style={{fontSize:10,color:T.textLight,marginTop:2}}>{s.note}</div>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
 
// ── UI Atoms ──────────────────────────────────────────────────────────
function MacroPill({label,value,unit,colorKey}) {
  const T = getT(useDark());
  return (
    <span style={{display:"inline-flex",alignItems:"center",gap:5,background:T.tag,border:`1px solid ${T.tagBorder}`,borderRadius:20,padding:"3px 10px",fontSize:11}}>
      <span style={{width:6,height:6,borderRadius:"50%",background:CLR[colorKey],flexShrink:0}}/>
      <span style={{color:T.textLight,fontSize:10,fontFamily:"'DM Mono',monospace",letterSpacing:"0.06em",textTransform:"uppercase"}}>{label}</span>
      <span style={{color:T.text,fontWeight:500}}>{typeof value==="number"?Math.round(value*10)/10:value}{unit}</span>
    </span>
  );
}
function MacroRow({macros}) {
  const items=[["cal",macros.cal,"kcal"],["protein",macros.protein,"g"],["carbs",macros.carbs,"g"],["fat",macros.fat,"g"]];
  if(macros.fiber!=null) items.push(["fiber",macros.fiber,"g"]);
  return <div style={{display:"flex",gap:5,flexWrap:"wrap",margin:"8px 0 12px"}}>{items.map(([k,v,u])=><MacroPill key={k} label={k==="carbs"&&macros.netCarbs?"net carbs":k} value={v} unit={u} colorKey={k}/>)}</div>;
}
function SectionLabel({children}) {
  const T = getT(useDark());
  return <div style={{fontFamily:"'Lora',serif",fontSize:11,letterSpacing:"0.15em",textTransform:"uppercase",color:T.textLight,marginBottom:12}}>{children}</div>;
}
function Steps({items}) {
  const T = getT(useDark());
  return <ol style={{paddingLeft:18,margin:0,display:"flex",flexDirection:"column",gap:8}}>{items.map((s,i)=><li key={i} style={{fontSize:13,lineHeight:1.65,color:T.textMid}}>{s}</li>)}</ol>;
}
function GroupedSteps({sections}) {
  const T = getT(useDark());
  return <div style={{display:"grid",gap:8}}>
    {sections.map(({title,steps})=>(
      <details key={title} style={{border:`1px solid ${T.divider}`,borderRadius:10,padding:"10px 12px",background:T.tag}}>
        <summary style={{cursor:"pointer",fontSize:13,fontWeight:600,color:T.text,lineHeight:1.5}}>{title}</summary>
        <div style={{paddingTop:10}}><Steps items={steps}/></div>
      </details>
    ))}
  </div>;
}
function IngList({ingredients, combined=false}) {
  const T = getT(useDark());
  const { subs } = useSubs();
  const resolved = (ingredients||[]).map(ing=>{
    if(!ing.subKey||!subs[ing.subKey]) return ing;
    const s=ing.substitutions&&ing.substitutions.find(s=>s.id===subs[ing.subKey]);
    return s?{...ing,item:s.item}:ing;
  });
  return (
    <ul style={{listStyle:"none",margin:0,padding:0,display:"flex",flexDirection:"column",gap:6}}>
      {resolved.map((ing,i)=>(
        <li key={i} style={{fontSize:13,color:T.textMid,display:"flex",alignItems:"flex-start"}}>
          <span style={{color:T.gold,marginRight:8,fontSize:10,marginTop:3,flexShrink:0}}>◆</span>
          <span>{combined ? ing.item : recipeIngredientText(ing)}{ing.subKey&&ing.substitutions&&<SubDropdown ing={ing}/>}</span>
        </li>
      ))}
    </ul>
  );
}
 
function RecipeTiming({recipe}) {
  const T = getT(useDark());
  const {workingMinutes, totalMinutes, advancePrep} = recipe.timing || {};
  if (!Number.isInteger(workingMinutes) || !Number.isInteger(totalMinutes) ||
      workingMinutes < 0 || totalMinutes < workingMinutes) return null;

  const duration = minutes => {
    if (minutes < 60) return minutes + " min";
    const remainder = minutes % 60;
    return Math.floor(minutes / 60) + " hr" + (remainder ? " " + remainder + " min" : "");
  };
  const iconStyle={width:18,height:18,flexShrink:0,color:T.gold};
  const timeItemStyle={display:"inline-flex",alignItems:"center",gap:6,whiteSpace:"nowrap"};
  const hasAdvancePrep=typeof advancePrep==="string" && advancePrep.trim().length>0;
  return (
    <div className="recipe-timing" style={{
      margin:"8px 0 12px",padding:"9px 11px",fontSize:14,color:T.text,
      lineHeight:1.5,background:T.goldSoft,borderRadius:6,
      borderLeft:hasAdvancePrep?"3px solid "+T.gold:"3px solid transparent"
    }}>
      <div className="recipe-timing-durations" style={{display:"flex",alignItems:"center",flexWrap:"wrap",gap:"6px 18px"}}>
        <span style={timeItemStyle}>
          <svg data-timing-icon="chef-hat" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" style={iconStyle}>
            <path d="M6 14.5a4.5 4.5 0 0 1 .5-9A5.5 5.5 0 0 1 12 2a5.5 5.5 0 0 1 5.5 3.5 4.5 4.5 0 0 1 .5 9V21H6z"/>
            <path d="M6 17h12M9 11v3m6-3v3"/>
          </svg>
          <span>Working <strong>{duration(workingMinutes)}</strong></span>
        </span>
        <span style={timeItemStyle}>
          <svg data-timing-icon="clock" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" style={iconStyle}>
            <circle cx="12" cy="12" r="9"/>
            <path d="M12 7v5l3 2"/>
          </svg>
          <span>Total <strong>{duration(totalMinutes)}</strong></span>
        </span>
        {recipe.batchDays && <span style={{color:T.textMid}}>For {recipe.batchDays} portions</span>}
      </div>
      {hasAdvancePrep && <div className="recipe-timing-advance" style={{marginTop:7,paddingTop:7,borderTop:"1px solid "+T.divider,overflowWrap:"anywhere"}}>
        <strong style={{color:T.gold}}>Plan ahead</strong> · {advancePrep}
      </div>}
    </div>
  );
}

function MealHeading({photo,children}) {
  if (!photo) return <>{children}</>;
  const tile=photo.tile;
  const tiled=Number.isInteger(tile);
  return (
    <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:10}}>
      <div style={{position:"relative",flexShrink:0,width:"clamp(76px, 20vw, 118px)",aspectRatio:"1",overflow:"hidden",borderRadius:10}}>
        <img src={globalThis.MEAL_PLAN_DATA?.photos?.[photo.src] || photo.src} alt={photo.alt} loading="lazy" decoding="async" style={{
          display:"block",position:"absolute",width:tiled?"200%":"100%",height:tiled?"200%":"100%",
          left:tiled&&tile%2?"-100%":0,top:tiled&&tile>=2?"-100%":0,objectFit:"cover",maxWidth:"none"
        }}/>
      </div>
      <div style={{minWidth:0}}>{children}</div>
    </div>
  );
}
 
function extraRecipeEntries(week) {
  const choices = (week.laineChoices || []).flatMap(slot => slot.options.map(option => [option.recipeCategory || "Snack", option]));
  const weekend = (week.weekendMeals || []).map(meal => [meal.recipeCategory || "Lunch", meal]);
  const mini = (week.weekendMiniMeals || []).map(meal => ["Snack", meal]);
  const desserts = (week.dinners || []).flatMap(dinner => dinner.desserts || []);
  const dessertNames = new Set(desserts.map(dessert => dessert.name));
  return [
    ...choices, ...weekend, ...mini,
    ...desserts.map(dessert => ["Dessert", dessert]),
    ...(week.extras || [])
      .filter(extra => !dessertNames.has(extra.name))
      .map(extra => [extra.recipeCategory || "Sides", extra])
  ];
}

// ── Meal Card ─────────────────────────────────────────────────────────
function MealCard({meal,personLabel,personColor,forceOpen}) {
  const T = getT(useDark());
  const [showIng,setShowIng]=useState(!!forceOpen);
  const [showSteps,setShowSteps]=useState(!!forceOpen);
  const mealKey=(meal.day||meal.days||"")+"_"+(personLabel||"")+"_"+(meal.name||"");
  const accentColor = personColor||T.accent;
  return (
    <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:16,padding:"18px 20px",marginBottom:12}}>
      <MealHeading photo={meal.photo}>
        {(meal.day||meal.days)&&<div style={{fontSize:10,color:accentColor,fontFamily:"'DM Mono',monospace",letterSpacing:"0.08em",textTransform:"uppercase",marginBottom:4}}>{meal.day||meal.days}{personLabel?` · ${personLabel}`:""}</div>}
        <div style={{fontSize:16,fontWeight:500,color:T.text,fontFamily:"'Lora',serif",marginBottom:4}}><Favorite name={meal.name}/>{meal.name}</div>
      </MealHeading>
      <RecipeTiming recipe={meal}/>
      {meal.guestPlan&&<ServingControl meal={meal}/>}
      {meal.macros&&<MacroRow macros={meal.macros}/>}
      {meal.macrosNote&&<div style={{fontSize:11,color:T.textLight,marginBottom:6,fontFamily:"'DM Mono',monospace"}}>{meal.macrosNote}</div>}
      {meal.note&&<div style={{fontSize:12,color:T.textLight,lineHeight:1.65,marginBottom:10,fontStyle:"italic"}}>{meal.note}</div>}
      <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
        {meal.ingredients&&<button onClick={()=>setShowIng(!showIng)} style={{background:showIng?T.goldSoft:T.tag,border:`1px solid ${T.tagBorder}`,borderRadius:20,padding:"4px 12px",fontSize:11,color:T.textMid}}>{showIng?"▲":"▼"} Ingredients</button>}
        {meal.steps&&<button onClick={()=>setShowSteps(!showSteps)} style={{background:showSteps?T.accentSoft:T.tag,border:`1px solid ${T.tagBorder}`,borderRadius:20,padding:"4px 12px",fontSize:11,color:T.textMid}}>{showSteps?"▲":"▼"} Steps</button>}
      </div>
      {showIng&&<div style={{marginTop:12,paddingTop:12,borderTop:`1px solid ${T.divider}`}}><SectionLabel>Ingredients</SectionLabel><IngList ingredients={meal.ingredients}/></div>}
      {showSteps&&<div style={{marginTop:12,paddingTop:12,borderTop:`1px solid ${T.divider}`}}><SectionLabel>Method</SectionLabel><Steps items={meal.steps}/></div>}
      {meal.guestPlan&&<TableTools meal={meal}/>}<MealRating mealKey={mealKey} mealName={meal.name}/>
    </div>
  );
}
 
// ── Dinner Card ───────────────────────────────────────────────────────
function legacyShare(percent) {
  if(!Number.isInteger(percent)) {
    for(let d=2;d<=8;d++){
      const n=Math.round(percent*d/100);
      if(n>0 && n<d && Math.abs(percent-100*n/d)<0.051)return n+'/'+d;
    }
  }
  return servingNumber(percent)+'%';
}
function ServingSection({serving}) {
  const T = getT(useDark());
  const {instructions, jakePercent} = serving;
  return (
    <section style={{marginTop:12,paddingTop:12,borderTop:`1px solid ${T.divider}`,color:T.textMid,fontSize:14,lineHeight:1.6}}>
      <SectionLabel>Serving</SectionLabel>
      <strong aria-live="polite">{serving.comparison || (serving.shares ? "Approximate shares · "+serving.shares : jakePercent == null ? "Approximate portions" :
        `Approximate share of the finished batch · Jake ${legacyShare(jakePercent)} · Laine ${legacyShare(100-jakePercent)}`)}</strong>
      <div>{instructions}</div>
    </section>
  );
}

function DinnerCard(props) {
  const source=props.dinner;
  // Archived Recipe Book entries predate the active week's serving projection.
  const archived=!props.week?.id&&source.guestPlan&&!source.yieldCount&&!source.unplanned;
  const dinner=archived?scaleForTable(source,0):source;
  const methods=dinner.guestPlan&&dinner.yieldCount?recipeMethods(dinner):[];
  return methods.length>1?<MethodDinnerCard {...props} dinner={dinner} readOnlyPlan={archived||props.readOnlyPlan} methods={methods}/>:<DinnerView {...props}/>;
}
function DinnerView({dinner,week,readOnlyPlan=false}) {
  const dark = useDark();
  const T = getT(dark);
  const [showIng,setShowIng]=useState(false);
  const [showSteps,setShowSteps]=useState(false);
  const hasGroupedSteps=Boolean(dinner.stepSections?.length);
  const mealKey="dinner_"+(dinner.day||"")+"_"+(dinner.name||"");
  if(dinner.unplanned)return <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:16,padding:"18px 20px",marginBottom:12}}><div style={{fontSize:10,color:T.textLight}}>{dinner.day}</div><h3>{dinner.name}</h3><p>{dinner.note}</p>{!readOnlyPlan&&dinner.slotId&&<><p className="muted">In place of {dinner.heldName}</p><TableTools meal={dinner} calendar/></>}</div>;
  return (
    <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:16,padding:"18px 20px",marginBottom:12}}>
      <MealHeading photo={dinner.photo}>
        <div style={{fontSize:10,color:T.textLight,fontFamily:"'DM Mono',monospace",letterSpacing:"0.08em",textTransform:"uppercase",marginBottom:4}}>{dinner.day}</div>
        <div style={{fontSize:16,fontWeight:500,color:T.text,fontFamily:"'Lora',serif",marginBottom:6}}><Favorite name={dinner.name}/>{dinner.name}</div>
      </MealHeading>
      {dinner.movedFrom&&<p className="muted">Moved from {dinner.movedFrom}</p>}
      {dinner.methods&&<CookingMethodPicker meal={dinner}/>}
      <RecipeTiming recipe={dinner}/>
      {!readOnlyPlan&&dinner.guestPlan&&<ServingControl meal={dinner}/>}
      {!readOnlyPlan&&dinner.swap&&<SwapPanel meal={dinner}/>}
      {dinner.tzatzikiRef&&<div style={{fontSize:11,background:T.greenSoft,border:`1px solid ${T.green}22`,borderRadius:8,padding:"6px 10px",marginBottom:8,color:T.green,fontFamily:"'DM Mono',monospace"}}>🥣 {(dinner.sauceLabel||"Tzatziki")} night — see recipe card in the Recipes tab</div>}
      {dinner.note&&<div style={{fontSize:12,color:T.textLight,lineHeight:1.65,marginBottom:10,fontStyle:"italic"}}>{dinner.note}</div>}
      <div className="dinner-portions" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:12}}>
        {[["Jake",dinner.jake,T.blue,T.blueSoft],["Laine",dinner.laine,T.accent,T.accentSoft]].map(([name,m,clr,bg])=>m&&(
          <div key={name} style={{background:bg,borderRadius:10,padding:"10px 12px"}}>
            <div style={{fontSize:10,color:clr,fontFamily:"'DM Mono',monospace",letterSpacing:"0.08em",textTransform:"uppercase",marginBottom:6}}>{name}</div>
            <div style={{display:"flex",flexWrap:"wrap",gap:4}}>
              {[["cal",m.cal,"kcal"],["pro",m.protein,"g"],["carbs",m.carbs,"g"],["fat",m.fat,"g"]].map(([k,v,u])=>(
                <span key={k} style={{fontSize:10,fontFamily:"'DM Mono',monospace",color:clr,background:dark?"rgba(0,0,0,0.16)":"rgba(255,255,255,0.6)",borderRadius:4,padding:"1px 6px"}}>{k==="carbs"&&m.netCarbs?"net":k} {typeof v==="number"?Math.round(v*10)/10:v}{u}</span>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
        {dinner.ingredients&&<button onClick={()=>setShowIng(!showIng)} style={{background:showIng?T.goldSoft:T.tag,border:`1px solid ${T.tagBorder}`,borderRadius:20,padding:"4px 12px",fontSize:11,color:T.textMid}}>{showIng?"▲":"▼"} Ingredients</button>}
        {(hasGroupedSteps||Boolean(dinner.steps?.length))&&<button onClick={()=>setShowSteps(!showSteps)} aria-expanded={showSteps} style={{background:showSteps?T.accentSoft:T.tag,border:`1px solid ${T.tagBorder}`,borderRadius:20,padding:"4px 12px",fontSize:11,color:T.textMid}}>{showSteps?"▲":"▼"} Steps</button>}
      </div>
      {!readOnlyPlan&&dinner.guestPlan&&<TableTools meal={dinner} calendar/>}
      {!week?.id&&dinner.methods&&<div className="table-actions"><CookButton meal={dinner} week={dinner.guestPlan.key.split('/')[0]}/></div>}
      {showIng&&<div style={{marginTop:12,paddingTop:12,borderTop:`1px solid ${T.divider}`}}><SectionLabel>{dinner.yieldCount ? "Ingredients for "+dinner.yieldCount : dinner.serving ? "Ingredients for two" : "Ingredients"}</SectionLabel><IngList ingredients={dinner.ingredients} combined={Boolean(dinner.serving)}/></div>}
      {showSteps&&<div style={{marginTop:12,paddingTop:12,borderTop:`1px solid ${T.divider}`}}><SectionLabel>Method</SectionLabel>
        {hasGroupedSteps?<GroupedSteps sections={dinner.stepSections}/>:<Steps items={dinner.steps}/>}
      </div>}
      {dinner.serving && <ServingSection serving={dinner.serving}/>}
      <MealRating mealKey={mealKey} mealName={dinner.name}/>
    </div>
  );
}
 
// ── Tab Bar ───────────────────────────────────────────────────────────
const ICONS = {
  Supper: ()=><span aria-hidden="true" style={{fontSize:17}}>🍽️</span>,
  "The Journey Ahead": ()=><svg width="20" height="18" viewBox="0 0 26 23" aria-hidden="true" fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 5 9 2l8 3 7-3v16l-7 3-8-3-7 3Z" fill="#f7e9be" stroke="#806238" strokeWidth="1.4"/>
    <path d="M9 2v16l8 3V5Z" fill="#dfc998"/>
    <path d="M9 2v16m8-13v16" stroke="#927545" strokeWidth=".85"/>
    <path d="M5 16c0-8 5-8 8-4s5 2 7-2" stroke="#356040" strokeWidth="1.8" strokeDasharray="1.9 2.6"/>
    <circle cx="5" cy="16" r="1.6" fill="#356040"/>
    <path d="m19 6 3 3m0-3-3 3" stroke="#a7402a" strokeWidth="1.85"/>
  </svg>,
  Prep: ()=><span aria-hidden="true" style={{fontSize:17}}>🌿</span>,
  "At home": ()=><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M2 13 12 5l10 8M5 11v10h14V11M9 21v-5a3 3 0 0 1 6 0v5M16 8V6h3v4.5"/>
    <path d="M17.5 3.8c2-2-3-1.5-1-3" strokeWidth="1.4"/>
  </svg>,
  Weekend:    ()=><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/><path d="M8 15h2M14 15h2M8 18h2M14 18h2"/></svg>,
  Dinners:    ()=><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M3 20h18M5 20V10a7 7 0 0114 0v10"/><path d="M12 3v3"/></svg>,
  Jake:       ()=><span aria-hidden="true" style={{fontSize:17,lineHeight:1}}>🍆</span>,
  Laine:      ()=><span aria-hidden="true" style={{fontSize:17,lineHeight:1}}>🍑</span>,
  Breakfasts: ()=><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M2 12h2M20 12h2"/></svg>,
  Snacks:     ()=><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M12 2a4 4 0 014 4v1H8V6a4 4 0 014-4z"/><path d="M8 7v13h8V7"/></svg>,
  Shopping:   ()=><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg>,
  Nutrition:  ()=><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>,
};
function TabBar({tabs,active,setActive,weekly=false}) {
  const T = getT(useDark());
  const iconColors={Dinners:T.accent,"At home":T.green,Weekend:T.blue,Breakfasts:T.gold,Snacks:T.green};
  return (
    <div className={weekly?'supper-tabs':undefined} style={{display:weekly?"grid":"flex",gap:3,flexWrap:"wrap",background:T.tag,border:`1px solid ${T.border}`,borderRadius:14,padding:4,marginBottom:24}}>
      {tabs.map((t,i)=>{const Icon=ICONS[t];const isA=active===i;return(
        <button key={t} aria-pressed={isA} onClick={()=>setActive(i)} style={{flex:1,minWidth:weekly?0:72,padding:"8px 6px",background:isA?T.card:"none",border:`1px solid ${isA?T.border:"transparent"}`,borderRadius:10,color:isA?T.text:T.textLight,fontSize:10,letterSpacing:"0.04em",textTransform:"uppercase",fontFamily:"'DM Mono',monospace",transition:"all 0.15s",display:"flex",flexDirection:"column",alignItems:"center",gap:4}}>
          {Icon&&<span style={{display:"flex",color:iconColors[t]}}><Icon/></span>}{t}
        </button>
      );})}
    </div>
  );
}
 
// ── Batch Lunch ───────────────────────────────────────────────────────
function scaleN(n,r){const v=Math.round(parseFloat(n)*r*8)/8;if(v===Math.floor(v))return String(v);const w=Math.floor(v),f=v-w;for(const[a,b,s]of[[1,8,"⅛"],[1,4,"¼"],[3,8,"⅜"],[1,2,"½"],[5,8,"⅝"],[3,4,"¾"],[7,8,"⅞"]])if(Math.abs(f-a/b)<0.07)return w>0?w+s:s;return parseFloat((parseFloat(n)*r).toFixed(1)).toString();}
// Scales amounts from a batch of `base` containers to `d`. Parentheticals like "(260 g per container)" are per-container amounts and never scale.
function scaleText(t,d,base=5){if(d===base)return t;const FR={"¼":0.25,"½":0.5,"¾":0.75,"⅛":0.125,"⅜":0.375,"⅝":0.625,"⅞":0.875};const num=x=>{const l=x.slice(-1);return FR[l]!==undefined?(parseFloat(x.slice(0,-1)||"0")+FR[l]):parseFloat(x);};return t.replace(/(\([^)]*\bper\b[^)]*\))|((?:\d+\.?\d*)?[¼½¾⅛⅜⅝⅞]|\d+\.?\d*)\s*(lbs?|oz|kg|g|cups?|tbsp|tsp|cans?|pints?|ml|eggs?)\b/gi,(m,paren,n,u)=>{
  if(paren)return paren;
  const qty=scaleN(num(n),d/base);
  const unit=/^eggs?$/i.test(u)?(qty==="1"?"egg":"eggs"):u;
  return qty+" "+unit;
});}
function LunchSection({lunch,label,labelColor,personColor}) {
  const T = getT(useDark());
  const [showIng,setShowIng]=useState(false);
  const [showSteps,setShowSteps]=useState(false);
  const base=lunch.batchDays||5;
  const [days,setDays]=useState(base);
  const batchCountPattern=new RegExp(`\\b${base} (container|jar)s\\b`, "g");
  const sIngs=(lunch.ingredients||[]).map(i=>({...i,item:scaleText(i.item||"",days,base)}));
  const sSteps=(lunch.steps||[]).map(s=>scaleText(s,days,base).replace(batchCountPattern,(_,unit)=>days+" "+unit+(days!==1?"s":"")).replace(new RegExp("all "+base,"g"),"all "+days));
  return (
    <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:16,padding:"18px 20px",marginBottom:12}}>
      <MealHeading photo={lunch.photo}>
        <div style={{fontSize:10,color:labelColor,fontFamily:"'DM Mono',monospace",letterSpacing:"0.08em",textTransform:"uppercase",marginBottom:4}}>{label} · Batch Prep</div>
        <div style={{fontSize:16,fontWeight:500,color:T.text,fontFamily:"'Lora',serif",marginBottom:4}}><Favorite name={lunch.name}/>{lunch.name}</div>
      </MealHeading>
      <RecipeTiming recipe={lunch}/>
      {lunch.note&&<div style={{fontSize:12,color:T.textLight,lineHeight:1.65,marginBottom:8,fontStyle:"italic"}}>{lunch.note}</div>}
      <MacroRow macros={lunch.macros}/>
      <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
        {lunch.ingredients&&<button onClick={()=>setShowIng(!showIng)} aria-expanded={showIng} style={{background:showIng?T.goldSoft:T.tag,border:`1px solid ${T.tagBorder}`,borderRadius:20,padding:"4px 12px",fontSize:11,color:T.textMid}}>{showIng?"▲":"▼"} Ingredients</button>}
        {lunch.steps&&<button onClick={()=>setShowSteps(!showSteps)} aria-expanded={showSteps} style={{background:showSteps?T.accentSoft:T.tag,border:`1px solid ${T.tagBorder}`,borderRadius:20,padding:"4px 12px",fontSize:11,color:T.textMid}}>{showSteps?"▲":"▼"} Steps</button>}
      </div>
      {(showIng||showSteps)&&(
        <div style={{marginTop:14,paddingTop:14,borderTop:`1px solid ${T.divider}`}}>
          {base>1&&<div style={{display:"flex",alignItems:"center",gap:10,marginBottom:14}}>
            <span style={{fontSize:11,color:T.textLight,fontFamily:"'DM Mono',monospace",textTransform:"uppercase",letterSpacing:"0.06em"}}>Prepping for</span>
            <div style={{display:"flex",gap:3}}>
              {Array.from({length:base},(_,i)=>i+1).map(n=><button key={n} onClick={()=>setDays(n)} style={{width:28,height:28,borderRadius:6,border:`1px solid ${days===n?personColor:T.tagBorder}`,background:days===n?personColor+"22":"none",color:days===n?personColor:T.textLight,fontSize:12,fontFamily:"'DM Mono',monospace"}}>{n}</button>)}
            </div>
            <span style={{fontSize:11,color:T.textLight}}>day{days!==1?"s":""}</span>
          </div>}
          {days<base&&<div style={{background:T.accentSoft,borderRadius:8,padding:"8px 12px",marginBottom:12,fontSize:11,color:T.accent,lineHeight:1.5}}>Scaled to {days} day{days!==1?"s":""}.</div>}
          {showIng&&<div><SectionLabel>Ingredients — {days} portion{days!==1?"s":""}</SectionLabel><IngList ingredients={sIngs}/></div>}
          {showSteps&&<div style={{marginTop:showIng?12:0}}><SectionLabel>Method</SectionLabel><Steps items={sSteps}/></div>}
        </div>
      )}
      <MealRating mealKey={"lunch_"+label+"_"+(lunch.name||"")} mealName={lunch.name}/>
    </div>
  );
}
