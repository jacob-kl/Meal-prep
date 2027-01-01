// Family menu quantities are prep estimates. No adult targets are passed on.
export const FamilyPlan=(()=>{
  const slots=['Breakfast','Morning snack','Lunch','Afternoon snack','Dinner','Evening snack'];
  const places={home:'Home',pack:'Pack to go',school:'School provides',care:'Daycare provides',away:'Away',skip:'Skip'};
  const adultPlaces={home:'Home · shared meal',pack:'Pack to go · shared meal',prep:'Meal prep · separate batch',
    away:'Away',skip:'Skip · no meal',school:'School provides',care:'Daycare provides'};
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
    return Object.assign(p,cleanSchedule(v,false));
  }
  // Preserve every scheduled adult serving, including existing snacks, until edited.
  function cleanSchedule(v,adult=true){
    if(v===undefined&&adult)return {days:Array.from({length:14},()=>slots.map(()=>'home')),
      anchor:'2026-12-28',alternate:false,exceptions:{}};
    check(record(v),'Check the meal schedule.');
    const p={exceptions:{}};
    const row=a=>{check(Array.isArray(a)&&a.length===6,'Check every meal slot.');return a.map(s=>option(s,adult?adultPlaces:places))};
    check(Array.isArray(v.days)&&v.days.length===14&&dateOk(v.anchor)&&new Date(v.anchor).getUTCDay()===1,'Choose a Monday for week A.');
    p.days=v.days.map(row);p.anchor=v.anchor;p.alternate=v.alternate===true;
    check(record(v.exceptions)&&Object.keys(v.exceptions).length<=120,'Use up to 120 date exceptions.');
    for(const [d,a] of Object.entries(v.exceptions)){check(dateOk(d),'Check the exception date.');p.exceptions[d]=row(a)}
    return p;
  }
  // The desktop planner can copy the visible, unsaved choices without exposing profile fields.
  const editors=new WeakMap();
  function weekEditor(panel){return editors.get(panel)}
  function editSchedule(cal,p,adult=true){
    const {add,button,field}=mealEditorTools(),options=adult?adultPlaces:places;
    cal.classList.add('meal-schedule');
    add(cal,'small',adult?
      'Home and Pack to go use the shared recipe. Meal prep makes a separate batch for the selected days. All other choices leave out that serving.':
      'Only Home and Pack to go count toward prep and groceries.');
    const alt=field(cal,'Alternate weeks','alternate',p,'alternate',null,'checkbox');
    const anchor=field(cal,'Monday of week A','anchor',p,'anchor',null,'date');
    const quick=add(cal,'details');add(quick,'summary','Set Monday to Friday');
    const pick={slot:'2',place:adult?'prep':'pack',week:'0'};
    const which=field(quick,'Week','',pick,'week',{0:'Week A',7:'Week B'});
    field(quick,'Meal','',pick,'slot',Object.fromEntries(slots.map((s,i)=>[i,s])));
    field(quick,'Plan','',pick,'place',options);
    button(quick,'Apply to weekdays',()=>{
      const start=p.alternate?Number(pick.week):0;
      for(let i=start;i<start+5;i++)p.days[i][pick.slot]=pick.place;
      draw();quick.open=false;
    });
    const days=add(cal,'div');
    const dayNames=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
    const weekName=i=>'Week '+(i<7?'A':'B');
    const setters=[];
    function copyDay(source,host,notice){
      const day=dayNames[source%7]+(p.alternate?' · '+weekName(source):'');
      const dialog=add(host,'dialog');
      dialog.className='copy-days';
      dialog.setAttribute('aria-label','Copy '+day);
      dialog.onclose=e=>{e.stopPropagation();dialog.remove()};
      dialog.oninput=e=>e.stopPropagation();
      add(dialog,'h3','Copy '+day);
      add(dialog,'p','Replace all six meal and snack choices on the days you select. You can edit each day afterward.');
      const groups=add(dialog,'div'),targets=[];
      groups.className='copy-targets';
      for(let start=0;start<(p.alternate?14:7);start+=7){
        const section=add(groups,'div'),bar=add(section,'div'),group=add(section,'div');
        bar.className='copy-bar';group.className='copy-grid';
        const label=p.alternate?weekName(start):'Copy to';
        add(bar,'b',label);
        section.setAttribute('role','group');section.setAttribute('aria-label',label);
        const checks=[];
        button(bar,'Select weekdays',()=>{
          for(const {i,check} of checks)if(i%7<5)check.checked=true;
          update();
        });
        button(bar,'Clear',()=>{
          for(const {check} of checks)check.checked=false;
          update();
        });
        for(let i=start;i<start+7;i++){
          if(i===source)continue;
          const line=add(group,'label'),check=add(line,'input');
          check.type='checkbox';check.onchange=update;
          add(line,'span',dayNames[i%7]);
          checks.push({i,check});
        }
        targets.push(...checks);
      }
      if(Object.keys(p.exceptions).length)add(dialog,'small','One-time date changes will stay in place.');
      const actions=add(dialog,'div');
      actions.className='copy-actions';
      const count=add(actions,'span');count.setAttribute('aria-live','polite');
      button(actions,'Cancel',()=>dialog.close());
      const confirm=button(actions,'Confirm',()=>{
        const picked=targets.filter(t=>t.check.checked);
        if(!picked.length)return;
        // Update the existing controls and their independent arrays, preserving open rows.
        for(const {i} of picked)setters[i](p.days[source]);
        notice.textContent='Copied to '+picked.length+(picked.length===1?' day.':' days.')+' Save profile to apply.';
        dialog.close();
      });
      confirm.className='primary shire-button selected';
      function update(){
        const n=targets.filter(t=>t.check.checked).length;
        count.textContent=n+' selected';confirm.disabled=!n;
      }
      update();dialog.showModal();
    }
    function row(el,label,data,index){
      const d=add(el,'details'),title=add(d,'summary');
      const describe=()=>{
        title.textContent=label;
        const changes=slots.map((slot,i)=>data[i]===(adult||i%2===0?'home':'skip')?'':slot+' · '+options[data[i]].split(' · ')[0]).filter(Boolean);
        if(changes.length)add(title,'small',changes.join(' / '));
      };
      const fields=slots.map((slot,i)=>field(d,slot,'',data,i,options));
      fields.forEach(control=>control.onchange=describe);
      if(index!==undefined){
        const bar=add(d,'div');bar.className='copy-day';
        button(bar,'Copy day',()=>copyDay(index,d,notice));
        const notice=add(bar,'span');notice.setAttribute('aria-live','polite');
        setters[index]=values=>{
          fields.forEach((control,i)=>{control.value=data[i]=values[i];});
          notice.textContent='';
          describe();
        };
      }
      describe();return d;
    }
    function draw(){
      anchor.parentElement.hidden=which.parentElement.hidden=!p.alternate;
      days.replaceChildren();setters.length=0;
      p.days.slice(0,p.alternate?14:7).forEach((data,i)=>row(days,(p.alternate?i>6?'B · ':'A · ':'')+dayNames[i%7],data,i));
    }
    alt.onchange=draw;draw();
    editors.set(cal,{
      get alternate(){return p.alternate},
      read(week){
        check(week===0||week===1&&p.alternate,'Choose an active week.');
        return p.days.slice(week*7,week*7+7).map(row=>row.slice());
      },
      apply(week,rows){
        check(week===0||week===1&&p.alternate,'Choose an active week.');
        check(rows.length===7&&rows.every(row=>row.length===slots.length&&row.every(v=>Object.hasOwn(options,v))),
          'These meal choices are unavailable for this member.');
        rows.forEach((row,i)=>setters[week*7+i](row));
      }
    });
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
      p.exceptions[date]=schedule(p,date).slice();exception(date).open=true;input.value='';
    });
    add(cal,'small','Date changes override the weekly plan. Save your profile to apply changes.');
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
      if(source.buyAs!==undefined){
        const pack=source.buyAs;
        check(g.unit==='g'&&record(pack)&&Number.isFinite(pack.grams)&&pack.grams>=.1&&pack.grams<=10000,'Check the package conversion.');
        g.buyAs={grams:pack.grams,unit:required(pack.unit,25)};
      }
      check(Array.isArray(source.allergens)&&source.allergens.length<=50,'Include allergen tags for '+g.name);
      g.allergens=source.allergens.map(v=>required(v,80));groceries.set(g.id,g);
    });
    const conflicts=(g,h)=>g.allergens.some(tag=>norm(tag)===h.food)||norm(g.name).includes(h.food);
    const used=new Set(),maxTotals=new Map();
    const recipes=[...plan.meals,...(plan.mealPrep||[])],assigned=new Set();
    const originals=[...input.meals,...(input.mealPrep||[])];
    recipes.forEach((m,i)=>{
      const row=originals[i];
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
      const adultIds=Object.keys(m.portions);
      if(i>=plan.meals.length){
        check(adultIds.length&&record(row.plates)&&!Object.keys(row.plates).length,'Meal prep needs adult portions only.');
        for(const id of adultIds){
          const key=id+'/'+m.slot;
          check(!assigned.has(key),'Choose one weekly prep recipe per adult and meal slot.');
          assigned.add(key);
        }
      }
      if(i>=plan.meals.length||adultIds.some(id=>row.portions[id].items!==undefined)){
        const totals=new Map();
        for(const id of adultIds){
          const split=row.portions[id].items;
          check(record(split)&&Object.keys(split).length,'Give every adult their share of the ingredients.');
          for(const [key,n] of Object.entries(split)){
            check(Object.hasOwn(m.base,key)&&Number.isFinite(n)&&n>0,'Check adult ingredient shares.');
            totals.set(key,(totals.get(key)||0)+n);
          }
          m.portions[id].items={...split};
        }
        check(Object.entries(m.base).every(([key,n])=>Math.abs((totals.get(key)||0)-n)<1e-6),'Adult ingredient shares must add up to the batch.');
      }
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
    for(const meal of recipes){
      const plus=(k,n)=>maxTotals.set(k,(maxTotals.get(k)||0)+n);
      for(const [k,n] of Object.entries(meal.base))plus(k,n*(plan.mealPrep?.includes(meal)?7:1));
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
  // Coverage stays in the unit used by the saved purchase. Never infer
  // volume from a weight (even if the ingredient happens to be a liquid).
  function shoppingAmount(n,g){
    const metric=format(n,g),unit=g.unit.trim().toLowerCase();
    const scale=({g:1,gram:1,grams:1,kg:1000,kilogram:1000,kilograms:1000})[unit];
    const liquid=({ml:1,milliliter:1,milliliters:1,l:1000,liter:1000,liters:1000})[unit];
    if(!(scale>0||liquid>0))return metric;
    const value=scale?n*scale/453.59237:n*liquid/29.5735295625;
    const shown=value>0&&value<.005?'<0.01':Number(value.toFixed(2));
    const measured=shown+(scale?' lb':' fl oz')+' · '+metric;
    if(g.unit!=='g'||!g.buyAs)return measured;
    const {grams,unit:each}=g.buyAs;
    const count=n/grams;
    if(each==='fl oz')return '≈ '+(count<.005?'<0.01':Number(count.toFixed(2)))+' fl oz · '+metric;
    const pieces=Math.ceil(count);
    return pieces+' '+(pieces===1?each.replace(/s$/,''):each)+' · '+measured;
  }
  // A short scale for comparing like foods. A scoop is a relative serving,
  // never a conversion from raw weights to cooked cups.
  function scoops(ratio){
    if(!ratio)return '—';
    if(ratio<.10)return 'A little';
    const sizes=[[1,'1'],[.875,'⅞'],[.8,'⅘'],[.75,'¾'],[2/3,'⅔'],[.6,'⅗'],[.5,'½'],[.4,'⅖'],[1/3,'⅓'],[.25,'¼'],[.2,'⅕'],[1/6,'⅙'],[.125,'⅛']];
    return sizes.reduce((a,b)=>Math.abs(b[0]-ratio)<Math.abs(a[0]-ratio)?b:a)[1]+' scoop';
  }
  function equalShares(m){
    const ids=Object.keys(m.portions);
    return ids.length<=1||ids.every(id=>/^(?:one equal share\b|half (?:of )?the adult batch\b)/i.test(m.portions[id].serving));
  }
  function servingRows(m,parts,items,catalog,members){
    const adults=Object.keys(m.portions),name=id=>members.find(v=>v.id===id)?.name||id;
    const separate=adults.every(id=>m.portions[id].items);
    const equal=equalShares(m);
    return Object.entries(items).map(([key,total])=>{
      const g=catalog.get(key),base=m.base[key]||0;
      // Older menus can give only a combined adult amount. Do not guess
      // a split for different adult servings or divide by a child's weight.
      const rows=separate||equal?adults.map(id=>({id,name:name(id),packed:m.portions[id].place==='pack',n:separate?m.portions[id].items[key]||0:base/adults.length})):
        [{id:'adult-batch',name:adults.map(name).join(' + ')+' together',n:base}];
      for(const p of parts)rows.push({id:p.id,name:name(p.id),n:p.amounts[key]||0,packed:p.place==='pack'});
      const largest=Math.max(...rows.map(r=>r.n));
      const shares=rows.map(r=>({...r,amount:r.n?format(r.n,g):'None',ratio:r.n/largest,
        scoop:scoops(r.n/largest),percent:100*r.n/total}));
      return {key,name:g.name,amount:format(total,g),total,unit:g.unit,shares};
    });
  }
  function guideGroup(rows){
    // Compare ratios WITHIN each food, excluding sauces and optional tastes
    // with a different set of diners. Never add unlike units or dry and wet weights.
    const eligible=rows.filter(r=>r.shares.filter(s=>s.n).length>=2);
    const scores=eligible.map(r=>({
      row:r,count:r.shares.filter(s=>s.n).length,
      similar:eligible.filter(t=>t.shares.every((s,i)=>!!s.n===!!r.shares[i].n&&Math.abs(s.ratio-r.shares[i].ratio)<=.06))
    }));
    scores.sort((a,b)=>b.count-a.count||b.similar.length-a.similar.length);
    return scores[0]?.similar.map(r=>r.key)||[];
  }
  // Retire the old template's generic scale reminder only. Never rewrite
  // a specific amount, a safety instruction, or the separate-prep field.
  function servingText(s){
    return s.replace('Half the adult batch. Weigh the individual plates before combining the rest.','Half the adult batch.')
      .replace(/^Weigh separate servings first\. /,'Set aside separate servings before mixing. ')
      .replace('Weigh the beaten egg into the planned portions.','Set aside the plain egg before adding anything else.')
      .replace('Weigh the egg and milk for separate servings before making the dip.','Reserve the plain egg and milk before making the dip.');
  }
  function resolve(week,state){
    if(!week?.family)return week;
    if(!state||week.approval!==state.approval)return null;
    const {profiles,records}=state;
    const byId=new Map(records.map(r=>[r.id,r]));
    const history=records.filter(r=>r.kind==='review').sort((a,b)=>a.date.localeCompare(b.date));
    const catalog=new Map(week.groceries.map(g=>[g.id,/^avocado flesh$/i.test(g.name)?{...g,name:'Avocado'}:g]));
    const pretty=items=>Object.entries(items).map(([key,n])=>catalog.get(key).name+' · '+format(n,catalog.get(key)));
    const totals={},meals=[],batches=[],notices=[];
    const name=id=>state.members.find(person=>person.id===id)?.name||id;
    const calendars=new Map(profiles.filter(p=>p.mealSchedule).map(p=>[p.member,p.mealSchedule]));
    for(const [id,p] of Object.entries(state.schedules||{}))calendars.set(id,p);
    const placeFor=(id,date,slot)=>calendars.has(id)?schedule(calendars.get(id),date)[slots.indexOf(slot)]:'home';
    const addItems=(target,items,times=1)=>{
      for(const [k,n] of Object.entries(items))target[k]=round((target[k]||0)+n*times);
    };
    const dated=week.meals[0]?.date||week.mealPrep?.[0]?.date;
    const monday=Date.parse(dated)-(new Date(dated).getUTCDay()+6)%7*day;
    const dates=week.dates||Array.from({length:7},(_,i)=>new Date(monday+i*day).toISOString().slice(0,10));
    for(const m of week.meals){
      const parts=[],items={},portions={},adultIds=Object.keys(m.portions);
      const present=adultIds.filter(id=>['home','pack'].includes(placeFor(id,m.date,m.slot)));
      const reduced=present.length<adultIds.length;
      if(reduced&&present.length&&!equalShares(m)&&!present.every(id=>m.portions[id].items)){
        notices.push(m.name+' · The planner needs individual ingredient amounts to adjust this recipe. Totals still include the whole adult batch.');
        present.splice(0,present.length,...adultIds);
      }
      if(present.length===adultIds.length)Object.assign(items,m.base);
      for(const id of present){
        const p=m.portions[id],place=placeFor(id,m.date,m.slot);
        if(present.length!==adultIds.length){
          if(p.items)addItems(items,p.items);
          else if(id===present[0])addItems(items,m.base,present.length/adultIds.length);
        }
        const serving=servingText(p.serving);
        portions[id]={...p,place,serving:reduced&&/^(Half the adult batch|One equal share)/i.test(serving)?
          'Use the share beside your name.':serving};
      }
      const base={...items};
      const packed=present.filter(id=>portions[id].place==='pack').map(name);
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
        const serving=pretty(amounts).join('\n');
        portions[id]={serving};
        const rating=validChoice(review,m,id)?review:null;
        const next=advice(rating?[...same,rating]:same,factor);
        parts.push({id,place,style,size:factor,serving,amounts,suggested,blocked,offered,plate,
          prep:option.prep+(offered?' '+plate.offer.prep:''),rating,next,previous:same.slice(-3),choice,
          choiceVersion:saved?.version||0,reviewVersion:review?.version||0});
      }
      if(!present.length&&!parts.length)continue;
      for(const [k,n] of Object.entries(items))totals[k]=round((totals[k]||0)+n);
      const notes=parts.map(a=>(state.members.find(v=>v.id===a.id)?.name||a.id)+(a.place==='pack'?' · Pack to go':'')+'\n'+a.serving+'\n'+a.prep);
      const before=[m.separatePrep,...notes.map(text=>'Plan ahead · '+text)].filter(Boolean);
      const rows=servingRows({...m,base,portions:Object.fromEntries(present.map(id=>[id,portions[id]]))},parts,items,catalog,state.members);
      const prep=parts.map(a=>({id:a.id,name:state.members.find(v=>v.id===a.id)?.name||a.id,pack:a.place==='pack',text:a.prep}));
      const plating={rows,guide:guideGroup(rows),prep,offset:m.separatePrep?1:0};
      const adapt=o=>({...o,steps:[...before,...o.steps.map(servingText)],...(o.parallel?{parallel:adapt(o.parallel)}:{})});
      const serve=(reduced?m.serve.replace(/Divide the adult batch equally between [^.]+\.|Divide the adult stir-fry equally\./,'Follow the serving guide for the people listed.'):m.serve)
        +(packed.length?' Pack to go for '+packed.join(', ')+'.':'');
      meals.push({...m,base,parts,portions,plating,packed,serve,advancePrep:servingText(m.advancePrep||''),servings:present.length+parts.length,ingredients:pretty(items),methods:m.methods.map(adapt)});
    }
    // Each selected date contributes exactly one container to the weekly batch.
    // Day cards reference the batch, so shopping never counts the same food twice.
    const requests=new Map();
    for(const [id,calendar] of calendars){
      for(const date of dates)schedule(calendar,date).forEach((where,i)=>{
        if(where!=='prep')return;
        const slot=slots[i],key=id+'/'+slot;
        if(!requests.has(key))requests.set(key,{id,slot,dates:[]});
        requests.get(key).dates.push(date);
      });
    }
    for(const m of week.mealPrep||[]){
      const base={},portions={},boxes=[];
      for(const [id,p] of Object.entries(m.portions)){
        const key=id+'/'+m.slot,order=requests.get(key);
        if(!order)continue;
        requests.delete(key);
        const items={};
        addItems(items,p.items,order.dates.length);addItems(base,items);
        portions[id]={serving:order.dates.length+' × '+p.serving,items,place:'pack'};
        boxes.push({...order,name:name(id)});
      }
      if(!boxes.length)continue;
      addItems(totals,base);
      const rows=servingRows({base,portions},[],base,catalog,state.members);
      const packing=boxes.map(b=>b.name+' · '+b.dates.length+' × '+m.slot.toLowerCase()+' · '+b.dates.map(d=>['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][new Date(d).getUTCDay()]).join(', '));
      const batch={...m,base,portions,boxes,packing,ingredients:pretty(base),servings:boxes.reduce((n,b)=>n+b.dates.length,0),
        serve:[...packing,m.serve].join('\n'),plating:{rows,guide:guideGroup(rows),prep:[],offset:m.separatePrep?1:0}};
      if(m.separatePrep){
        const adapt=o=>({...o,steps:[m.separatePrep,...o.steps],...(o.parallel?{parallel:adapt(o.parallel)}:{})});
        batch.methods=m.methods.map(adapt);
      }
      batches.push(batch);
      for(const date of dates){
        const today=boxes.filter(b=>b.dates.includes(date));
        if(today.length)meals.push({id:m.id,date,name:m.name,slot:m.slot,batch,servings:today.length,
          portions:Object.fromEntries(today.map(b=>[b.id,m.portions[b.id]])),forNames:today.map(b=>b.name)});
      }
    }
    for(const order of requests.values())notices.push(name(order.id)+' · '+order.slot+' · '+
      order.dates.map(d=>['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][new Date(d).getUTCDay()]).join(', ')+
      ' · Ask the planner for a meal prep recipe. These days have no shared portion or prep groceries yet.');
    if(batches.length)meals.sort((a,b)=>a.date.localeCompare(b.date)||slots.indexOf(a.slot)-slots.indexOf(b.slot));
    const groceries=[...catalog.values()].filter(g=>totals[g.id]).map(g=>({...g,required:totals[g.id],amount:format(totals[g.id],g)}));
    check(groceries.every(g=>g.required<=100000),'Split large shopping amounts into smaller groups.');
    return {...week,dates,meals,batches,notices,groceries,catalog};
  }
  return {slots,places,styles,taste,finish,reasons,tries,roles,minor,eater,login,family,check,option,txt,size,label,classify,
    defaults,profile,schedule,cleanSchedule,editSchedule,weekEditor,adultPlaces,recId,advice,retry,resolve,format,shoppingAmount,safety,structure};
})();

function mealEditorTools(){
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
  return {add,button,field};
}

export function showFamilyEditor(root,m,initial,onSave,teen=false){
  const F=FamilyPlan,p=F.profile(initial);
  const {add,button,field}=mealEditorTools();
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
    if(F.eater(m))F.editSchedule(section('Meal schedule'),p,false);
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
