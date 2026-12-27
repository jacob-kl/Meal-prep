// Two windows onto the same artwork. The inverted ink masks out the white paper.
function FooterArt({viewBox}) {
  const maskId = React.useId();
  return (
    <svg viewBox={viewBox} aria-hidden="true" focusable="false">
      <mask id={maskId}>
        <image href={SHIRE_FOOTER_ART} width="725" height="271" style={{filter:"invert(1)"}}/>
      </mask>
      <rect width="725" height="271" fill="currentColor" mask={`url(#${maskId})`}/>
    </svg>
  );
}

function App() {
  const [dark,setDark]=useState(()=>{try{const s=localStorage.getItem(DARK_KEY);if(s!=null)return s==="true";}catch{}return window.matchMedia("(prefers-color-scheme: dark)").matches;});
  const T = getT(dark);
  const [mainTab,setMainTab]=useState(0);
  const [sourceWeeks,setAllWeeks]=useState([]);
  const feedback=useContext(FeedbackContext);
  const portions=useSharedServings(feedback.config);
  const household=useHousehold(feedback.config,mainTab===1);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState(null);
  const [nutritionDB,setNutritionDB]=useState({});
  const allWeeks=useMemo(()=>sourceWeeks.map(w=>w.id===ACTIVE_WEEK_ID?
    projectMenu(w,portions.rows,household.rows,nutritionDB):w),[sourceWeeks,portions.rows,household.rows,nutritionDB]);
  const [subs,setSubs]=useState(()=>{try{return JSON.parse(localStorage.getItem("jl_subs")||"{}");}catch{return {};}});
  const setSub=useCallback((k,v)=>setSubs(p=>{const n={...p};if(v==null)delete n[k];else n[k]=v;localStorage.setItem("jl_subs",JSON.stringify(n));return n;}),[]);
  const [openKey,setOpenKey]=useState(null);
 
  useEffect(()=>{
    document.body.className=dark?"dark":"light";
    document.body.style.setProperty("--scroll-track",dark?"#1a1710":"#f5f0e8");
  },[dark]);
 
  useEffect(()=>{
    if(window.MEAL_PLAN_DATA){
      setNutritionDB(window.MEAL_PLAN_DATA.nutrition);
      setAllWeeks(reuseRecipePhotos(window.MEAL_PLAN_DATA.weeks));
      setLoading(false);
      return;
    }
    fetch("data/nutrition.json").then(r=>r.json()).then(setNutritionDB).catch(()=>{});
    (async()=>{
      try{
        const results=await Promise.all(WEEK_REGISTRY.map(async({id,label,optional})=>{
          const path = `weeks/${id}/week.json`;
          const res = await fetch(path, {cache:"no-cache"});
          if (!res.ok) {if(optional&&res.status===404)return null;throw new Error("Could not load " + path);}
          return{...await res.json(),id,label};
        }));
        setAllWeeks(reuseRecipePhotos(results.filter(Boolean)));
      }catch(e){setError(e.message);}
      finally{setLoading(false);}
    })();
  },[]);
 
  const currentWeek=allWeeks.find(w=>w.id===ACTIVE_WEEK_ID);
  const MAIN_TABS=["The Shire","Provisions","Nourishment","Recipe Book","Pantry","Past Journeys"];
 
  if(loading) return <div style={{minHeight:"100vh",background:T.bg,display:"flex",alignItems:"center",justifyContent:"center",color:T.textLight,fontSize:13,fontFamily:"'DM Mono',monospace",letterSpacing:"0.08em"}}>Loading…</div>;
  if(error) return <div style={{minHeight:"100vh",background:T.bg,display:"flex",alignItems:"center",justifyContent:"center"}}><div style={{textAlign:"center"}}><div style={{color:T.accent,fontFamily:"'Lora',serif",fontSize:18,marginBottom:8}}>Something's off</div><div style={{color:T.textLight,fontSize:11}}>{error}</div></div></div>;
 
  return (
    <DarkCtx.Provider value={dark}>
    <DropCtx.Provider value={{openKey,setOpenKey}}>
    <SubsCtx.Provider value={{subs,setSub}}>
    <NutCtx.Provider value={nutritionDB}>
    <ServingContext.Provider value={portions}>
    <HouseholdContext.Provider value={{...household,sourceWeeks,raw:sourceWeeks.find(w=>w.id===ACTIVE_WEEK_ID),current:currentWeek,portions:portions.rows,db:nutritionDB}}>
      <div className="shire-app" style={{minHeight:"100vh",background:"transparent",color:T.text,padding:"40px 20px 80px",transition:"background 0.3s,color 0.3s"}}>
        <div style={{maxWidth:860,margin:"0 auto"}}>
 
          {/* Header */}
          <div style={{marginBottom:24,borderBottom:`1px solid ${T.divider}`,paddingBottom:24}}>
            <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",flexWrap:"wrap",gap:12}}>
              <div>
                <div style={{fontSize:10,letterSpacing:"0.2em",textTransform:"uppercase",color:T.textLight,marginBottom:8,fontFamily:"'DM Mono',monospace"}}>A week at the Shire table</div>
                <h1 style={{fontFamily:"'Lora',serif",fontSize:"clamp(2rem,6vw,3.2rem)",fontWeight:400,lineHeight:1.1,color:T.text}}>
                  Jake <span style={{color:T.gold}}>&amp;</span> <span style={{color:T.accent,fontStyle:"italic"}}>Laine.</span>
                </h1>
                {currentWeek&&<div style={{fontSize:11,color:T.textLight,fontFamily:"'DM Mono',monospace",textTransform:"uppercase",letterSpacing:"0.1em",marginTop:10}}>{currentWeek.guestServingVersion ? 'Week of '+new Date(currentWeek.dayDates[0]+'T12:00:00').toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'}) : currentWeek.label}</div>}
              </div>
              <DarkToggle dark={dark} setDark={setDark}/>
            </div>
          </div>
 
          <WaterTracker/>
          <FeedbackSettings/>
          {globalThis.ShireMobile&&<PhoneMenus config={feedback.config}/>}
          {currentWeek?.guestServingVersion&&<VisitingGuests key={currentWeek.id} week={currentWeek}/>}
 
          {/* Nav */}
          <div className="main-tabs" style={{display:"flex",gap:3,background:T.tag,border:`1px solid ${T.border}`,borderRadius:14,padding:4,marginBottom:28,overflowX:"auto"}}>
            {MAIN_TABS.map((t,i)=>(
              <button key={t} onClick={()=>setMainTab(i)} style={{flexShrink:0,padding:"9px 14px",background:mainTab===i?T.card:"none",border:`1px solid ${mainTab===i?T.border:"transparent"}`,borderRadius:10,color:mainTab===i?T.text:T.textLight,fontSize:12,fontWeight:mainTab===i?500:400,transition:"all 0.15s",whiteSpace:"nowrap"}}>{t}</button>
            ))}
          </div>
 
          {mainTab===0&&currentWeek&&<WeekView week={currentWeek} nutritionDB={nutritionDB}/>}
          {mainTab===1&&currentWeek&&<ShoppingTab week={currentWeek}/>}
          {mainTab===2&&currentWeek&&<NutritionTab week={currentWeek} nutritionDB={nutritionDB}/>}
          {mainTab===3&&<RecipesTab allWeeks={allWeeks}/>}
          {mainTab===4&&<PantryTab allWeeks={allWeeks}/>}
          {mainTab===5&&<HistoryTab allWeeks={allWeeks} nutritionDB={nutritionDB}/>}
 
          <footer className="shire-footer" style={{borderColor:T.divider}}>
            <FooterArt viewBox="460 33 240 204"/>
            <span style={{color:T.textLight}}>
              May every road lead back to the Shire in time for supper.
            </span>
            <FooterArt viewBox="36 20 240 204"/>
          </footer>
        </div>
      </div>
    </HouseholdContext.Provider>
    </ServingContext.Provider>
    </NutCtx.Provider>
    </SubsCtx.Provider>
    </DropCtx.Provider>
    </DarkCtx.Provider>
  );
}
ReactDOM.createRoot(document.getElementById("root")).render(<FeedbackProvider><App/></FeedbackProvider>);
