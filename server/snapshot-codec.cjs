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
// V3 repeated field names are transmitted once per entity collection.
// Choose a dictionary only when it saves bytes without dropping any values.
function packDelta(delta){
 const out={...delta};
 for(const k of Object.keys(delta)){
  const patch=delta[k];if(!patch||!Array.isArray(patch.patches)||patch.patches.length<4)continue;
  const fields=[],index=new Map(),rows=[];let savings=0;
  for(const [id,p] of patch.patches){
   const row=[id];
   for(const key of Object.keys(p)){
    let i=index.get(key);
    if(i===undefined){i=fields.length;fields.push(key);index.set(key,i);savings-=key.length+3;}
    savings+=key.length+2-String(i).length;row.push(i,p[key]);
   }
   rows.push(row);
  }
  if(savings<64)continue;
  const candidate={...(patch.ids?{ids:patch.ids}:{}),fields,rows};
  if(JSON.stringify(candidate).length<JSON.stringify(patch).length)out[k]=candidate;
 }
 return out;
}
function unpackRows(patch){
 if(!patch.rows)return patch.patches;
 return patch.rows.map(row=>{
  const p={};for(let i=1;i<row.length;i+=2)p[patch.fields[row[i]]]=row[i+1];
  return [row[0],p];
 });
}
module.exports={equal,packState,packDelta,unpackRows};
