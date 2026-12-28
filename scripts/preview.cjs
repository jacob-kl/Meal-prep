/* Run npm run build first. The preview always uses temporary, isolated state. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const target=process.argv[2];
if(!target||fs.existsSync(target))throw Error('Provide a fresh output HTML path.');
const original=read('offline.html');
const data=JSON.parse(original.split('window.MEAL_PLAN_DATA=')[1].split(';</script>')[0]);
data.preferences={feedback:data.preferences.feedback.map(({id,week,meal,meal_key,rater,rating,updated_at})=>
  ({id,week,meal,meal_key,rater,rating,updated_at}))};
const payload=JSON.stringify(data,(key,v)=>key==='photo'?undefined:v).replaceAll('<','\\u003c');
const css=read('assets/styles.css').replace(/url\('(shire-[^']+)'\)/g,(_,file)=>
  "url('data:image/svg+xml;base64,"+fs.readFileSync(path.join(root,'assets',file)).toString('base64')+"')");
const ts=require('typescript');
const isolated=ts.transpileModule(`
const SHIRE_PREVIEW=true;
const localStorage=(()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}})();
function FeedbackProvider({children}){
 const [config,configure]=useState({});
 const [local,setLocal]=useState({});
 const save=r=>setLocal(before=>({...before,[r.id]:r}));
 return <FeedbackContext.Provider value={{config,configure,local,acks:{},rows:[...window.MEAL_PLAN_DATA.preferences.feedback,...Object.values(local)],save}}>{children}</FeedbackContext.Provider>;
}
function FeedbackSettings(){
 const fb=useContext(FeedbackContext);
 return <details className="choice-card" name="table-option"><summary>Meal feedback <span>{fb.config.person||'Choose your name'}</span></summary>
 <p className="muted">Choose your name to try ratings and cooking notes. Refresh to start over. No changes are sent to the shared planner.</p>
 <div className="button-row">{['Jake','Laine'].map(p=><button key={p} className={'shire-button'+(fb.config.person===p?' selected':'')} onClick={()=>fb.configure({person:p})}>{p}</button>)}</div></details>;
}
function ServingStatus(){
 return <div className="visit-status"><span className="muted">Preview · edits stay in this tab and reset on refresh.</span></div>;
}
`,{fileName:'Review.jsx',compilerOptions:{jsx:ts.JsxEmit.React,target:ts.ScriptTarget.ES2020}}).outputText;
let code=read('assets/app.bundle.js');
function section(a,b,replacement){
 const i=code.indexOf(a),j=code.indexOf(b,i);
 if(i<0||j<=i)throw Error('Update the preview builder for '+a);
 code=code.slice(0,i)+replacement+'\n'+code.slice(j);
}
section('function ServingStatus(', 'const HouseholdContext =','');
section('function FeedbackProvider(', 'function servingCount(',isolated);
code=code.replace('update(record);','update({ ...record, pending: false });');
new vm.Script(code);
const licenses=fs.readdirSync(path.join(root,'vendor')).filter(f=>f.endsWith('LICENSE.txt')).map(f=>read('vendor/'+f)).join('\n');
const html='<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
  '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data: blob:; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'">'+
  '<title>The Shire Table · Kitchen preview</title><style>'+css+'</style></head><body class="light"><div id="root"></div><noscript>Open in a browser with JavaScript enabled.</noscript><script>window.MEAL_PLAN_DATA='+payload+';</script><script>'+code.replace(/<\/script/gi,'<\\/script')+'</script><!--'+licenses+'--></body></html>';
fs.writeFileSync(target,html,{flag:'wx'});
