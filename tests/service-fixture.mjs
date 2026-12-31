// Local-only SQLite fixture. No live keys, customer data or internet calls.
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {createInterface} from 'node:readline';
import worker from '../sync/worker.mjs';
import {pathToFileURL} from 'node:url';
export function fixture(){
  const db=new DatabaseSync(':memory:');
  for(const file of ['schema.sql','service.sql','service.sql'])db.exec(readFileSync('sync/'+file,'utf8'));
  const DB={
    prepare(sql){
      const st=db.prepare(sql);
      function bind(...v){
        return {bind,first:()=>st.get(...v),all:()=>({results:st.all(...v)}),run:()=>st.run(...v)};
      }
      return bind();
    },
    batch(statements){
      db.exec('BEGIN');
      try{const result=statements.map(s=>s.run());db.exec('COMMIT');return result;}
      catch(e){db.exec('ROLLBACK');throw e;}
    }
  };
  const env={DB,SHIRE_ADMIN:'fake-admin'.repeat(6),SHIRE_PEPPER:'testing-only'.repeat(6),
    JAKE_CODE:'fake-jake',LAINE_CODE:'fake-laine',EXPORT_CODE:'fake-export',HOUSEHOLD_REVIEW_CODE:'fake-review',
    MENUS:{fetch(req){
      const file=new URL(req.url).pathname.slice(1);
      if(file==='android-release.json')return Response.json({versionCode:12,versionName:'1.0.12',packageName:'com.jacobkl.shiretable.home',sha256:'1'.repeat(64),bytes:123});
      if(file==='family-editor.js')return new Response(readFileSync('sync/family.mjs'));
      if(['console.txt','console.js','profile-editor.js'].includes(file))return new Response(readFileSync('sync/'+(file==='profile-editor.js'?'profiles.mjs':file)));
      return new Response(readFileSync('sync/menu-assets/'+file));
    }}};
  const invoke=(path,token,body,method,headers={})=>worker.fetch(new Request('https://planner.invalid'+path,{
    method:method||(body?'POST':'GET'),headers:{...(token?{Authorization:'Bearer '+token}:{}),'Content-Type':'application/json',...headers},
    body:body instanceof Uint8Array?body:body?JSON.stringify(body):undefined}),env);
  return {db,env,invoke};
}
if(import.meta.url===pathToFileURL(process.argv[1]).href){
  const {env}=fixture();
  for await(const line of createInterface({input:process.stdin})){
    const {path,method,body,auth,cook,type}=JSON.parse(line);
    const headers={'Content-Type':type||'application/json'};
    if(auth)headers.Authorization=auth;
    if(cook)headers['X-Shire-Cook']=cook;
    const result=await worker.fetch(new Request('https://planner.invalid'+path,{headers,method,body:body||undefined}),env);
    console.log(JSON.stringify({status:result.status,body:await result.text(),type:result.headers.get('content-type')}));
  }
}
