const { useState, useEffect, useContext, createContext, useCallback, useRef, useMemo } = React;
 
// ── Config ────────────────────────────────────────────────────────────
const WEEK_REGISTRY = [
  { id:"2026-W19", label:"Week of May 4, 2026" },
  { id:"2026-W20", label:"Week of May 11, 2026" },
  { id:"2026-W21", label:"Week of May 18, 2026" },
  { id:"2026-W22", label:"Week of May 25, 2026" },
  { id:"2026-W23", label:"Week of June 1, 2026" },
  { id:"2026-W24", label:"Week of June 8, 2026" },
  { id:"2026-W26", label:"Week of June 22, 2026" },
  { id:"2026-W29", label:"Week of July 13, 2026" },
  { id:"2026-W31", label:"Week of July 27, 2026" },
  { id:"2026-W32", label:"Week of August 3, 2026" },
  { id:"2026-W33", label:"Week of August 10, 2026" },
  { id:"2026-W35", label:"Week of August 24, 2026" },
  { id:"2026-W36", label:"Week of August 31, 2026" },
  { id:"2026-W38", label:"Week of September 14, 2026" },
  { id:"2026-W43", label:"Week of October 19, 2026" },
  { id:"2026-W44", label:"Week of October 26, 2026" },
  { id:"2026-W45", label:"Week of November 2, 2026" },
  { id:"2026-W46", label:"Week of November 9, 2026" },
  { id:"2026-W47", label:"Week of November 16, 2026" },
  { id:"2026-W48", label:"Week of November 23, 2026" },
  { id:"2026-W49", label:"Week of November 30, 2026", optional:true },
  { id:"2026-W50", label:"Week of December 7, 2026" },
  { id:"2026-W51", label:"Week of December 14, 2026" },
  { id:"2026-W52", label:"Week of December 21, 2026" },
  { id:"2026-W53", label:"Dec 28, 2026 – Jan 3, 2027" },
];
const CURRENT_WEEK_ID = "2026-W53";
const ACTIVE_WEEK_ID = globalThis.MEAL_PLAN_DATA?.active || CURRENT_WEEK_ID;
const WATER_GLASSES   = 8;
const WATER_OZ_EACH   = 16;
const WATER_TOTAL_OZ  = 128;
const WATER_KEY       = "jl_water";
const RATINGS_KEY     = "jl_ratings";
const DARK_KEY        = "jl_dark";
 
// ── Context ───────────────────────────────────────────────────────────
const SubsCtx    = createContext({ subs:{}, setSub:()=>{} });
const useSubs    = () => useContext(SubsCtx);
const DropCtx    = createContext({ openKey:null, setOpenKey:()=>{} });
const useDrop    = () => useContext(DropCtx);
const NutCtx     = createContext({});
const useNut     = () => useContext(NutCtx);
const DarkCtx    = createContext(false);
const useDark    = () => useContext(DarkCtx);
 
// ── Theme ─────────────────────────────────────────────────────────────
function getT(dark) {
  return dark ? {
    bg:"#131e17", card:"#202d22", border:"#46523d",
    accent:"#c7d3a4", accentSoft:"#2d3c2c",
    gold:"#dfc68f", goldSoft:"#302b1e",
    green:"#9dd0aa", greenSoft:"#203928",
    blue:"#a7d6f4", blueSoft:"#182c3b",
    text:"#f0eddf", textMid:"#d1d5c6", textLight:"#bac4b0",
    divider:"#52604b", tag:"#2d3929", tagBorder:"#617056",
    inputBg:"#273326",
  } : {
    bg:"#f4f0e5", card:"#fffdf7", border:"#ded7c3",
    accent:"#3d613f", accentSoft:"#e9efdf",
    gold:"#87612b", goldSoft:"#fdf4e3",
    green:"#3a6b4a", greenSoft:"#edf5ed",
    blue:"#2e5a7a", blueSoft:"#eef3f7",
    text:"#283d2e", textMid:"#58624c", textLight:"#69705c",
    divider:"#e8dfc8", tag:"#f5f0e8", tagBorder:"#e0d5c0",
    inputBg:"#faf7f2",
  };
}
 
const CLR = { cal:"#c8814a", protein:"#6b9e6b", carbs:"#c8a96a", fat:"#7a9ec0", fiber:"#9e7ab5" };
const MICRO_CLR = {
  sodium:"#e07040", potassium:"#6b9e6b", calcium:"#c8a96a", vitamin_d:"#e8c040",
  magnesium:"#7ab0c0", zinc:"#a07ab0", vitamin_c:"#e8804a", vitamin_b12:"#6ab08a",
  iron:"#c05050", vitamin_a:"#e0a030", folate:"#70a870", phosphorus:"#8090c0", selenium:"#b08060",
  fiber:"#9e7ab5"
};
 
// ── Water helpers ─────────────────────────────────────────────────────
function getTodayKey() { const d=new Date(); return `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`; }
function loadWater() {
  try {
    const {date,glasses}=JSON.parse(localStorage.getItem(WATER_KEY)||'{}');
    if(date===getTodayKey()&&Array.isArray(glasses)&&glasses.length===WATER_GLASSES&&
      glasses.every(v=>typeof v==='boolean'))return glasses;
  }catch{}
  return Array(WATER_GLASSES).fill(true);
}
function saveWater(g) { try{localStorage.setItem(WATER_KEY,JSON.stringify({date:getTodayKey(),glasses:g}));}catch{} }
 
// ── Rating helpers ────────────────────────────────────────────────────
function loadRatings() { try{return JSON.parse(localStorage.getItem(RATINGS_KEY)||"{}");}catch{return {};} }
function saveRatings(r) { try{localStorage.setItem(RATINGS_KEY,JSON.stringify(r));}catch{} }
const RATING_LABELS = {
  0:"Hard pass",1:"Not our thing",2:"Wouldn't make again",3:"Missing something",
  4:"It'll do",5:"Solid middle ground",6:"Genuinely enjoyed it",7:"Would request this again",
  8:"Really hit the spot",9:"Borderline perfect",10:"Make this every week!"
};
const SUBMIT_BTNS = [
  "🫒 That's a keeper","🍋 Squeeze it in","🧑‍🍳 Chef's kiss — save it",
  "🦐 Reel it in","🥗 Toss & save","🫙 Jar that rating",
  "🌿 Fresh take — saved","🍳 Plate it","🧄 Lock it in","🥂 Done — saved",
];
