import {session,serviceRoute,expireService} from './service.mjs';
// D1 is the shared inbox; the repo remains the canonical analysis database.
const persons=['Jake','Laine'];
const validWeek=w=>typeof w==='string'&&/^\d{4}-W(?:0[1-9]|[1-4]\d|5[0-3])$/.test(w);
export const recordId=(w,k,p)=>'meal:'+encodeURIComponent(w)+':'+encodeURIComponent(k)+':'+p;
export function validateRecord(r,person,member=false){
  if(!r||typeof r!=='object'||(!member&&!persons.includes(person))||r.rater!==person||!validWeek(r.week)||typeof r.meal_key!=='string'||!r.meal_key.trim()||r.meal_key.length>500||typeof r.meal!=='string'||!r.meal.trim()||r.meal.length>300||r.id!==recordId(r.week,r.meal_key,person)||!(r.rating===null||(Number.isInteger(r.rating)&&r.rating>=0&&r.rating<=10))||typeof r.notes!=='string'||r.notes.length>4000||(r.rating===null&&!r.notes.trim())||typeof r.updated_at!=='string'||!Number.isFinite(Date.parse(r.updated_at))||new Date(r.updated_at).toISOString()!==r.updated_at||Date.parse(r.updated_at)>Date.now()+300000)throw Error('Invalid feedback record');
  return {id:r.id,week:r.week,meal_key:r.meal_key,meal:r.meal,rater:person,rating:r.rating,notes:r.notes,tags:[],source:'App feedback',updated_at:r.updated_at};
}
async function equal(a,b){if(!a||!b)return false;const enc=new TextEncoder();const [x,y]=await Promise.all([a,b].map(s=>crypto.subtle.digest('SHA-256',enc.encode(s))));const xx=new Uint8Array(x),yy=new Uint8Array(y);let diff=0;for(let i=0;i<xx.length;i++)diff|=xx[i]^yy[i];return diff===0;}
const lifetime=14*86400000;
const maxPhoto=1200000;
const expire=env=>env.DB.prepare('DELETE FROM private_receipts WHERE created<=?').bind(Date.now()-lifetime).run();
const reviewerReady=env=>!!env.HOUSEHOLD_REVIEW_CODE&&
  ![env.EXPORT_CODE,env.JAKE_CODE,env.LAINE_CODE].includes(env.HOUSEHOLD_REVIEW_CODE);
