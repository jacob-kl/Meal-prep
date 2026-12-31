// One calculator for the Android screen, computer planner, and server checks.
// Presets are adjustable planning examples. Diet names also guide food selection.
export const splits={
  Standard:[20,50,30],Keto:[20,5,75],DASH:[18,55,27],Vegan:[20,55,25],
  Mediterranean:[20,45,35],Vegetarian:[20,50,30],Pescatarian:[20,45,35],
  'High protein':[30,40,30],'Low carb':[25,25,50],Custom:[20,50,30]
};
export function profileDefaults(){
  return {diet:'Standard',calories:2000,split:[20,50,30],mode:'default',likes:'',dislikes:'',allergies:'',allergyStatus:'unknown',notes:''};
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
export function cleanProfile(v){
  const check=(ok,msg)=>{if(!ok)throw Error(msg);};
  check(typeof v?.diet==='string'&&Object.hasOwn(splits,v.diet),'Choose a diet.');
  check(['default','manual','estimated'].includes(v.mode),'Choose how to set your calories.');
  check(Number.isInteger(v.calories)&&v.calories>=1200&&v.calories<=9000,'Check your calorie target (1,200–9,000).');
  check(v.mode!=='default'||v.calories===2000,'Default calories must be 2,000.');
  check(Array.isArray(v.split)&&v.split.length===3&&v.split.every(n=>Number.isInteger(n)&&n>=0&&n<=100)&&
    v.split[0]>0&&v.split[2]>0&&v.split.reduce((a,b)=>a+b,0)===100,'Set whole percentages totaling 100, including some protein and fat.');
  const p={diet:v.diet,mode:v.mode,calories:v.calories,split:v.split,grams:grams(v.calories,v.split)};
  for(const k of ['likes','dislikes','allergies','notes']){
    check(typeof v[k]==='string'&&v[k].length<=1000,'Use up to 1,000 characters per field.');
    p[k]=v[k].trim();
  }
  check(['unknown','none','listed'].includes(v.allergyStatus),'Choose an allergy status.');
  check((v.allergyStatus==='listed')===!!p.allergies,'List allergies separately or check the allergy status.');
  p.allergyStatus=v.allergyStatus;
  return p;
}
export function showProfileEditor(root,initial,save){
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
      <small>2,000 kcal is a general reference. Choose a diet to load an example split, then edit the percentages as needed.</small>
      <div class="pair"><label>Protein %<input type="number" name="protein" inputmode="numeric"></label>
        <label>Carbs %<input type="number" name="carbs" inputmode="numeric"></label>
        <label>Fat %<input type="number" name="fat" inputmode="numeric"></label></div>
      <output aria-live="polite"></output>
      <small>Carbs are total carbohydrates. Diet labels guide recipe choices. The calculator does not verify ingredients, sodium limits or suitability.</small>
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
  const get=k=>form.elements.namedItem(k),msg=form.querySelector('[role="status"]');
  const names=['protein','carbs','fat'],notice=t=>{msg.textContent=t;};
  for(const diet of Object.keys(splits))get('diet').add(new Option(diet,diet));
  let estimated=initial.mode==='estimated'?initial.calories:null,version=initial.version;
  for(const k of ['diet','mode','calories','likes','dislikes','allergies','allergyStatus','notes'])get(k).value=initial[k];
  const setSplit=arr=>names.forEach((n,i)=>get(n).value=arr[i]);
  setSplit(initial.split);
  function read(){
    const p=profileDefaults();
    for(const k of ['diet','mode','likes','dislikes','allergies','allergyStatus','notes'])p[k]=get(k).value;
    p.calories=Number(get('calories').value);
    p.split=names.map(n=>get(n).valueAsNumber);
    return p;
  }
  function summary(){
    const p=read();
    const total=p.split.reduce((a,b)=>a+b,0);
    const [protein,carbs,fat]=grams(p.calories,p.split);
    form.querySelector('output').textContent=total===100&&p.calories>0?
      protein+' g protein · '+carbs+' g carbs · '+fat+' g fat':'Split total · '+(total||0)+'% of 100%';
  }
  const update=()=>{
    const mode=get('mode').value;
    form.querySelector('.estimate').hidden=mode!=='estimated';
    get('calories').readOnly=mode!=='manual';
    if(mode==='default')get('calories').value='2000';
    if(mode==='estimated')get('calories').value=estimated||'';
    summary();
  };
  update();
  form.oninput=e=>{
    notice('');
    if(['age','sex','weight','height','activity','units'].includes(e.target.name)){
      estimated=null;get('calories').value='';
    }
    if(e.target.name==='allergies'&&e.target.value.trim())get('allergyStatus').value='listed';
    summary();
  };
  get('mode').onchange=update;
  get('diet').onchange=()=>{if(get('diet').value!=='Custom')setSplit(splits[get('diet').value]);summary();};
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
      submit.disabled=true;
      const result=await save(value,version);
      version=result.version;
      notice('Profile saved.');
    }catch(e){notice(e.message);}
    finally{submit.disabled=false;}
  };
}
