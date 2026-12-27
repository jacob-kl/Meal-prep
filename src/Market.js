const cash=n=>Number.isFinite(n)?'$'+n.toFixed(2):'—';
const roundMoney=n=>Math.round(n*100)/100;
const marketGuide=()=>typeof TABLE_GUIDE==='undefined'?{trips:[],prices:[]}:TABLE_GUIDE;
function medianPrice(prices){
  const sorted=[...prices].sort((a,b)=>a-b),n=sorted.length;
  return n?(sorted[Math.floor((n-1)/2)]+sorted[Math.floor(n/2)])/2:null;
}
function observations(item,week,rows){
  const series=new Map();
  const add=r=>{
    if(r.week>week||r.unit!==item.unit||!(r.size>0)||r.paid==null)return;
    const factor=item.packSpec.packQty/r.size;
    series.set(r.week,{week:r.week,paid:r.paid*factor,
      ordinary:(r.paid+r.reward)*factor,regular:r.regular==null?null:r.regular*factor});
  };
  for(const r of marketGuide().prices)if(r.food===item.id)add(r);
  for(const r of Object.values(rows)){
    if(r.kind!=='price'||r.name!==item.itemName||r.id.split('/')[2]!==item.id)continue;
    add({...r,week:r.id.split('/')[1]});
  }
  return [...series.values()].sort((a,b)=>a.week.localeCompare(b.week));
}
function priceForPlan(item,week,rows){
  const history=observations(item,week,rows);
  const last=history.at(-1);
  const current=last?.week===week?last:null;
  const earlier=history.filter(r=>r.week<week).slice(-6);
  const typical=earlier.length>=2?medianPrice(earlier.map(r=>r.ordinary)):null;
  // One-time rewards lower the receipt, not the cost of the next package.
  const estimate=current?.ordinary??typical??item.packSpec.price;
  return {...item,packSpec:{...item.packSpec,price:roundMoney(estimate)},
    priceInfo:{last,typical,estimate,high:typical>0&&estimate>1.2*typical,
      basis:current?'entered price':typical!=null?'recent median':'menu estimate'}};
}
function checkoutHistory(rows){
  const trips=new Map(marketGuide().trips.map(t=>[t.week,t]));
  for(const r of Object.values(rows)){
    if(r.kind!=='checkout'||r.paid==null)continue;
    const week=r.id.split('/')[1];
    trips.set(week,{...r,week});
  }
  return [...trips.values()].sort((a,b)=>b.week.localeCompare(a.week));
}
function PriceForm({week,item,home}){
  const id='price/'+week.id+'/'+item.id;
  const saved=home.rows[id];
  const [input,edit]=useState({});
  const val=key=>input[key]??saved?.[key]??'';
  const paid=+val('paid'),bonus=+val('reward'),regular=val('regular')===''?null:+val('regular');
  const invalid=regular!=null&&paid+bonus>regular+.001;
  const amount=+val('size')||item.packSpec.packQty;
  function record(remove){
    home.save({id,name:item.itemName,kind:'price',unit:item.unit,size:amount,
      regular:remove?null:regular,reward:remove?0:bonus,paid:remove?null:paid});
    edit({});
  }
  return <form className="price-form" onSubmit={e=>{e.preventDefault();if(!invalid)record(false);}}>
    <p>Record one week’s combined totals for this item. Include only rewards applied to this item. The estimate uses the price before personal rewards.</p>
    <div className="field-grid">
      <label>Amount bought ({item.unit})<input type="number" step="any" min="0.001" max="100000" required
        value={val('size')===''&&input.size===undefined?item.packSpec.packQty:val('size')} onChange={e=>edit({...input,size:e.target.value})}/></label>
      {Object.entries({paid:'Paid ($)',regular:'Regular price ($)',reward:'Rewards used ($)'}).map(([key,label])=>
        <label key={key}>{label}<input type="number" inputMode="decimal" min="0" max="100000" step=".01" required={key==='paid'}
          placeholder={key==='reward'?'0.00':key==='regular'?'Optional':'0.00'} value={val(key)} onChange={e=>edit({...input,[key]:e.target.value})}/></label>)}
    </div>
    {invalid?<p role="alert">Paid plus rewards exceeds the regular price.</p>:val('paid')!==''&&<p>
      Store savings · {cash(regular===null?null:regular-paid-bonus)} · Rewards · {cash(bonus)} · Paid per {item.packSpec.packName} · {cash(paid*item.packSpec.packQty/amount)}
    </p>}
    <div className="field-row"><button className="shire-button" disabled={invalid||!Object.keys(input).length}>Save price</button>
      {saved?.paid!=null&&<><small>Saved for this week</small><button className="quiet-button" type="button" onClick={()=>record(true)}>Remove price</button></>}
    </div>
  </form>;
}
function CheckoutForm({home,week}){
  const id='checkout/'+week.id;
  const saved=home.rows[id];
  const [input,edit]=useState({});
  const val=key=>input[key]??saved?.[key]??'';
  const amount=key=>val(key)===''?null:+val(key);
  function record(remove){
    const keep=saved?.paid!=null;
    home.save({id,kind:'checkout',name:'Grocery checkout',cart:keep?saved.cart:week.budget.packageCart,
      guestCost:keep?saved.guestCost:week.budget.guestCost||0,paid:remove?null:amount('paid'),
      rewards:remove?null:amount('rewards'),storeSavings:remove?null:amount('storeSavings')});
    edit({});
  }
  return <form className="price-form" onSubmit={e=>{e.preventDefault();record(false);}}>
    <p>Enter the combined total of this week’s receipts. The first save keeps today’s estimate for comparison. Blank savings stay unknown.</p>
    <div className="field-grid">{Object.entries({paid:'Total paid ($)',storeSavings:'Store savings ($)',rewards:'Rewards redeemed ($)'}).map(([k,label])=>
      <label key={k}>{label}<input type="number" inputMode="decimal" min="0" max="100000" step=".01"
        required={k==='paid'} value={val(k)} placeholder={k==='paid'?'0.00':'Optional'} onChange={e=>edit({...input,[k]:e.target.value})}/></label>)}</div>
    <div className="field-row"><button className="shire-button" disabled={!Object.keys(input).length}>Save checkout</button>
      {saved?.paid!=null&&<button type="button" className="quiet-button" onClick={()=>record(true)}>Remove checkout</button>}</div>
  </form>;
}
function cheaperSwaps(home) {
  if(!home.raw||!home.current?.guestServingVersion)return [];
  const now=home.current;
  const choices=[];
  for(const meal of [...now.dinners,...now.weekendMeals]){
    if(!meal.swap)continue;
    let best=null;
    const options=meal.swap.selected?[{id:''},...meal.swap.options]:meal.swap.options;
    for(const opt of options){
      if(opt.id===meal.swap.selected)continue;
      const change=cardChoice(meal,opt.id);
      const trial=projectMenu(home.raw,home.portions,{...home.rows,[change.id]:change},home.db);
      const saving=roundMoney(now.budget.packageCart-trial.budget.packageCart);
      if(saving<=0||saving<=(best?.saving||0))continue;
      const other=findPlate(trial,meal.id);
      best={meal,other,saving,option:opt.id,change:other.jake.protein-meal.jake.protein};
    }
    if(best)choices.push(best);
  }
  return choices.sort((a,b)=>b.saving-a.saving);
}
function SavingsOptions({home}){
  const suggestions=useMemo(()=>cheaperSwaps(home),[home.current,home.rows,home.raw,home.portions,home.db]);
  if(!suggestions.length)return <p>No supported swap reduces the current package estimate.</p>;
  return <>
    <p>Each saving assumes one change before shopping. Previously bought packs may reduce the savings.</p>
    {suggestions.map(({meal,other,saving,option,change})=><details className="savings-choice" key={meal.id+option}>
      <summary>{meal.day} · save {cash(saving)}</summary>
      <p>{other.name} · {signedQty(change,'g protein')} for Jake vs. current</p>
      <SwapPanel key={meal.swap.selected} meal={meal} suggestion={option}/>
    </details>)}
  </>;
}
function MarketLedger({week}){
  const home=useContext(HouseholdContext);
  const [food,choose]=useState('');
  const [ideas,show]=useState(false);
  if(!week.guestServingVersion)return null;
  const items=[...week.shoppingItems].sort((a,b)=>Number(!!b.priceInfo?.high)-Number(!!a.priceInfo?.high)||a.itemName.localeCompare(b.itemName));
  const item=items.find(i=>i.id===food)||items[0];
  const trips=checkoutHistory(home.rows);
  const high=items.filter(i=>i.priceInfo?.high);
  const history=marketGuide().prices;
  return <details className="choice-card market-ledger">
    <summary>Grocery prices & spending{high.length?' · '+high.length+' above usual':''}</summary>
    <div className="price-body">
      <div className="price-totals">{[['Household',week.budget.baseForTwo],['Extra servings',week.budget.guestCost],['Package estimate',week.budget.packageCart]].map(([k,v])=>
        <div key={k}><small>{k}</small><strong>{cash(v)}</strong></div>)}</div>
      <p>Extra servings count only the additional packages needed, including one-off guests. Pantry restock, unpriced extras and the buffer are separate.</p>
      <details><summary>Prices by ingredient</summary>
        <p>Typical is the median of up to six earlier weeks with a comparable quantity, before personal rewards. It needs two observations. Last paid includes rewards. A flag means the estimate is over 20% above typical.</p>
        <div className="table-scroll"><table className="shire-table"><thead><tr><th>Ingredient · pack</th><th>Typical</th><th>Last paid</th><th>Estimate</th></tr></thead>
          <tbody>{items.map(i=><tr key={i.id}><th>{i.itemName}<small>{i.packSpec.packName}</small></th>
            <td>{cash(i.priceInfo?.typical)}</td><td>{cash(i.priceInfo?.last?.paid)}<small>{i.priceInfo?.last?.week}</small></td>
            <td>{cash(i.packSpec.price)}<small>{i.priceInfo?.high?'Above usual · ':''}{i.priceInfo?.basis}</small></td></tr>)}</tbody></table></div>
        <p>Only measured weights and identified pack sizes are comparable. A dash means the receipt did not establish a matching price.</p>
      </details>
      <details><summary>Record a receipt price</summary>
        <label>Ingredient<select value={item.id} onChange={e=>choose(e.target.value)}>{items.map(i=><option key={i.id} value={i.id}>{i.itemName}</option>)}</select></label>
        <PriceForm key={item.id} item={item} week={week} home={home}/>
      </details>
      <details onToggle={e=>{if(e.target===e.currentTarget)show(e.currentTarget.open);}}><summary>Lower-cost swaps</summary>
        {ideas&&<SavingsOptions home={home}/>}
      </details>
      <details><summary>Weekly checkout history</summary>
        <CheckoutForm week={week} home={home}/>
        <div className="table-scroll"><table className="shire-table"><thead><tr><th>Week</th><th>Estimate</th><th>Paid</th><th>Difference</th><th>Store savings</th><th>Rewards</th></tr></thead>
          <tbody>{trips.map(t=><tr key={t.week}><th>{t.week}</th><td>{t.range?t.range.map(cash).join('–'):cash(t.cart)}</td>
            <td>{cash(t.paid)}</td><td>{t.cart==null?'—':(t.paid<t.cart?'−':t.paid>t.cart?'+':'')+cash(Math.abs(t.paid-t.cart))}</td>
            <td>{cash(t.storeSavings)}</td><td>{cash(t.rewards)}</td></tr>)}</tbody></table></div>
        <p>Whole receipts may include bulk purchases, pantry supplies and extras. Differences do not measure menu accuracy on their own. Each week appears once. A saved checkout replaces that week’s imported total.</p>
      </details>
      {!!history.length&&<details><summary>Measured receipt prices</summary>
        <div className="table-scroll"><table className="shire-table"><thead><tr><th>Week</th><th>Item</th><th>Listed / lb</th><th>Paid / lb</th></tr></thead>
          <tbody>{[...history].reverse().map((r,n)=><tr key={n}><td>{r.week}</td><th>{r.name}</th><td>{cash(r.regular==null?null:r.regular*453.59237/r.size)}</td><td>{cash(r.paid*453.59237/r.size)}</td></tr>)}</tbody></table></div>
        <p>Historical prices calculated from reported weights or pack sizes. These are not current store quotes.</p>
      </details>}
    </div>
  </details>;
}
