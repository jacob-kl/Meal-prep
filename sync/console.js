import {showProfileEditor,macroText} from '/profiles.js';
const $=id=>document.getElementById(id);
let token='',homes=[],selected=null,review=null,preview=null,active=0;
let urls=[];
const say=message=>{$('status').textContent=message;};
const add=(parent,tag,text)=>{
  const e=document.createElement(tag);
  e.textContent=text;parent.appendChild(e);return e;
};
const label=h=>h.surname+' · '+h.home.slice(0,6);
const revoke=()=>{urls.forEach(u=>URL.revokeObjectURL(u));urls=[];};
const task=fn=>async e=>{
  e?.preventDefault();if(active)return;
  const target=e?.currentTarget;
  if(target)target.disabled=true;
  active++;say('');
  try{await fn(e);}catch(err){say(err.message||'Check the planner key and connection.');}
  finally{active--;if(target)target.disabled=false;}
};
function button(parent,name,fn){
  const b=add(parent,'button',name);b.onclick=task(fn);return b;
}
async function request(path,data,photo=false){
  const res=await fetch('/manage/'+path,{method:data?'POST':'GET',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
      body:data?JSON.stringify(data):undefined,cache:'no-store',redirect:'error',signal:AbortSignal.timeout(30000)});
  if(res.status===401)throw Error('Check your private planner key.');
  if(res.ok&&photo)return res.blob();
  const result=await res.json();
  if(!res.ok)throw Error(result.error||'Could not complete the request.');
  return result;
}
function download(name,data){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
  a.download=name+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
function invalidate(){preview=null;$('ack').hidden=true;$('reviewed').checked=false;$('publish').hidden=$('preview').hidden=true;}
function edit(data){
  invalidate();$('upload').value='';
  if(data){
    if(data.home!==undefined&&data.home!==selected.home)throw Error('This draft belongs to another household.');
    data.home=selected.home;
    delete data.dates;
    for(const m of data.meals||[])for(const o of m.methods||[]){
      for(const v of [o,o.parallel].filter(Boolean))if(v.timing){
        v.totalMinutes=v.timing.totalMinutes;
        v.workingMinutes=v.timing.workingMinutes;
        delete v.timing;
      }
    }
  }
  $('draft').value=data?JSON.stringify(data,null,2):'';
  if(data){$('week').value=data.id;$('editor').open=true;}
}
async function list(){
  homes=(await request('homes')).homes;
  $('list').replaceChildren();
  $('ownerOpt').hidden=homes.some(h=>h.original);
  for(const h of homes){
    const b=button($('list'),label(h),()=>openHome(h));
    b.dataset.home=h.home;
    add(b,'small',(h.enabled?'':'Paused · ')+h.members.map(m=>m.name).join(', '));
  }
  if(!homes.length)$('new').open=true;
}
async function openHome(home){
  revoke();edit(null);selected=home;review=null;
  $('workspace').hidden=false;$('welcome').hidden=true;
  $('client').hidden=true;$('owner').hidden=!home.original;
  $('label').textContent='Household '+home.home.slice(0,6)+(home.enabled?'':' · Paused');
  $('title').textContent=home.surname;
  $('roster').textContent=home.members.map(m=>m.id+' · '+m.name).join('   /   ');
  $('pause').textContent=home.enabled?'Pause access':'Restore access';
  $('rotate').reset();
  for(const b of $('list').children)b.setAttribute('aria-pressed',String(b.dataset.home===home.home));
  $('profiles').hidden=true;
  await refresh();
  if(home.original)return;
  $('client').hidden=false;
}
async function refresh(){
  const snapshot=await request(selected.home+'/review');
  if(snapshot.home!==selected.home)throw Error('Please reselect the household.');
  review=snapshot;invalidate();revoke();
  $('profiles').hidden=false;
  $('people').replaceChildren();
  for(const member of review.members){
    const p=review.profiles.find(p=>p.member===member.id);
    const box=add($('people'),'details','');
    add(box,'summary',member.name+' · '+p.diet+' · '+p.calories+' kcal'+(member.pin?' · PIN set':''));
    add(box,'p',macroText(p));
    const editor=add(box,'div','');
    showProfileEditor(editor,p,async(values,version)=>{
      if(active)throw Error('Wait for the current action to finish.');
      const id=selected.home;
      active++;
      try{
        const result=await request(id+'/preferences/'+member.id,{values,version});
        await refresh();say(member.name+'’s profile was saved.');
        return result;
      }finally{active--;}
    });
    box.ontoggle=()=>{
      if(!box.open)for(const name of ['age','sex','height','weight','activity'])editor.querySelector('[name='+name+']').value='';
    };
    if(member.pin)button(box,'Reset PIN for '+member.name,async()=>{
      if(!confirm('Remove the PIN for '+member.name+'? They will need to sign in and choose a new PIN.'))return;
      await request(selected.home+'/reset-pin/'+member.id,{confirm:member.id});await refresh();
    });
    add($('people'),'strong',member.name+' · '+(p.allergies?'Allergies · '+p.allergies:p.allergyStatus==='none'?'No known allergies':'Allergies not reviewed'));
  }
  $('review').replaceChildren();$('published').replaceChildren();
  for(const w of review.weeks){
    const row=add($('published'),'div','');row.className='actions';
    add(row,'span',w.week+' · '+new Date(w.published).toLocaleDateString());
    button(row,'Open week',async()=>{
      const data=await request(selected.home+'/week/'+w.week);
      if(data.revision!==w.revision)throw Error('Refresh before opening this week.');
      edit(data.week);show();
    });
  }
  if(!review.weeks.length)add($('published'),'p','No weeks posted yet.');
  const who=id=>selected.members.find(m=>m.id===id)?.name||id;
  for(const {record:r} of review.records){
    if(r.rater)add($('review'),'p',r.week+' · '+who(r.rater)+' · '+r.meal+' · '+(r.rating==null?'Note':r.rating+'/10')+' '+r.notes);
    if(r.kind==='favorite'&&r.starred)add($('review'),'p',who(r.person)+' starred '+r.name);
  }
  if(!$('review').children.length)add($('review'),'p','No ratings or favorites yet.');
  for(const photo of review.photos){
    const row=add($('review'),'div','');
    button(row,'Receipt · '+photo.week+' · '+who(photo.owner),async()=>{
      const blob=await request(selected.home+'/receipts/'+photo.week+'/'+photo.id,null,true);
      const url=URL.createObjectURL(blob);urls.push(url);
      const img=add(row,'img','');img.src=url;img.alt='Receipt';row.firstChild.hidden=true;
    });
  }
}
function dateWeek(){
  const d=new Date();d.setHours(12,0,0,0);
  d.setDate(d.getDate()+4-(d.getDay()||7));
  const y=d.getFullYear(),n=Math.ceil(((Date.UTC(y,d.getMonth(),d.getDate())-Date.UTC(y,0,1))/86400000+1)/7);
  return y+'-W'+String(n).padStart(2,'0');
}
$('week').value=dateWeek();
$('template').onclick=task(()=>{
  const id=$('week').value;
  if(!/^\d{4}-W\d\d$/.test(id))throw Error('Choose a week first.');
  const [y,w]=id.split('-W').map(Number),jan=new Date(Date.UTC(y,0,4));
  const date=new Date(jan.getTime()+((w-1)*7-(jan.getUTCDay()+6)%7)*86400000).toISOString().slice(0,10);
  if($('draft').value&&!confirm('Replace the working draft with a template?'))return;
  edit({id,meals:[{id:'mon-dinner',date,slot:'Dinner',name:'',servings:selected.members.length,ingredients:[''],
    methods:[{id:'original',label:'Stovetop',workingMinutes:10,totalMinutes:20,steps:['']}],
    serve:'',portions:Object.fromEntries(selected.members.map(m=>[m.id,{serving:''}]))}],
    groceries:[{id:'item-1',name:'',amount:'',group:'Produce'}],prep:[]});
});
function read(){
  let data;
  try{data=JSON.parse($('draft').value);}catch{throw Error('Check the JSON formatting.');}
  if(data?.home!==selected.home)throw Error('Check the household ID. Use the template for this household.');
  if(!data?.id||data.id!==$('week').value||!data.meals?.length||!Array.isArray(data.groceries))throw Error('Choose a menu file that matches this week. Use the template to check the format.');
  return data;
}
function show(){
  invalidate();
  const data=read(),dest=$('preview');
  dest.replaceChildren();
  const previous=review.weeks.find(w=>w.week===data.id)?.revision||null;
  add(dest,'h3',(previous?'Replace ':'New week · ')+data.id);
  add(dest,'strong',label(selected)+' · '+selected.members.map(m=>m.name).join(', '));
  add(dest,'p',data.meals.length+' meals · '+data.groceries.length+' groceries');
  for(const m of data.meals){
    const panel=add(dest,'details','');
    add(panel,'summary',m.date+' · '+m.slot+' · '+m.name);
    add(panel,'p',m.servings+' servings · '+m.ingredients.join(', '));
    for(const o of m.methods){
      for(const v of [o,o.parallel].filter(Boolean)){
        add(panel,'b',o.label+(v===o?'':' · Two zones')+' · '+v.totalMinutes+' min');
        if(v.detail)add(panel,'p',v.detail);
        const list=add(panel,'ol','');for(const line of v.steps)add(list,'li',line);
      }
    }
    if(m.advancePrep)add(panel,'p',m.advancePrep);
    add(panel,'p',m.serve);
    for(const person of selected.members)if(m.portions?.[person.id])
      add(panel,'p',person.name+' · '+m.portions[person.id].serving);
  }
  const groceries=add(dest,'details','');add(groceries,'summary','Groceries & prep');
  for(const g of data.groceries)add(groceries,'p',g.name+' · '+g.amount);
  for(const p of data.prep||[])add(groceries,'p',p);
  for(const p of review.profiles){
    const name=review.members.find(m=>m.id===p.member).name;
    add(dest,'strong',name+' · '+p.diet+' · '+p.calories+' kcal · '+(p.allergies?'Allergies · '+p.allergies:p.allergyStatus==='none'?'No known allergies':'Allergies not reviewed')).className='alert';
    add(dest,'p',macroText(p));
    if(p.notes)add(dest,'p',p.notes);
    if(p.dislikes)add(dest,'p','Dislikes · '+p.dislikes);
  }
  $('ack').hidden=false;
  preview={home:selected.home,week:data,previous,profileVersion:review.profiles.reduce((n,p)=>n+p.version,0)};
  $('preview').hidden=$('publish').hidden=false;
  $('publish').textContent=(previous?'Replace week for ':'Publish to ')+label(selected);
}
$('auth').onsubmit=task(async()=>{
  token=$('token').value.trim();$('token').value='';
  await list();$('login').hidden=true;$('out').hidden=$('dashboard').hidden=false;
});
$('out').onclick=()=>{token='';revoke();location.replace('/manage');};
window.addEventListener('pagehide',()=>{token='';revoke();$('dashboard').hidden=true;});
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload();});
$('generate').onclick=()=>{
  const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  $('key').value=Array.from(crypto.getRandomValues(new Uint8Array(6)),n=>alphabet[n%32]).join('');
};
$('original').onchange=()=>{$('names').disabled=$('original').checked;};
$('create').onsubmit=task(async()=>{
  const original=$('original').checked;
  if(original&&!confirm('Give this login access to the existing personal menu and history? Use only for your own household.'))return;
  const members=original?['Jake','Laine']:$('names').value.split(/\n/).filter(s=>s.trim());
  const h=await request('homes',{surname:$('surname').value,members,original,key:$('key').value});
  $('create').reset();$('names').disabled=false;$('new').open=false;
  await list();await openHome(h);say('Household created. Provide the last name and key privately.');
});
async function access(data){
  if(!confirm('Change access for '+label(selected)+' and invalidate active household sessions?'))return;
  await request(selected.home+'/access',data);await list();await openHome(homes.find(h=>h.home===selected.home));say('Access updated.');
}
$('rotate').onsubmit=task(()=>access({key:$('rotate').querySelector('input').value}));
$('pause').onclick=task(()=>access({enabled:!selected.enabled}));
$('refresh').onclick=task(refresh);
$('draft').oninput=$('week').onchange=invalidate;
$('upload').onchange=task(async()=>{
  invalidate();const file=$('upload').files[0];if(!file)return;
  if(file.size>950000)throw Error('Use a menu smaller than 950 KB.');
  const data=JSON.parse(await file.text());edit(data);show();
});
$('previewButton').onclick=task(show);
$('download').onclick=task(()=>{const plan=read();download('menu-'+plan.id,plan);});
$('export').onclick=task(()=>download('planning-'+selected.home.slice(0,6),review));
$('publish').onclick=task(async()=>{
  const current=preview;
  if(!current||current.home!==selected.home)throw Error('Preview this household’s menu before publishing.');
  if(!$('reviewed').checked)throw Error('Review member allergies and portions first.');
  current.reviewed=true;
  if(!confirm('Publish '+current.week.id+' to '+label(selected)+'?'+(current.previous?' This replaces the existing week.':'')))return;
  const result=await request(current.home+'/week/'+current.week.id,current);
  await refresh();say(result.week+' published for '+label(selected)+'.');
});
