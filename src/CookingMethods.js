// Resolve cooking instructions after substitutions, calendar moves and guest scaling.
// Only explicitly supported recipes get a picker. Never convert oven minutes by a ratio.
const kitchenStyles={
  '2026-12-28-dinner':'pepper','2026-12-29-dinner':'lemon','2026-12-30-dinner':'ginger',
  '2026-12-31-dinner':'dijon','2027-01-01-dinner':'caper','2027-01-02-dinner':'boats',
  '2027-01-03-dinner':'grits','2027-01-02-lunch':'poblano'
};
// New weeks can supply their own full methods without an APK update. Each
// swap must opt in independently, so a changed protein never inherits a timer.
function menuMethods(meal){
  const config=meal.guestPlan.devices[meal.swap?.selected||'base'];
  const vars=meal.methodVariables;
  const text=x=>typeof x==='string'&&x.trim();
  if(!vars||!text(config?.original)||!Array.isArray(config.options))return [];
  const methods=[{id:'original',label:config.original,detail:'',steps:meal.steps,timing:meal.timing}];
  function expand(o){
    if(!o||!text(o.detail)||!Array.isArray(o.method)||!o.method.length||!o.method.every(text)||
      !Number.isInteger(o.workingMinutes)||o.workingMinutes<1||!Number.isInteger(o.totalMinutes)||o.totalMinutes<o.workingMinutes)return null;
    const fill=s=>s.replace(/\{(\w+)\}/g,(match,key)=>Object.prototype.hasOwnProperty.call(vars,key)?vars[key]:match);
    const steps=o.method.map(fill),detail=fill(o.detail);
    if([...steps,detail].some(s=>/[{}]|\b(?:undefined|NaN)\b/.test(s)))return null;
    return {steps,detail,timing:{...meal.timing,workingMinutes:o.workingMinutes,totalMinutes:o.totalMinutes}};
  }
  for(const o of config.options){
    if(!text(o?.id)||!/^[a-z][a-z0-9-]*$/.test(o.id)||!text(o.label)||methods.some(m=>m.id===o.id||m.label===o.label))continue;
    const option=expand(o);
    if(option)methods.push({id:o.id,label:o.label,...option,parallel:o.id==='air'?expand(o.parallel):null});
  }
  return methods.length>1?methods:[];
}
function recipeMethods(meal){
  if(!meal?.guestPlan?.method?.length||!meal.guestPlan.key||!meal.yieldCount||meal.unplanned||!meal.steps?.length||meal.stepSections?.length)return [];
  if(meal.guestPlan.devices)return menuMethods(meal);
  const options=[];
  const original=(label,detail='')=>options.push({id:'original',label,detail,timing:meal.timing,steps:meal.steps});
  const air=(detail,work,total,steps)=>options.push({id:'air',label:'Air fryer',detail,
    timing:{...meal.timing,workingMinutes:work,totalMinutes:total},steps});
  const pan=(detail,work,total,steps)=>options.push({id:'pan',label:'Stovetop',detail,
    timing:{...meal.timing,workingMinutes:work,totalMinutes:total},steps});
  const style=meal.methodStyle||kitchenStyles[meal.id];
  const ingredient=key=>meal.ingredients.find(i=>i.foodKey===key);
  const has=(...keys)=>keys.every(k=>!!ingredient(k));
  const qty=key=>amountLabel(ingredient(key).displayQuantity,ingredient(key).displayUnit);
  // The bulk-cooking reminder is outside the recipe's own numbered steps.
  const steps=meal.steps.slice(-meal.guestPlan.method.length);
  const side=has('beans')?'green beans':has('broccoli')?'broccoli':'';
  const fish=has('cod')?'cod':has('salmon')?'salmon':'';
  const meat=has('chicken')?'chicken':has('loin')?'pork':'';
  const vegPrep=side==='green beans'?'Trim the green beans':'Cut the broccoli into small florets';
  const vegetable=vegPrep+' and dry well. Toss with the olive oil. Air fry at 380°F for '+
    (side==='green beans'?'7–9':'8–10')+' minutes, shaking halfway, until tender with browned edges.';
  const basket='Use a single layer and leave space between pieces. Cook extra batches separately.';
  if(style==='lemon'&&fish&&side&&has('flour','parm','butter','oil','garlic','lemon')){
    const grams=qty(fish);
    original('Oven','Roast the fish and vegetables in the oven.');
    const prep='Pat '+grams+' thawed '+fish+' dry and season with pepper. Melt the butter. Mix half with the almond flour and Parmesan, then press a thin, even crust onto the top of each fillet.';
    const sauce='Gently soften the garlic in the remaining butter. Remove from the heat, stir in the lemon juice and spoon around the '+fish+' so the crust stays crisp.';
    const skilletSide=vegPrep+'. Heat the oil in a wide skillet. Add the '+side+' and a splash of water. Cover for 3–4 minutes, then uncover and toss until the water evaporates and the edges brown.';
    const vegTime=side==='green beans'?'10–15':'7–10';
    const fishTime=fish==='cod'?'12–16':'9–13';
    const veg=vegPrep+'. Pat dry, toss with the olive oil and spread in the basket. Roast or air fry at 400°F for '+vegTime+' minutes. Shake halfway and remove when browned and tender.';
    const fillets='Bake or air fry the '+fish+' at 400°F for '+fishTime+' minutes. Do not flip. Check thin pieces early. If the thickest part is below 145°F, cook another 2 minutes and recheck. Repeat until each fillet reaches 145°F.';
    const finish='While the fish cooks, soften the garlic in the remaining butter over low heat. Off the heat, stir in the lemon juice. Once the '+fish+' is cooked, plate it with the '+side+' and spoon the sauce around the fish to keep the crust crisp.';
    air('Cook the vegetables first, then the fish in the same basket.',17,fish==='cod'?39:36,[
      veg,
      'While the vegetables cook, '+prep[0].toLowerCase()+prep.slice(1)+' Once the vegetables are ready, transfer them to a clean plate and cover loosely.',
      'Set the fish crust-side up in a single layer, leaving gaps. '+fillets,finish
    ]);
    options[1].parallel={
      detail:'One zone for the '+side+', one for the '+fish+'. Use a shared finish time if available.',
      timing:{...meal.timing,workingMinutes:16,totalMinutes:fish==='cod'?26:24},
      steps:[vegPrep+' and dry thoroughly. '+prep,
        'Toss the '+side+' in the olive oil and spread in one basket. Lay the '+fish+' crust-side up in the other, leaving gaps. Set both zones to 400°F. '+(fish==='cod'&&side==='green beans'?'The beans may need a minute’s head start. ':'')+'Use a shared finish or start the longer cook first. Start each timer when its basket starts.',
        'Vegetables · Roast or air fry the '+side+' for '+vegTime+' minutes, shaking halfway. Check early and remove when tender and browned.',
        'Fish · '+fillets,finish]
    };
    pan('Toast the crust separately and spoon it over the seared fish.',20,28,[
      'Pat '+grams+' thawed '+fish+' dry and season with pepper. Melt half the butter in a nonstick skillet. Stir in the almond flour and Parmesan. Toast over medium-low heat for 2–3 minutes, stirring until golden. Tip onto a plate.',
      skilletSide.replace('the oil','half the oil')+' Transfer to a serving dish.',
      'Heat the remaining oil in the skillet over medium heat. Sear the '+fish+' for 3–4 minutes. Turn gently and cook another 2–5 minutes, checking for 145°F in the thickest part. Transfer to plates and top with the toasted crumbs.',
      sauce
    ]);
  }else if(style==='lemon'&&side&&has('ribeye','flour','parm','butter','oil','garlic','lemon')&&steps.length===4){
    original('Oven + skillet');
    air('Air fry the '+side+'. Sear the ribeye in a skillet.',24,33,[
      'Toast the almond flour and Parmesan in half the butter in a skillet over medium-low heat for 2–3 minutes, stirring until golden. Tip onto a plate and wipe the skillet clean.',
      vegetable+' Start the steak while the vegetables cook.',steps[2],steps[3]+' Scatter the crumbs over the '+side+'.'
    ]);
  }else if(style==='dijon'&&side&&has('oil','dijon','bouillon')&&/Dissolve /.test(steps[0])){
    const stock=steps[0].slice(steps[0].indexOf('Dissolve '));
    original('Oven + skillet');
    air('Air fry the '+side+'. Keep the pan juices for the Dijon sauce.',23,34,[
      stock+' '+vegetable+' Use batches if crowded. Start the meat while the vegetables cook.',...steps.slice(1)
    ]);
    pan('Use the same skillet for the vegetables, meat and pan sauce.',24,36,[
      stock+' '+vegPrep+'. Sauté in oil for 3–4 minutes. Add a splash of water and cover until just tender. Transfer to a plate and wipe the skillet dry.',...steps.slice(1)
    ]);
  }else if(style==='caper'&&meat&&has('zuc','oil','parm','capers')&&steps.length===3){
    original('Oven + skillet');
    air('Air fry the zucchini. Make the lemon-caper sauce in the meat skillet.',22,30,[
      'Cut '+qty('zuc')+' zucchini into thick spears. Pat dry, coat in half the oil and press Parmesan onto the cut faces. '+basket+' Air fry cheese-side up at 390°F for 8–11 minutes, until golden. Start the '+meat+' while they cook.',...steps.slice(1)
    ]);
  }else if(style==='pepper'&&meat&&has('pepper','kale','oil','parm','cream')&&steps.length===3){
    original('Oven + skillet');
    pan('Char the peppers and crisp the kale on the stove.',24,32,[
      'Slice the pepper and dry the torn kale. Heat half the oil in a wide skillet. Char the pepper strips for 6–8 minutes and set aside. Crisp the kale in the same pan in small batches for 2–3 minutes each. Transfer to a plate.',
      steps[1],steps[2].replace('roasted peppers','charred peppers')
    ]);
    air('Air fry the pepper. Crisp the kale in the skillet.',23,32,[
      'Slice the pepper and dry the torn kale. Toss the pepper with a quarter of the oil. Air fry at 390°F for 9–12 minutes, shaking halfway, until charred at the edges.',
      'While the pepper cooks, heat another quarter of the oil in the skillet. Toss the kale in small batches for 2–3 minutes until crisp at the edges and set aside.',steps[1],steps[2]
    ]);
  }else if(style==='ginger'&&meat&&has('cabbage','oil','bacon','soy','ginger')&&steps.length===3){
    original('Stovetop');
    air('Air fry the '+meat+' while you make the bacon and cabbage.',19,32,[
      meat==='chicken'?'Coat '+qty('chicken')+' boneless chicken thighs with half the olive oil. '+basket+' Air fry at 380°F for 14–18 minutes, turning halfway. Check each thigh for 165°F at the thickest point. Slice thinly.':
        'Cut '+qty('loin')+' pork loin into even 1-inch medallions. Coat with half the olive oil. '+basket+' Air fry at 390°F for 9–13 minutes, turning halfway. Cook to 145°F in the center, then rest for at least 3 minutes before slicing.',
      'While the '+meat+' cooks, '+steps[0][0].toLowerCase()+steps[0].slice(1),
      'Sear the shredded cabbage in the remaining olive oil over high heat. When the edges color, add the sliced '+meat+' and ginger mixture. Toss until glossy and finish with the crisp bacon.'
    ]);
  }else if(style==='boats'&&has('sausage','zuc','cheddar','oil','pepper')&&steps.length===3){
    original('Oven + skillet');
    air('Air fry the shells and filled boats. Brown the pork in a skillet.',24,35,[
      'Halve '+qty('zuc')+' zucchini lengthwise and scoop out the centers. Save the flesh. Brush the shells with oil and air fry cut-side up at 375°F for 6–8 minutes. Blot away any liquid.',
      steps[1],
      'Spoon the cooked filling into the shells and press the cheddar on top. Fit the boats in a single layer. Air fry at 375°F for 5–8 minutes, until bubbling and 165°F at the center. Repeat in batches as needed.'
    ]);
  }else if(style==='grits'&&(fish==='salmon'||has('shrimp'))&&has('cauli','cheddar','garlic','butter','lemon')&&steps.length===3){
    const salmon=fish==='salmon',protein=salmon?'salmon':'shrimp';
    original('Stovetop');
    air('Air fry the '+protein+'. Keep the cauliflower grits warm on the stove.',20,32,[
      steps[0],
      'Pat '+qty(protein)+' thawed '+protein+' dry and coat with half the melted butter, smoked paprika and pepper. '+basket+
      (salmon?' Air fry at 390°F for 8–12 minutes until the thickest part reaches 145°F.':' Air fry at 400°F for 5–7 minutes, turning halfway, until pearly and opaque throughout.'),
      'Soften the garlic in the remaining butter in a small pan for 30 seconds. Remove from the heat and stir in lemon juice. Spoon over the '+protein+' and serve with the grits.'
    ]);
  }else if(style==='poblano'&&meat&&has('poblano','broth','cc')){
    original('Broiler + pot');
    air('Blister the poblano in the basket and finish the soup in a pot.',22,43,[
      'Air fry the whole poblano at 400°F for 10–14 minutes, turning halfway, until blistered all over.',
      'Cover in a bowl for 5 minutes, then peel, seed and dice.'+(meat==='chicken'?' Meanwhile, cut '+qty('chicken')+' chicken into bite-size pieces.':''),
      ...steps.slice(1)
    ]);
  }
  return options;
}

