'use strict';
// V2 keyframes store shared fighter fields once. Backward-compatible peers still
// receive conventional state frames. Deltas use the same authoritative objects.
function equal(a,b){
 if(a===b)return true;
 if(!a||!b||typeof a!=='object'||typeof b!=='object')return false;
 if(Array.isArray(a)||Array.isArray(b)){
  if(!Array.isArray(a)||!Array.isArray(b)||a.length!==b.length)return false;
  for(let i=0;i<a.length;i++)if(!equal(a[i],b[i]))return false;return true;
 }
 const keys=Object.keys(a);if(keys.length!==Object.keys(b).length)return false;
 for(const k of keys)if(!Object.hasOwn(b,k)||!equal(a[k],b[k]))return false;return true;
}
function packState(state){
 const fighters=state.fighters||[];
 if(fighters.length<2)return {state};
 // Shared defaults are lossless. No compression of gameplay values.
 const defaults={};
 for(const k of Object.keys(fighters[0])){
  if(k==='id'||k==='characterId'||k==='name'||k==='team')continue;
  const v=fighters[0][k];
  if(fighters.every(f=>Object.hasOwn(f,k)&&equal(v,f[k])))defaults[k]=v;
 }
 const rows=fighters.map(f=>{const row={};for(const k of Object.keys(f))if(!Object.hasOwn(defaults,k))row[k]=f[k];return row;});
 return {compactState:{...state,fighters:rows},fighterDefaults:defaults};
}
module.exports={equal,packState};
