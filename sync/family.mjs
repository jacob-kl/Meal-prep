// Family menu quantities are prep estimates. No adult targets are passed on.
export const FamilyPlan=(()=>{
  const slots=['Breakfast','Morning snack','Lunch','Afternoon snack','Dinner','Evening snack'];
  const places={home:'Home',pack:'Pack to go',school:'School provides',care:'Daycare provides',away:'Away',skip:'Skip'};
  const styles={same:'Shared meal',apart:'Serve separately',side:'Familiar side',backup:'Simple alternative'};
  const taste={loved:'😋 Loved it',okay:'🙂 Okay',disliked:'🙁 Disliked',skipped:'Didn’t try'};
  const finish={left:'No',right:'Yes',more:'Yes, still hungry'};
  const reasons={unknown:'Not sure',full:'Already full',taste:'Disliked a food',texture:'Texture',other:'Other'};
  const tries={liked:'Liked it',declined:'Declined',none:'Not offered'};
  const roles={adult:'Adult',parent:'Parent or guardian',infant:'Under 2 · roster only',child:'Child · 2–12',teen:'Teen · 13–17'};
  const minor=m=>['child','teen','infant'].includes(m?.role);
  const eater=m=>minor(m)&&m.role!=='infant';
  const login=m=>!!m&&(!minor(m)||(m.role==='teen'&&m.login===true&&!m.locked));
  const family=a=>a?.some(minor);
  const check=(ok,msg)=>{if(!ok)throw Error(msg)};
  const day=86400000;
  const dateOk=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
  const txt=(v='',max=500)=>{check(typeof v==='string'&&v.length<=max,'Check the length of the text.');return v.trim()};
  const required=(v,max=500)=>{const s=txt(v,max);check(s,'Complete all required fields.');return s};
  const validId=id=>typeof id==='string'&&/^[a-z0-9][a-z0-9_-]{0,63}$/.test(id);
  const record=v=>v&&typeof v==='object'&&!Array.isArray(v);
  const option=(v,values)=>{check(typeof v==='string'&&Object.hasOwn(values,v),'Choose a listed option.');return v};
  const size=n=>{check([50,75,100,125,150].includes(n),'Use a portion from 50% to 150%.');return n};
  const label=m=>minor(m)?(m.role==='infant'?roles.infant:'Age '+m.age+' · '+(m.login?'Teen sign-in':'Parent-managed')):roles[m.role||'adult'];
  function classify(m,raw){
    const role=option(raw.role||'adult',roles);
    if(role==='adult')return m;
    if(['parent','infant'].includes(role))return {...m,role};
    const age=raw.age;
    check(Number.isInteger(age)&&age>=2&&age<=17&&(role==='teen')===(age>=13),'Check the child or teen age.');
    return {...m,role,age,login:role==='teen'&&raw.login===true};
  }
  function defaults(){
    const days=Array.from({length:14},()=>['home','skip','home','skip','home','skip']);
    return {likes:'',dislikes:'',notes:'',familiar:'',texture:'',seasoning:'',intolerances:'',allergyStatus:'unknown',allergies:'',rules:[],
      style:'same',retry:false,pause:'',size:100,days,anchor:'2026-12-28',alternate:false,exceptions:{}};
  }
  function profile(v){
    check(record(v),'Complete this profile.');
    const p=defaults();
    for(const k of ['likes','dislikes','notes','familiar','texture','seasoning','intolerances','pause'])p[k]=txt(v[k],1000);
    p.allergyStatus=option(v.allergyStatus,{unknown:1,none:1,listed:1});
    check(Array.isArray(v.rules)&&v.rules.length<=30,'Check allergy precautions.');
    p.rules=v.rules.map(r=>({food:required(r.food,80),rule:option(r.rule,{review:1,all:1,apart:1})}));
    check((p.allergyStatus==='listed')===!!p.rules.length,'List each allergen and its kitchen rule.');
    p.allergies=p.rules.map(r=>r.food).join(', ');
    p.style=option(v.style,styles);p.retry=v.retry===true;p.size=size(v.size);
    const row=a=>{check(Array.isArray(a)&&a.length===6,'Check every meal slot.');return a.map(s=>option(s,places))};
    check(Array.isArray(v.days)&&v.days.length===14&&dateOk(v.anchor)&&new Date(v.anchor).getUTCDay()===1,'Choose a Monday for week A.');
    p.days=v.days.map(row);p.anchor=v.anchor;p.alternate=v.alternate===true;
    check(record(v.exceptions)&&Object.keys(v.exceptions).length<=120,'Use up to 120 date exceptions.');
    for(const [d,a] of Object.entries(v.exceptions)){check(dateOk(d),'Check the exception date.');p.exceptions[d]=row(a)}
    return p;
  }
  function schedule(p,date){
    const days=p.alternate?14:7;
    const index=((Date.parse(date)-Date.parse(p.anchor))/day%days+days)%days;
    return p.exceptions[date]||p.days[index];
  }
  const norm=s=>s.normalize('NFKC').trim().toLowerCase();
  function safety(members,profiles){
    return members.map(m=>{
      const p=profiles.find(v=>v.member===m.id)||defaults();
      const rules=p.rules||p.allergies?.split(/[,;\n]/).filter(s=>s.trim()).map(food=>({food:food.trim(),rule:'all'}))||[];
      return [m.id,m.role||'adult',m.age||0,p.allergyStatus,rules,p.intolerances||''];
    });
  }
  // Tags supplement a human review. They cannot verify labels or kitchen conditions.
  function structure(input,plan,members,profiles){
    const hazards=[];
    for(const [id,,,status,rules,intolerances] of safety(members,profiles)){
      check(status!=='unknown'&&(status==='none'||rules.length),'Confirm allergies with every member before publishing a family menu.');
      for(const {food,rule} of rules){
        check(rule!=='review','Confirm kitchen precautions for '+food+'.');
        hazards.push({id,food:norm(food),rule});
      }
      if(intolerances)check(input.restrictionsReviewed===true,'Review intolerances and set restrictionsReviewed to true.');
    }
    const groceries=new Map();
    plan.groceries.forEach((g,i)=>{
      const source=input.groceries[i];
      g.unit=required(source.unit,24);
      check(Array.isArray(source.allergens)&&source.allergens.length<=50,'Include allergen tags for '+g.name);
      g.allergens=source.allergens.map(v=>required(v,80));groceries.set(g.id,g);
    });
    const conflicts=(g,h)=>g.allergens.some(tag=>norm(tag)===h.food)||norm(g.name).includes(h.food);
    const used=new Set(),maxTotals=new Map();
    plan.meals.forEach((m,i)=>{
      const row=input.meals[i];
      const numbers=(a,id)=>{
        check(record(a),'Include grocery quantities in each base and plate.');
        const items={};
        for(const [k,n] of Object.entries(a)){
          const g=groceries.get(k);
          check(g&&Number.isFinite(n)&&n>=0.01&&n<=99999,'Check ingredient ID and quantity · '+k);
          for(const h of hazards)if(conflicts(g,h)){
            check(h.rule==='apart'&&!id&&minor(members.find(person=>person.id===h.id)),'Excluded ingredient · '+g.name);
            check(row.separatePrep?.trim(),'Add separate preparation instructions for '+g.name);
          }
          used.add(k);items[k]=n;
        }
        return items;
      };
      check(validId(row.recipeKey),'Give each recipe a stable recipeKey.');
      m.recipeKey=row.recipeKey;
      check(slots.includes(m.slot),'Select a family meal slot.');
      m.base=numbers(row.base);
      m.separatePrep=txt(row.separatePrep,1000);
      check(Object.keys(m.portions).every(id=>members.some(x=>x.id===id&&!minor(x))),'Adult portions only. Put child servings in plates.');
      check(Object.keys(m.portions).length===row.servings,'Base servings must match adult portions.');
      check(!!Object.keys(m.base).length===!!row.servings,'Check adult base ingredients.');
      m.plates={};
      check(record(row.plates),'List the eligible child plates.');
      for(const [id,p] of Object.entries(row.plates)){
        check(eater(members.find(x=>x.id===id))&&record(p.options)&&Object.hasOwn(p.options,'same'),'Each child or teen needs a shared meal option.');
        const options={};
        for(const [style,v] of Object.entries(p.options)){
          option(style,styles);
          const items=numbers(v.items,id);
          check(Object.keys(items).length,'Provide ingredients for every supported plate.');
          options[style]={items,prep:required(v.prep,1200)};
        }
        const plate={options};
        if(p.offer){
          const {item,amount,prep}=p.offer;
          check(validId(item)&&!Object.values(options).some(o=>Object.hasOwn(o.items,item)),'Use a separate grocery ID for the optional taste.');
          numbers({[item]:amount},id);
          check(validId(p.offer.food),'Use a stable food ID for optional tastes.');
          plate.offer={item,food:p.offer.food,amount,prep:required(prep)};
        }
        m.plates[id]=plate;
      }
      check(row.servings||Object.keys(m.plates).length,'Give this meal at least one potential diner.');
      m.ingredients=[];
    });
    for(const meal of plan.meals){
      const plus=(k,n)=>maxTotals.set(k,(maxTotals.get(k)||0)+n);
      for(const [k,n] of Object.entries(meal.base))plus(k,n);
      for(const plate of Object.values(meal.plates)){
        const max=new Map();
        for(const variant of Object.values(plate.options))for(const [k,n] of Object.entries(variant.items))max.set(k,Math.max(n,max.get(k)||0));
        for(const [k,n] of max)plus(k,1.5*n);
        if(plate.offer)plus(plate.offer.item,plate.offer.amount);
      }
    }
    check([...maxTotals.values()].every(n=>n<=100000),'Split large shopping amounts into smaller groups.');
    check(used.size===groceries.size,'Remove unreferenced groceries or assign their quantities.');
    plan.family=true;plan.restrictionsReviewed=input.restrictionsReviewed===true;
    return plan;
  }
  const recId=(type,week,meal,child)=>[type,week,meal,child].join('/');
  const validChoice=(r,m,id)=>r&&m.recipeKey===r.recipeKey&&m.plates[id]?.options[r.style];
  function advice(history,start){
    const recent=history.filter(r=>r.taste!=='skipped'&&r.finish).slice(-3);
    const direction=r=>r.finish==='more'?1:r.finish==='left'&&r.reason==='full'&&r.taste!=='disliked'?-1:0;
    const last=recent.at(-1),move=last&&direction(last);
    if(!move||recent.filter(r=>r.size===last.size&&direction(r)===move).length<2)return last?.size??start;
    return Math.min(150,Math.max(50,last.size+25*move));
  }
  function retry(p,food,history,date){
    if(!p.retry||p.pause.split(/[,;\n]/).some(v=>norm(v)===norm(food)))return 'Paused by parent';
    const rows=history.filter(r=>r.food===food&&['liked','declined'].includes(r.offer)&&r.date<date).sort((a,b)=>a.date.localeCompare(b.date));
    const declines=rows.slice(rows.map(r=>r.offer).lastIndexOf('liked')+1);
    if(declines.length>=3)return 'Paused after three declines';
    if(!declines.length)return '';
    const d=new Date(declines.at(-1).date),n=d.getUTCDate();
    d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+6);
    d.setUTCDate(Math.min(n,new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate()));
    const next=d.toISOString().slice(0,10);
    return next>date?'Next offer from '+next:'';
  }
  const round=n=>Math.round(n*1000)/1000;
  const format=(n,g)=>round(n)+' '+g.unit;
  function resolve(week,state){
    if(!week?.family)return week;
    if(!state||week.approval!==state.approval)return null;
    const {profiles,records}=state;
    const byId=new Map(records.map(r=>[r.id,r]));
    const history=records.filter(r=>r.kind==='review').sort((a,b)=>a.date.localeCompare(b.date));
    const catalog=new Map(week.groceries.map(g=>[g.id,g]));
    const pretty=items=>Object.entries(items).map(([key,n])=>catalog.get(key).name+' · '+format(n,catalog.get(key)));
    const totals={},meals=[];
    for(const m of week.meals){
      const parts=[],items={...m.base},portions={...m.portions};
      for(const [id,plate] of Object.entries(m.plates)){
        const p=profiles.find(o=>o.member===id);
        if(!p)continue;
        const place=schedule(p,m.date)[slots.indexOf(m.slot)];
        if(!['home','pack'].includes(place))continue;
        const saved=byId.get(recId('portion',week.id,m.id,id));
        const review=byId.get(recId('review',week.id,m.id,id));
        const past=history.filter(r=>r.child===id&&r.date<m.date);
        const same=past.filter(r=>r.recipeKey===m.recipeKey);
        const suggested=advice(same,p.size);
        const choice=validChoice(saved,m,id)?saved:null;
        const style=choice?.style||(plate.options[p.style]?p.style:'same');
        const factor=choice?.size||suggested;
        const option=plate.options[style];
        const amounts=Object.fromEntries(Object.entries(option.items).map(([k,n])=>[k,round(n*factor/100)]));
        const blocked=plate.offer?retry(p,plate.offer.food,past,m.date):'';
        const offered=!!(plate.offer&&!blocked&&choice?.offer&&choice.food===plate.offer.food);
        if(offered)amounts[plate.offer.item]=plate.offer.amount;
        for(const [k,n] of Object.entries(amounts))items[k]=round((items[k]||0)+n);
        const serving=pretty(amounts).join(' · ');
        portions[id]={serving};
        const rating=validChoice(review,m,id)?review:null;
        const next=advice(rating?[...same,rating]:same,factor);
        parts.push({id,place,style,size:factor,serving,amounts,suggested,blocked,offered,plate,
          prep:option.prep+(offered?' '+plate.offer.prep:''),rating,next,previous:same.slice(-3),choice,
          choiceVersion:saved?.version||0,reviewVersion:review?.version||0});
      }
      if(!m.servings&&!parts.length)continue;
      for(const [k,n] of Object.entries(items))totals[k]=round((totals[k]||0)+n);
      const notes=parts.map(a=>(state.members.find(v=>v.id===a.id)?.name||a.id)+(a.place==='pack'?' · Pack to go':'')+' • '+a.serving+'. '+a.prep);
      const before=[m.separatePrep,...notes.map(text=>'Plan ahead · '+text)].filter(Boolean);
      const adapt=o=>({...o,steps:[...before,...o.steps],...(o.parallel?{parallel:adapt(o.parallel)}:{})});
      meals.push({...m,parts,portions,servings:m.servings+parts.length,ingredients:pretty(items),methods:m.methods.map(adapt)});
    }
    const groceries=week.groceries.filter(g=>totals[g.id]).map(g=>({...g,required:totals[g.id],amount:format(totals[g.id],g)}));
    check(groceries.every(g=>g.required<=100000),'Split large shopping amounts into smaller groups.');
    return {...week,meals,groceries,catalog};
  }
  return {slots,places,styles,taste,finish,reasons,tries,roles,minor,eater,login,family,check,option,txt,size,label,classify,
    defaults,profile,schedule,recId,advice,retry,resolve,format,safety,structure};
})();

