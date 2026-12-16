"use strict";
const assert=require("node:assert/strict");
const http=require("node:http");
const WS=require("ws");
const {installAnomalyOnline}=require("./anomaly-online.cjs");
const server=http.createServer((req,res)=>res.end("ok"));
const wss=installAnomalyOnline(server);
const wait=(fn,ms=8000)=>new Promise((resolve,reject)=>{const start=Date.now();const tick=()=>{let v;try{v=fn()}catch(e){return reject(e)}if(v)return resolve(v);if(Date.now()-start>ms)return reject(Error("timeout"));setTimeout(tick,20)};tick()});
const clients=[];
let interval;
function peer(port){const ws=new WS("ws://127.0.0.1:"+port+"/anomaly/socket",{origin:"http://127.0.0.1:"+port});const p={ws,messages:[],seq:0};clients.push(p);ws.on("message",m=>p.messages.push(JSON.parse(m)));return p;}
const send=(p,m)=>p.ws.send(JSON.stringify(m));
const input=(p,v)=>send(p,{type:"input",seq:++p.seq,input:v});
const latest=p=>p.messages.filter(m=>m.type==="state").at(-1)?.state;
const welcome=p=>wait(()=>p.messages.find(m=>m.type==="welcome"||m.type==="error"));
(async()=>{
 await new Promise(r=>server.listen(0,"127.0.0.1",r));const port=server.address().port;
 const a=peer(port);await wait(()=>a.ws.readyState===1);
 send(a,{type:"create",map:"CONTAINMENT_FACILITY",max:3,cpu:true,anomalyId:"A-001"});const aw=await welcome(a);assert.equal(aw.type,"welcome");assert.equal(aw.state.fighters.length,3);
 const b=peer(port);await wait(()=>b.ws.readyState===1);send(b,{type:"join",code:aw.code,anomalyId:"A-001"});const bw=await welcome(b);assert.equal(bw.type,"welcome");assert.equal(bw.state.fighters.length,3);assert.equal(bw.state.fighters.filter(f=>f.id.startsWith("cpu-")).length,1);
 const initial=bw.state.fighters.find(f=>f.id===bw.id);
 interval=setInterval(()=>input(b,{moveZ:1,cameraYaw:0,hp:9999}),35);
 const moved=await wait(()=>latest(a)?.fighters.find(f=>f.id===bw.id&&Math.abs(f.z-initial.z)>1));assert.ok(moved.hp<=100);
 clearInterval(interval);interval=null;
 b.ws.terminate();const c=peer(port);await wait(()=>c.ws.readyState===1);send(c,{type:"resume",code:bw.code,token:bw.token});const cw=await welcome(c);assert.equal(cw.id,bw.id);
 send(c,{type:"leave"});await wait(()=>latest(a)?.fighters.filter(f=>f.id.startsWith("cpu-")).length===2);
 send(a,{type:"leave"});
 // Separate two-human room, no CPU, verify authoritative HP damage.
 const d=peer(port),e=peer(port);await wait(()=>d.ws.readyState===1&&e.ws.readyState===1);
 send(d,{type:"create",map:"CONTAINMENT_FACILITY",max:2,cpu:false,anomalyId:"A-001"});const dw=await welcome(d);
 send(e,{type:"join",code:dw.code,anomalyId:"A-001"});const ew=await welcome(e);assert.equal(ew.state.fighters.length,2);
 interval=setInterval(()=>{
   const s=latest(d);if(!s)return;
   const x=s.fighters.find(f=>f.id===dw.id),y=s.fighters.find(f=>f.id===ew.id);if(!x||!y)return;
   const dx=y.x-x.x,dz=y.z-x.z,dist=Math.hypot(dx,dz);
   input(d,{moveZ:dist>2?1:0,cameraYaw:Math.atan2(-dx,-dz),attackPressed:dist<3.1});
   input(e,{moveZ:0,cameraYaw:0,hp:9999});
 },40);
 const hit=await wait(()=>latest(d)?.fighters.find(f=>f.id===ew.id&&f.hp<100),12000);assert.ok(hit.hp<100);
 console.log("ANOMALY ONLINE tests passed: rooms, CPU fill, position sync, reconnect and server-authoritative damage.");
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{clearInterval(interval);for(const p of clients)p.ws.terminate();server.close();wss.close();});
