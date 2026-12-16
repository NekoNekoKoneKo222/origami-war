import * as THREE from 'three';
import { BattleSimulation } from './combat';
import { MapBuilder } from './maps';
import { ANOMALY_MAP } from './data/anomalies';
import { WebSocketServer } from 'ws';
import { randomBytes } from 'node:crypto';
const blank = {moveX:0,moveZ:0,cameraYaw:0,cameraPitch:0,jumpPressed:false,dashPressed:false,ukemiPressed:false,attackPressed:false,abilityPressed:false,qPressed:false};
const keys=['jumpPressed','dashPressed','ukemiPressed','attackPressed','abilityPressed','qPressed'];
const maps = ['VOID_ISLANDS','CONTAINMENT_FACILITY','REVERSE_CITY'];
const supports=['NONE','SUP_PARACHUTE','SUP_SAFETY','SUP_BATTERY','SUP_DETECTOR','SUP_BOOTS','SUP_LENS'];
const rooms=new Map<string,any>();
const noop=()=>{};
const proxy=(overrides:any={})=>new Proxy(overrides,{get:(o,k)=>k in o?o[k]:noop});
const send=(ws:any,msg:any)=>{if(ws?.readyState===1&&ws.bufferedAmount<512000)ws.send(JSON.stringify(msg));};
const code=()=>randomBytes(4).toString('hex').toUpperCase();
function makeRoom(map:string,max:number,cpu:boolean){
  const room:any={code:code(),map,max,cpu,players:new Map(),counter:0,events:[],last:Date.now()};
  const event=(kind:string,...args:any[])=>{if(room.events.length<100)room.events.push({kind,args});};
  room.sim=new BattleSimulation(new THREE.Scene(),proxy({hitstopTimer:0,slowMoTimer:0,spawnRing:(...a:any[])=>event('ring',...a),spawnBurst:(...a:any[])=>event('burst',...a),spawnFloatingText:(...a:any[])=>event('text',...a)}),proxy(),proxy({
    onKill:(killer:string,victim:string,weapon:string)=>event('kill',killer,victim,weapon),
    onToast:(msg:string)=>event('toast',msg),
    onDisasterStart:(id:string)=>event('toast','異常災害: '+id),
    onMiniEventStart:(id:string)=>event('toast','イベント: '+id)
  }));
  room.sim.startMatch(new MapBuilder().build(map as any),'FREE_BATTLE','A-001',false,1,false);
  room.sim.removeOnlineFighter('player');rooms.set(room.code,room);return room;
}
function bots(r:any){
  const wanted=r.cpu?Math.max(0,r.max-r.players.size):0;
  const existing=r.sim.fighters.filter((f:any)=>f.id.startsWith('cpu-'));
  while(existing.length>wanted)r.sim.removeOnlineFighter(existing.pop().id);
  while(existing.length<wanted){const n=++r.counter;existing.push(r.sim.addOnlineFighter('cpu-'+n,'CPU-'+n,['A-001','A-002','A-012','A-021','A-010'][n%5],false,n,false));}
}
function join(r:any,ws:any,msg:any){
  if(r.players.size>=r.max)throw Error('ルームが満員です');
  const token=randomBytes(24).toString('hex'),id='p-'+(++r.counter);
  const aid=typeof msg.anomalyId==='string'&&Object.hasOwn(ANOMALY_MAP,msg.anomalyId)?msg.anomalyId:'A-001';
  const name='研究員 '+r.counter;
  const p={id,token,ws,input:{...blank},last:Date.now(),seq:0};
  r.players.set(token,p);ws.member={r,p};r.last=Date.now();bots(r);
  r.sim.addOnlineFighter(id,name,aid,msg.awakened===true,r.counter,true,supports.includes(msg.support)?msg.support:'NONE');
  send(ws,{type:'welcome',code:r.code,token,id,map:r.map,max:r.max,cpu:r.cpu,state:r.sim.onlineSnapshot()});
}
function leave(ws:any,immediate:boolean){
 const m=ws.member;if(!m||m.p.ws!==ws)return;const {r,p}=m;ws.member=null;p.ws=null;p.input={...blank};p.last=Date.now();
 if(immediate){r.players.delete(p.token);r.sim.removeOnlineFighter(p.id);bots(r);}
}
export function installAnomalyOnline(server:any){
 const wss=new WebSocketServer({noServer:true,maxPayload:4096,perMessageDeflate:false});
 server.on('upgrade',(req:any,socket:any,head:any)=>{
  if(req.url?.split('?')[0]!=='/anomaly/socket'){socket.destroy();return;}
  try{const origin=req.headers.origin;if(!origin||new URL(origin).host!==req.headers.host&&new URL(origin).host!==req.headers['x-forwarded-host'])throw Error();}
  catch{socket.destroy();return;}
  if(wss.clients.size>=128){socket.destroy();return;}
  wss.handleUpgrade(req,socket,head,ws=>wss.emit('connection',ws,req));
 });
 wss.on('connection',(ws:any)=>{
  ws.alive=true;ws.on('pong',()=>ws.alive=true);
  let count=0,at=Date.now();const expire=setTimeout(()=>{if(!ws.member)ws.close(1008,'join required');},10000);expire.unref();
  ws.on('error',noop);ws.on('close',()=>{clearTimeout(expire);leave(ws,false);});
  ws.on('message',(raw:any)=>{
   try{
    const now=Date.now();if(now-at>=1000){at=now;count=0;}if(++count>65){ws.close(1008,'rate limit');return;}
    const m=JSON.parse(raw.toString());if(!m||typeof m!=='object')return;
    if(m.type==='create'&&!ws.member){if(rooms.size>=8)throw Error('サーバーが混雑しています');const max=Number(m.max);if(!maps.includes(m.map)||!Number.isInteger(max)||max<2||max>16)throw Error('設定が不正です');join(makeRoom(m.map,max,m.cpu===true),ws,m);}
    else if(m.type==='join'&&!ws.member){const r=rooms.get(String(m.code).trim().toUpperCase());if(!r)throw Error('ルームがありません');join(r,ws,m);}
    else if(m.type==='resume'&&!ws.member){const r=rooms.get(String(m.code));const p=r?.players.get(String(m.token));if(!p||now-p.last>25000)throw Error('再接続期限切れ');if(p.ws&&p.ws!==ws)p.ws.close(1000,'replaced');p.ws=ws;p.last=now;p.input={...blank};ws.member={r,p};send(ws,{type:'welcome',code:r.code,token:p.token,id:p.id,map:r.map,max:r.max,cpu:r.cpu,state:r.sim.onlineSnapshot()});}
    else if(m.type==='input'&&ws.member){const {p,r}=ws.member;if(p.ws!==ws)return;if(!Number.isInteger(m.seq)||m.seq<=p.seq)return;p.seq=m.seq;p.last=now;r.last=now;const v=m.input??{};
      const num=(x:any,limit:number)=>typeof x==='number'&&Number.isFinite(x)?Math.max(-limit,Math.min(limit,x)):0;
      p.input={...p.input,moveX:num(v.moveX,1),moveZ:num(v.moveZ,1),cameraYaw:num(v.cameraYaw,100000)% (Math.PI*2),cameraPitch:num(v.cameraPitch,1.5)};
      for(const key of keys)p.input[key]=p.input[key]||v[key]===true;
    }else if(m.type==='bath'&&ws.member){const {r,p}=ws.member;if(r.sim.pendingBathChoice?.ownerId===p.id)r.sim.chooseBathTemp(m.index===1?1:0);}
    else if(m.type==='leave'){leave(ws,true);ws.close();}
   }catch(e:any){send(ws,{type:'error',message:String(e.message??'通信エラー').slice(0,120)});}
  });
 });
 let step=0;const timer=setInterval(()=>{
  const now=Date.now();step++;
  for(const [id,r] of rooms){
   for(const [token,p] of r.players)if(now-p.last>25000){p.ws?.close(1001,'timeout');r.players.delete(token);r.sim.removeOnlineFighter(p.id);bots(r);}
   if(!r.players.size){if(now-r.last>15000){r.sim.clearArena();rooms.delete(id);}continue;}
   try{const inputs=new Map();for(const p of r.players.values()){inputs.set(p.id,now-p.last<1200?p.input:{...blank});}
    r.sim.step(1/30,blank,inputs);for(const p of r.players.values())for(const key of keys)p.input[key]=false;
    if(step%2===0){const state=r.sim.onlineSnapshot();const events=r.events.splice(0);for(const p of r.players.values())send(p.ws,{type:'state',state,events,humans:r.players.size,ack:p.seq,bath:r.sim.pendingBathChoice?.ownerId===p.id?r.sim.getBathChoiceState():null});}
   }catch(e){console.error('Anomaly room tick error',e);for(const p of r.players.values()){send(p.ws,{type:'error',message:'ルームが終了しました'});p.ws?.close(1011);}r.sim.clearArena();rooms.delete(id);}
  }
 },1000/30);timer.unref();
 const ping=setInterval(()=>{for(const ws of wss.clients as any)if(!ws.alive)ws.terminate();else{ws.alive=false;ws.ping();}},10000);ping.unref();
 server.on('close',()=>{clearInterval(timer);clearInterval(ping);wss.close();});
 return wss;
}
