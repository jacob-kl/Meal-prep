// D1 is the shared inbox; the repo remains the canonical analysis database.
const persons=['Jake','Laine'];
const validWeek=w=>typeof w==='string'&&/^\d{4}-W(?:0[1-9]|[1-4]\d|5[0-3])$/.test(w);
export const recordId=(w,k,p)=>'meal:'+encodeURIComponent(w)+':'+encodeURIComponent(k)+':'+p;
export function validateRecord(r,person){
  if(!r||typeof r!=='object'||!persons.includes(person)||r.rater!==person||!validWeek(r.week)||typeof r.meal_key!=='string'||!r.meal_key.trim()||r.meal_key.length>500||typeof r.meal!=='string'||!r.meal.trim()||r.meal.length>300||r.id!==recordId(r.week,r.meal_key,person)||!(r.rating===null||(Number.isInteger(r.rating)&&r.rating>=0&&r.rating<=10))||typeof r.notes!=='string'||r.notes.length>4000||(r.rating===null&&!r.notes.trim())||typeof r.updated_at!=='string'||!Number.isFinite(Date.parse(r.updated_at))||new Date(r.updated_at).toISOString()!==r.updated_at||Date.parse(r.updated_at)>Date.now()+300000)throw Error('Invalid feedback record');
  return {id:r.id,week:r.week,meal_key:r.meal_key,meal:r.meal,rater:person,rating:r.rating,notes:r.notes,tags:[],source:'App feedback',updated_at:r.updated_at};
}
async function equal(a,b){if(!a||!b)return false;const enc=new TextEncoder();const [x,y]=await Promise.all([a,b].map(s=>crypto.subtle.digest('SHA-256',enc.encode(s))));const xx=new Uint8Array(x),yy=new Uint8Array(y);let diff=0;for(let i=0;i<xx.length;i++)diff|=xx[i]^yy[i];return diff===0;}
export default {async fetch(req,env){
  const origin=req.headers.get('Origin');const allowed=(env.ALLOWED_ORIGINS||'').split(',').map(s=>s.trim());
  const headers={'Content-Type':'application/json','Cache-Control':'no-store','Vary':'Origin'};
  if(origin&&allowed.includes(origin)){headers['Access-Control-Allow-Origin']=origin;headers['Access-Control-Allow-Methods']='GET, POST, OPTIONS';headers['Access-Control-Allow-Headers']='Authorization, Content-Type';}
  const reply=(data,status=200)=>new Response(JSON.stringify(data),{status,headers});
  if(origin&&!allowed.includes(origin))return reply({error:'Origin not allowed'},403);
  if(new URL(req.url).pathname!=='/feedback')return reply({error:'Not found'},404);
  if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
  const code=(req.headers.get('Authorization')||'').replace(/^Bearer /,'');
  const person=await equal(code,env.JAKE_CODE)?'Jake':await equal(code,env.LAINE_CODE)?'Laine':await equal(code,env.EXPORT_CODE)?'export':null;
  if(!person)return reply({error:'Unauthorized'},401);
  try{
    if(req.method==='GET'){
      const {results}=await env.DB.prepare('SELECT payload FROM feedback ORDER BY id').all();return reply({person,feedback:results.map(r=>JSON.parse(r.payload))});
    }
    if(req.method!=='POST')return reply({error:'Method not allowed'},405);
    if(person==='export')return reply({error:'Read-only access'},403);
    if(Number(req.headers.get('Content-Length'))>20000)return reply({error:'Too large'},413);
    const raw=await req.text();if(raw.length>20000)return reply({error:'Too large'},413);
    let record;try{record=validateRecord(JSON.parse(raw),person);}catch(e){return reply({error:e.message},400);}
    // One atomic row per person/week/meal; stale writes cannot clobber newer ones.
    await env.DB.prepare('INSERT INTO feedback (id, updated_at, payload) VALUES (?, ?, ?) ON CONFLICT(id) DO UPDATE SET updated_at=excluded.updated_at,payload=excluded.payload WHERE excluded.updated_at > feedback.updated_at').bind(record.id,record.updated_at,JSON.stringify(record)).run();
    const row=await env.DB.prepare('SELECT payload FROM feedback WHERE id=?').bind(record.id).first();
    return reply({person,record:JSON.parse(row.payload)});
  }catch(e){console.error('Feedback request failed',e?.name);return reply({error:'Storage unavailable'},503);}
}};
