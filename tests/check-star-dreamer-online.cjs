'use strict';
const assert=require('node:assert/strict'),http=require('node:http');
const server=http.createServer((q,r)=>r.end('ok'));require('../server/online.cjs').attach(server);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function peer(port,token){const w=new WebSocket(`ws://127.0.0.1:${port}/ws${token?'?resume='+token:''}`);let queue=[],state=null,seq=0,bytes=0,frames=0;w.onmessage=e=>{bytes+=e.data.length;const m=JSON.parse(e.data);if(m.type==='state'){frames++;if(m.compactState){state={...m.compactState,fighters:m.compactState.fighters.map(f=>({...m.fighterDefaults,...f}))};if(process.env.PV_COMPACT)assert(Object.keys(m.fighterDefaults).length>30);}else if(m.state)state=m.state;else{assert.equal(m.base,seq);for(const [k,v] of Object.entries(m.delta)){if(v&&(v.patches||v.rows)){const old=new Map(state[k].map((x,i)=>[x.id??i,x]));for(const [id,p] of require("../server/snapshot-codec.cjs").unpackRows(v))old.set(id,{...(old.get(id)||{}),...p});state[k]=(v.ids||state[k].map((x,i)=>x.id??i)).map(id=>old.get(id));}else state[k]=v;}}seq=m.seq;if(frames%3===1||m.state||m.compactState)w.send(JSON.stringify({type:'ack',seq}));}queue.push(m);};return {w,send:m=>w.send(JSON.stringify(m)),get state(){return state},get bytes(){return bytes},get frames(){return frames},async next(type){for(let i=0;i<250;i++){const n=queue.findIndex(m=>m.type===type);if(n>=0)return queue.splice(n,1)[0];await wait(20);}throw Error('timeout '+type);},close:()=>w.close()};}

async function until(fn,label){for(let i=0;i<100;i++){if(fn())return;await wait(25);}throw Error(label);}
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const port=server.address().port,a=peer(port),b=peer(port);
 const ah=await a.next('hello');await b.next('hello');a.send({type:'join',char:'aster',mode:'duel',mapId:'training_grid'});const l=await a.next('lobby');
 b.send({type:'join',code:l.code,char:'collector'});await b.next('lobby');await a.next('lobby');a.send({type:'quality',lite:true,snapshotVersion:3});b.send({type:'quality',lite:true,snapshotVersion:2});a.send({type:'start'});await a.next('start');await b.next('start');await a.next('state');await b.next('state');
 const own=()=>a.state.fighters.find(f=>f.id===ah.id),enemy=()=>a.state.fighters.find(f=>f.id!==ah.id);
 const dx=enemy().x-own().x,dz=enemy().z-own().z,d=Math.hypot(dx,dz)||1,aim={aimX:dx/d,aimZ:dz/d};
 a.send({type:'input',seq:1,input:{...aim,skill1Pressed:true}});
 await until(()=>a.state.projectiles.some(p=>p.ownerId===ah.id&&p.kind==='aster_orb'),'network Q orb not seen');
 a.send({type:'input',seq:2,input:{...aim,skill1Pressed:true}});
 await until(()=>a.state.projectiles.some(p=>p.ownerId===ah.id&&p.kind==='aster_split'),'network Q recast not seen');
 assert(!a.state.projectiles.some(p=>p.ownerId===ah.id&&p.kind==='aster_orb'));
 a.send({type:'input',seq:3,input:{...aim,skill2Pressed:true}});
 await until(()=>a.state.zones.some(z=>z.ownerId===ah.id&&z.kind==='aster_lightning'),'network E zones not seen');
 await until(()=>b.state.zones.some(z=>z.ownerId===ah.id&&z.kind==='aster_lightning'),'opponent E zones not seen');
 a.send({type:'leave'});a.close();b.close();server.close();console.log('PASS STAR DREAMER online authoritative Q, free split and E, mixed V3/V2 snapshot clients');
})().catch(e=>{console.error(e);process.exit(1)});
