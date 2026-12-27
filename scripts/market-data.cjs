// Only use reviewed, historical grocery fields from the existing sanitized
// preference records. No photo inbox, free-form receipt notes or identifiers.
const fs=require('node:fs'),path=require('node:path');
const read=name=>JSON.parse(fs.readFileSync(path.join(__dirname,'..',name),'utf8'));
const cents=n=>Math.round(n*100)/100;
function guide(){
  const receipts=read('data/preferences.json').receipts||[];
  const trips={},prices=[],seen=new Set();
  for(const r of receipts){
    const week=r.planned_week,paid=r.checkout_paid_usd??r.checkout_paid;
    if(!/^\d{4}-W\d{2}$/.test(week)||!Number.isFinite(paid))continue;
    const id=r.receipt_id||r.id||week+'-'+paid;
    if(seen.has(id))continue;
    seen.add(id);
    let b={};
    try{b=read('weeks/'+week+'/week.json').budget||{};}catch(e){if(e.code!=='ENOENT')throw e;}
    const cart=b.packageCart??b.foodCheckoutEstimate??null;
    const trip=trips[week]??={week,cart,range:b.range||null,paid:0,receipts:0,rewards:null,storeSavings:null};
    trip.paid=cents(trip.paid+paid);
    const sale=r.sale_savings_usd==null?null:r.sale_savings_usd+(r.department_savings_usd||0);
    for(const [key,value] of [['storeSavings',sale],['rewards',r.store_rewards??r.rewards_redeemed_usd]]){
      trip[key]=value==null||(trip.receipts&&trip[key]==null)?null:cents((trip[key]||0)+value);
    }
    trip.receipts++;
    for(const i of r.items||[]){
      if(!i.name||!Number.isFinite(i.paid_usd))continue;
      // Do not turn an unidentified package, head or bunch into a pound.
      const grams=i.weight_status==='reported'&&i.weight_lb>0?i.weight_lb*453.59237:
        i.package_size_status==='reported'&&i.package_oz>0?i.package_oz*453.59237/16*(i.package_count||1):0;
      if(!grams)continue;
      const match={'Green cabbage':'cabbage','Salmon 16 oz':'salmon'}[i.name]||i.confirmed_food_key||null;
      prices.push({week,food:match,name:i.name,size:grams,unit:'g',paid:i.paid_usd,regular:i.listed_price_usd??null,
        reward:i.rewards_redeemed_usd||0});
    }
  }
  return {trips:Object.values(trips),prices,exceptions:read('config/week-exceptions.json')};
}
module.exports=guide;