// Each recipe and ingredient swap keeps its own selection on this device.
// Original session keys remain identical to earlier versions of Cook.
function mealWithMethod(meal,choice){
  const option=meal.methods.find(o=>o.id===choice?.id)||meal.methods[0];
  const parallel=!!option.parallel&&choice?.parallel===true;
  const selected=parallel?option.parallel:option;
  const extra=meal.yieldCount>2&&option.id!=='original';
  return {...meal,methodId:option.id,methodName:option.label,parallel,hasZones:!!option.parallel,
    steps:selected.steps,timing:selected.timing,
    equipmentNote:[selected.detail,extra?'Allow extra time for batches. Check each batch separately.':''].filter(Boolean).join(' ')};
}
function MethodDinnerCard({dinner,methods,...props}){
  const {load}=useContext(KitchenContext);
  const week=dinner.guestPlan.key.split('/')[0];
  const cookKey='jl_cook_'+week+'_'+dinner.id;
  const methodKey='jl_device_'+week+'_'+dinner.id+'_'+(dinner.swap?.selected||'base');
  const meal=mealWithMethod({...dinner,methods,cookKey,methodKey},load(methodKey));
  return <DinnerView {...props} dinner={meal}/>;
}
function CookingMethodPicker({meal,inCook=false}){
  const {load,chooseMethod}=useContext(KitchenContext);
  const saved=load(meal.cookKey);
  const locked=!!Object.keys(saved?.timers||{}).length;
  const change=(id,parallel=load(meal.methodKey)?.parallel===true)=>chooseMethod(meal,{id,parallel});
  return <div className="method-picker">
    <div className="method-switch" role="group" aria-label="Cooking method">
      {meal.methods.map(o=><button type="button" key={o.id} disabled={locked}
        onClick={()=>change(o.id)} aria-pressed={meal.methodId===o.id}>{o.label}</button>)}
    </div>
    {meal.hasZones&&<div className="method-baskets" role="group" aria-label="Air fryer setup">
      <span>Air fryer setup</span>
      {['One basket','Two zones'].map((label,i)=><button type="button" key={label} disabled={locked}
        onClick={()=>change(meal.methodId,i===1)} aria-pressed={meal.parallel===(i===1)}>{label}</button>)}
    </div>}
    <small aria-live="polite">{meal.equipmentNote}</small>
    {locked?<small>Dismiss or cancel timers in Cook before changing methods.</small>:
      saved?.page>0&&validCookSave(saved,meal)&&<small>Changing methods restarts the steps and keeps your ingredient checks.</small>}
    {inCook&&<RecipeTiming recipe={meal}/>}
  </div>;
}
