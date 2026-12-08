'use strict';
const crypto=require('node:crypto');
const {BattleSimulation,CpuController,FIXED_DT,CHARACTERS,CHARACTER_LIST,CITY_CROSSING_SPAWNS}=require('./engine.cjs');
const rooms=new Map(), peers=new Set();
const PROTOCOL=17;
const { packState, makeDelta } = require('./state-codec.cjs');
const modes=['soul_battle','team_battle','duel'];
const cap=m=>m==='duel'?2:8;
const edges=['dashPressed','skill1Pressed','skill2Pressed','ultPressed','releaseTogglePressed','parryPressed'];
function frame(text,op=1){const b=Buffer.isBuffer(text)?text:Buffer.from(text); const n=b.length;const h=Buffer.alloc(n<126?2:n<65536?4:10);h[0]=128|op; if(n<126)h[1]=n;else if(n<65536){h[1]=126;h.writeUInt16BE(n,2);}else{h[1]=127;h.writeBigUInt64BE(BigInt(n),2);}return Buffer.concat([h,b]);}
function send(p,obj){if(!p.socket.destroyed&&p.socket.writableLength<512000)p.socket.write(frame(JSON.stringify(obj)));}
function drop(p){leave(p);peers.delete(p);}
function error(p,message){send(p,{type:'error',message});}
function lobby(r){const data={type:'lobby',code:r.code,mode:r.mode,cpu:r.cpu,host:r.host,capacity:cap(r.mode),members:r.members.map(p=>({id:p.id,char:p.char}))};for(const p of r.members)send(p,data);}
function leave(p){const r=p.room;if(!r)return;p.room=null;r.members=r.members.filter(x=>x!==p); if(!r.members.length){rooms.delete(r.code);return;}if(r.host===p.id)r.host=r.members[0].id;if(!r.sim)lobby(r);else if(r.sim.finished){}else{const f=r.sim.fighters.find(f=>f.id===p.id);if(f){f.isPlayer=false;if(!r.cpu){r.sim.fighters=r.sim.fighters.filter(x=>x!==f);for(const k of ['projectiles','summons','walls','zones','tracks','itemBoxes','jumpPads'])r.sim[k]=r.sim[k].filter(x=>x.ownerId!==p.id);}} if(!r.cpu&&r.members.length<2){r.sim.finished=true;for(const q of r.members)send(q,{type:'ended',message:'相手が退出したため試合終了'});}}}
function join(p,m){if(p.room)leave(p);if(!modes.includes(m.mode)&&!m.code)return error(p,'このモードはオンライン非対応です');if(!Object.hasOwn(CHARACTERS,m.char))return error(p,'キャラクターが無効です');let r;
 if(m.code){r=rooms.get(String(m.code));if(!r||r.sim||r.members.length>=cap(r.mode))return error(p,'参加できるルームがありません');}else{r=[...rooms.values()].find(r=>!r.sim&&r.mode===m.mode&&r.members.length<cap(r.mode));if(!r){if(rooms.size>=8)return error(p,'ルーム上限に達しました');let code;do{code=String(crypto.randomInt(100000,1000000));}while(rooms.has(code));r={code,mode:m.mode,cpu:true,host:p.id,members:[],sim:null};rooms.set(code,r);}}
 p.char=m.char;p.room=r;r.members.push(p);lobby(r);
}
function start(p){const r=p.room;if(!r||r.host!==p.id||r.sim)return;const n=r.members.length;if(!r.cpu&&(n<2||(r.mode==='team_battle'&&n%2)))return error(p,'CPUなしでは2人以上（チーム戦は偶数）が必要です');const sim=new BattleSimulation();sim.reset(r.mode,r.members[0].char);const total=r.cpu?cap(r.mode):n;sim.fighters=[];const events=[];const emit=sim.emit.bind(sim);sim.emit=(type,data)=>{if(type!=='gameover'&&events.length<300)events.push({type,data});return emit(type,data);};
 const assigned=r.members.map((p,i)=>({id:p.id,char:p.char,human:true,team:r.mode==='team_battle'?i%2:i}));for(let i=n;i<total;i++)assigned.push({id:'bot_'+i,char:CHARACTER_LIST[(i+3)%CHARACTER_LIST.length],human:false,team:r.mode==='team_battle'?i%2:i});
 for(let i=0;i<assigned.length;i++){const a=assigned[i],sp=CITY_CROSSING_SPAWNS[i];sim.fighters.push(sim.createFighter(a.id,CHARACTERS[a.char].name+' #'+(i+1)+(a.human?'':' [CPU]'),a.char,a.human,sp.x,sp.z,a.team));}
 r.sim=sim;r.brain=new CpuController();r.events=events;r.tick=0;for(const q of r.members){q.input={};q.attackDesired=false;q.lastInput=0;q.snapPending=[];q.snapBase=null;q.snapSeq=0;q.snapKeyAt=0;q.lastSentTick=-100;q.snapEvents=[];q.needsFull=true;send(q,{type:'start',id:q.id,mode:r.mode,cpu:r.cpu});}snapshot(r);
}
// Latest-state streaming. ACK is telemetry and a slow-receiver safety limit, not a per-packet send gate.
function snapshot(r){
 const s=r.sim,now=performance.now();
 // Keep each peer's event stream independent; bounded backlog prevents stale VFX storms.
 const events=r.events.splice(0);for(const p of r.members){p.snapEvents=(p.snapEvents||[]).concat(events).slice(-64);}
 const targets=[];for(const p of r.members){
   if(p.socket.destroyed)continue;
   if(p.socket.writableLength>262144){p.socket.destroy();continue;}
   const pending=p.snapPending||[];
   if(pending.length&&now-pending[0].at>10000){p.socket.destroy();continue;}
   const interval=p.preset==='lite'?6:p.preset==='high'?2:3;
   // No RTT-dependent throttling or stop-and-wait. Only real backpressure or a receiver
   // that has stopped acknowledging for >1.5s slows snapshots. Always preserve delta order.
   const stalled=pending.length>=48 || (pending.length>0 && now-pending[0].at>1500);
   if(!s.finished&&(p.socket.writableLength>8192||stalled||(!p.needsFull&&r.tick-p.lastSentTick<interval)))continue;
   targets.push(p);
 }
 if(!targets.length)return;
 const seq=(r.seq||0)+1;r.seq=seq;
 const raw={};for(const k of ['mode','timeRemaining','elapsed','finished','cameraShake','sandboxInfinite','fighters','projectiles','walls','summons','itemBoxes','jumpPads','tracks','zones','killFeed'])raw[k]=s[k];
 const state=packState(raw),rankings=s.finished?s.getRankings():null;
 const cache=new Map();const fullStateBytes=JSON.stringify(state).length;
 for(const p of targets){
   const common={type:'state',room:r.code,seq,tick:r.tick,events:p.snapEvents.splice(0),rankings};
   let packet=null;
   if(p.snapBase&&!p.needsFull&&!s.finished&&now-p.snapKeyAt<10000){let delta=cache.get(p.snapSeq);if(!delta){delta=makeDelta(p.snapBase,state);cache.set(p.snapSeq,delta);}if(JSON.stringify(delta).length<fullStateBytes)packet=frame(JSON.stringify({...common,base:p.snapSeq,delta}));}
   if(!packet){packet=frame(JSON.stringify({...common,state}));p.snapKeyAt=now;}
   p.socket.write(packet);p.lastSentTick=r.tick;p.snapBase=state;p.snapSeq=seq;p.needsFull=false;
   (p.snapPending||=[]).push({seq,at:now});
 }
}
function acknowledge(p,m){if(!p.room?.sim||m.room!==p.room.code||!Number.isSafeInteger(m.seq))return;const pending=p.snapPending||[],i=pending.findIndex(x=>x.seq===m.seq);if(i<0)return;const rtt=performance.now()-pending[i].at;p.snapRTT=p.snapRTT?0.75*p.snapRTT+0.25*rtt:rtt;p.snapPending=pending.slice(i+1);}
function input(p,m){if(!p.room?.sim||p.room.sim.finished||!m.input||typeof m.input!=='object')return;const a=m.input,b=p.input||{};const clamp=v=>typeof v==='number'&&Number.isFinite(v)?Math.max(-1,Math.min(1,v)):0;for(const k of ['moveX','moveZ'])b[k]=clamp(a[k]);if(!edges.some(k=>b[k])||edges.some(k=>a[k]===true)){b.aimX=clamp(a.aimX);b.aimZ=clamp(a.aimZ);}p.attackDesired=a.attackHeld===true;b.attackHeld=b.attackHeld===true||p.attackDesired;for(const k of edges)b[k]=b[k]||a[k]===true;if(Number.isInteger(a.switchSlot)&&a.switchSlot>=0&&a.switchSlot<3)b.switchSlot=a.switchSlot;if(['move','protect','attack'].includes(a.clickMenuChoice))b.clickMenuChoice=a.clickMenuChoice;if(['turret','jumppad','shelter'].includes(a.constBuildChoice))b.constBuildChoice=a.constBuildChoice;b.curveSpin=clamp(a.curveSpin);b.aimTargetDist=typeof a.aimTargetDist==='number'&&Number.isFinite(a.aimTargetDist)?Math.max(0,Math.min(40,a.aimTargetDist)):undefined;b.autoAimUsed=a.autoAimUsed===true;p.input=b;p.lastInput=Date.now();}
function message(p,m){if(!m||typeof m!=='object')return;switch(m.type){case 'join':if(!p.room?.sim)join(p,m);break;case 'cpu':if(p.room&&!p.room.sim&&p.room.host===p.id&&typeof m.enabled==='boolean'){p.room.cpu=m.enabled;lobby(p.room);}break;case 'start':try{start(p);}catch(e){console.error('start failed',e);if(p.room){p.room.sim=null;p.room.previous=null;p.room.seq=0;for(const q of p.room.members)error(q,'試合開始エラー。サーバーログを確認してください。');lobby(p.room);}}break;case 'leave':leave(p);break;case 'input':input(p,m);break;case 'net':p.preset=['lite','normal','high'].includes(m.preset)?m.preset:'normal';break;case 'ack':acknowledge(p,m);break;case 'resync':p.needsFull=true;p.snapPending=[];p.snapBase=null;break;case 'ping':if(typeof m.t==='number')send(p,{type:'pong',t:m.t});break;}}
let last=performance.now(),acc=0;setInterval(()=>{const dirty=new Set();const now=performance.now();acc+=Math.min(.1,(now-last)/1000);last=now;while(acc>=FIXED_DT){acc-=FIXED_DT;for(const r of rooms.values()){if(!r.sim||r.sim.finished)continue;const inputs=new Map(), byId=new Map(r.members.map(p=>[p.id,p])), inputNow=Date.now();for(const f of r.sim.fighters){const p=byId.get(f.id);if(p){const b=p.input||{};if(inputNow-p.lastInput<350)inputs.set(f.id,{...r.sim.emptyInput(f),...b});b.attackHeld=p.attackDesired===true;for(const k of edges)b[k]=false;b.switchSlot=-1;b.clickMenuChoice=null;b.constBuildChoice=null;}else if(r.cpu)inputs.set(f.id,r.brain.computeInput(r.sim,f,FIXED_DT));}try{r.sim.step(FIXED_DT,inputs);++r.tick;dirty.add(r);}catch(e){console.error('match error',e);r.sim.finished=true;for(const p of r.members)send(p,{type:'ended',message:'試合処理エラー'});}}}for(const r of dirty)snapshot(r);},8).unref();
// The backend is loopback-only. Accept the original public Host, or the proxy's
// forwarded Host when it matches the browser Origin. Reject unrelated origins.
function sameOrigin(req){
 const raw=req.headers.origin;if(!raw)return true;
 try{const o=new URL(raw);if(!['http:','https:'].includes(o.protocol))return false;
 const host=String(req.headers.host||'').toLowerCase();const forwarded=String(req.headers['x-forwarded-host']||'').trim().toLowerCase();
 return o.host.toLowerCase()===host || (o.protocol==='https:'&&o.hostname.endsWith('.ts.net')&&(o.host.toLowerCase()===forwarded||o.host.toLowerCase()===String(process.env.PV_PUBLIC_HOST||'').trim().toLowerCase()));
 }catch{return false;}
}
function attach(server){server.on('upgrade',(req,socket,head)=>{if(!['/ws','/WW/ws'].includes(req.url)||req.headers.upgrade?.toLowerCase()!=='websocket'||req.headers['sec-websocket-version']!=='13'||!/^[-A-Za-z0-9+/]{22}==$/.test(req.headers['sec-websocket-key']||'')||!sameOrigin(req)||peers.size>=100){console.warn('WS rejected:',req.url,'host=',req.headers.host,'origin=',req.headers.origin);socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');return;}
 const accept=crypto.createHash('sha1').update(req.headers['sec-websocket-key']+'258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');socket.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: '+accept+'\r\n\r\n');socket.setNoDelay(true);socket.setKeepAlive(true,15000);const p={id:'p_'+crypto.randomBytes(6).toString('hex'),socket,buffer:Buffer.alloc(0),input:{},lastInput:0,rateAt:Date.now(),rate:0,preset:'normal',snapPending:[],snapRTT:0};peers.add(p);send(p,{type:'hello',id:p.id,protocol:PROTOCOL});
 function data(chunk){p.buffer=Buffer.concat([p.buffer,chunk]);if(p.buffer.length>65536)return socket.destroy();while(p.buffer.length>=2){const b=p.buffer,op=b[0]&15;let len=b[1]&127,off=2;if(!(b[0]&128)||!(b[1]&128)||(b[0]&112))return socket.destroy();if(len===126){if(b.length<4)return;len=b.readUInt16BE(2);off=4;}else if(len===127)return socket.destroy();if(len>4096||(op>=8&&len>125))return socket.destroy();if(b.length<off+4+len)return;const mask=b.subarray(off,off+4),payload=Buffer.from(b.subarray(off+4,off+4+len));for(let i=0;i<len;i++)payload[i]^=mask[i%4];p.buffer=b.subarray(off+4+len);if(op===8){socket.end(frame(Buffer.alloc(0),8));return;}if(op===9){socket.write(frame(payload,10));continue;}if(op===10){p.lastPong=Date.now();continue;}if(op!==1)return socket.destroy();if(Date.now()-p.rateAt>1000){p.rateAt=Date.now();p.rate=0;}if(++p.rate>150)return socket.destroy();try{message(p,JSON.parse(payload.toString('utf8')));}catch(e){error(p,'通信データが無効です');}}}
 socket.on('data',data);socket.on('error',()=>socket.destroy());socket.on('close',()=>drop(p));if(head.length)data(head);
 });}
setInterval(()=>{const now=Date.now();for(const p of peers){if(p.lastPong&&now-p.lastPong>45000){p.socket.destroy();continue;}if(!p.lastPong)p.lastPong=now;if(!p.socket.destroyed)p.socket.write(frame(Buffer.alloc(0),9));}},15000).unref();
module.exports={attach,PROTOCOL};
