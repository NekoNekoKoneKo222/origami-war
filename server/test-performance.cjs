'use strict';
const assert=require('node:assert/strict');
const {BattleSimulation,CpuController,FIXED_DT}=require('./engine.cjs');
const {packState,makeDelta,applyDelta}=require('./state-codec.cjs');
const sim=new BattleSimulation(), cpu=new CpuController();sim.reset('soul_battle','programmer');let oldBytes=0,newBytes=0,count=0,previous,decoded,seq=0;let seed=1803;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);const start=performance.now();
for(let i=0;i<1800;i++){
 const inputs=new Map(sim.fighters.map(f=>[f.id,cpu.computeInput(sim,f,FIXED_DT)]));sim.step(FIXED_DT,inputs);
 if(i%3)continue;const raw={};for(const k of ['mode','timeRemaining','elapsed','finished','cameraShake','sandboxInfinite','fighters','projectiles','walls','summons','itemBoxes','jumpPads','tracks','zones','killFeed'])raw[k]=sim[k];
 const old=JSON.stringify({type:'state',state:raw,events:[],rankings:null},(k,v)=>v instanceof Set?[...v]:v instanceof Map?[...v]:v);const state=packState(raw);seq++;const packet=!previous||seq%80===1?{type:'state',seq,state,events:[],rankings:null}:{type:'state',seq,base:seq-1,delta:makeDelta(previous,state),events:[],rankings:null};const wire=JSON.stringify(packet);const m=JSON.parse(wire);decoded=m.state||applyDelta(decoded,m.delta);assert.deepEqual(decoded,state);oldBytes+=Buffer.byteLength(old);newBytes+=Buffer.byteLength(wire);previous=state;count++;
}
console.log(JSON.stringify({sampleSeconds:30,snapshots:count,fighters:sim.fighters.length,oldBytes,newBytes,reductionPercent:Math.round((1-newBytes/oldBytes)*1000)/10,elapsedMs:Math.round(performance.now()-start)},null,2));
