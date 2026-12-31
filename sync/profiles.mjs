// One calculator for the Android screen, computer planner, and server checks.
// Presets are adjustable planning examples. Diet names also guide food selection.
export const splits={
  Standard:[20,50,30],Keto:[20,5,75],DASH:[18,55,27],Vegan:[20,55,25],
  Mediterranean:[20,45,35],Vegetarian:[20,50,30],Pescatarian:[20,45,35],
  'High protein':[30,40,30],'Low carb':[25,25,50],Custom:[20,50,30]
};
export function profileDefaults(){
  return {diet:'Standard',calories:2000,macroMode:'percent',carbBasis:'total',fiber:null,split:[20,50,30],mode:'default',likes:'',dislikes:'',allergies:'',allergyStatus:'unknown',notes:''};
}
export function grams(kcal,split){
  return split.map((p,i)=>Math.round(kcal*p/(i===2?900:400)));
}
export function maintenance({age,sex,kg,cm,activity}){
  if(!Number.isInteger(age)||age<18||age>100||!['female','male'].includes(sex)||
     !Number.isFinite(kg)||kg<30||kg>400||!Number.isFinite(cm)||cm<100||cm>250||
     ![1.2,1.375,1.55,1.725,1.9].includes(activity))throw Error('Check the adult age, measurements and activity.');
  const result=Math.round((10*kg+6.25*cm-5*age+(sex==='male'?5:-161))*activity);
  if(result<1200||result>9000)throw Error('Check measurements or enter a professional target.');
  return result;
}
// Grams remain authoritative in exact mode. Rounded percentages are for display
// and older clients only. Distribute rounding so the three shares sum to 100.
export function macroEnergy(values){
  return Math.round((4*values[0]+4*values[1]+9*values[2])*10)/10;
}
export function macroSplit(values){
  const kcal=macroEnergy(values);
  const shares=values.map((g,i)=>g*(i===2?9:4)*100/kcal);
  const result=shares.map(Math.floor);
  const order=[0,1,2].sort((a,b)=>(shares[b]-result[b])-(shares[a]-result[a]));
  const remaining=100-result.reduce((a,b)=>a+b,0);
  for(let i=0;i<remaining;i++)result[order[i]]++;
  return result;
}
export function macroText(profile){
  const [protein,carbs,fat]=profile.grams;
  return protein+' g protein · '+carbs+' g '+(profile.carbBasis==='net'?'net':'total')+' carbs · '+fat+' g fat'+
    (profile.fiber==null?'':' · '+profile.fiber+' g fiber');
}
export function portionCarbs(portion,basis){
  const total=portion?.carbs;
  if(!Number.isFinite(total))return null;
  if(basis!=='net')return total;
  // A missing fiber measurement is different from a recorded zero.
  if(!Number.isFinite(portion.fiber)||portion.fiber>total)return null;
  return Math.round((total-portion.fiber)*1000)/1000;
}
const validGrams=n=>Number.isFinite(n)&&n>=0&&n<=2500&&Math.round(n*10)/10===n;
export function cleanProfile(v){
  const check=(ok,msg)=>{if(!ok)throw Error(msg);};
  check(typeof v?.diet==='string'&&Object.hasOwn(splits,v.diet),'Choose a diet.');
  check(['default','manual','estimated'].includes(v.mode),'Choose how to set your calories.');
  check(Number.isInteger(v.calories)&&v.calories>=1200&&v.calories<=9000,'Check your calorie target (1,200–9,000).');
  check(v.mode!=='default'||v.calories===2000,'Default calories must be 2,000.');
  const {macroMode='percent',carbBasis='total',fiber=null}=v;
  check(['percent','grams'].includes(macroMode),'Choose grams or percentages.');
  check(['net','total'].includes(carbBasis),'Choose total or net carbs.');
  check(fiber===null||validGrams(fiber),'Enter fiber in grams, with up to one decimal place.');
  const p={diet:v.diet,mode:v.mode,calories:v.calories,macroMode,carbBasis,fiber};
  if(macroMode==='grams'){
    check(Array.isArray(v.grams)&&v.grams.length===3&&v.grams.every(validGrams)&&
      v.grams[0]>0&&v.grams[2]>0,'Enter all three gram targets with up to one decimal place. Protein and fat must be positive.');
    p.grams=[...v.grams];
    p.split=macroSplit(p.grams);
  }else{
    check(Array.isArray(v.split)&&v.split.length===3&&v.split.every(n=>Number.isInteger(n)&&n>=0&&n<=100)&&
      v.split[0]>0&&v.split[2]>0&&v.split.reduce((a,b)=>a+b,0)===100,'Set whole percentages totaling 100, including some protein and fat.');
    p.split=[...v.split];
    p.grams=grams(v.calories,p.split);
  }
  for(const k of ['likes','dislikes','allergies','notes']){
    check(typeof v[k]==='string'&&v[k].length<=1000,'Use up to 1,000 characters per field.');
    p[k]=v[k].trim();
  }
  check(['unknown','none','listed'].includes(v.allergyStatus),'Choose an allergy status.');
  check((v.allergyStatus==='listed')===!!p.allergies,'List allergies separately or check the allergy status.');
  p.allergyStatus=v.allergyStatus;
  return p;
}
export function showProfileEditor(root,initial,save,F,measured=true){
  const form=document.createElement('form');
  form.className='profile-fields';form.autocomplete='off';
  form.innerHTML=`
    <small>Diet, daily targets and food preferences are shared with the household and planner. Measurements stay in this form and are discarded when you close it.</small>
    <details open><summary>Diet &amp; macros</summary>
      <label>Diet<select name="diet"></select></label>
      <label>Calorie target<select name="mode">
        <option value="default">Skip calculator · 2,000 kcal</option>
        <option value="estimated">Estimate adult maintenance</option>
        <option value="manual">Enter my target</option>
      </select></label>
      <div class="estimate" hidden>
        <small>Adult estimate only. For children, pregnancy, nursing or a medical diet, use a care professional’s targets.</small>
        <div class="pair"><label>Age<input name="age" type="number" inputmode="numeric"></label>
        <label>Sex for equation<select name="sex"><option value="">Choose</option><option value="female">Female</option><option value="male">Male</option></select></label></div>
        <label>Units<select name="units"><option value="us">Pounds &amp; inches</option><option value="metric">Kilograms &amp; centimeters</option></select></label>
        <div class="pair"><label><span id="weight-label">Weight (lb)</span><input name="weight" type="number" step="any" inputmode="decimal"></label>
        <label><span id="height-label">Height (in)</span><input name="height" type="number" step="any" inputmode="decimal"></label></div>
        <label>Activity<select name="activity">
          <option value="">Choose</option><option value="1.2">Sedentary</option><option value="1.375">Light</option>
          <option value="1.55">Moderate</option><option value="1.725">Very active</option><option value="1.9">Extremely active</option>
        </select></label>
        <button type="button" class="shire-button estimate-btn">Estimate maintenance</button>
        <small>Uses Mifflin–St Jeor with an approximate activity multiplier. Only the result is saved.</small>
      </div>
      <label>Daily calories<input type="number" name="calories" inputmode="numeric"></label>
      <small>2,000 kcal is a general reference. Diet presets suggest a split in percentage mode. Exact grams stay fixed when calories change.</small>
      <label>Macro targets<select name="macroMode">
        <option value="percent">Percentages</option><option value="grams">Exact grams</option>
      </select></label>
      <label>Count carbohydrates as<select name="carbBasis">
        <option value="total">Total carbs</option><option value="net">Net carbs</option>
      </select></label>
      <div class="pair macro-inputs">
        <label><span>Protein</span><input type="number" name="protein"></label>
        <label><span>Carbs</span><input type="number" name="carbs"></label>
        <label><span>Fat</span><input type="number" name="fat"></label>
      </div>
      <label>Fiber target (g, optional)<input type="number" step="0.1" min="0" inputmode="decimal" name="fiber" placeholder="No target"></label>
      <output aria-live="polite"></output>
      <small class="carb-note"></small>
      <small>Diet labels guide recipe choices. The calculator does not verify ingredients, sodium limits or suitability.</small>
    </details>
    <details><summary>Food preferences &amp; allergies</summary>
      <label>Foods I like<textarea name="likes" maxlength="1000"></textarea></label>
      <label>Foods I dislike<textarea name="dislikes" maxlength="1000"></textarea></label>
      <label>Food allergies<select name="allergyStatus">
        <option value="unknown">Not reviewed yet</option><option value="none">No known food allergies</option><option value="listed">I have food allergies</option>
      </select></label>
      <label>Allergens and cross-contact precautions<textarea name="allergies" maxlength="1000"></textarea></label>
      <label>Intolerances, other restrictions or requests<textarea name="notes" maxlength="1000"></textarea></label>
      <small>Tell your planner directly about new allergies. Check existing meals and labels before cooking. Saving here does not change an already published menu.</small>
    </details>
    <button type="submit" class="shire-button selected primary">Save profile</button>
    <p role="status"></p>`;
  root.replaceChildren(form);
  const mealSchedule=F?.cleanSchedule?.(initial.mealSchedule);
  if(mealSchedule){
    const panel=document.createElement('details');
    panel.innerHTML='<summary>Meal schedule</summary>';
    if(!measured){
      const hint=document.createElement('small');
      hint.textContent='Your planner can use this schedule for your next menu. Fixed menus keep their original portions and grocery lists.';
      panel.append(hint);
    }
    F.editSchedule(panel,mealSchedule);
    form.insertBefore(panel,form.querySelector('[type=submit]'));
  }
  const get=k=>form.elements.namedItem(k),msg=form.querySelector('[role="status"]');
  const names=['protein','carbs','fat'],notice=t=>{msg.textContent=t;};
  for(const diet of Object.keys(splits))get('diet').add(new Option(diet,diet));
  let estimated=initial.mode==='estimated'?initial.calories:null,version=initial.version;
  let currentMode,previous=null;
  const values=()=>names.map(n=>get(n).valueAsNumber);
  function setMacros(mode,arr){
    currentMode=mode;
    get('macroMode').value=mode;
    const exact=mode==='grams';
    names.forEach((name,i)=>{
      const input=get(name);
      input.step=exact?'0.1':'1';
      input.inputMode=exact?'decimal':'numeric';
      input.min='0';input.max=exact?'2500':'100';
      input.parentElement.querySelector('span').textContent=['Protein','Carbs','Fat'][i]+(exact?' (g)':' %');
      input.value=Number.isFinite(arr[i])?arr[i]:'';
    });
  }
  function read(){
    const p=profileDefaults();
    for(const k of ['diet','mode','likes','dislikes','allergies','allergyStatus','notes','carbBasis'])p[k]=get(k).value;
    p.calories=get('calories').valueAsNumber;
    p.macroMode=currentMode;
    p.fiber=get('fiber').value===''?null:get('fiber').valueAsNumber;
    p[currentMode==='grams'?'grams':'split']=values();
    return p;
  }
  const output=form.querySelector('output');
  function summary(){
    const net=get('carbBasis').value==='net';
    form.querySelector('.carb-note').textContent=net?
      'Net carbs are total carbs minus the fiber in the food. Changing this setting keeps your target number.':'Total carbs include fiber. Changing this setting keeps your target number.';
    const v=read();
    if(currentMode==='percent'&&v.split.reduce((a,b)=>a+b,0)!==100){
      output.textContent='Split total · '+v.split.reduce((n,v)=>n+(v||0),0)+'% of 100%';return;
    }
    try{
      const p=cleanProfile(v);
      output.textContent=macroText(p);
      if(currentMode==='grams'){
        const [protein,carbs,fat]=p.split;
        const energy=macroEnergy(p.grams),diff=Math.round((energy-p.calories)*10)/10;
        const label=document.createElement('small');
        label.textContent='Approx. '+protein+'% protein · '+carbs+'% carbs · '+fat+'% fat';
        const note=document.createElement('small');
        note.textContent='Estimated from macros · '+energy+' kcal'+(diff?' ('+Math.abs(diff)+' '+(diff>0?'above':'below')+' your target)':'')+'.'+(net?' Fiber energy is excluded.':'');
        output.append(label,note);
      }
    }catch(e){output.textContent=e.message;}
  }
  function update(){
    const mode=get('mode').value;
    form.querySelector('.estimate').hidden=mode!=='estimated';
    get('calories').readOnly=mode!=='manual';
    if(mode==='default')get('calories').value='2000';
    if(mode==='estimated')get('calories').value=estimated||'';
    summary();
  }
  function loadTargets(p){
    const mode=p.macroMode||'percent';
    for(const k of ['diet','mode','calories'])get(k).value=p[k];
    get('fiber').value=p.fiber??'';
    get('carbBasis').value=p.carbBasis||'total';
    estimated=p.mode==='estimated'?p.calories:null;
    previous=null;
    setMacros(mode,mode==='grams'?p.grams:p.split);
    update();
  }
  for(const k of ['likes','dislikes','allergies','allergyStatus','notes'])get(k).value=initial[k];
  loadTargets(initial);
  if(initial.previousPlan){
    const restore=document.createElement('details'),title=document.createElement('summary'),desc=document.createElement('small');
    title.textContent='Previous keto plan';
    const p=initial.previousPlan;
    desc.textContent=p.calories+' kcal · '+macroText(p)+'. Review changes and select Save profile to apply.';
    restore.append(title,desc);
    function action(label,fn){
      const button=document.createElement('button');
      button.type='button';button.className='shire-button';button.textContent=label;
      button.onclick=()=>{fn();summary();notice('Review your changes, then save your profile.');};
      restore.append(button);
    }
    action('Use previous targets',()=>loadTargets(p));
    action('Fill empty food preferences',()=>{
      for(const key of ['likes','dislikes','notes'])if(!get(key).value.trim())get(key).value=p[key];
    });
    form.insertBefore(restore,form.querySelector('[type=submit]'));
  }
  form.oninput=e=>{
    notice('');
    if(['age','sex','weight','height','activity','units'].includes(e.target.name)){
      estimated=null;get('calories').value='';
    }
    if(names.includes(e.target.name)||['calories','mode','diet','age','sex','weight','height','activity','units'].includes(e.target.name))previous=null;
    if(e.target.name==='allergies'&&e.target.value.trim())get('allergyStatus').value='listed';
    summary();
  };
  get('mode').onchange=update;
  get('macroMode').onchange=()=>{
    const next=get('macroMode').value;
    if(next===currentMode)return;
    const before=values();
    // Keep the unrounded inputs when toggling back without making any edits.
    let converted=previous;
    if(!converted){
      try{
        const p=cleanProfile({...read(),likes:'',dislikes:'',allergies:'',allergyStatus:'unknown',notes:''});
        converted=next==='grams'?p.grams:p.split;
      }catch{converted=[];}
    }
    previous=before;
    setMacros(next,converted);summary();
  };
  get('diet').onchange=()=>{
    if(currentMode==='percent'&&get('diet').value!=='Custom')setMacros('percent',splits[get('diet').value]);
    summary();
  };
  get('units').onchange=()=>{
    const us=get('units').value==='us';
    for(const k of ['weight','height'])get(k).value='';
    form.querySelector('#weight-label').textContent=us?'Weight (lb)':'Weight (kg)';
    form.querySelector('#height-label').textContent=us?'Height (in)':'Height (cm)';
  };
  form.querySelector('.estimate-btn').onclick=()=>{
    const us=get('units').value==='us';
    try{
      estimated=maintenance({age:Number(get('age').value),sex:get('sex').value,activity:Number(get('activity').value),
        kg:Number(get('weight').value)*(us?.45359237:1),cm:Number(get('height').value)*(us?2.54:1)});
      update();notice('Estimated '+estimated+' kcal per day. Choose “Enter my target” to adjust.');
    }catch(e){notice(e.message);}
  };
  form.onsubmit=async e=>{
    e.preventDefault();
    const submit=form.querySelector('[type=submit]');
    if(submit.disabled)return;
    try{
      if(get('mode').value==='estimated'&&!estimated)throw Error('Calculate maintenance before saving.');
      const value=cleanProfile(read());
      if(mealSchedule)value.mealSchedule=F.cleanSchedule(mealSchedule);
      submit.disabled=true;
      const result=await save(value,version);
      version=result.version;
      notice('Profile saved.');
    }catch(e){notice(e.message);}
    finally{submit.disabled=false;}
  };
}