async function limitedBytes(req,limit) {
  if(Number(req.headers.get('Content-Length'))>limit)return null;
  if(!req.body)return new Uint8Array();
  const reader=req.body.getReader(),chunks=[];
  let size=0;
  for(;;){
    const {done,value}=await reader.read();
    if(done)break;
    size+=value.byteLength;
    if(size>limit){await reader.cancel();return null;}
    chunks.push(value);
  }
  const bytes=new Uint8Array(size);
  let offset=0;
  for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.byteLength;}
  return bytes;
}
function householdRecord(r,person){
  const {id,kind,editor,updated_at,name}=r;
  if(editor!==person||typeof id!=='string'||typeof name!=='string'||!name.trim()||name.length>300||
     typeof updated_at!=='string'||new Date(updated_at).toISOString()!==updated_at||
     Date.parse(updated_at)>Date.now()+300000)throw Error();
  const row={id,kind,editor,updated_at,name};
  if(kind==='favorite'){
    const key=name.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
    if(!key||r.person!==person||id!=='favorite/'+person+'/'+key||typeof r.starred!=='boolean')throw Error();
    return {...row,person,starred:r.starred};
  }
  const [,week,key,...tail]=id.split('/');
  const fail=()=>{throw Error('Invalid household record');};
  const label=(v,n)=>typeof v==='string'&&v.length<=n;
  const number=(v,max)=>Number.isFinite(v)&&v>=0&&v<=max;
  const integer=(v,max)=>Number.isInteger(v)&&number(v,max);
  const money=v=>v===null||number(v,100000);
  if(kind==='protein'){
    if(id!=='protein/Jake'||r.person!=='Jake'||person!=='Jake'||!integer(r.grams,500)||r.grams<1)fail();
    return {...row,person,grams:r.grams};
  }
  if(id.split('/')[0]!==kind||!validWeek(week)||tail.length)fail();
  if(kind==='schedule'){
    if(id!=='schedule/'+week||!Array.isArray(r.entries)||r.entries.length>42)fail();
    const slots=new Set(),meals=new Set();
    const entries=r.entries.map(({slot,recipe,mode,note})=>{
      if(![slot,recipe].every(v=>typeof v==='string'&&/^[-\w]{1,100}$/.test(v))||
        !['cook','leftovers','out','skip'].includes(mode)||!label(note,180)||
        slots.has(slot)||meals.has(recipe))fail();
      slots.add(slot);meals.add(recipe);
      return {slot,recipe,mode,note};
    });
    if(entries.some(e=>!slots.has(e.recipe)))fail();
    return {...row,entries};
  }
  if(kind==='clear'){
    const validMask=m=>m&&typeof m==='object'&&!Array.isArray(m)&&Object.keys(m).length<=400&&
      Object.entries(m).every(([k,v])=>(k.startsWith('buy/'+week+'/')||k.startsWith('extra/'+week+'/'))&&
        k.length<=210&&typeof v==='string'&&/^\d{1,15}$/.test(v));
    if(id!=='clear/'+week||!validMask(r.mask)||(r.previous!==null&&!validMask(r.previous)))fail();
    return {...row,mask:r.mask,previous:r.previous};
  }
  if(kind==='extra'){
    if(name.length>100||id!=='extra/'+week+'/'+name.trim().toLowerCase().normalize('NFKC').replace(/\s+/g,' ').replaceAll('/','∕')||
      !label(r.qty,80)||typeof r.done!=='boolean'||typeof r.removed!=='boolean')fail();
    return {...row,qty:r.qty,done:r.done,removed:r.removed};
  }
  if(kind==='checkout'){
    if(id!=='checkout/'+week||![r.paid,r.rewards,r.storeSavings,r.cart,r.guestCost].every(money)||
      r.cart===null||r.guestCost===null)fail();
    return {...row,paid:r.paid,rewards:r.rewards,storeSavings:r.storeSavings,cart:r.cart,guestCost:r.guestCost};
  }
  if(!key||!/^[-\w]{1,100}$/.test(key))fail();
  if(kind==='cooked'){
    const {recipe,day,source,option,result,notes,repeat,reheat,minutes,guests,portions}=r;
    if(!integer(guests,12)||!integer(portions,64)||portions<=guests||r.person!==person||!label(recipe,90)||!recipe||key!==person+'_'+recipe||
      !label(day,100)||!label(source,300)||!label(option,100)||!label(notes,800)||
      !['','made','changed','missed'].includes(result)||![repeat,reheat].every(v=>['','yes','no'].includes(v))||
      (minutes!==null&&(!integer(minutes,1440)||minutes<1)))fail();
    return {...row,person,recipe,day,source,option,result,notes,repeat,reheat,minutes,guests,portions};
  }
  if(kind==='plan'){
    if(key!==person||r.person!==person)fail();
    const {friday,team,off,guests,start,end}=r.form;
    const fields={friday,team,off,guests,start,end};
    if(![friday,team].every(v=>['','Yes','No'].includes(v))||!Array.isArray(off)||off.length>4||
      !off.every(v=>integer(v,3))||new Set(off).size!==off.length||
      !(guests===null||integer(guests,12))||!integer(start,20)||!integer(end,20)||end<start)fail();
    for(const field of ['use','avoid','request','occasion','budget','other']){
      if(!label(r.form[field],600))fail();
      fields[field]=r.form[field];
    }
    return {...row,person,form:fields};
  }
  if(kind==='price'){
    if(!label(r.unit,40)||!r.unit||!number(r.size,100000)||!r.size||
       ![r.paid,r.regular,r.reward].every(money)||r.reward===null||
       (r.regular!==null&&r.paid!==null&&r.paid+r.reward>r.regular+.001))fail();
    return {...row,unit:r.unit,size:r.size,paid:r.paid,regular:r.regular,reward:r.reward};
  }
  if(kind==='buy'){
    const m=r.mark;
    if(typeof m==='boolean'||number(m,100000))return {...row,mark:m};
    if(!m||!number(m.covered,100000)||!label(m.unit,40))fail();
    return {...row,mark:{unit:m.unit,covered:m.covered}};
  }
  if(kind==='swap'){
    if(!label(r.source,300)||!r.source||!label(r.option,100)||!/^[a-z0-9_-]*$/.test(r.option))fail();
    return {...row,source:r.source,option:r.option};
  }
  if(kind!=='stock'||!/^stock\/\d{4}-W\d{2}\/[a-zA-Z0-9_-]{1,100}$/.test(id)||!validWeek(id.split('/')[1])
    ||typeof r.unit!=='string'||!/^[a-zA-Z][a-zA-Z ]{0,39}$/.test(r.unit)
    ||!Number.isFinite(r.qty)||r.qty<0||r.qty>100000)throw Error();
  if(r.required!==undefined&&(!Number.isFinite(r.required)||r.required<0))throw Error();
  return {...row,unit:r.unit,qty:r.qty,required:r.required};
}
// All member queries take the server-resolved home as part of the primary key.
async function readArea(env,home,area){
  const {results}=await env.DB.prepare('SELECT payload FROM service_records WHERE home=? AND area=? ORDER BY id').bind(home,area).all();
  return results.map(r=>JSON.parse(r.payload));
}
async function writeArea(env,home,area,row){
  await env.DB.prepare(`INSERT INTO service_records (home,area,id,updated_at,payload) VALUES (?,?,?,?,?)
    ON CONFLICT(home,area,id) DO UPDATE SET updated_at=excluded.updated_at,payload=excluded.payload
    WHERE excluded.updated_at>service_records.updated_at`).bind(home,area,row.id,row.updated_at,JSON.stringify(row)).run();
  const saved=await env.DB.prepare('SELECT payload FROM service_records WHERE home=? AND area=? AND id=?').bind(home,area,row.id).first();
  return JSON.parse(saved.payload);
}
async function homeRequest(req,env,person,reply,home){
  if(req.method==='GET'){
    if(home)return reply({person,rows:await readArea(env,home,'household')});
    const {results}=await env.DB.prepare('SELECT payload FROM household ORDER BY id').all();
    return reply({person,rows:results.map(r=>JSON.parse(r.payload))});
  }
  if(req.method!=='POST')return reply({error:'Method not allowed'},405);
  const bytes=await limitedBytes(req,98304);
  if(!bytes)return reply({error:'Too large'},413);
  let record;
  try{record=householdRecord(JSON.parse(new TextDecoder().decode(bytes)),person);}
  catch{return reply({error:'Invalid household change'},400);}
  if(home)return reply({person,record:await writeArea(env,home,'household',record)});
  await env.DB.prepare('INSERT INTO household (id,updated_at,payload) VALUES (?,?,?) ON CONFLICT(id) DO UPDATE SET updated_at=excluded.updated_at,payload=excluded.payload WHERE excluded.updated_at>household.updated_at')
    .bind(record.id,record.updated_at,JSON.stringify(record)).run();
  const row=await env.DB.prepare('SELECT payload FROM household WHERE id=?').bind(record.id).first();
  return reply({person,record:JSON.parse(row.payload)});
}
async function photoRequest(req,env,person,reply,headers,path,home){
  // The two stores have separate tables and keys. No fallback between them.
  function photoQuery(sql,...values){
    if(!home)return env.DB.prepare(sql).bind(...values);
    const scoped=sql.replace('private_receipts','service_photos')
      .replace('WHERE ','WHERE home=? AND ').replace('(id,week,owner,created,jpeg) VALUES (','(home,id,week,owner,created,jpeg) VALUES (?,');
    if(!scoped.includes('WHERE home=?')&&!scoped.includes('(home,id,'))throw Error('Unscoped photo');
    return env.DB.prepare(scoped).bind(home,...values);
  }
  const [, ,week,id]=path.split('/');
  if(!validWeek(week))return reply({error:'Invalid week'},400);
  const after=Date.now()-lifetime;
  if(!id){
    if(req.method!=='GET')return reply({error:'Method not allowed'},405);
    const {results}=await photoQuery('SELECT id,owner,created FROM private_receipts WHERE week=? AND created>? ORDER BY created DESC',week,after).all();
    return reply({person,receipts:results,ready:!!home||reviewerReady(env)});
  }
  if(req.method==='POST'){
    if(!home&&!reviewerReady(env))return reply({error:'Private review is not configured'},503);
    if(req.headers.get('Content-Type')!=='image/jpeg'||req.headers.get('X-Shire-Cook')!==person)
      return reply({error:'JPEG and matching cook required'},400);
    const bytes=await limitedBytes(req,maxPhoto);
    if(!bytes)return reply({error:'Photo too large'},413);
    if(bytes.length<12||bytes[0]!==255||bytes[1]!==216||bytes[2]!==255||bytes.at(-2)!==255||bytes.at(-1)!==217)
      return reply({error:'Invalid JPEG'},415);
    if(home)await photoQuery('DELETE FROM private_receipts WHERE created<=?',after).run();
    else await expire(env);
    // One ID per selected shot, including retries after a lost response.
    await photoQuery('INSERT OR IGNORE INTO private_receipts (id,week,owner,created,jpeg) VALUES (?,?,?,?,?)',id,week,person,Date.now(),bytes).run();
    const row=await photoQuery('SELECT id,owner,created FROM private_receipts WHERE id=? AND week=? AND owner=? AND jpeg=?',id,week,person,bytes).first();
    if(!row)return reply({error:'Photo ID already used'},409);
    return reply({person,receipt:row});
  }
  if(req.method==='GET'){
    const row=await photoQuery('SELECT jpeg FROM private_receipts WHERE id=? AND week=? AND created>?',id,week,after).first();
    if(!row)return reply({error:'Photo unavailable'},404);
    return new Response(new Uint8Array(row.jpeg),{headers:{...headers,'Content-Type':'image/jpeg',
      'X-Content-Type-Options':'nosniff','Content-Disposition':'attachment; filename="receipt.jpg"'}});
  }
  if(req.method==='DELETE'){
    const row=await photoQuery('SELECT owner FROM private_receipts WHERE id=? AND week=?',id,week).first();
    if(row&&row.owner!==person)return reply({error:'Only the sender can remove this photo'},403);
    await photoQuery('DELETE FROM private_receipts WHERE id=? AND week=? AND owner=?',id,week,person).run();
    return reply({person,removed:id});
  }
  return reply({error:'Method not allowed'},405);
}

