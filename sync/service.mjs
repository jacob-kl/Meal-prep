import {FamilyPlan as F} from './family.mjs';
import {cleanProfile,profileDefaults} from './profiles.mjs';
// Household keys are used only for sign-in. The server resolves every subsequent
// request from a random session, never from a household ID supplied by a member.
const encoder=new TextEncoder(),hex=data=>Array.from(new Uint8Array(data),x=>x.toString(16).padStart(2,'0')).join('');
const random=()=>hex(crypto.getRandomValues(new Uint8Array(32)));
const digest=async value=>hex(await crypto.subtle.digest('SHA-256',encoder.encode(value)));
const day=86400000;
const ready=env=>typeof env.SHIRE_ADMIN==='string'&&env.SHIRE_ADMIN.length>=40&&typeof env.SHIRE_PEPPER==='string'&&env.SHIRE_PEPPER.length>=40&&env.SHIRE_ADMIN!==env.SHIRE_PEPPER&&
  ![env.JAKE_CODE,env.LAINE_CODE,env.EXPORT_CODE,env.HOUSEHOLD_REVIEW_CODE].includes(env.SHIRE_ADMIN);
const query=(env,sql,...args)=>env.DB.prepare(sql).bind(...args);
const normalize=s=>typeof s==='string'?s.normalize('NFKC').trim().replace(/\s+/gu,' '):'';
const surnameKey=s=>normalize(s).toUpperCase();
const validName=s=>s.length<=70&&/^[\p{L}\p{N}][\p{L}\p{M}\p{N} ’'.-]*$/u.test(s);
const validKey=s=>/^[A-Z0-9]{6}$/.test(s);
const validId=s=>typeof s==='string'&&/^[a-f0-9]{32}$/.test(s);
const validWeek=s=>typeof s==='string'&&/^\d{4}-W(0[1-9]|[1-4]\d|5[0-3])$/.test(s);
const view=row=>({home:row.home,original:!!row.original,surname:row.surname,members:JSON.parse(row.members)});
async function keyed(env,parts){
  const key=await crypto.subtle.importKey('raw',encoder.encode(env.SHIRE_PEPPER),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  return hex(await crypto.subtle.sign('HMAC',key,encoder.encode(JSON.stringify(parts))));
}
async function throttled(env,scope,limit){
  const now=Date.now(),bucket=await keyed(env,['limit',scope]);
  const r=await query(env,`INSERT INTO service_limits (bucket,hits,expires) VALUES (?,1,?)
    ON CONFLICT(bucket) DO UPDATE SET hits=CASE WHEN expires<=? THEN 1 ELSE hits+1 END,
    expires=CASE WHEN expires<=? THEN excluded.expires ELSE expires END RETURNING hits`,
    bucket,now+15*60000,now,now).first();
  return r.hits>limit;
}
export async function expireService(env){
  if(!ready(env))return;
  const now=Date.now();
  await query(env,'DELETE FROM service_limits WHERE expires<=?',now).run();
  await query(env,'DELETE FROM service_sessions WHERE expires<=?',now).run();
  await query(env,'DELETE FROM service_photos WHERE created<=?',now-14*day).run();
}
const validPin=v=>typeof v==='string'&&/^\d{4,8}$/.test(v);
async function roster(env,row){
  const {results}=await query(env,'SELECT member FROM service_pins WHERE home=?',row.home).all();
  const members=row.members.map(m=>({...m,pin:results.some(p=>p.member===m.id)}));
  const unlocked=members.some(m=>m.role==='parent'&&!m.pin);
  return members.map(m=>m.role==='teen'&&m.login&&unlocked?{...m,locked:true}:m);
}
async function pinCheck(env,s,member,pin,equal){
  const lock=await query(env,'SELECT verifier FROM service_pins WHERE home=? AND member=?',s.home,member).first();
  if(!lock)return 200;
  if(await throttled(env,['pin',s.home,member],10))return 429;
  return validPin(pin)&&await equal(lock.verifier,await keyed(env,['member-pin',s.home,member,pin]))?200:403;
}
async function savePin(env,s,member,pin){
  const action=pin?query(env,`INSERT INTO service_pins (home,member,verifier) VALUES (?,?,?)
    ON CONFLICT(home,member) DO UPDATE SET verifier=excluded.verifier`,
    s.home,member,await keyed(env,['member-pin',s.home,member,pin])):
    query(env,'DELETE FROM service_pins WHERE home=? AND member=?',s.home,member);
  // A reset signs out other devices using that member. No readable PIN is stored.
  await env.DB.batch([action,query(env,'DELETE FROM service_sessions WHERE home=? AND member=? AND digest<>?',s.home,member,s.hash||''),
    query(env,'DELETE FROM service_limits WHERE bucket=?',await keyed(env,['limit',['pin',s.home,member]]))]);
}
export async function session(req,env){
  const token=(req.headers.get('Authorization')||'').match(/^Bearer (sh1\.[0-9a-f]{64})$/)?.[1];
  if(!token||!ready(env))return null;
  const hash=await digest(token);
  const row=await query(env,`SELECT h.home,h.original,h.surname,h.members,h.generation,s.member,s.expires FROM service_sessions s
    JOIN service_homes h ON h.home=s.home AND h.generation=s.generation
    WHERE s.digest=? AND h.enabled=1 AND s.expires>?`,hash,Date.now()).first();
  return row?{...view(row),generation:row.generation,member:row.member,expires:row.expires,hash}:null;
}
async function issue(env,row,member,previous='',pin=''){
  const token='sh1.'+random(),expires=Date.now()+(member?30*day:5*60000);
  // Recheck the PIN and prior session at the exact moment of issuing a session.
  // A concurrently revoked or already exchanged token cannot sign in again.
  const verifier=validPin(pin)?await keyed(env,['member-pin',row.home,member,pin]):'';
  const stmt=query(env,`INSERT INTO service_sessions (digest,home,generation,member,expires)
    SELECT ?,?,?,?,? WHERE NOT EXISTS
      (SELECT 1 FROM service_pins WHERE home=? AND member=? AND verifier<>?)
    AND (?='' OR EXISTS (SELECT 1 FROM service_sessions WHERE digest=? AND expires>?))`,
    await digest(token),row.home,row.generation,member,expires,row.home,member,verifier,previous,previous,Date.now());
  const result=previous?(await env.DB.batch([stmt,query(env,'DELETE FROM service_sessions WHERE digest=?',previous)]))[0]:await stmt.run();
  if(!(result.meta?.changes??result.changes))return null;
  return {token,expires,member,original:!!row.original,home:row.home,surname:row.surname,members:row.members};
}
// Server only. Nothing from the personal household belongs in /profiles.js,
// the APK, or any response delivered to a customer with matching names.
function previousPlan(member){
  const base={...profileDefaults(),mode:'manual',macroMode:'grams',carbBasis:'net',diet:'Keto'};
  // The last complete pair of daily goals in the original archive (2026-W48).
  // The later calorie allowances described portions of days, not revised macros.
  if(member==='Jake')return cleanProfile({...base,calories:2030,grams:[203,20,126],fiber:12,
    likes:'Chicken thighs for reheating, broccoli, green chile, Parmesan almond cod, thick sauces and monk fruit.',
    dislikes:'Farro, stevia, spinach in make-ahead lunches and cauliflower in packed work lunches.',
    notes:'Plan 1,750–1,850 kcal of food, with shakes and extra snacks separate. Leave 750 kcal for Thursday team lunch. Keep dinner cauliflower. Use almond milk for shakes.'});
  if(member==='Laine')return cleanProfile({...base,calories:1363,grams:[103,20,97],fiber:14,
    likes:'Cauliflower mash, cabbage, 4% cottage cheese, Greek yogurt and almond-flour waffles.',
    dislikes:'Raw onion, eggplant, okra, lentils, farro, pancakes and slimy textures.',
    notes:'Avoid cinnamon. Prefer ground meats for daytime mini-meals. Five smaller meals on workdays. Three shared meals on weekends and Fridays off with room for snacks.'});
  throw Error('Unknown original member');
}
function makeRoster(raw,previous=[]){
  F.check(Array.isArray(raw)&&raw.length>=Math.max(1,previous.length)&&raw.length<=64,'Keep members in order and add new members at the end.');
  const list=raw.map((item,i)=>{
    const data=typeof item==='string'?{name:item}:item;
    const name=normalize(data?.name),id='m'+(i+1);
    F.check(validName(name)&&(!previous[i]||previous[i].name===name),'Check names. Existing names cannot be reassigned.');
    return F.classify({id,name},data);
  });
  F.check(new Set(list.map(m=>surnameKey(m.name))).size===list.length,'Use distinct member names.');
  F.check(!F.family(list)||list.some(m=>m.role==='parent'),'Designate at least one parent or guardian.');
  return list;
}
const familyStamp=(members,ps)=>digest(JSON.stringify(F.safety(members,ps)));
async function updateRoster(env,home,old,members){
  const change=await query(env,'UPDATE service_homes SET members=?,generation=generation+1 WHERE home=? AND members=? AND generation=? RETURNING generation',
    JSON.stringify(members),home.home,JSON.stringify(old),home.generation).first();
  return !!change;
}
async function familyState(env,s){
  const viewer=s.members.find(m=>m.id===s.member),parent=viewer.role==='parent';
  const ps=await profiles(env,s.home,s.members);
  const rows=await query(env,"SELECT payload FROM service_records WHERE home=? AND area='family' ORDER BY updated_at",s.home).all();
  const data=ps.filter(p=>F.minor(s.members.find(m=>m.id===p.member))).map(p=>{
    if(parent||p.member===viewer.id)return p;
    const {member,style,size,days,anchor,alternate,exceptions,retry,pause}=p;
    return {member,style,size,days,anchor,alternate,exceptions,retry,pause};
  });
  const records=rows.results.map(row=>JSON.parse(row.payload)).filter(r=>s.members.some(m=>m.id===r.child&&F.eater(m))).map(r=>{
    if(parent||viewer.id===r.child||r.kind==='portion')return r;
    const {notes,ingredient,editor,...shared}=r;
    return shared;
  });
  // Share only the schedule for adult diners, never their targets or notes.
  const schedules=Object.fromEntries(ps.filter(p=>p.mealSchedule).map(p=>[p.member,p.mealSchedule]));
  return {members:s.members,profiles:data,schedules,records,approval:await familyStamp(s.members,ps)};
}
async function familyRoute(req,env,s,reply,json){
  const bad=(error,status=400)=>reply({error},status);
  if(s.original||(!F.family(s.members)&&req.method!=='GET'))return bad('Family planning is disabled.',403);
  if(req.method==='GET')return reply(await familyState(env,s));
  if(req.method!=='POST')return bad('Invalid request.');
  const b=await json(48000),me=s.members.find(m=>m.id===s.member),child=s.members.find(m=>m.id===b?.child);
  const parent=me.role==='parent';
  if(!F.minor(child)||(!parent&&me.id!==child.id))return bad('Parent access required.',403);
  if(b.op==='login'){
    if(!parent||child.role!=='teen'||typeof b.enabled!=='boolean')return bad('Parent access required.',403);
    const next=s.members.map(m=>m===child?{...m,login:b.enabled}:m);
    return await updateRoster(env,s,s.members,next)?reply({signedOut:true}):bad('Refresh first.',409);
  }
  if(b.op==='profile')return preferences(req,env,s.home,child.id,reply,async()=>b,false,child,!parent,s.generation);
  if(!F.eater(child)||!validWeek(b.week)||!['portion','review'].includes(b.op)||(!parent&&b.op==='portion'))return bad('Action unavailable.',403);
  const row=await query(env,'SELECT payload,revision FROM service_weeks WHERE home=? AND week=?',s.home,b.week).first();
  if(!row||row.revision!==b.revision)return bad('Check menu version.',409);
  const state=await familyState(env,s),plan=F.resolve(JSON.parse(row.payload),state);
  const meal=plan?.meals.find(m=>m.id===b.meal),part=meal?.parts?.find(x=>x.id===child.id);
  if(!part||b.choiceVersion!==part.choiceVersion||b.version!==(b.op==='portion'?part.choiceVersion:part.reviewVersion))
    return bad('Review the current plate.',409);
  const id=F.recId(b.op,b.week,b.meal,b.child);
  const rec={id,kind:b.op,week:b.week,meal:b.meal,recipeKey:meal.recipeKey,date:meal.date,child:b.child,editor:s.member,
    style:part.style,size:part.size,version:b.version+1,updated_at:new Date().toISOString()};
  try{
    if(b.op==='portion'){
      rec.size=F.size(b.size);rec.style=F.option(b.style,part.plate.options);
      rec.offer=b.offer===true;
      if(rec.offer){
        F.check(part.plate.offer&&!part.blocked,'Offer unavailable.');
        rec.food=part.plate.offer.food;
      }
    }else{
      rec.notes=F.txt(b.notes);rec.taste=b.taste?F.option(b.taste,F.taste):'';
      rec.finish=b.finish&&rec.taste!=='skipped'?F.option(b.finish,F.finish):'';
      if(rec.finish==='left'){
        rec.reason=F.option(b.reason||'unknown',F.reasons);
        if(b.ingredient&&['taste','texture'].includes(rec.reason))rec.ingredient=F.option(b.ingredient,part.amounts);
      }
      if(part.offered&&b.offer){rec.food=part.plate.offer.food;rec.offer=F.option(b.offer,F.tries)}
      F.check(rec.taste||rec.finish||rec.offer||rec.notes,'Choose a response.');
    }
  }catch(e){return bad(e.message)}
  const saved=await query(env,`INSERT INTO service_records (home,area,id,updated_at,payload)
    SELECT h.home,'family',?,?,? FROM service_homes h JOIN service_weeks w ON w.home=h.home
    WHERE h.home=? AND h.generation=? AND w.week=? AND w.revision=?
    ON CONFLICT(home,area,id) DO UPDATE SET payload=excluded.payload,updated_at=excluded.updated_at
    WHERE json_extract(service_records.payload,'$.version')=? RETURNING id`,
    id,rec.updated_at,JSON.stringify(rec),s.home,s.generation,b.week,b.revision,b.version).first();
  return saved?reply({record:rec}):bad('Refresh before saving.',409);
}
async function profiles(env,home,members,original=false){
  const read=async()=> (await query(env,'SELECT member,version,payload FROM service_profiles WHERE home=?',home).all()).results;
  let rows=await read();
  if(original){
    const missing=members.filter(m=>!rows.some(row=>row.member===m.id));
    if(missing.length){
      // Safe on concurrent first sign-ins. Never overwrite a saved profile,
      // including an intentionally saved 2,000 kcal default or allergy entry.
      // The older swap panel allowed a separate, manually edited protein goal.
      const old=missing.some(m=>m.id==='Jake')?
        await query(env,'SELECT payload FROM household WHERE id=?','protein/Jake').first():null;
      let protein;
      try{protein=old&&JSON.parse(old.payload).grams;}catch{}
      const inserts=missing.map(m=>{
        const profile=previousPlan(m.id);
        if(m.id==='Jake'&&Number.isInteger(protein)&&protein>=1&&protein<=500)profile.grams[0]=protein;
        return query(env,`INSERT OR IGNORE INTO service_profiles
          (home,member,version,payload,updated) SELECT home,?,1,?,? FROM service_homes WHERE home=? AND original=1`,
          m.id,JSON.stringify(cleanProfile(profile)),Date.now(),home);
      });
      await env.DB.batch(inserts);
      rows=await read();
    }
  }
  return members.map(m=>{
    const row=rows.find(r=>r.member===m.id);
    const data=row?JSON.parse(row.payload):null;
    const saved=F.minor(m)?F.profile(data?.days?data:{...F.defaults(),likes:data?.likes,dislikes:data?.dislikes,notes:data?.notes,
      allergyStatus:data?.allergies?'listed':data?.allergyStatus||'unknown',rules:data?.allergies?[{food:data.allergies.slice(0,80),rule:'review'}]:[]}):
      cleanProfile(data?.days?{...profileDefaults(),likes:data.likes,dislikes:data.dislikes,notes:data.notes,allergyStatus:data.allergyStatus,allergies:data.allergies.slice(0,1000)}:data||profileDefaults());
    if(!F.minor(m))saved.mealSchedule=F.cleanSchedule(data?.mealSchedule);
    return {member:m.id,version:row?.version||0,...saved,...(original?{previousPlan:previousPlan(m.id)}:{})};
  });
}
async function preferences(req,env,home,member,reply,json,original=false,target={id:member},teen=false,generation=null){
  if(!['GET','POST'].includes(req.method))return reply({error:'Incorrect method'},405);
  const [current]=await profiles(env,home,[target],original);
  if(req.method==='GET')return reply(current);
  const body=await json(48000);
  let value;
  if(!Number.isSafeInteger(body?.version)||body.version<0)return reply({error:'Invalid profile version'},400);
  if(body.version!==current.version)return reply({error:'Profile changed elsewhere. Reopen it to review before saving.'},409);
  // 1.0.11 can only write whole percentages and total carbs. Do not allow an
  // old editor to silently reinterpret a new target when editing food notes.
  if(!F.minor(target)&&(current.macroMode==='grams'||current.carbBasis==='net'||current.fiber!=null)&&
    !['macroMode','carbBasis','fiber'].every(key=>Object.hasOwn(body.values||{},key)))
    return reply({error:'Update the app before editing these targets.'},409);
  try{
    if(F.minor(target)){
      const v=body?.values;
      value=F.profile(teen?{...current,...Object.fromEntries(['likes','dislikes','notes','texture','seasoning','familiar'].map(k=>[k,v[k]]))}:v);
    }else{
      value=cleanProfile(body?.values);
      // Earlier clients have no schedule field. Preserve changes made in the planner.
      value.mealSchedule=Object.hasOwn(body.values,'mealSchedule')?F.cleanSchedule(body.values.mealSchedule):current.mealSchedule;
    }
  }catch(err){return reply({error:err.message},400);}
  const result=await query(env,`INSERT INTO service_profiles (home,member,version,payload,updated)
    SELECT home,?,1,?,? FROM service_homes WHERE home=? AND (? IS NULL OR generation=?) ON CONFLICT(home,member) DO UPDATE SET version=service_profiles.version+1,
    payload=excluded.payload,updated=excluded.updated WHERE service_profiles.version=? RETURNING version`,
    member,JSON.stringify(value),Date.now(),home,generation,generation,body.version).first();
  return result?reply({...value,member,version:result.version}):reply({error:'Profile changed elsewhere. Reopen it to review before saving.'},409);
}
export async function serviceRoute(req,env,path,reply,helpers){
  const {limitedBytes,equal}=helpers;
  const admin=path.startsWith('/manage/');
  if(!ready(env))return reply({error:'Service unavailable'},503);
  const method=req.method;
  const json=async(limit=4096)=>{
    if(req.headers.get('Content-Type')?.split(';')[0]!=='application/json')return null;
    const bytes=await limitedBytes(req,limit);
    try{return bytes&&JSON.parse(new TextDecoder().decode(bytes));}catch{return null;}
  };
  const invalid=()=>reply({error:'Invalid request'},400);
  const denied=()=>reply({error:'Sign-in required'},401);
  if(admin){
    if(!await equal(req.headers.get('Authorization'),'Bearer '+env.SHIRE_ADMIN))return denied();
    return manage(req,env,path,reply,json,helpers);
  }
  if(path==='/access'&&method==='POST'){
    const ip=req.headers.get('CF-Connecting-IP')||'local';
    const retry=()=>reply({error:'Try again later'},429);
    if(await throttled(env,['ip',ip],20))return retry();
    const input=await json(),name=surnameKey(input?.surname),key=normalize(input?.key).toUpperCase();
    if(!validName(name)||!validKey(key))return denied();
    if(await throttled(env,['surname',name],50))return retry();
    const login=await keyed(env,['login',name,key]);
    const row=await query(env,'SELECT * FROM service_homes WHERE login=? AND enabled=1',login).first();
    if(!row)return denied();
    const info=view(row);
    const all=await roster(env,info),allowed=all.filter(F.login);
    // A blocked teen stays off the picker. Pass only the reason, never a hidden profile.
    const needsParentPin=all.some(m=>m.role==='teen'&&m.login&&m.locked);
    const direct=!needsParentPin&&allowed.length===1&&!allowed[0].pin;
    info.members=direct?all:allowed;
    const next=await issue(env,{...info,generation:row.generation},direct?allowed[0].id:'');
    if(next&&needsParentPin)next.teenPinRequired=true;
    return next?reply(next):denied();
  }
  const s=await session(req,env);
  if(!s)return denied();
  if(path==='/logout'&&method==='POST'){
    await query(env,'DELETE FROM service_sessions WHERE digest=?',s.hash).run();
    return reply({signedOut:true});
  }
  if(path==='/profile'&&method==='POST'){
    const data=await json(),member=data?.member;
    if(!(await roster(env,s)).some(m=>m.id===member&&F.login(m)))return invalid();
    const status=await pinCheck(env,s,member,data.pin,equal);
    if(status!==200)return reply({error:'Check the member PIN.'},status);
    s.members=await roster(env,s);
    const next=await issue(env,s,member,s.hash,data.pin);
    return next?reply(next):denied();
  }
  const viewer=s.members.find(m=>m.id===s.member);
  if(!F.login(viewer))return denied();
  if(path==='/family')return familyRoute(req,env,s,reply,json);
  if(path==='/pin'&&method==='POST'){
    const data=await json();
    if(!data||(data.pin!==''&&!validPin(data.pin)))return invalid();
    const status=await pinCheck(env,s,s.member,data.current,equal);
    if(status!==200)return reply({error:'Check your current PIN.'},status);
    if(!data.pin&&viewer.role==='parent'&&s.members.some(m=>m.role==='teen'&&m.login))
      return reply({error:'Disable teen access before removing a parent PIN.'},409);
    await savePin(env,s,s.member,data.pin);
    return reply({members:await roster(env,s)});
  }
  if(path==='/session'&&method==='GET')
    return reply({home:s.home,original:s.original,surname:s.surname,member:s.member,members:await roster(env,s),expires:s.expires});
  if(path==='/preferences')return F.minor(viewer)?reply({error:'Use family preferences.'},403):preferences(req,env,s.home,s.member,reply,json,s.original,viewer,false,s.generation);
  if(s.original)return denied();
  if(path==='/weeks'&&method==='GET'){
    const {results}=await query(env,'SELECT week,revision,published FROM service_weeks WHERE home=? ORDER BY week DESC',s.home).all();
    if(F.family(s.members)&&req.headers.get('X-Shire-Cook')!==s.member)return reply({weeks:[]});
    return reply({weeks:results});
  }
  const week=path.split('/')[2];
  if(path==='/weeks/'+week&&validWeek(week)&&method==='GET'){
    const row=await query(env,'SELECT payload,revision FROM service_weeks WHERE home=? AND week=?',s.home,week).first();
    if(row&&(F.family(s.members)||JSON.parse(row.payload).family)&&req.headers.get('X-Shire-Cook')!==s.member)return reply({error:'Update the app.'},409);
    return row?reply({week:JSON.parse(row.payload),revision:row.revision}):reply({error:'Week unavailable'},404);
  }
  return reply({error:'Not found'},404);
}
async function manage(req,env,path,reply,json,{photoRequest,headers}){
  const method=req.method;
  const bad=(error='Check the household details.',status=400)=>reply({error},status);
  if(path==='/manage/homes'&&method==='GET'){
    const {results}=await env.DB.prepare('SELECT home,original,surname,members,enabled FROM service_homes ORDER BY surname,home').all();
    return reply({homes:results.map(r=>({...view(r),enabled:!!r.enabled}))});
  }
  if(path==='/manage/homes'&&method==='POST'){
    const data=await json(16000),surname=normalize(data?.surname),key=normalize(data?.key).toUpperCase();
    if(!validName(surname)||!validKey(key)||!Array.isArray(data?.members)||!data.members.length||data.members.length>64)return bad();
    const original=data.original===true;
    let members;
    try{members=original?['Jake','Laine'].map(name=>({id:name,name})):makeRoster(data.members)}catch(e){return bad(e.message)}
    if(members.some(m=>!validName(m.name))||new Set(members.map(m=>surnameKey(m.name))).size!==members.length)
      return bad('Use distinct member names.');
    const home=random().slice(0,32),login=await keyed(env,['login',surnameKey(surname),key]);
    const row=await query(env,`INSERT OR IGNORE INTO service_homes (home,surname,login,members,original)
      VALUES (?,?,?,?,?) RETURNING home`,home,surname,login,JSON.stringify(members),original?1:0).first();
    return row?reply({home,surname,members,original,enabled:true}):bad('That sign-in is already in use. Choose another key.',409);
  }
  const [, ,id,action,week,file]=path.split('/');
  if(!validId(id))return bad();
  const home=await query(env,'SELECT * FROM service_homes WHERE home=?',id).first();
  if(!home)return bad('Household not found.',404);
  if(action==='access'&&method==='POST'){
    const data=await json();
    let login=home.login,enabled=home.enabled;
    if(typeof data?.enabled==='boolean')enabled=data.enabled?1:0;
    else{
      const key=normalize(data?.key).toUpperCase();
      if(!validKey(key))return bad('Use six letters or digits.');
      login=await keyed(env,['login',surnameKey(home.surname),key]);
      if(login===home.login)return bad('Choose a new key.');
    }
    const changed=await query(env,`UPDATE OR IGNORE service_homes SET login=?,enabled=?,generation=generation+1
      WHERE home=? AND generation=? RETURNING home`,login,enabled,id,home.generation).first();
    if(!changed)return bad('Check the household or choose a different key.',409);
    return reply({enabled:!!enabled});
  }
  const members=JSON.parse(home.members);
  if(!home.original&&action==='roster'&&method==='POST'){
    const data=await json(32000);
    if(data?.generation!==home.generation)return bad('This household changed. Refresh first.',409);
    let next;
    try{next=makeRoster(data.members,members)}catch(e){return bad(e.message)}
    if(!await updateRoster(env,home,members,next))return bad('Refresh this household.',409);
    return reply({members:next});
  }
  if(action==='reset-pin'&&method==='POST'&&members.some(m=>m.id===week)){
    const data=await json();
    if(data?.confirm!==week)return bad();
    await savePin(env,home,week,'');
    return reply({reset:true});
  }
  if(action==='preferences'&&members.some(m=>m.id===week))return preferences(req,env,id,week,reply,json,!!home.original,members.find(m=>m.id===week),false,home.generation);
  if(home.original&&action==='review'&&method==='GET')return reply({...view(home),generation:home.generation,members:await roster(env,view(home)),profiles:await profiles(env,id,members,true),weeks:[],photos:[],records:[]});
  if(home.original)return bad('Use your original planning workflow for the existing menu.');
  if(action==='review'&&method==='GET'){
    const {results}=await query(env,'SELECT week,published,revision FROM service_weeks WHERE home=? ORDER BY week DESC',id).all();
    const rows=await query(env,'SELECT area,payload FROM service_records WHERE home=? ORDER BY updated_at DESC',id).all();
    const photos=await query(env,'SELECT id,owner,week,created FROM service_photos WHERE home=? AND created>? ORDER BY created DESC',id,Date.now()-14*day).all();
    return reply({...view(home),generation:home.generation,members:await roster(env,view(home)),profiles:await profiles(env,id,members),weeks:results,records:rows.results.map(r=>({area:r.area,record:JSON.parse(r.payload)})),photos:photos.results});
  }
  if(action==='receipts'&&method==='GET'&&validWeek(week)&&validId(file))
    return photoRequest(req,env,'review',reply,headers,'/receipts/'+week+'/'+file,id);
  if(action==='week'&&validWeek(week)){
    const old=await query(env,'SELECT revision,payload FROM service_weeks WHERE home=? AND week=?',id,week).first();
    if(method==='GET')return old?reply({week:JSON.parse(old.payload),revision:old.revision}):bad('No menu for this week.',404);
    if(method==='POST'){
      const data=await json(950000);
      if(!data||data.home!==id||data.week?.id!==week||(data.week.home!==undefined&&data.week.home!==id))return bad('Choose a matching household and week.');
      const ps=await profiles(env,id,members),profilesAtReview=ps.reduce((n,p)=>n+p.version,0);
      if(data.profileVersion!==profilesAtReview||data.reviewed!==true)return bad('Review the latest profiles and food allergies before publishing.',409);
      let plan;
      try{
        if((F.family(members)||data.week.family===true)&&data.generation!==home.generation)return bad('Review this household roster first.',409);
        plan=validateWeek(data.week,members,ps);
        if(plan.family)plan.approval=await familyStamp(members,ps);
      }catch(e){return bad(e.message);}
      const payload=JSON.stringify(plan),revision=await digest(payload);
      const published=Date.now();
      if((old?.revision??null)!==data.previous)return bad('This week changed. Refresh and review the latest menu.',409);
      const result=await query(env,`INSERT INTO service_weeks (home,week,revision,published,payload) SELECT ?,?,?,?,? WHERE (SELECT COALESCE(SUM(version),0) FROM service_profiles WHERE home=?)=? AND EXISTS (SELECT 1 FROM service_homes WHERE home=? AND generation=?)
        ON CONFLICT(home,week) DO UPDATE SET revision=excluded.revision,published=excluded.published,payload=excluded.payload
        WHERE service_weeks.revision=? RETURNING revision`,id,week,revision,published,payload,id,profilesAtReview,id,home.generation,data.previous).first();
      return result?reply({week,revision,published}):bad('Refresh before replacing this menu.',409);
    }
  }
  return bad('Unknown action.',404);
}

// Rebuild the authorized display fields. Never import a whole household archive,
// staff notes, URLs, previous feedback or the personal shopping history.
export function validateWeek(input,members,ps=[]){
  const family=input.family===true;
  F.check(family||(!F.family(members)&&input.mealPrep===undefined),'Use a measured menu for family meals and meal prep.');
  const check=(ok,why)=>{if(!ok)throw Error(why);};
  const field=(s,max=240)=>{check(typeof s==='string'&&s.trim()&&s.length<=max,'Check for missing or oversized text.');return s.trim();};
  const list=(v,max)=>{check(Array.isArray(v)&&v.length<=max,'Check the number of entries.');return v;};
  const lines=(a,n)=>list(a,n).map(x=>field(x,1400));
  const count=(v,min,max)=>{check(Number.isInteger(v)&&v>=min&&v<=max,'Check the serving counts and times.');return v;};
  const safeId=v=>{check(typeof v==='string'&&/^[a-z0-9][a-z0-9_-]{0,63}$/.test(v),'Use lowercase letters, digits, - or _ in meal and grocery IDs.');return v;};
  const unique=rows=>{check(new Set(rows.map(r=>r.id)).size===rows.length,'Duplicate ID in menu.');return rows;};
  const id=input?.id;
  check(validWeek(id),'Choose an ISO week.');
  const [year,number]=id.split('-W').map(Number);
  const jan=new Date(Date.UTC(year,0,4));
  const monday=jan.getTime()+((number-1)*7-(jan.getUTCDay()+6)%7)*day;
  check(new Date(monday+3*day).getUTCFullYear()===year,'That week does not exist.');
  const dates=Array.from({length:7},(_,i)=>new Date(monday+i*day).toISOString().slice(0,10));
  const groceries=unique(list(input.groceries,400).map(g=>({id:safeId(g.id),name:field(g.name,100),amount:family?'':field(g.amount,120),group:field(g.group||'Groceries',80)})));
  const method=o=>{
    const totalMinutes=count(o.totalMinutes,1,10080),workingMinutes=count(o.workingMinutes,0,totalMinutes);
    const steps=lines(o.steps,60);
    check(steps.length,'Every cooking method needs steps.');
    return {steps,detail:o.detail?field(o.detail,400):'',timing:{workingMinutes,totalMinutes}};
  };
  const shared=list(input.meals,100),batches=list(input.mealPrep??[],100);
  const meals=unique(list([...shared,...batches],100).map(m=>{
    const date=field(m.date,10);
    check(dates.includes(date),'Meal dates must belong to the selected Monday–Sunday week.');
    const options=unique(list(m.methods,8).map(o=>({id:safeId(o.id),label:field(o.label,35),...method(o),
      ...(o.id==='air'&&o.parallel?{parallel:method(o.parallel)}:{})})));
    check(options.length,'Add at least one set of instructions for each meal.');
    const portions={};
    for(const [key,v] of Object.entries(m.portions||{})){
      check(members.some(p=>p.id===key),'A portion refers to an unknown household member.');
      const part={serving:field(v.serving,260)};
      for(const tag of ['calories','protein','carbs','fat','fiber']){
        if(v[tag]===undefined)continue;
        check(Number.isFinite(v[tag])&&v[tag]>=0&&v[tag]<=50000,'Check nutrition values.');
        part[tag]=v[tag];
      }
      if(part.fiber!=null&&part.carbs!=null)check(part.fiber<=part.carbs,'Portion carbs must include fiber.');
      portions[key]=part;
    }
    check(family||m.ingredients?.length,'List ingredients for every meal before publishing.');
    return {id:safeId(m.id),date,slot:field(m.slot,50),name:field(m.name,150),servings:count(m.servings,family?0:1,200),
      ingredients:family?[]:lines(m.ingredients,100),methods:options,portions,serve:field(m.serve,800),advancePrep:m.advancePrep?field(m.advancePrep,500):''};
  }));
  check(meals.length,'Select a household menu file with at least one meal.');
  check(encoder.encode(JSON.stringify({id,groceries,meals})).length<900000,'Menu is too large.');
  const plan={id,dates,meals:meals.slice(0,shared.length),groceries,prep:lines(input.prep||[],80)};
  if(batches.length)plan.mealPrep=meals.slice(shared.length);
  return family?F.structure(input,plan,members,ps):plan;
}
