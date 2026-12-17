'use strict';
const assert=require('node:assert/strict'),http=require('node:http');
const {BattleSimulation}=require('../server/engine.cjs');
const {decodeMasteryToken}=require('../server/mastery-profile.cjs');
// Simulate a match nearing its time limit after legitimate server-observed combat.
// Client does not get direct access to the simulation or the signing secret.
const originalStep=BattleSimulation.prototype.step;let steps=0;
BattleSimulation.prototype.step=function(dt,inputs){
 originalStep.call(this,dt,inputs);
 if(++steps===120){for(const f of this.fighters)if(f.isPlayer)f.masteryMatch={skills:3,otherSkills:0,damage:32,ults:1,links:3,charges:2,clutch:1,ultKOs:1};this.timeRemaining=.04;}
};
const server=http.createServer((q,r)=>r.end('ok'));require('../server/online.cjs').attach(server);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function peer(port){const w=new WebSocket('ws://127.0.0.1:'+port+'/sv-ws');const queue=[];w.onmessage=e=>{const m=JSON.parse(e.data);queue.push(m);if(m.type==='state')w.send(JSON.stringify({type:'ack',seq:m.seq}));};return {w,send:x=>w.send(JSON.stringify(x)),async next(pred){for(let i=0;i<300;i++){const n=queue.findIndex(pred);if(n>=0)return queue.splice(n,1)[0];await wait(20);}throw Error('timeout');}}}
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const port=server.address().port,a=peer(port),b=peer(port);
 await Promise.all([a.next(m=>m.type==='hello'),b.next(m=>m.type==='hello')]);
 a.send({type:'join',char:'aster',mode:'duel'});const l=await a.next(m=>m.type==='lobby');b.send({type:'join',code:l.code,char:'bug'});await b.next(m=>m.type==='lobby');await a.next(m=>m.type==='lobby');a.send({type:'start'});
 const [af,bf]=await Promise.all([a.next(m=>m.type==='state'&&m.masteryToken),b.next(m=>m.type==='state'&&m.masteryToken)]);
 assert.deepEqual(af.masteryProfile,{aster:[3,2,1,1]});assert.deepEqual(bf.masteryProfile,{bug:[0,32,0,1]});
 assert.deepEqual(decodeMasteryToken(af.masteryToken),af.masteryProfile);assert.deepEqual(decodeMasteryToken(bf.masteryToken),bf.masteryProfile);
 a.send({type:'leave'});b.send({type:'leave'});a.w.close();b.w.close();server.close();console.log('PASS two match-completion mastery profiles, signed and private on the WebSocket transport');
})().catch(e=>{console.error(e);process.exit(1)});
