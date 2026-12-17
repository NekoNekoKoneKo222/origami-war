'use strict';
const http=require('node:http'),assert=require('node:assert/strict');
const {BattleSimulation}=require('../server/engine.cjs');
const {unpackRows}=require('../server/snapshot-codec.cjs');
const original=BattleSimulation.prototype.step;
// Controlled setup only for test: put both players within Shift's combat radius.
let configured=false;
BattleSimulation.prototype.step=function(dt,inputs){
 if(!configured&&this.fighters.length===2){configured=true;this.fighters.forEach((f,i)=>Object.assign(f,{x:i*3,z:0,invulnTimer:0,soulShiftCooldown:0,hp:50}));}
 return original.call(this,dt,inputs);
};
const server=http.createServer((q,r)=>r.end('ok'));require('../server/online.cjs').attach(server);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function peer(port,token){
 const w=new WebSocket('ws://127.0.0.1:'+port+'/sv-ws'+(token?'?resume='+token:''));
 let state=null,seq=0,queue=[];w.onmessage=e=>{
  const m=JSON.parse(e.data);queue.push(m);
  if(m.type!=='state')return;
  if(m.state)state=m.state;else if(m.compactState)state={...m.compactState,fighters:m.compactState.fighters.map(f=>({...m.fighterDefaults,...f}))};
  else {assert.equal(m.base,seq);for(const [k,v] of Object.entries(m.delta)){
   if(v?.rows||v?.patches){const old=new Map(state[k].map((x,i)=>[x.id??i,x]));for(const [id,p] of unpackRows(v))old.set(id,{...(old.get(id)||{}),...p});state[k]=(v.ids||state[k].map((x,i)=>x.id??i)).map(id=>old.get(id));}
   else state[k]=v;
  }}
  seq=m.seq;w.send(JSON.stringify({type:'ack',seq}));
 };
 return {w,get state(){return state},send:m=>w.send(JSON.stringify(m)),async next(type){for(let i=0;i<250;i++){const n=queue.findIndex(m=>m.type===type);if(n>=0)return queue.splice(n,1)[0];await sleep(20);}throw Error('timeout '+type);}};
}
async function until(fn){for(let i=0;i<150;i++){if(fn())return;await sleep(20);}throw Error('state timeout');}
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const port=server.address().port;let a=peer(port),b=peer(port);
 const ah=await a.next('hello'),bh=await b.next('hello');
 a.send({type:'quality',lite:true,snapshotVersion:3});b.send({type:'quality',lite:true,snapshotVersion:3});
 a.send({type:'join',char:'lightbearer',mode:'duel',mapId:'training_grid'});const lobby=await a.next('lobby');
 b.send({type:'join',code:lobby.code,char:'chronos'});await b.next('lobby');await a.next('lobby');
 a.send({type:'start'});await a.next('start');await b.next('start');await a.next('state');await b.next('state');
 await until(()=>a.state.fighters.find(f=>f.id===ah.id).soulShiftCooldown===0);
 const initialHp=a.state.fighters.find(f=>f.id===ah.id).hp;
 a.send({type:'input',seq:1,input:{soulShiftPressed:true,aimX:1}});
 await until(()=>a.state.fighters.find(f=>f.id===ah.id).soulShiftTimer>0&&b.state.fighters.find(f=>f.id===ah.id).soulShiftTimer>0);
 const own=()=>a.state.fighters.find(f=>f.id===ah.id);
 assert(own().hp>=initialHp+6&&own().hp<initialHp+10);const healedHp=own().hp;
 a.send({type:'input',seq:2,input:{soulShiftPressed:true,aimX:1,soulShiftCooldown:0,hp:999}});
 await sleep(200);assert(own().hp<healedHp+5);assert(own().soulShiftCooldown>15);
 b.send({type:'input',seq:1,input:{soulShiftPressed:true,aimX:-1}});
 await until(()=>own().slowTimer>0);
 assert(own().slowFactor===.75);
 a.w.close();b.w.close();await sleep(500);
 a=peer(port,ah.token);b=peer(port,bh.token);
 const ar=await a.next('hello'),br=await b.next('hello');assert.equal(ar.id,ah.id);assert.equal(br.id,bh.id);assert(ar.resumed&&br.resumed);
 await Promise.all([a.next('start'),b.next('start')]);await Promise.all([a.next('state'),b.next('state')]);
 assert(!a.state.finished&&a.state.fighters.length===2);
 a.send({type:'leave'});a.w.close();b.w.close();server.close();
 console.log('PASS V3 online Soul Shift authority, forged CD/HP ignored, both clients receive effects, dual reconnect');
})().catch(e=>{console.error(e);process.exit(1)});
