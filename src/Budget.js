// Search whole baskets, including pairs of variations
// that save nothing on their own. Render the chosen basket with projectMenu.
function budgetBaseline(home){
  const week=home.current;
  const items=[...week.shoppingItems,...releasedPurchases(home.raw,week,home.rows).map(i=>priceForPlan(i,week.id,home.rows))];
  const {checks}=shoppingSnapshot({...week,shoppingItems:items},home.rows);
  let committed=0;
  for(const i of items){
    const m=provisionState(i,checks[i.id]);
    if(!m.covered||i.packSpec.pantry)continue;
    const spec=i.packSpec;
    const packs=Math.max(0,Math.ceil((m.covered-spec.stock)/spec.packQty-1e-6));
    committed+=Math.round(packs*spec.price*100);
  }
  const remaining=provisionSummary(week,checks).estimate.remaining;
  return {checks,committed:committed/100,remaining,total:roundMoney(committed/100+remaining)};
}
function budgetTrial(home,changes){
  const rows={...home.rows};
  for(const r of changes)rows[r.id]=r;
  return projectMenu(home.raw,home.portions,rows,home.db);
}
function searchBaskets(home,target){
  const baseline=budgetBaseline(home),w=home.current;
  const items=new Map(w.shoppingItems.map(i=>[i.id,i]));
  const plans=[];
  for(const meal of calendarMeals(w)){
    if(!meal.swap)continue;
    const choices=[];
    for(const option of [{id:'',label:'Original'},...meal.swap.options]){
      if(option.id===meal.swap.selected)continue;
      const change=cardChoice(meal,option.id);
      const trial=budgetTrial(home,[change]),other=findPlate(trial,meal.id);
      const diff={};
      for(const i of meal.ingredients)diff[i.foodKey]=(diff[i.foodKey]||0)-i.displayQuantity;
      for(const i of other.ingredients)diff[i.foodKey]=(diff[i.foodKey]||0)+i.displayQuantity;
      for(const [key,n] of Object.entries(diff))if(Math.abs(n)<1e-7)delete diff[key];
      for(const i of trial.shoppingItems)if(!items.has(i.id))items.set(i.id,{...i,recipeQuantity:0});
      choices.push({change,diff,meal,other});
    }
    if(choices.length)plans.push(choices);
  }
  const entries=[...items.values()].filter(i=>!i.packSpec.pantry);
  const qty=Object.fromEntries(entries.map(i=>[i.id,i.recipeQuantity]));
  const cost=()=>{
    let cents=Math.round(baseline.committed*100);
    for(const i of entries){
      const m=baseline.checks[i.id],s=i.packSpec;
      const have=typeof m==='number'?m:m?.unit===i.unit?m.covered:s.stock;
      const packs=Math.max(0,Math.ceil((qty[i.id]-have)/s.packQty-1e-9));
      cents+=Math.round(packs*s.price*100);
    }
    return cents/100;
  };
  let count=0,cut=false,lowest=baseline.total,chosen=[],best=baseline.total;
  const stack=[],byCount=new Map();
  function visit(n){
    if(count>=50000){cut=true;return;}
    if(n===plans.length){
      count++;
      const total=cost();
      lowest=Math.min(lowest,total);
      if(total<(byCount.get(stack.length)?.total??baseline.total))byCount.set(stack.length,{total,options:[...stack]});
      const better=best>target?total<best||(total===best&&stack.length<chosen.length):
        total<=target&&(stack.length<chosen.length||stack.length===chosen.length&&total<best);
      if(better){best=total;chosen=[...stack];}
      return;
    }
    visit(n+1);
    for(const option of plans[n]){
      if(cut)break;
      stack.push(option);
      for(const [k,d] of Object.entries(option.diff))qty[k]=(qty[k]||0)+d;
      visit(n+1);
      for(const [k,d] of Object.entries(option.diff))qty[k]-=d;
      stack.pop();
    }
  }
  visit(0);
  const alternatives=[...byCount.values()].filter(a=>a.options.length<chosen.length&&
    ![...byCount.values()].some(b=>b.options.length<a.options.length&&b.total<=a.total));
  return {chosen,best,lowest,count,cut,alternatives:alternatives.sort((a,b)=>a.options.length-b.options.length)};
}
function budgetImpact(week){
  const meals=calendarMeals(week).filter(m=>!m.unplanned);
  const proteins=new Set(meals.flatMap(m=>m.ingredients.filter(i=>
    ['chicken','groundchicken','loin','turkey','cod','shrimp','salmon','ribeye','steak','lamb','sausage'].includes(i.foodKey)).map(i=>i.foodKey)));
  let spare=0;
  for(const i of week.shoppingItems){
    const s=i.packSpec;
    if(s.pantry||!s.gramsPerUnit)continue;
    const need=Math.max(0,i.recipeQuantity-s.stock);
    spare+=(Math.ceil(need/s.packQty-1e-9)*s.packQty-need)*s.gramsPerUnit;
  }
  const counts={};
  for(const m of meals)for(const i of m.ingredients)if(proteins.has(i.foodKey)){
    counts[i.foodKey]=(counts[i.foodKey]||0)+1;
  }
  const repeat=Object.entries(counts).filter(([,n])=>n>=3).map(([key,n])=>
    (alternateFoods[key]?.[1]||week.shoppingItems.find(i=>i.id===key)?.itemName||key)+' · '+n+' shared meals');
  return {repeat,working:meals.reduce((s,m)=>s+(m.timing?.workingMinutes||0),0),spare:Math.round(spare),variety:proteins.size};
}
function BudgetPanel(){
  const home=useContext(HouseholdContext);
  const [open,show]=useState(false),[undo,setUndo]=useState(null);
  return <details className="choice-card budget-panel" onToggle={e=>show(e.currentTarget.open)}>
    <summary>Try a grocery budget{isReview&&<span> · Preview</span>}</summary>
    {open&&<BudgetForm home={home} undo={undo} setUndo={setUndo}/>}
  </details>;
}
function BudgetForm({home,undo,setUndo}){
  const week=home.current;
  const [input,set]=useState(String(week.budget.targetHigh)),[run,search]=useState(null),[off,exclude]=useState([]);
  const baseline=budgetBaseline(home);
  const result=useMemo(()=>run===null?null:searchBaskets(home,run),[run,week,home.rows]);
  const [limit,pick]=useState(0);
  const chosen=result?.alternatives.find(a=>a.options.length===limit)?.options||result?.chosen||[];
  const selected=chosen.filter(x=>!off.includes(x.change.id));
  const trial=selected.length?budgetTrial(home,selected.map(x=>x.change)):week;
  const left=provisionSummary(trial,shoppingSnapshot(trial,home.rows).checks).estimate.remaining;
  const estimate=roundMoney(left+baseline.committed);
  const savings=roundMoney(baseline.total-estimate);
  const now=budgetImpact(week),after=budgetImpact(trial);
  const safe=undo?.every(({change})=>home.rows[change.id]?.option===change.option);
  function apply(){
    setUndo(selected.map(({change,meal})=>({change,previous:cardChoice(meal,meal.swap.selected)})));
    home.saveMany(selected.map(o=>o.change));search(null);exclude([]);
  }
  return <div className="table-form">
    <form className="table-actions" onSubmit={e=>{e.preventDefault();exclude([]);pick(0);search(+input);}}>
      <label>Weekly budget ($)<input required min="0" max="100000" type="number" step="0.01" value={input}
        onChange={e=>{set(e.target.value);search(null);}}/></label>
      <button className="shire-button selected">Compare menus</button>
    </form>
    <p>Current estimate <b>{cash(baseline.total)}</b>{baseline.committed>0?' · '+cash(baseline.committed)+' in checked packs included':''}</p>
    <small>Find the fewest changes to meet your budget, or the lowest estimate if it’s out of reach. Uses whole packs and supported swaps. Excludes the buffer, optional restocks and extras.</small>
    {undo&&<div className="table-outlook" role="status">{safe?<>Changes applied. <button className="quiet-button"
      onClick={()=>{home.saveMany(undo.map(o=>o.previous));setUndo(null);search(null);}}>Undo budget changes</button></>:'A substitution changed again. Review it on its meal card.'}</div>}
    {result&&<>
      <div className="table-outlook" role="status">
        <small>Compared {result.count.toLocaleString()} menus{result.cut?' · search limit reached':''}</small>
        <h3>{cash(estimate)} · {savings>=0?'save ':'add '}{cash(Math.abs(savings))}</h3>
        <p>{estimate>run?cash(estimate-run)+' over budget':cash(run-estimate)+' under budget'} · {cash(left)} left to buy</p>
        {result.lowest>run&&<p>Lowest estimate found · {cash(result.lowest)}. The remaining gap needs changes beyond these swaps.</p>}
      </div>
      {result.alternatives.length>0&&<div className="table-actions" aria-label="Compare fewer changes">
        {[...result.alternatives,{total:result.best,options:result.chosen}].map(a=>
          <button type="button" key={a.options.length} className={'shire-button'+(chosen===a.options?' selected':'')}
            onClick={()=>{pick(a.options===result.chosen?0:a.options.length);exclude([]);}}>
            {a.options.length} {a.options.length===1?'swap':'swaps'} · {cash(a.total)}</button>)}
      </div>}
      {!chosen.length&&<p>{baseline.total<=run?'Your current menu already fits.':'No tested combination lowers this cart.'}</p>}
      {chosen.map(({meal,other,change})=><label key={change.id} className="budget-option">
        <input type="checkbox" checked={!off.includes(change.id)} onChange={e=>exclude(e.target.checked?off.filter(id=>id!==change.id):[...off,change.id])}/>
        <span><b>{meal.day}</b><small>{meal.name}</small>{other.name}</span></label>)}
      {selected.length>0&&<>
        <div className="table-grid">
          <p>Hands-on time<b>{signedQty(after.working-now.working,'min')}</b></p>
          <p>Meat & fish types<b>{now.variety} → {after.variety}</b></p>
          <p>Spare pack weight<b>{signedQty(after.spare-now.spare,'g')}</b></p>
        </div>
        {after.repeat.length>0&&<p><strong>On repeat</strong> · {after.repeat.join(' · ')}</p>}
        <small>Spare weight estimates unused ingredients from whole packs. Leftovers may be useful.</small>
        {[...new Set(selected.map(o=>o.meal.date))].map(date=>{
          const m=selected.find(o=>o.meal.date===date).meal;
          return <div key={date} className="budget-day"><strong>{week.plannedDays[week.dayDates.indexOf(date)]}</strong>
            {['jake','laine'].map(p=>{
              const before=dayProtein(week,m,p),a=dayProtein(trial,m,p),gap=proteinTarget(home.rows)-a.protein;
              return <p key={p}>{p==='jake'?'Jake':'Laine'} · {signedQty(a.cal-before.cal,'kcal')} · {signedQty(a.protein-before.protein,'g protein')} · {signedQty(a.carbs-before.carbs,'g net')}
                {!a.complete?' · partial day':p==='jake'?' · '+Math.abs(gap).toFixed(1)+' g '+(gap>0?'under':'over')+' your '+proteinTarget(home.rows)+' g target before shakes':''}</p>;
            })}</div>;
        })}
        <div className="table-actions"><button className="shire-button selected" disabled={savings<=0} onClick={apply}>Apply {selected.length===1?'this swap':selected.length+' swaps'}</button>
          <button className="quiet-button" onClick={()=>search(null)}>Keep current menu</button></div>
      </>}
    </>}
  </div>;
}
