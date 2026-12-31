// A meal's resolved ingredient rows are shared by the card, Cook and timers.
function ServingLines({text}){
  return <div className="serving-lines">{text.split(/\n+|(?<=[.!?])\s+(?=[A-Z])/).filter(Boolean)
    .map((line,i)=><div key={i}>{line}</div>)}</div>;
}
function ShareList({row}){
  return <div className="serving-list">{row.shares.map(s=>
    <div className="serving-row" key={s.id}>
      <span>{s.name}{s.packed?' · Pack':''}</span>
      <span className="serving-meter" aria-hidden="true"><span style={{width:(s.ratio*100)+'%'}}/></span>
      <span className="serving-number">{s.amount}</span>
      <span className="serving-percent">{s.n?(s.percent<.5?'<1':Math.round(s.percent))+'%':'—'}</span>
    </div>)}</div>;
}
function FamilyIngredients({meal}){
  if(!meal.plating)return <ul>{meal.ingredients.map((v,i)=><li key={i}>{v.item}</li>)}</ul>;
  return <div className="serving-ingredients">
    <small>Tap an ingredient for each person’s share. Amounts are for prep. Percentages are rounded.</small>
    {meal.plating.rows.map(row=><details key={row.key} className="serving-food">
      <summary><span>{row.name}</span><b>{row.amount}</b></summary>
      <ShareList row={row}/>
    </details>)}
  </div>;
}
// Stable colors per diner, including when an ingredient skips a plate.
// The chart and its accessible key use the same selected ingredient.
const platePalette=['#38624f','#b06247','#3c7380','#c59338','#816080','#55704a','#974f5c','#495e85'];
function plateColor(i){return platePalette[i]||'hsl('+((i*137.5)%360)+' 32% 37%)';}
function PlatePie({row,byEye}){
  let start=-Math.PI/2;
  const slices=row.shares.map((s,i)=>{
    const from=start,span=s.percent*Math.PI/50;
    start+=span;
    return {...s,i,from,to:start,span,angle:from+span/2,color:plateColor(i)};
  }).filter(s=>s.n);
  const point=a=>[102*Math.cos(a),102*Math.sin(a)].join(' ');
  const description=slices.map(s=>s.name+' '+(byEye?s.scoop:s.amount)).join(', ');
  return <div className="plate-serving">
    <svg className="plate-pie" viewBox="-119 -119 238 238" role="img" aria-label={row.name+' · '+description}>
      <circle r="116" fill="#fffaf0" stroke="#b79b66" strokeWidth="1.4"/>
      <circle r="110" fill="none" stroke="#d0b780" strokeWidth="1.2"/>
      {slices.map(s=>slices.length===1?<circle key={s.id} r="102" fill={s.color}/>:
        <path key={s.id} d={'M0 0 L'+point(s.from)+' A102 102 0 '+(s.span>Math.PI?1:0)+' 1 '+point(s.to)+' Z'}
          fill={s.color} stroke="#fffaf0" strokeWidth="3" strokeLinejoin="round"/>)}
      {slices.map(s=>{
        if(s.percent<5)return null;
        const r=slices.length===1?0:s.percent<12?68:60;
        const x=r*Math.cos(s.angle),y=r*Math.sin(s.angle);
        // Keep text inside the rim and clear of both neighboring slices.
        // A very long name can always be read in full in the color key.
        const room=Math.min(96-Math.abs(y),Math.sqrt(96**2-(Math.abs(y)+9)**2)-Math.abs(x));
        const arc=r?Math.min(1,Math.sin(Math.min(Math.PI,s.span)/2))*r:94;
        const width=Math.min(2*room,2*(arc-4));
        const length=Array.from(s.name).length;
        const short=length*7>width;
        const label=short?Array.from(s.name)[0]:s.name;
        return <text key={s.id} x={x} y={y+4.6} textAnchor="middle"
          fill={s.i===3?'#292210':'#fffdf7'} fontSize={short||length*8<width?14:12} fontWeight="600">{label}</text>;
      })}
    </svg>
    <div className="plate-key">
      {slices.map(s=><div key={s.id}><i aria-hidden="true" style={{background:s.color}}/>
        <span>{s.name}{s.packed?' · Pack':''}</span><b>{byEye?s.scoop:s.amount}</b></div>)}
    </div>
  </div>;
}
function ServingGuide({plating}){
  const {guide,rows}=plating;
  const [picked,pick]=useState('');
  const foods=guide.map(id=>rows.find(r=>r.key===id));
  const selected=rows.find(r=>r.key===picked);
  const row=selected||foods[0]||rows[0],byEye=!!foods.length&&!selected;
  return <div className="serving-guide">
    <label>How to divide it
      <select value={byEye?'':row.key} aria-label="Food to divide" onChange={e=>pick(e.target.value)}>
        {!!foods.length&&<option value="">Shared portions</option>}
        {rows.map(r=><option key={r.key} value={r.key}>{r.name}</option>)}
      </select>
    </label>
    {byEye&&<p>{foods.map(r=>r.name).join(' · ')}</p>}
    <PlatePie row={row} byEye={byEye}/>
    <small>{byEye?'Repeat these scoops for each food listed above. Pick an ingredient to see its own split.':
      'Amounts are for prep. Use the slices to divide this food after cooking.'} Shares are approximate.</small>
    {plating.offset>0&&<small>Follow the separate prep instructions. Use dedicated utensils for protected plates.</small>}
  </div>;
}
function ServingPrep({plating,part}){
  return <div className="serving-prep">
    <h4>{part.name}{part.pack?' · Pack to go':''}</h4>
    <ServingLines text={part.text}/>
    <div className="serving-prep-foods">
      {plating.rows.map(row=>{
        const s=row.shares.find(v=>v.id===part.id);
        if(!s?.n)return null;
        return <div key={row.key}><span>{row.name}</span><b>{s.percent<.5?'<1':Math.round(s.percent)}%</b><span>{s.amount}</span></div>;
      })}
    </div>
    <small>Approximate share of each food · Prep weights for reference</small>
  </div>;
}
function FamilyDirections({meal}){
  const {plating:p,steps}=meal;
  if(!p)return <><ol>{steps.map((v,i)=><li key={i}>{v}</li>)}</ol><p>{meal.serve}</p>
    {Object.entries(meal.portions).map(([id,portion])=><p key={id}><b>{memberName(id)}</b> · {portion.serving}</p>)}</>;
  return <>
    {!!p.offset&&<div className="table-outlook"><b>Separate preparation</b><ServingLines text={steps[0]}/></div>}
    {p.prep.map(part=><ServingPrep key={part.id} plating={p} part={part}/>)}
    <ol className="serving-steps">{steps.slice(p.offset+p.prep.length).map((text,i)=>
      <li key={i}><ServingLines text={text}/></li>)}</ol>
    <ServingLines text={meal.serve}/>
  </>;
}
