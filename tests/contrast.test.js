const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const context={React:{createContext:()=>({})}};
vm.createContext(context);vm.runInContext(fs.readFileSync(path.join(__dirname,'../src/theme.js'),'utf8'),context);
function lum(hex){const c=hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return c[0]*.2126+c[1]*.7152+c[2]*.0722;}
function ratio(a,b){const values=[lum(a),lum(b)].sort((x,y)=>y-x);return(values[0]+.05)/(values[1]+.05);}
for(const dark of [false,true]){
 const t=context.getT(dark);
 for(const [fg,bg] of [['text','card'],['textMid','card'],['textLight','card'],['textMid','tag'],['textLight','tag'],['blue','blueSoft'],['accent','accentSoft'],['green','greenSoft'],['gold','goldSoft'],['text','goldSoft'],['textMid','goldSoft']]){
  const value=ratio(t[fg],t[bg]);assert.ok(value>=4.5,`${dark?'dark':'light'} ${fg}/${bg}: ${value}`);
 }
}
const components=fs.readFileSync(path.join(__dirname,'../src/components.js'),'utf8');
assert.ok(!components.includes('background:"rgba(255,255,255,0.5)"'));
const ui=fs.readFileSync(path.join(__dirname,'../src/ShireWeek.js'),'utf8');
assert.ok(!ui.includes('Cauliflower stays at dinner and out of his work lunches.'));
assert.ok(ui.includes('shopping-uses'));
console.log('Passed light/dark text contrast ≥4.5:1, removed banner and dark macro-chip regression checks.');
