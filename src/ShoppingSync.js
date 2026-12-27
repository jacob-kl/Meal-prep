// Every purchase has an independent version. Clear masks just the versions seen
// by the shopper. Undo removes the mask without rewriting newer purchases.
function extraKey(week,text) {
  return 'extra/'+week+'/'+text.trim().toLowerCase().normalize('NFKC').replace(/\s+/g,' ').replaceAll('/','∕');
}
function purchase(week,item,mark) {
  return {kind:'buy',id:'buy/'+week+'/'+item.id,name:item.itemName||item.id,mark:mark||false};
}
function shoppingSnapshot(week,rows) {
  const id='clear/'+week.id;
  const last=rows[id];
  const mask=last?.mask||{};
  const targets={},checks={},added=[],legacy=[];
  const version=r=>String(fbTime(r));
  const old=fbRead('jl_shop_'+week.id);
  for(const item of week.shoppingItems){
    let r=rows['buy/'+week.id+'/'+item.id];
    if(!r&&old[item.id]){
      r=purchase(week.id,item,old[item.id]);
      legacy.push(r);
    }
    if(r&&r.mark&&mask[r.id]!==version(r)){
      checks[item.id]=r.mark;
      targets[r.id]=version(r);
    }
  }
  const extras=Object.values(rows).filter(r=>r.kind==='extra'&&r.id.startsWith('extra/'+week.id+'/'));
  const oldExtras=fbRead('jl_added_'+week.id,[]);
  if(Array.isArray(oldExtras))for(const item of oldExtras){
    if(!item?.text?.trim())continue;
    const name=item.text.trim().slice(0,100),key=extraKey(week.id,name);
    if(!rows[key]&&!extras.some(r=>r.id===key)){
      const r={id:key,kind:'extra',name,qty:String(item.qty||'').slice(0,80),done:!!item.count,removed:false};
      extras.push(r);legacy.push(r);
    }
  }
  for(const r of extras)if(!r.removed){
    const done=r.done&&mask[r.id]!==version(r);
    added.push({...r,done});
    if(done)targets[r.id]=version(r);
  }
  added.sort((a,b)=>a.name.localeCompare(b.name));
  const clear={id,name:'Clear checks',kind:'clear',mask:{...mask,...targets},previous:mask};
  const undo=last?.previous?{id,name:'Restore checks',kind:'clear',mask:last.previous,previous:null}:null;
  return {checks,added,clear,undo,legacy,canClear:Object.keys(targets).length>0};
}
function SharedListStatus({home}){
  const [online,setOnline]=useState(()=>typeof navigator==='undefined'||navigator.onLine!==false);
  useEffect(()=>{
    const update=()=>setOnline(navigator.onLine!==false);
    window.addEventListener('online',update);window.addEventListener('offline',update);
    return ()=>{window.removeEventListener('online',update);window.removeEventListener('offline',update);};
  },[]);
  const waiting=Object.values(home.rows).filter(r=>r.pending&&(!r.person||r.person===home.person)).length;
  const text=isReview?'Preview · this tab only':!online?'Offline · will retry when connected':
    home.status||(waiting?'Saving changes…':home.lastSync?'Shared · '+home.lastSync:'Connecting…');
  return <small className="shared-state" role="status">
    {text}{waiting>0&&!isReview?' · '+waiting+' pending':''}
    {home.connected&&<button type="button" className="quiet-button" onClick={home.sync}>Sync now</button>}
  </small>;
}