export default {
  async scheduled(_event,env){await expire(env);await expireService(env);},
  async fetch(req,env){
  const origin=req.headers.get('Origin');const allowed=(env.ALLOWED_ORIGINS||'').split(',').map(s=>s.trim());
  const headers={'Content-Type':'application/json','Cache-Control':'no-store','Vary':'Origin'};
  if(origin&&allowed.includes(origin)){headers['Access-Control-Allow-Origin']=origin;headers['Access-Control-Allow-Methods']='GET, POST, DELETE, OPTIONS';headers['Access-Control-Allow-Headers']='Authorization, Content-Type, X-Shire-Cook';}
  const reply=(data,status=200)=>new Response(JSON.stringify(data),{status,headers});
  const url=new URL(req.url),path=url.pathname;
  const manage=path.startsWith('/manage/');
  if(origin&&origin!==url.origin&&(manage||!allowed.includes(origin)))return reply({error:'Origin not allowed'},403);
  if(path==='/manage'||path==='/manage.js'||path==='/profiles.js'||path==='/family.js'){
    if(req.method!=='GET'||!env.MENUS)return reply({error:'Not found'},404);
    const script=path.endsWith('.js');
    const asset=await env.MENUS.fetch(new Request(new URL(path==='/family.js'?'/family-editor.js':path==='/profiles.js'?'/profile-editor.js':script?'/console.js':'/console.txt',url)));
    if(!asset.ok)return reply({error:'Not found'},404);
    return new Response(asset.body,{headers:{'Content-Type':script?'text/javascript; charset=utf-8':'text/html; charset=utf-8',
      'Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff',
      'Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; connect-src 'self'; img-src blob:; frame-ancestors 'none'; form-action 'none'; base-uri 'none'"}});
  }
  if(manage||/^\/(access|profile|pin|preferences|family|session|logout|weeks(?:\/[^/]+)?)$/.test(path)){
    if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
    try{return await serviceRoute(req,env,path,reply,{limitedBytes,equal,headers,photoRequest});}
    catch{return reply({error:'Service unavailable'},503);}
  }
  const menu=/^\/menu\/([0-9a-f]{64})$/.exec(path);
  const photo=/^\/receipts\/\d{4}-W\d{2}(?:\/[a-f0-9]{32})?$/.test(path);
  const release=/^\/app\/(latest|[0-9a-f]{64})$/.exec(path);
  const privatePath=photo||path==='/household';
  if(!release&&!menu&&!privatePath&&!['/feedback','/servings'].includes(path))return reply({error:'Not found'},404);
  if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
  const code=(req.headers.get('Authorization')||'').replace(/^Bearer /,'');
  let member;
  if(code.startsWith('sh1.')){
    try{member=await session(req,env);}catch{return reply({error:'Service unavailable'},503);}
    if(!member?.member)return reply({error:'Sign-in required'},401);
  }
  const home=member?.original?null:member?.home;
  const person=member?member.member:await equal(code,env.JAKE_CODE)?'Jake':await equal(code,env.LAINE_CODE)?'Laine':await equal(code,env.EXPORT_CODE)?'export':
    privatePath&&reviewerReady(env)&&await equal(code,env.HOUSEHOLD_REVIEW_CODE)?'review':null;
  if(!person)return reply({error:'Unauthorized'},401);
  try{
    if(release){
      if((!home&&!persons.includes(person))||req.headers.get('X-Shire-Cook')!==person||
         req.headers.get('Authorization')!=='Bearer '+code)
        return reply({error:'Household access required'},403);
      if(req.method!=='GET')return reply({error:'Method not allowed'},405);
      const unavailable=()=>reply({error:'App release unavailable'},503);
      if(!env.MENUS)return unavailable();
      // The files have no public routes. Never forward access codes to the asset binding.
      const asset=name=>env.MENUS.fetch(new Request(new URL('/'+name,req.url)));
      const metadata=await asset('android-release.json');
      if(metadata.status!==200)return unavailable();
      const {packageName,versionCode,versionName,bytes,sha256}=await metadata.json();
      if(packageName!=='com.jacobkl.shiretable.home'||!Number.isSafeInteger(versionCode)||
         versionCode<1||versionCode>999999999||versionName!=='1.0.'+versionCode||
         !Number.isSafeInteger(bytes)||bytes<=0||bytes>25*1024*1024||
         typeof sha256!=='string'||!/^[0-9a-f]{64}$/.test(sha256))return unavailable();
      if(release[1]==='latest')return reply({packageName,versionCode,versionName,bytes,sha256});
      if(release[1]!==sha256)return reply({error:'Check for a newer release'},409);
      const apk=await asset('android-release.apk');
      if(apk.status!==200||!apk.body||
         (apk.headers.has('Content-Length')&&Number(apk.headers.get('Content-Length'))!==bytes))return unavailable();
      return new Response(apk.body,{headers:{...headers,'Content-Type':'application/vnd.android.package-archive',
        'X-Content-Type-Options':'nosniff','Content-Disposition':'attachment; filename="The-Shire-Table.apk"'}});
    }
    if(menu){
      if(home||!persons.includes(person)||req.headers.get('X-Shire-Cook')!==person)
        return reply({error:'Household access required'},403);
      if(req.method!=='GET')return reply({error:'Method not allowed'},405);
      if(!env.MENUS)return reply({error:'Menu delivery unavailable'},503);
      // Read only the two packaged assets after authentication. Never forward household credentials.
      const asset=name=>env.MENUS.fetch(new Request(new URL('/'+name,req.url)));
      const check=await asset('revision.json');
      if(!check.ok)return reply({error:'Menu delivery unavailable'},503);
      const {revision}=await check.json();
      if(!/^[a-f0-9]{64}$/.test(revision))return reply({error:'Menu not ready'},503);
      if(revision===menu[1])return reply({revision});
      const pack=await asset('menu.json');
      if(!pack.ok)return reply({error:'Menu not ready'},503);
      return new Response(pack.body,{headers});
    }
    if(privatePath){
      if(person==='export'||(person==='review'&&req.method!=='GET'))return reply({error:'Access denied'},403);
      if(photo)return await photoRequest(req,env,person,reply,headers,path,home);
      return await homeRequest(req,env,person,reply,home);
    }
    if(path==='/servings'){
      if(!home&&!persons.includes(person))return reply({error:'Household access required'},403);
      if(req.method==='GET'){
        if(home)return reply({person,servings:await readArea(env,home,'servings')});
      const {results}=await env.DB.prepare('SELECT payload FROM servings ORDER BY id').all();
        return reply({person,servings:results.map(r=>JSON.parse(r.payload))});
      }
      if(req.method!=='POST')return reply({error:'Method not allowed'},405);
      if(Number(req.headers.get('Content-Length'))>2048)return reply({error:'Too large'},413);
      const raw=await req.text();
      if(raw.length>2048)return reply({error:'Too large'},413);
      let record;
      try {
        const input=JSON.parse(raw);
        const {id,count,updated_at,editor}=input;
        if(typeof id!=='string'||!validWeek(id.split('/')[0])||
           !/^\d{4}-W\d{2}\/[a-zA-Z0-9_-]{1,100}$/.test(id)||
           editor!==person||!Number.isInteger(count)||count<0||count>12||
           typeof updated_at!=='string'||new Date(updated_at).toISOString()!==updated_at||
           Date.parse(updated_at)>Date.now()+300000)throw Error();
        record={id,count,editor:person,updated_at};
        if(id.endsWith('/__visit')){
          const {start,end,cutoff,restore}=input;
          if(!Number.isInteger(start)||!Number.isInteger(end)||start<0||end>20||start>end||
             !Number.isSafeInteger(cutoff)||cutoff<0||cutoff>Date.parse(updated_at)||
             typeof restore!=='boolean'||input.follow!==undefined)throw Error();
          Object.assign(record,{start,end,cutoff,restore});
        }else{
          if(['start','end','cutoff','restore'].some(k=>k in input))throw Error();
          if(input.follow!==undefined){
            if(typeof input.follow!=='boolean')throw Error();
            record.follow=input.follow;
          }
        }
      }catch{return reply({error:'Invalid serving change'},400);}
      // Both cooks edit the same row. Read it back so stale clients converge.
      if(home)return reply({person,record:await writeArea(env,home,'servings',record)});
    await env.DB.prepare('INSERT INTO servings (id, updated_at, payload) VALUES (?, ?, ?) ON CONFLICT(id) DO UPDATE SET updated_at=excluded.updated_at,payload=excluded.payload WHERE excluded.updated_at > servings.updated_at')
        .bind(record.id,record.updated_at,JSON.stringify(record)).run();
      const row=await env.DB.prepare('SELECT payload FROM servings WHERE id=?').bind(record.id).first();
      return reply({person,record:JSON.parse(row.payload)});
    }
    if(req.method==='GET'){
      if(home)return reply({person,feedback:await readArea(env,home,'feedback')});
      const {results}=await env.DB.prepare('SELECT payload FROM feedback ORDER BY id').all();return reply({person,feedback:results.map(r=>JSON.parse(r.payload))});
    }
    if(req.method!=='POST')return reply({error:'Method not allowed'},405);
    if(person==='export')return reply({error:'Read-only access'},403);
    if(Number(req.headers.get('Content-Length'))>20000)return reply({error:'Too large'},413);
    const raw=await req.text();if(raw.length>20000)return reply({error:'Too large'},413);
    let record;try{record=validateRecord(JSON.parse(raw),person,!!home);}catch(e){return reply({error:e.message},400);}
    // One atomic row per person/week/meal; stale writes cannot clobber newer ones.
    if(home)return reply({person,record:await writeArea(env,home,'feedback',record)});
    await env.DB.prepare('INSERT INTO feedback (id, updated_at, payload) VALUES (?, ?, ?) ON CONFLICT(id) DO UPDATE SET updated_at=excluded.updated_at,payload=excluded.payload WHERE excluded.updated_at > feedback.updated_at').bind(record.id,record.updated_at,JSON.stringify(record)).run();
    const row=await env.DB.prepare('SELECT payload FROM feedback WHERE id=?').bind(record.id).first();
    return reply({person,record:JSON.parse(row.payload)});
  }catch(e){console.error('Feedback request failed',e?.name);return reply({error:'Storage unavailable'},503);}
}};
