function shoppingEstimate(week, checked) {
  let remaining = 0, restock = 0;
  for (const item of week.shoppingItems) {
    if (checked[item.id]) continue;
    remaining += Math.round((item.pricing?.scenarioCost ?? item.allowance ?? 0) * 100);
    restock += Math.round((item.restockAllowance ?? 0) * 100);
  }
  const buffer = remaining ? Math.round((week.budget.buffer ?? 0) * 100) : 0;
  return {remaining: remaining / 100, withBuffer: (remaining + buffer) / 100, restock: restock / 100};
}

// Checkmarks remember what the shopper acquired. A changed recipe does not
// invalidate an entire purchase. Old numeric checks prove only the saved amount.
function provisionState(item,mark) {
  const q=item.recipeQuantity, s=item.packSpec;
  if(!s)return {done:!!mark,item};
  const known=Number.isFinite(mark)?mark:mark&&mark.unit===item.unit?mark.covered:null;
  const bought=Number.isFinite(known)&&known>=0;
  const covered=bought?known:0;
  const gap=Math.max(0,q-covered);
  const done=bought && gap<1e-7;
  const packs=done?0:Math.max(0,Math.ceil((q-(bought?covered:s.stock))/s.packQty-1e-9));
  const nextCovered=s.pantry?Math.max(q,s.stock):(bought?covered:s.stock)+packs*s.packQty;
  const revised=bought&&!done;
  const cost=Math.round(packs*s.price*100)/100;
  return {item:revised?{...item,allowance:s.pantry?0:cost,restockAllowance:s.pantry?cost:0}:item,
    done,revised,covered,gap,packs,cost,unknown:!!mark&&!bought,
    mark:{unit:item.unit,covered:Number(nextCovered.toFixed(6))}};
}
function provisionSummary(week,checks) {
  const rows=Object.fromEntries(week.shoppingItems.map(i=>[i.id,provisionState(i,checks[i.id])]));
  const checked=Object.fromEntries(week.shoppingItems.map(i=>[i.id,rows[i.id].done]));
  const items=week.shoppingItems.map(i=>rows[i.id].item);
  return {rows,checked,estimate:shoppingEstimate({...week,shoppingItems:items},checked),
    done:items.filter(i=>checked[i.id]).length,changed:items.filter(i=>rows[i.id].revised).length};
}
function nextShoppingWeek(monday) {
  // Thursday determines the ISO week-year, including the Dec/Jan boundary.
  const thursday=new Date(monday+'T00:00:00Z');
  thursday.setUTCDate(thursday.getUTCDate()+10);
  const year=thursday.getUTCFullYear();
  return year+'-W'+String(1+Math.floor((thursday-Date.UTC(year,0,1))/604800000)).padStart(2,'0');
}
