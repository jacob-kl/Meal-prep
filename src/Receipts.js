// Never put image content in a feedback record, persistent browser storage or a URL.
function readReceiptPhoto(file){
  if(!/^image\/(jpeg|jpg|png|webp|heic|heif|avif)$/i.test(file.type)||file.size>25000000)
    throw Error('Choose a photo under 25 MB. JPEG or PNG works best.');
  return new Promise((resolve,reject)=>{
    const src=URL.createObjectURL(file);
    const image=new Image();
    image.onload=()=>{
      URL.revokeObjectURL(src);
      if(!image.naturalWidth||!image.naturalHeight||image.naturalWidth*image.naturalHeight>60000000){
        reject(Error('Take a smaller photo, or split a long receipt into sections.'));return;
      }
      resolve(image);
    };
    image.onerror=()=>{URL.revokeObjectURL(src);reject(Error('This photo could not be read. Try a JPEG or PNG.'));};
    image.src=src;
  });
}
async function prepareReceipt(image,top,bottom) {
  const w=image.naturalWidth,h=image.naturalHeight;
  const y=Math.round(h*top/100),height=h-y-Math.round(h*bottom/100);
  if(height<=0)throw Error('Check the crop.');
  const canvas=document.createElement('canvas');
  const size=Math.min(1,3000/Math.max(w,height));
  for(const [ratio,quality] of [[1,.9],[1,.75],[.82,.75],[.64,.7]]) {
    canvas.width=Math.max(1,Math.round(w*size*ratio));
    canvas.height=Math.max(1,Math.round(height*size*ratio));
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#fff';
    ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(image,0,y,w,height,0,0,canvas.width,canvas.height);
    const photo=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',quality));
    if(photo&&photo.type==='image/jpeg'&&photo.size>0&&photo.size<=1200000)return photo;
  }
  throw Error('Take a closer photo of each section separately.');
}
function ReceiptImage({blob}) {
  const [url,setUrl]=useState('');
  useEffect(()=>{
    const src=URL.createObjectURL(blob);setUrl(src);
    return ()=>URL.revokeObjectURL(src);
  },[blob]);
  return url?<div className="receipt-image"><img src={url} alt="Receipt for review"/></div>:null;
}
async function receiptRequest(config,week,method='GET',id='',body) {
  if(isReview||!config.url?.startsWith('https://')||!config.code||!config.person)throw Error('Connect in Settings → Meal feedback first.');
  const route=config.url.replace(/\/+$/,'')+'/receipts/'+week+(id?'/'+id:'');
  const headers={Authorization:'Bearer '+config.code,'X-Shire-Cook':config.person};
  if(body)headers['Content-Type']='image/jpeg';
  const result=await fetch(route,{method,body,headers,credentials:'omit',redirect:'error',
    cache:'no-store',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(30000)});
  if(!result.ok)throw Error('Receipt request failed');
  if(id&&method==='GET'){
    if(result.headers.get('Content-Type')!=='image/jpeg')throw Error();
    return result.blob();
  }
  const data=await result.json();
  if(data.person!==config.person)throw Error();
  return data;
}
function ReceiptPanel({week}){
  const {config}=useContext(FeedbackContext);
  const [open,setOpen]=useState(false);
  return <details className="choice-card receipt-panel" onToggle={e=>setOpen(e.currentTarget.open)}>
    <summary>Grocery receipts</summary>
    {open&&<ReceiptInbox key={week+'-'+(config.person||'local')} week={week} config={config}/>}
  </details>;
}
function ReceiptInbox({week,config}) {
  const [list,setList]=useState([]), [ready,setReady]=useState(false);
  const [image,setImage]=useState(null), [shot,setShot]=useState(null);
  const [top,setTop]=useState(0), [bottom,setBottom]=useState(0);
  const [busy,setBusy]=useState(false), [note,setNote]=useState('');
  const [view,setView]=useState(null), [remove,setRemove]=useState('');
  const connected=!isReview&&!!(config.person&&config.code&&config.url);
  const camera=useRef(null),file=useRef(null),active=useRef(config);
  active.current=config;
  async function refresh() {
    if(!connected)return;
    setBusy(true);
    try{
      const data=await receiptRequest(config,week);
      if(active.current!==config)return;
      setReady(data.ready===true);
      setList(data.receipts);
      setNote(data.ready?'':'Private receipt review hasn’t been set up yet.');
    }catch{setReady(false);setNote('Couldn’t reach the private inbox. Check Settings → Meal feedback or retry.');}
    finally{setBusy(false);}
  }
  useEffect(()=>{setReady(false);setList([]);setView(null);refresh();},[config,week]);
  async function choose(e) {
    const picked=e.target.files?.[0];
    if(!picked)return;
    e.target.value='';
    setBusy(true);setNote('');setView(null);
    try{
      const next=await readReceiptPhoto(picked);
      setTop(0);setBottom(0);setShot(null);setImage(next);
    }catch(err){setNote(err.message);}
    finally{setBusy(false);globalThis.ShireMobile?.discardPhoto();}
  }
  useEffect(()=>{
    if(!image)return;
    let cancelled=false;
    setShot(null);
    const timer=setTimeout(async()=>{
      try{
        const blob=await prepareReceipt(image,top,bottom);
        if(!cancelled)setShot({blob,id:isReview?'preview':crypto.randomUUID().replaceAll('-','')});
      }catch{if(!cancelled)setNote('Couldn’t prepare this photo. Try a smaller section.');}
    },130);
    return ()=>{cancelled=true;clearTimeout(timer);};
  },[image,top,bottom]);
  function clear(){setShot(null);setImage(null);setNote('');}
  async function send() {
    if(!shot||!connected||!ready||busy)return;
    setBusy(true);setNote('Sending photo…');
    try{
      const {receipt}=await receiptRequest(config,week,'POST',shot.id,shot.blob);
      if(receipt?.id!==shot.id||active.current!==config)throw Error();
      setList(prev=>[receipt,...prev.filter(r=>r.id!==receipt.id)]);
      clear();setNote('Sent for review. Add another photo if needed.');
    }catch{setNote('No confirmation received. Retry this photo or refresh the inbox to check.');}
    finally{setBusy(false);}
  }
  async function manage(id,action) {
    setBusy(true);setNote('');
    try{
      const data=await receiptRequest(config,week,action,id);
      if(active.current!==config)return;
      if(action==='GET')setView({id,blob:data});
      else if(data.removed===id){
        setView(null);setRemove('');setList(old=>old.filter(r=>r.id!==id));setNote('Removed from the inbox.');
      }
    }catch{setNote('Couldn’t complete that request. Refresh the inbox and try again.');}
    finally{setBusy(false);}
  }
  return <div>
    <p className="muted">{isReview?'Preview only. Photos stay on this device and disappear when you close this panel.':
      'Jake, Laine and the meal planner can review sent photos for 14 days. Sending a photo won’t change your pantry or prices.'}</p>
    <p className="muted">Cover payment details, loyalty IDs and barcodes. For long receipts, take overlapping photos and include the final total.</p>
    {!connected&&!isReview&&<p className="muted">Connect your name and access code in Settings → Meal feedback to send photos.</p>}
    <input hidden type="file" ref={camera} capture="environment" accept="image/*" onChange={choose}/>
    <input hidden type="file" ref={file} accept="image/*" onChange={choose}/>
    <div className="button-row">
      <button className="shire-button" disabled={busy} onClick={()=>camera.current.click()}>{image?'Retake':'Take photo'}</button>
      <button className="shire-button" disabled={busy} onClick={()=>file.current.click()}>Choose photo</button>
      {connected&&<button className="quiet-button" disabled={busy} onClick={refresh}>Refresh inbox</button>}
    </div>
    {image&&<div className="receipt-review">
      <strong>Check that the items and prices are readable</strong>
      {shot&&<ReceiptImage blob={shot.blob}/>}
      <details><summary>Trim top or bottom</summary>
        <label>Top <input type="range" min="0" max={90-bottom} value={top} disabled={busy} onChange={e=>{setShot(null);setTop(+e.target.value);}}/> {top}%</label>
        <label>Bottom <input type="range" min="0" max={90-top} value={bottom} disabled={busy} onChange={e=>{setShot(null);setBottom(+e.target.value);}}/> {bottom}%</label>
      </details>
      <div className="button-row">
        {!isReview&&<button className="shire-button selected" disabled={!shot||!ready||busy} onClick={send}>Send for review</button>}
        <button className="shire-button" disabled={busy} onClick={clear}>{isReview?'Discard preview':'Cancel'}</button>
      </div>
    </div>}
    <div className="muted" role="status">{note}</div>
    {list.map(r=><div key={r.id} className="sent-receipt">
      <div className="stock-row"><span>{globalThis.ShireMobile?.account?memberName(r.owner):r.owner} · {new Date(r.created).toLocaleString()}</span>
        <button className="quiet-button" disabled={busy} onClick={()=>view?.id===r.id?setView(null):manage(r.id,'GET')}>{view?.id===r.id?'Close':'View'}</button>
        {r.owner===config.person&&(remove===r.id?<span>Remove photo?
          <button className="quiet-button" disabled={busy} onClick={()=>manage(r.id,'DELETE')}>Yes</button>
          <button className="quiet-button" disabled={busy} onClick={()=>setRemove('')}>Keep</button>
        </span>:<button className="quiet-button" disabled={busy} onClick={()=>setRemove(r.id)}>Remove</button>)}
      </div>
      {view?.id===r.id&&<ReceiptImage blob={view.blob}/>}
    </div>)}
  </div>;
}
