import {FamilyPlan as F,showFamilyEditor} from '/family.js?v=6';
import {showProfileEditor,macroText} from '/profiles.js?v=3';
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
    delete data.dates;delete data.approval;
    for(const m of [...(data.meals||[]),...(data.mealPrep||[])])for(const o of m.methods||[]){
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
let newMembers=[];
function roles(host,names){
  const keep=Array.from(host.children,c=>[...c.querySelectorAll('select,input')].map(x=>x.type==='checkbox'?x.checked:x.value));
  host.replaceChildren();
  return names.map((m,i)=>{
    const previous=typeof m==='string'?keep[i]:null;
    if(typeof m==='string')m={name:m};
    const row=add(host,'div','');
    add(row,'strong',m.name);
    const role=add(add(row,'label','Role'),'select');
    for(const [key,v] of Object.entries(F.roles))role.add(new Option(v,key));
    role.value=m.role||previous?.[0]||'adult';
    const age=add(add(row,'label','Age in years'),'input');age.type='number';
    age.value=m.age||previous?.[1]||'';
    const allow=add(add(row,'label','Allow teen sign-in '),'input');allow.type='checkbox';allow.checked=m.login??previous?.[2]??false;
    role.onchange=()=>{
      age.parentElement.hidden=!['child','teen'].includes(role.value);
      age.disabled=age.parentElement.hidden;
      age.min=role.value==='teen'?13:2;age.max=role.value==='teen'?17:12;
      allow.parentElement.hidden=role.value!=='teen';
    };
    role.onchange();
    return ()=>({name:m.name,role:role.value,age:Number(age.value),login:allow.checked});
  });
}
const memberNames=el=>el.value.split(/\n/).map(v=>v.trim()).filter(Boolean);
$('names').oninput=()=>{newMembers=roles($('newRoles'),memberNames($('names')))};
function editRoster(){
  $('roleBox').hidden=!!selected.original;
  if(selected.original)return;
  const current=roles($('existingRoles'),review.members);
  let extra=[];
  $('extraNames').value='';$('extraRoles').replaceChildren();
  $('extraNames').oninput=()=>{extra=roles($('extraRoles'),memberNames($('extraNames')))};
  $('saveRoles').onclick=task(async()=>{
    const members=[...current,...extra].map(fn=>fn());
    if(!confirm('Save the roster and sign this household out? Review and republish affected menus.'))return;
    await request(selected.home+'/roster',{generation:review.generation,members});
    const id=selected.home;
    await list();await openHome(homes.find(h=>h.home===id));say('Roster saved. Review the profiles and menu before serving.');
  });
}
function familyDraft(id,date){
  const adults=review.members.filter(m=>!F.minor(m)),children=review.members.filter(F.eater);
  const n=adults.length;
  const catalog=[
    ['chicken','Boneless chicken thighs','g'],['cabbage','Green cabbage','g'],['oil','Olive oil','ml'],
    ['ginger','Ginger','g'],['soy','Soy sauce','ml',['soy','wheat']],['sesame','Toasted sesame oil','ml',['sesame']],
    ['bacon','Bacon','g'],['vinegar','Rice vinegar','ml'],['garlic','Garlic','g'],
    ['rice','Dry rice','g'],['apple','Unsweetened applesauce','g'],['carrot','Carrots','g']
  ];
  const base={chicken:262.5*n,cabbage:122.5*n,oil:10*n,ginger:5*n,soy:11*n,sesame:7.5*n,bacon:57.5*n,vinegar:7.5*n,garlic:1.5*n};
  const separate=new Set();
  for(const g of catalog.filter(([id])=>['soy','sesame'].includes(id))){
    for(const [member,,,status,rules] of F.safety(review.members,review.profiles)){
      for(const r of rules)if(g[3].includes(r.food.toLowerCase())){
        if(r.rule==='apart'&&children.some(m=>m.id===member))separate.add(g[0]);
        else delete base[g[0]];
      }
    }
  }
  const plates={};
  for(const m of children){
    const [chicken,rice,cabbage]=m.age<6?[60,24,20]:m.age<13?[100,40,40]:[160,60,60];
    const items={chicken,rice,cabbage},apple=m.age<6?40:60;
    const early=m.age<6?' Shred the cooked chicken finely and soften and cut vegetables to match chewing skills.':'';
    const prep='For '+m.name+', set aside rice and fully cooked chicken before adding sauce.'+early;
    plates[m.id]={options:{
      same:{items,prep:prep+' Fold in tender cabbage and warm through.'},
      apart:{items,prep:prep+' Serve chicken, rice and tender cabbage side by side.'},
      side:{items:{...items,apple},prep:prep+' Toss with tender cabbage and serve applesauce alongside.'},
      backup:{items:{chicken,rice,apple},prep:prep+' Serve plain with applesauce.'}
    },offer:{food:'carrot',item:'carrot',amount:10,prep:'Steam and mash the carrot. Offer a small taste separately.'}};
  }
  const groceries=catalog.filter(([k])=>base[k]||children.length&&['rice','apple','carrot'].includes(k))
    .map(([id,name,unit,allergens=[]])=>({id,name,unit,allergens,group:'Supper'}));
  const sauce=['ginger','garlic','vinegar','soy','sesame'].filter(k=>base[k]).map(k=>groceries.find(g=>g.id===k).name.toLowerCase()).join(', ');
  const names=children.map(m=>m.name).join(', ');
  const meal={id:'mon-dinner',date,slot:'Dinner',name:'Ginger chicken stir-fry',recipeKey:'ginger-chicken',servings:n,base,plates,
    portions:Object.fromEntries(adults.map(m=>[m.id,{serving:'One equal share of the adult stir-fry.'}])),
    methods:[{id:'pan',label:'Stovetop',workingMinutes:32,totalMinutes:48,steps:[
      ...(children.length?['If rice is listed, cook it according to its package. Keep the ingredients for '+names+' apart from the sauce.',
        'Shred the cabbage. Put the plain portions in a small pan with a splash of water. Cover over medium-low heat for 5–8 minutes until very soft. Keep apart from the adult batch.']:['Shred the cabbage.']),
      'Slice chicken into ½-inch strips on a separate board. Wash hands, knife and board. Heat a wide nonstick skillet over medium heat. '+(children.length?'Cook plain chicken first with a splash of water.':'Add half the olive oil.'),
      'Spread chicken in one layer. Turn after 3 minutes. Cook for 6–9 minutes total per batch. Check the thickest pieces with a thermometer and continue to 165°F. Transfer to a clean plate with clean tongs.',
      ...(children.length?['Finish the plain plates for '+names+' and cover them. Cook the remaining chicken the same way using half the olive oil. Transfer it to a clean plate.']:[]),
      'Put chopped bacon in a cold skillet. Cook over medium heat for 7–10 minutes, stirring until crisp and fully cooked. Drain on a paper towel.',
      'Grate the ginger and garlic. Combine '+sauce+'. Heat the remaining olive oil over medium-high heat and stir the cabbage for 4–6 minutes until soft with golden edges.',
      'Return the adult chicken to the cabbage pan. Add the sauce and stir for 1 minute until hot. Scatter the bacon on top.']}],
    serve:'Divide the adult stir-fry equally. Follow the individual plate instructions for other diners.'};
  if([...separate].some(k=>base[k]))meal.separatePrep='Follow the confirmed allergy plan. Check labels, wash hands and use clean dedicated equipment. Prepare and cover protected plates first. Keep the adult sauce and serving tools separate.';
  return {id,family:true,restrictionsReviewed:false,groceries,meals:[meal],prep:[]};
}
function familyPreview(data){
  const draft=JSON.parse(JSON.stringify(data));
  delete draft.approval;
  const members=review.members;
  F.structure(data,draft,members,review.profiles);
  return F.resolve(draft,{members,profiles:review.profiles,records:review.records.filter(r=>r.area==='family').map(r=>r.record)});
}
// Work within this household's open editors. A copy is never an API write.
function copyWeek(initial=''){
  if(active||!review)return;
  const people=review.members.filter(m=>F.weekEditor?.($('schedule-'+m.id)));
  if(people.length<2)return;
  const dialog=add($('profiles'),'dialog','');
  dialog.className='copy-days copy-week';
  dialog.setAttribute('aria-label','Copy week');
  dialog.onclose=()=>dialog.remove();
  add(dialog,'h3','Copy week');
  add(dialog,'p','Copy all six meal and snack choices for Monday through Sunday. Edit any day before saving.');
  const pair=add(dialog,'div','');pair.className='pair';
  function picker(label){
    const column=add(pair,'div',''),choose=add(add(column,'label',label),'select','');
    choose.add(new Option('Choose a member',''));
    for(const m of people){
      const duplicate=people.some(other=>other!==m&&other.name===m.name);
      choose.add(new Option(m.name+(duplicate?' · '+m.id:''),m.id));
    }
    const week=add(add(column,'label',label+' week'),'select','');
    week.add(new Option('Week A','0'));week.add(new Option('Week B','1'));
    choose.onchange=()=>{week.value='0';render()};
    week.onchange=render;
    return {choose,week};
  }
  const from=picker('From'),to=picker('To');
  from.choose.value=initial;
  const view=add(dialog,'div','');view.setAttribute('aria-live','polite');
  add(dialog,'small','One-time dates, portion sizes, allergies and preferences stay with each person.');
  const actions=add(dialog,'div','');actions.className='copy-actions';
  const cancel=add(actions,'button','Cancel');cancel.onclick=()=>dialog.close();
  const confirm=add(actions,'button','Confirm');confirm.className='primary';
  function read(pick){
    const member=people.find(m=>m.id===pick.choose.value);
    const panel=member&&$('schedule-'+member.id),editor=F.weekEditor(panel);
    pick.week.parentElement.hidden=!editor?.alternate;
    if(!editor)return null;
    const week=editor.alternate?Number(pick.week.value):0;
    return {member,panel,editor,week,rows:editor.read(week)};
  }
  function render(){
    if(from.choose.value===to.choose.value)to.choose.value='';
    for(const opt of to.choose.options)opt.disabled=!!opt.value&&opt.value===from.choose.value;
    const a=read(from),b=read(to);
    confirm.disabled=true;confirm.onclick=null;
    view.replaceChildren();view.className='week-changes';
    if(!a||!b){view.hidden=true;return}
    view.hidden=false;
    if(F.minor(b.member)&&a.rows.some(row=>row.includes('prep'))){
      view.classList.add('blocked');
      view.textContent='This week includes adult meal prep. Choose a week without separate batches for '+b.member.name+'.';
      return;
    }
    const summary=add(view,'b',''),list=add(view,'ul','');
    const places=v=>F.adultPlaces[v].split(' · ')[0];
    a.rows.forEach((row,i)=>row.forEach((value,j)=>{
      const old=b.rows[i][j];
      if(old===value)return;
      const item=add(list,'li',['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i]+' · '+F.slots[j]);
      add(item,'span',places(old)+' → '+places(value));
    }));
    const n=list.childElementCount;
    summary.textContent=n?b.member.name+' · '+n+(n===1?' change':' changes'):'These weeks already match.';
    list.hidden=!n;
    confirm.disabled=!n;
    confirm.onclick=()=>{
      if(active||!b.panel.isConnected)return;
      b.editor.apply(b.week,a.rows);
      dialog.close();
      b.panel.closest('.profile-row').querySelector('.schedule-link').click();
      say('Copied '+a.member.name+'’s week to '+b.member.name+'. Adjust the days, then select Save profile for '+b.member.name+'.');
    };
  }
  render();dialog.showModal();
  (initial?to:from).choose.focus();
}

async function refresh(savedMember){
  const snapshot=await request(selected.home+'/review');
  if(snapshot.home!==selected.home)throw Error('Please reselect the household.');
  // Saving a copy must not discard in-progress edits on the source or a sibling.
  const keep=new Map();
  if(typeof savedMember==='string'&&review?.home===snapshot.home&&review.generation===snapshot.generation){
    for(const p of review.profiles){
      if(p.member!==savedMember&&snapshot.profiles.some(x=>x.member===p.member&&x.version===p.version)){
        const row=$('schedule-'+p.member)?.closest('.profile-row');
        if(row)keep.set(p.member,row);
      }
    }
  }
  review=snapshot;invalidate();revoke();
  $('profiles').hidden=false;
  selected.members=review.members;
  $('roster').textContent=review.members.map(m=>m.id+' · '+m.name+' · '+F.label(m)).join('   /   ');
  editRoster();
  $('familyHelp').hidden=!!selected.original;
  $('template').textContent=F.family(review.members)?'Start family template':'Start measured template';
  $('people').replaceChildren();
  const canCopy=!!F.weekEditor&&review.members.filter(m=>!F.minor(m)||F.eater(m)).length>1;
  const trigger=$('copyWeek');
  if(trigger){trigger.hidden=!canCopy;trigger.onclick=()=>copyWeek()}
  for(const member of review.members){
    if(keep.has(member.id)){$('people').append(keep.get(member.id));continue}
    const p=review.profiles.find(p=>p.member===member.id);
    const row=add($('people'),'div','');row.className='profile-row';
    const box=add(row,'details','');
    add(box,'summary',F.minor(member)?member.name+' · '+F.label(member):member.name+' · '+p.diet+' · '+p.calories+' kcal'+(member.pin?' · PIN set':''));
    if(!F.minor(member))add(box,'p',macroText(p));
    const editor=add(box,'div','');
    const save=async(values,version)=>{
      if(active)throw Error('Wait for the current action to finish.');
      const id=selected.home;
      active++;
      try{
        const result=await request(id+'/preferences/'+member.id,{values,version});
        await refresh(member.id);say(member.name+'’s profile was saved.');
        return result;
      }finally{active--;}
    };
    if(F.minor(member))showFamilyEditor(editor,member,p,save);
    else showProfileEditor(editor,p,save,F,!selected.original);
    // Link to the member's existing editor so there is only one schedule and save path.
    const calendar=editor.querySelector('.meal-schedule');
    if(calendar){
      const jump=add(row,'button','Meal schedule');
      jump.type='button';jump.className='schedule-link';
      jump.setAttribute('aria-label','Meal schedule for '+member.name);
      calendar.id='schedule-'+member.id;
      jump.setAttribute('aria-controls',calendar.id);
      const heading=calendar.querySelector('summary');
      add(heading,'span',' · '+member.name);
      if(canCopy){
        const copy=add(calendar,'button','Copy week to…');
        copy.className='week-copy-link';copy.type='button';
        copy.setAttribute('aria-haspopup','dialog');
        copy.onclick=()=>copyWeek(member.id);
        heading.after(copy);
      }
      jump.onclick=()=>{
        if(active)return;
        const wasOpen=box.open;
        box.open=calendar.open=true;
        if(!wasOpen)for(const panel of editor.querySelectorAll('form > details')){
          if(panel!==calendar)panel.open=false;
        }
        heading.focus({preventScroll:true});
        heading.scrollIntoView({block:'start'});
      };
    }
    if(!F.minor(member))box.ontoggle=()=>{
      if(!box.open)for(const name of ['age','sex','height','weight','activity'])editor.querySelector('[name='+name+']').value='';
    };
    if(member.pin)button(box,'Reset PIN for '+member.name,async()=>{
      if(!confirm('Remove the PIN for '+member.name+'? They will need to sign in and choose a new PIN.'))return;
      await request(selected.home+'/reset-pin/'+member.id,{confirm:member.id});await refresh();
    });
    add(row,'strong',member.name+' · '+(p.allergies?'Allergies · '+p.allergies:p.allergyStatus==='none'?'No known allergies':'Allergies not reviewed'));
  }
  $('review').replaceChildren();$('published').replaceChildren();
  let history;
  for(const w of review.weeks){
    if(w!==review.weeks[0]&&!history){
      history=add($('published'),'details','');
      add(history,'summary','Previous weeks · '+(review.weeks.length-1));
    }
    const row=add(history||$('published'),'div','');row.className='actions';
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
    if(r.kind==='review'||r.kind==='portion')add($('review'),'p',[r.date,who(r.child),r.meal,r.size+'%',F.styles[r.style],F.taste[r.taste],F.finish[r.finish],F.reasons[r.reason],r.ingredient,r.food,F.tries[r.offer],r.notes].filter(Boolean).join(' · '));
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
  return edit(familyDraft(id,date));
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
  const raw=read(),dest=$('preview');
  if((F.family(review.members)||raw.mealPrep)&&raw.family!==true)throw Error('Use the measured household template.');
  if(raw.mealPrep&&!F.cleanSchedule)throw Error('Save your draft and reload this planner for meal prep.');
  const data=raw.family?familyPreview(raw):raw;
  dest.replaceChildren();
  const previous=review.weeks.find(w=>w.week===data.id)?.revision||null;
  add(dest,'h3',(previous?'Replace ':'New week · ')+data.id);
  add(dest,'strong',label(selected)+' · '+selected.members.map(m=>m.name).join(', '));
  add(dest,'p',data.meals.length+' meals · '+data.groceries.length+' groceries');
  for(const note of data.notices||[])add(dest,'strong',note).className='alert';
  if(!data.family)add(dest,'p','This fixed menu keeps the original portions and shopping list. Use the measured template for schedule changes.');
  const batches=data.batches||[],daily=data.meals.filter(m=>!m.batch);
  if(batches.length)add(dest,'h3','Batch meal prep');
  for(const m of [...batches,...daily]){
    if(batches.length&&m===daily[0])add(dest,'h3','Daily meals');
    const panel=add(dest,'details','');
    if(m.boxes){
      panel.className='batch-preview';
      const title=add(panel,'summary',m.slot+' · '+m.servings+(m.servings===1?' container':' containers'));
      add(title,'b',m.name);
      for(const line of m.packing)add(title,'small',line);
    }else add(panel,'summary',m.date+' · '+m.slot+' · '+m.name);
    add(panel,'p',m.servings+(m.servings===1?' serving':' servings'));
    if(m.packed?.length)add(panel,'p','Pack to go for '+m.packed.join(', '));
    if(m.plating){
      for(const row of m.plating.rows){
        const food=add(panel,'details','');
        add(food,'summary',row.name+' · '+row.amount);
        for(const s of row.shares)add(food,'p',s.name+' · '+s.amount);
      }
    }else add(panel,'p',m.ingredients.join(', '));
    for(const o of m.methods){
      for(const v of [o,o.parallel].filter(Boolean)){
        add(panel,'b',o.label+(v===o?'':' · Two zones')+' · '+v.totalMinutes+' min');
        if(v.detail)add(panel,'p',v.detail);
        const list=add(panel,'ol','');for(const line of v.steps)add(list,'li',line).style.whiteSpace='pre-line';
      }
    }
    if(m.advancePrep)add(panel,'p',m.advancePrep);
    add(panel,'p',m.serve);
    for(const person of selected.members)if(m.portions?.[person.id])
      add(panel,'p',person.name+' · '+m.portions[person.id].serving).style.whiteSpace='pre-line';
  }
  for(const m of raw.mealPrep||[]){
    if(data.batches.some(b=>b.id===m.id))continue;
    const box=add(dest,'details','');
    add(box,'summary',m.name+' · Optional '+m.slot.toLowerCase()+' prep · 0 containers');
    for(const [id,p] of Object.entries(m.portions)){
      add(box,'b',review.members.find(x=>x.id===id).name+' · One container');
      for(const [key,n] of Object.entries(p.items)){
        const g=data.catalog.get(key);add(box,'p',g.name+' · '+F.format(n,g));
      }
    }
    if(m.separatePrep)add(box,'p',m.separatePrep);
    if(m.advancePrep)add(box,'p',m.advancePrep);
    for(const method of m.methods)for(const v of [method,method.parallel].filter(Boolean)){
      const list=add(box,'ol','');for(const step of v.steps)add(list,'li',step);
    }
    add(box,'p',m.serve);
  }
  const groceries=add(dest,'details','');add(groceries,'summary','Groceries & prep');
  // During a rollout an older family module may only supply the resolved recipe units.
  const convert=data.family&&typeof F.shoppingAmount==='function';
  if(data.family&&!convert)add(dest,'p','Groceries are shown in recipe units. Reopen the planner for pounds and fluid ounces.');
  for(const g of data.groceries){
    const amount=convert?F.shoppingAmount(g.required,g):g.amount;
    add(groceries,'p',g.name+' · '+amount);
  }
  for(const p of data.prep||[])add(groceries,'p',p);
  for(const p of review.profiles){
    const name=review.members.find(m=>m.id===p.member).name;
    if(p.days){
      add(dest,'strong',[name,p.allergyStatus,...p.rules.map(r=>r.food+' · '+r.rule),p.intolerances].filter(Boolean).join(' · ')).className='alert';
      add(dest,'p',[p.familiar,p.dislikes,p.texture,p.seasoning,p.notes].filter(Boolean).join(' · '));
      continue;
    }
    add(dest,'strong',name+' · '+p.diet+' · '+p.calories+' kcal · '+(p.allergies?'Allergies · '+p.allergies:p.allergyStatus==='none'?'No known allergies':'Allergies not reviewed')).className='alert';
    add(dest,'p',macroText(p));
    if(p.notes)add(dest,'p',p.notes);
    if(p.dislikes)add(dest,'p','Dislikes · '+p.dislikes);
  }
  $('ack').hidden=false;
  preview={home:selected.home,week:raw,generation:review.generation,previous,profileVersion:review.profiles.reduce((n,p)=>n+p.version,0)};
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
$('original').onchange=()=>{$('newRoles').hidden=$('original').checked;$('names').disabled=$('original').checked;};
$('create').onsubmit=task(async()=>{
  const original=$('original').checked;
  if(original&&!confirm('Give this login access to the existing personal menu and history? Use only for your own household.'))return;
  const members=original?['Jake','Laine']:newMembers.map(get=>get());
  const h=await request('homes',{surname:$('surname').value,members,original,key:$('key').value});
  $('create').reset();$('newRoles').replaceChildren();newMembers=[];$('newRoles').hidden=false;$('names').disabled=false;$('new').open=false;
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
