// Use the calendar date (not the phone's UTC offset) to select an ISO week.
function shiftDay(day,by) {
  const date=new Date(day+'T12:00:00Z');
  date.setUTCDate(date.getUTCDate()+by);
  return date.toISOString().slice(0,10);
}
function journeyWeek(date){
  const first=shiftDay(date,-((new Date(date+'T12:00:00Z').getUTCDay()+6)%7));
  return {first,last:shiftDay(first,6),id:nextShoppingWeek(shiftDay(first,-7))};
}
const journeyNotes={use:'Ingredients to use',avoid:'Ingredients to avoid',request:'Requested meals',
  occasion:'Special occasions',budget:'Budget adjustments',other:'Additional notes'};
const journeyDays=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const journeyMeals=['Breakfast','Lunch','Dinner'];
const slotLabel=i=>journeyDays[Math.floor(i/3)]+' · '+journeyMeals[i%3];
const planKey=(week,person)=>'plan/'+week+'/'+person;
function planningLines(form) {
  const lines=[];
  if(form.friday)lines.push('Working Friday · '+form.friday);
  if(form.off.length)lines.push('Other days off · '+form.off.map(n=>journeyDays[n]).join(', '));
  if(form.team)lines.push('Thursday team lunch · '+form.team);
  if(form.guests!==null)lines.push(form.guests?form.guests+' guests · '+slotLabel(form.start)+' to '+slotLabel(form.end):'No visitors');
  for(const [k,label] of Object.entries(journeyNotes))if(form[k]?.trim())lines.push(label+' · '+form[k].trim());
  return lines;
}
function JourneyForm({target,home}){
  const {person,rows}=home;
  const id=planKey(target.id,person);
  const base=rows[id];
  const [draft,edit]=useState(null);
  const local='jl_journey_'+id;
  const [saved,tell]=useState('');
  const blank={friday:'',team:'',off:[],guests:null,start:0,end:20,use:'',avoid:'',request:'',occasion:'',budget:'',other:''};
  const pending=draft||fbRead(local,null);
  const f=pending?.form||base?.form||blank;
  const conflict=pending&&pending.stamp!==fbTime(base);
  function change(fields){
    const next={form:{...f,...fields},stamp:pending?.stamp??fbTime(base)};
    tell('');edit(next);
    try{fbWrite(local,next);}catch{tell('Storage unavailable. Save before leaving.');}
  }
  function discard(){try{fbWrite(local,null);}catch{}edit(null);tell('');}
  function submit(e){
    e.preventDefault();
    if(!pending||conflict)return;
    home.save({kind:'plan',name:'The Next Journey',id,person,form:f});
    discard();tell(isReview?'Saved for this preview.':'Saved on this device.');
  }
  return <form className="journey-form" onSubmit={submit}>
    <strong>{person}’s plans</strong>
    <div className="field-grid">
      {Object.entries({friday:'Working Friday?',team:'Thursday team lunch?'}).map(([key,title])=>
        <label key={key}>{title}<select value={f[key]} onChange={e=>change({[key]:e.target.value})}>
          <option value="">Undecided</option><option>Yes</option><option>No</option></select></label>)}
    </div>
    <fieldset><legend>Other days off</legend><div className="off-days">{journeyDays.slice(0,4).map((day,n)=>
      <label key={day}><input type="checkbox" checked={f.off.includes(n)} onChange={e=>change({off:e.target.checked?[...f.off,n].sort():f.off.filter(j=>j!==n)})}/>{day.slice(0,3)}</label>)}</div></fieldset>
    <label>Visitors<select value={f.guests??''} onChange={e=>change({guests:e.target.value===''?null:+e.target.value})}>
      <option value="">Undecided</option>{Array.from({length:13},(_,i)=><option key={i} value={i}>{i||'None'}</option>)}</select></label>
    {f.guests>0&&<div className="field-grid">{['start','end'].map(edge=>
      <fieldset className="journey-visit" key={edge}><legend>{edge==='start'?'First meal':'Last meal'}</legend>
        <select value={Math.floor(f[edge]/3)} aria-label={edge==='start'?'First visitor day':'Last visitor day'}
          onChange={e=>change(journeyEdge(f,edge,3*Number(e.target.value)+f[edge]%3))}>
          {journeyDays.map((d,i)=><option key={d} value={i}>{d}</option>)}
        </select>
        <div className="visit-ticks">{journeyMeals.map((d,i)=><label key={d}>
          <input type="checkbox" checked={f[edge]%3===i} aria-label={edge+' '+d}
            onChange={()=>change(journeyEdge(f,edge,Math.floor(f[edge]/3)*3+i))}/>{d}</label>)}</div>
      </fieldset>)}</div>}
    <div className="field-grid">
      {Object.entries(journeyNotes).map(([k,title])=><label key={k}>{title}
        <textarea rows={2} maxLength={600} value={f[k]} onChange={e=>change({[k]:e.target.value})}/>
      </label>)}
    </div>
    {conflict&&<p role="alert">This week changed on another device. Your draft is still here.
      <button type="button" className="quiet-button" onClick={()=>edit({...pending,stamp:fbTime(base)})}>Keep my draft</button>
      <button type="button" className="quiet-button" onClick={discard}>Use saved version</button></p>}
    <div className="field-row"><button className="shire-button selected" disabled={!pending||!!conflict}>Save week</button>
      {pending&&!conflict&&<button type="button" className="quiet-button" onClick={discard}>Discard draft</button>}
      <small role="status">{saved||(pending?'Draft on this device':base?'Saved':'')}</small></div>
  </form>;
}
function journeyEdge(form,edge,n){
  const next={[edge]:n};
  if(edge==='start'&&n>form.end)next.end=n;
  if(edge==='end'&&n<form.start)next.start=n;
  return next;
}
function NextJourney({week}){
  const home=useContext(HouseholdContext);
  const first=shiftDay(week.dayDates[0],7);
  const [date,choose]=useState(first);
  const target=journeyWeek(date);
  const long=d=>new Date(d+'T12:00:00Z').toLocaleDateString('en-US',{timeZone:'UTC',month:'short',day:'numeric',year:'numeric'});
  const note=typeof TABLE_GUIDE==='undefined'?null:TABLE_GUIDE.exceptions[target.id]?.notes;
  return <details className="choice-card next-journey">
    <summary>The Next Journey <span className="muted">· Plan a future week</span></summary>
    <div className="journey-body">
      <div className="field-row"><button className="shire-button" disabled={target.first<=first} aria-label="Previous week" onClick={()=>choose(shiftDay(target.first,-7))}>‹</button>
        <strong>{long(target.first)} – {long(target.last)}</strong>
        <button className="shire-button" aria-label="Later week" onClick={()=>choose(shiftDay(target.first,7))}>›</button></div>
      <label className="date-field">Jump to any future date <input type="date" min={first} value={date} onChange={e=>{if(e.target.value>=first&&e.target.validity.valid)choose(e.target.value);}}/></label>
      {note&&<div className="journey-note"><strong>Already planned</strong><p>{note}</p></div>}
      {['Jake','Laine'].map(person=>{
        const entry=home.rows[planKey(target.id,person)];
        const lines=entry?planningLines(entry.form):[];
        return lines.length?<div key={person} className="journey-note"><strong>{person}’s saved requests</strong>
          {lines.map(line=><p key={line}>{line}</p>)}</div>:null;
      })}
      {home.person?<JourneyForm key={planKey(target.id,home.person)} target={target} home={home}/>:
        <p className="muted">Choose your name in Settings → Meal feedback to add requests. Each cook has a separate form.</p>}
      <p className="muted">Save requests for the selected Monday–Sunday menu. Split visits that cross Sunday between the two weeks. This week’s meals stay as they are.</p>
      <SharedListStatus home={home}/>
    </div>
  </details>;
}
