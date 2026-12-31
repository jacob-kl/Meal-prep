/* Build a self-contained static app. Run npm install, then npm run build. */
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const root = path.resolve(__dirname, '..');
const files = ['theme','recipePhotos','mealChoices','Preferences','servings','ServingControls','Household','ShoppingSync','Journey','Market','Swaps','Calendar','TableTools','CookingMethods','Cook','Taste','Budget','Receipts','components','shoppingEstimate','tabs/ShoppingTab','tabs/NutritionTab','ShireWeek','WeekView','tabs/RecipesTab','tabs/PantryTab','tabs/HistoryTab','PhoneMenus','FamilyPlates','Family','App'];
// Keep the footer artwork with the app, including in standalone previews.
const footerArt = 'data:image/webp;base64,'+fs.readFileSync(path.join(root,'assets/shire-walk.webp'),'base64');
const mobile=process.argv[2]==='--phone';
const source = 'const localStorage=globalThis.ShireMobile?.storage||globalThis.localStorage;\n'+
  'const TABLE_GUIDE=globalThis.MEAL_PLAN_DATA?.guide||'+JSON.stringify(mobile?{}:require('./market-data.cjs')())+';\n'+
  'const fetch=(...args)=>globalThis.ShireMobile?globalThis.ShireMobile.request(...args):globalThis.fetch(...args);\n'+
  'const BOOK_RECIPES=globalThis.MEAL_PLAN_DATA?.recipeBook||'+JSON.stringify(mobile?[]:require('./recipe-book.cjs'))+';\n'+
  'const SHIRE_FOOTER_ART='+JSON.stringify(footerArt)+';\n'+
  (mobile?fs.readFileSync(path.join(root,'sync/profiles.mjs'),'utf8').replace(/^export /gm,'')+'\n;\n':'')+
  (mobile?fs.readFileSync(path.join(root,'sync/family.mjs'),'utf8').replace(/^export /gm,'')+'\n;\n':'')+
  'const FAMILY_SUPPER='+JSON.stringify(mobile?'data:image/webp;base64,'+fs.readFileSync(path.join(root,'mobile/web/family-supper.webp'),'base64'):'')+';\n'+
  files.map(name=>fs.readFileSync(path.join(root,'src',name+'.js'),'utf8')).join('\n;\n');
const transformed = ts.transpileModule(source,{fileName:'meal-app.jsx',compilerOptions:{jsx:ts.JsxEmit.React,target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.None},reportDiagnostics:true});
const errors = (transformed.diagnostics||[]).filter(d=>d.category===ts.DiagnosticCategory.Error);
if(errors.length)throw new Error(ts.formatDiagnosticsWithColorAndContext(errors,{getCanonicalFileName:f=>f,getCurrentDirectory:()=>root,getNewLine:()=>"\n"}));
const modules = {'react':'react.production.cjs','react-dom':'react-dom.production.cjs','react-dom/client':'react-dom-client.production.cjs','scheduler':'scheduler.production.cjs'};
const parts=Object.entries(modules).map(([id,file])=>JSON.stringify(id)+':function(require,module,exports){\n'+fs.readFileSync(path.join(root,'vendor',file),'utf8')+'\n}');
const bootstrap='(function(){"use strict";const process={env:{NODE_ENV:"production"}};const modules={'+parts.join(',\n')+'};const cache={};function require(id){if(cache[id])return cache[id].exports;if(!modules[id])throw new Error("Missing bundled module: "+id);const module={exports:{}};cache[id]=module;modules[id](require,module,module.exports);return module.exports;}const React=require("react");const ReactDOM=require("react-dom/client");\n';
const bundleSource=bootstrap+transformed.outputText+'\n})();\n';
if(mobile){
  if(!process.argv[3])throw Error('Provide an output path for the phone bundle.');
  fs.writeFileSync(process.argv[3],bundleSource);
  process.exit(0);
}
fs.writeFileSync(path.join(root,'assets/app.bundle.js'),bundleSource);
console.log('Built app.bundle.js from '+files.length+' source files.');

// A double-clickable snapshot: no web server, CDN, npm or network required.
const weekLabels=Object.fromEntries([...fs.readFileSync(path.join(root,'src/theme.js'),'utf8').matchAll(/id:"([^"]+)", label:"([^"]+)"/g)].map(m=>[m[1],m[2]]));
const weekDirs=fs.readdirSync(path.join(root,'weeks'),{withFileTypes:true}).filter(d=>d.isDirectory()).map(d=>d.name).sort();
const weeks=weekDirs.flatMap(id=>{const file=path.join(root,'weeks',id,'week.json');if(!fs.existsSync(file))return [];const data=JSON.parse(fs.readFileSync(file,'utf8'));return [{...data,id,label:data.label||weekLabels[id]||'Week of '+id}];});
const payload=JSON.stringify({weeks,preferences:JSON.parse(fs.readFileSync(path.join(root,'data/preferences.json'),'utf8')),nutrition:JSON.parse(fs.readFileSync(path.join(root,'data/nutrition.json'),'utf8'))}).replace(/</g,'\\u003c');
const css=fs.readFileSync(path.join(root,'assets/styles.css'),'utf8').replaceAll("url('shire-", "url('assets/shire-");
const bundle=fs.readFileSync(path.join(root,'assets/app.bundle.js'),'utf8').replace(/<\/script/gi,'<\\/script');
const html='<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Jake &amp; Laine — The Shire Table</title><style>'+css+'</style></head><body class="light"><div id="root"></div><script>window.MEAL_PLAN_DATA='+payload+';<\/script><script>'+bundle+'<\/script></body></html>';
fs.writeFileSync(path.join(root,'offline.html'),html);
console.log('Built double-clickable offline.html with '+weeks.length+' available weeks.');