export function showFamilyEditor(root,m,initial,onSave,teen=false){
  const F=FamilyPlan,p=F.profile(initial);
  const add=(el,tag,text='')=>{
    const n=document.createElement(tag);n.textContent=text;el.appendChild(n);return n;
  };
  const button=(el,text,fn)=>{const b=add(el,'button',text);b.type='button';b.onclick=fn;return b};
  function field(host,label,name,obj,key,choices,type='text'){
    const wrap=add(host,'label',label),input=add(wrap,choices?'select':'input');
    if(choices)for(const [value,text] of Object.entries(choices))input.add(new Option(text,value));
    else{input.type=type;input.maxLength=1000}
    if(name)input.name=name;
    if(type==='checkbox')input.checked=obj[key];else input.value=obj[key];
    input.oninput=()=>{obj[key]=type==='checkbox'?input.checked:key==='size'?Number(input.value):input.value;};
    return input;
  }
  root.replaceChildren();
  const f=add(root,'form');f.className='profile-fields young-editor';
  add(f,'p',F.label(m)+(m.role==='infant'?' · No meals or sign-in. Kitchen restrictions still apply.':' · Use prep estimates without adult diet or calorie targets.'));
  const section=name=>{const el=add(f,'details');add(el,'summary',name);return el};
  const entry=(el,k,label,choices,type)=>field(el,label,k,p,k,choices,type);
  if(F.eater(m)){
    const prefs=section('Tastes & familiar foods');prefs.open=true;
    for(const [k,v] of Object.entries({likes:'Likes',dislikes:'Dislikes',familiar:'Familiar foods',texture:'Texture preferences',seasoning:'Seasoning & spice',notes:'Notes'}))entry(prefs,k,v);
    if(!teen){
      entry(prefs,'style','Usual serving style',F.styles);
      entry(prefs,'size','Starting portion',Object.fromEntries([50,75,100,125,150].map(n=>[n,n+'%'])));
      entry(prefs,'retry','Allow optional tastes',null,'checkbox');
      entry(prefs,'pause','Pause these foods (comma separated)');
      add(prefs,'small','Optional tastes wait six months after a decline and pause after three declines. Never use them for allergens.');
    }
  }
  if(!teen){
    const box=section('Allergies & restrictions');box.open=p.allergyStatus!=='none';
    const status=entry(box,'allergyStatus','Allergy status',{unknown:'Needs review',none:'No known allergies',listed:'Allergens listed below'});
    add(box,'small','Use the household’s confirmed allergy plan. If unsure, pause for review. Check labels, equipment and cross-contact precautions.');
    const list=add(box,'div');
    function allergy(r){
      const row=add(list,'div');
      field(row,'Allergen','food',r,'food').maxLength=80;
      field(row,'Kitchen rule','rule',r,'rule',{review:'Pause for review',all:'Exclude from entire kitchen',apart:'Confirmed separate prep only'});
      button(row,'Remove allergen',()=>{p.rules.splice(p.rules.indexOf(r),1);row.remove();if(!p.rules.length)status.value=p.allergyStatus='unknown'});
    }
    p.rules.forEach(allergy);
    button(box,'Add allergen',()=>{status.value=p.allergyStatus='listed';const r={food:'',rule:'review'};p.rules.push(r);allergy(r)});
    entry(box,'intolerances','Intolerances & other restrictions');
    if(F.eater(m)){
      const cal=section('Meal schedule');
      add(cal,'p','Only Home and Pack to go count toward prep and groceries.');
      const alt=entry(cal,'alternate','Alternate weeks',null,'checkbox');
      const anchor=entry(cal,'anchor','Monday of week A',null,'date');
      const days=add(cal,'div');
      function row(el,label,data){
        const d=add(el,'details');add(d,'summary',label);
        F.slots.forEach((slot,i)=>field(d,slot,'',data,i,F.places));
        return d;
      }
      function draw(){
        anchor.parentElement.hidden=!p.alternate;days.replaceChildren();
        p.days.slice(0,p.alternate?14:7).forEach((data,i)=>row(days,(p.alternate?i>6?'B · ':'A · ':'')+['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'][i%7],data));
      }
      alt.onchange=draw;draw();
      const ex=add(cal,'div');
      function exception(date){
        const d=row(ex,date,p.exceptions[date]);
        button(d,'Remove exception',()=>{delete p.exceptions[date];d.remove()});return d;
      }
      Object.keys(p.exceptions).sort().forEach(exception);
      const input=field(cal,'One-time change','exception',{date:''},'date',null,'date');
      button(cal,'Add date',()=>{
        const date=input.value;
        if(!date||p.exceptions[date]||!anchor.value)return;
        p.exceptions[date]=F.schedule(p,date).slice();exception(date).open=true;input.value='';
      });
    }
  }
  const save=add(f,'button','Save profile');save.type='submit';save.className='shire-button selected';
  const msg=add(f,'p');msg.setAttribute('role','status');
  let version=initial.version;
  f.onsubmit=async e=>{
    e.preventDefault();save.disabled=true;
    try{const result=await onSave(F.profile(p),version);version=result.version;msg.textContent='Profile saved.'}
    catch(err){msg.textContent=err.message}
    finally{save.disabled=false}
  };
}
