const kitchenResults={made:'Made as written',changed:'Made with changes',missed:'Didn’t make'};
const cookingKey=(week,meal,person)=>'cooked/'+week+'/'+person+'_'+meal.id;
function cookingRecord(week,meal,person,form){
  const missed=form.result==='missed'||!form.result;
  return {kind:'cooked',id:cookingKey(week,meal,person),person,recipe:meal.id,
    name:meal.name,source:meal.swap?.original||meal.name,option:meal.swap?.selected||'',
    day:meal.day||'Batch prep',guests:meal.guests||0,portions:meal.yieldCount||1,result:form.result,notes:form.result?form.notes.trim():'',
    repeat:missed?'':form.repeat,reheat:missed?'':form.reheat,
    minutes:missed||form.minutes===''?null:Number(form.minutes)};
}
function KitchenLog({meal,home,close}){
  const w=home.current.id,p=home.person,key=cookingKey(w,meal,p);
  const record=home.rows[key];
  const [data,edit]=useState(()=>({result:record?.result||'',repeat:record?.repeat||'',
    reheat:record?.reheat||'',minutes:record?.minutes??'',notes:record?.notes||''}));
  const field=(key,value)=>edit({...data,[key]:value});
  const save=f=>{home.save(cookingRecord(w,meal,p,f));close();};
  if(!p)return <div className="table-form">Choose Jake or Laine in Settings → Meal feedback first.</div>;
  return <form className="table-form" onSubmit={e=>{e.preventDefault();save(data);}}>
    <strong>{p} · What we made</strong>
    {meal.swap?.selected&&<p>The substitution is included automatically. Original dish · {meal.swap.original}</p>}
    {record?.result&&record.name!==meal.name&&<p>Saving will replace your earlier entry for {record.name}.</p>}
    <div className="table-actions">{Object.entries(kitchenResults).map(([key,label])=>
      <button type="button" key={key} className={'shire-button'+(data.result===key?' selected':'')}
        aria-pressed={data.result===key} onClick={()=>field('result',key)}>{label}</button>)}</div>
    {data.result&&<>
      <label>{data.result==='changed'?'What did you change?':'Planning notes'} <small>Optional</small>
        <textarea maxLength={800} rows={3} value={data.notes} placeholder={data.result==='changed'?'Left out cheese and added extra-hot green chile.':'Anything to remember next time?'}
          onChange={e=>field('notes',e.target.value)}/></label>
      {data.result!=='missed'&&<div className="table-grid">
        <label>Make again?<select value={data.repeat} onChange={e=>field('repeat',e.target.value)}>
          <option value="">Undecided</option><option value="yes">Yes</option><option value="no">No</option></select></label>
        <label>Reheated well?<select value={data.reheat} onChange={e=>field('reheat',e.target.value)}>
          <option value="">Unknown</option><option value="yes">Yes</option><option value="no">No</option></select></label>
        <label>Actual minutes<input type="number" min="1" max="1440" value={data.minutes} placeholder="Optional" onChange={e=>field('minutes',e.target.value)}/></label>
      </div>}
    </>}
    <small>{isReview?'Preview notes stay in this tab.':'Shared with your household for future menus.'} Notes leave the shopping list and estimated nutrition unchanged.</small>
    <div className="table-actions">
      <button className="shire-button selected" disabled={!data.result}>Save notes</button>
      <button className="quiet-button" type="button" onClick={close}>Cancel</button>
      {record?.result&&<button className="quiet-button" type="button" onClick={()=>save({result:''})}>Remove entry</button>}
    </div>
  </form>;
}
function kitchenHistory(rows){
  return Object.values(rows).filter(r=>r.kind==='cooked'&&r.result).sort((a,b)=>fbTime(b)-fbTime(a));
}
function savedDish(row,weeks,db){
  if(row.result==='missed')return null;
  const w=weeks?.find(w=>w.id===row.id.split('/')[1]);
  if(!w?.guestServingVersion)return null;
  const m=[...calendarMeals(w),w.jakeLunch,...(w.jakePlannedExtras||[]),...w.laineChoices.flatMap(s=>s.options)]
    .find(m=>m?.id===row.recipe&&m.name===row.source);
  if(!m?.guestPlan)return null;
  let selected=m;
  if(row.option){
    const option=swapChoices(m).find(o=>o.id===row.option);
    if(!option||!option.changes.every(([,to])=>db?.[alternateFoods[to][0]]))return null;
    selected=substituteMeal(m,option,db);
  }
  if(m.batchDays&&row.portions!==m.batchDays+row.guests){
    const count=row.portions-row.guests;
    if(count<1)return null;
    const factor=count/m.batchDays;
    selected={...m,batchDays:count,guestPlan:{...m.guestPlan,baseCount:count,perGuest:1/count},
      ingredients:m.ingredients.map(i=>({...i,quantity:i.quantity*factor,displayQuantity:i.displayQuantity*factor}))};
  }
  return scaleForTable(selected,row.guests);
}
function KitchenHistory({week}){
  const home=useContext(HouseholdContext);
  const logs=kitchenHistory(home.rows).filter(r=>!week||r.id.split('/')[1]===week);
  if(!logs.length)return null;
  return <details className="choice-card"><summary>What we made · {logs.length}</summary>
    {logs.map(r=>{
      const dish=savedDish(r,home.sourceWeeks,home.db);
      return <div className="table-outlook" key={r.id}>
      <small>{r.id.split('/')[1]} · {r.day} · {r.person}</small>
      <h4>{r.name}</h4>{r.option&&<p>Instead of {r.source}</p>}
      <p>{kitchenResults[r.result]}{r.minutes?' · '+r.minutes+' min':''}
        {r.repeat?' · Make again? '+r.repeat:''}{r.reheat?' · Reheated well? '+r.reheat:''}</p>
      {r.notes&&<p>{r.notes}</p>}
      {dish&&<details><summary>See the recipe · {dish.yieldCount} portions</summary>
        <small>Includes selected swaps. Use the notes above for any other changes.</small>
        <ShireRecipeDetails meal={dish}/></details>}
    </div>;})}
  </details>;
}
// Transparent scoring on exact dish names. Only credit named ratings to a cook.
// Recency fades over six menu weeks and a skipped dish isn't a negative review.
function tasteFeatures(r){
  // Broth and bouillon do not identify the main protein of a soup.
  const ingredients=(r.obj.ingredients||[]).map(i=>i.itemName||i.item||'').filter(t=>!/(broth|stock|bouillon)/i.test(t));
  const text=fbNorm([r.name,...ingredients].join(' '));
  const tags=['lemon','caper','dijon','ginger','sesame','chile','chipotle','mushroom','cabbage','parmesan',
    'roasted','skillet','chowder','soup','grilled','shrimp','salmon','cod','pork','chicken','turkey','steak','beef','lamb'];
  return tags.filter(t=>new RegExp('\\b'+t+'s?\\b').test(text));
}
function rankDishes(recipes,rows,ratings,person){
  // The W48 rating was explicitly for the no-cheese, green chile version.
  const modified=ratings.find(f=>f.week==='2026-W48'&&f.rater==='Jake'&&f.meal==='Week 48 work lunch (modified)');
  const people=['Jake','Laine'],history=kitchenHistory(rows);
  const profiles={Jake:{},Laine:{}};
  const scored=recipes.map(r=>{
    const key=fbNorm(r.name),latest={},logs=history.filter(h=>fbNorm(h.name)===key);
    for(const f of ratings)if(fbNorm(f.meal)===key&&people.includes(f.rater)&&Number.isFinite(f.rating)){
      if(!latest[f.rater]||fbTime(f)>fbTime(latest[f.rater]))latest[f.rater]=f;
    }
    const variant=modified&&r.lastId==='2026-W48'&&r.name==='Creamy Chipotle-Style Chicken Thighs, Bell Peppers, Cheddar & Broccoli';
    if(variant)latest.Jake=modified;
    const signals={},features=tasteFeatures(r);
    for(const p of people){
      const log=logs.find(h=>h.person===p&&h.result!=='missed');
      const star=!!rows[favoriteId(p,r.name)]?.starred;
      const rating=latest[p]?.rating;
      const likes=log?.repeat==='yes'||star||rating>=8;
      const veto=log?.repeat==='no'||(rating!=null&&rating<=4&&!star);
      const weight=(star?4:0)+(rating==null?0:rating-6)+(log?.repeat==='yes'?4:log?.repeat==='no'?-7:0);
      signals[p]={likes:likes&&!veto,veto,weight,rating,star,log};
      for(const tag of features){
        if(!weight)continue;
        const a=profiles[p][tag]??={n:0,total:0};a.n++;a.total+=weight;
      }
    }
    return {...r,signals,logs,features,variant:variant?'Jake rated the version without cheese, with extra-hot Bueno green chile.':''};
  });
  return scored.map(r=>{
    const who=people.includes(person)?[person]:people;
    const both=people.every(p=>r.signals[p].likes);
    const avoid=who.some(p=>r.signals[p].veto);
    const batch=r.category==='Lunch'&&(r.obj.batchDays>1||/work lunch|meal prep|pack .*container/i.test(r.obj.note||''));
    const reheats=who.some(p=>r.signals[p].log?.reheat==='yes')&&!who.some(p=>r.signals[p].log?.reheat==='no');
    const loved=who.some(p=>r.signals[p].likes);
    const gap=r.weeksAgo;
    const reasons=[];
    let score=both?4:loved?2:0;
    for(const p of who){
      const s=r.signals[p];score+=s.weight;
      if(s.rating!=null)reasons.push(p+' '+s.rating+'/10');
      if(s.star)reasons.push(p+'’s favorite');
      if(s.log?.repeat==='yes')reasons.push(p+' would repeat');
      if(s.log?.repeat==='no')reasons.push(p+' would skip');
      const matches=r.features.filter(t=>profiles[p][t]?.n>=2&&profiles[p][t].total/profiles[p][t].n>=1).slice(0,2);
      if(matches.length&&!s.likes&&!s.veto&&s.rating==null){
        score+=0.6*matches.length;reasons.push(p+' rated similar dishes highly ('+matches.join(', ')+')');
      }
    }
    if(reheats){score+=1;reasons.push('Reheats well');}
    else if(batch)reasons.push('Batch lunch');
    const durations=who.map(p=>r.signals[p].log?.minutes).filter(Boolean);
    if(durations.length)reasons.push('Last cook · '+durations[0]+' min');
    score-=Math.max(0,6-gap)*1.2;
    if(gap===0)reasons.push('On this menu');
    else if(gap>=1)reasons.push(gap+(gap===1?' week':' weeks')+' since last planned');
    return {...r,both,reheats:!avoid&&(reheats||batch&&!who.some(p=>r.signals[p].log?.reheat==='no')),reasons,score,worth:loved&&!avoid&&gap>=3,
      suggest:gap>0&&!avoid&&score>0,rested:gap>=6};
  });
}
function TasteSelector({filter,setFilter,person,setPerson}){
  return <details className="choice-card taste-box"><summary>Recipe suggestions{filter?' · '+filter:''}</summary>
    <div className="table-form">
      <div className="table-actions">{['Together','Jake','Laine'].map(p=><button type="button" key={p}
        className={'shire-button'+(person===p?' selected':'')} onClick={()=>setPerson(p)}>{p}</button>)}</div>
      <div className="table-actions">{['Recommended','Loved by both','Worth revisiting','Good for meal prep','6+ weeks since planned'].map(f=>
        <button type="button" key={f} className={'shire-button'+(filter===f?' selected':'')} aria-pressed={filter===f}
          onClick={()=>setFilter(f===filter?'':f)}>{f}</button>)}
        {filter&&<button className="quiet-button" onClick={()=>setFilter('')}>Clear</button>}</div>
      <small>Ratings, favorites and repeat votes guide suggestions. Recently planned meals rank lower. Meal prep includes batch lunches and dishes that reheated well. Recommendations show up to eight picks from the keto weeks. Loved by both always checks both cooks.</small>
    </div></details>;
}
