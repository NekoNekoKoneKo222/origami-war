import { randomBytes, randomUUID } from 'node:crypto';
export const MODES=['duel','team','royale','control'];
export const MAPS=['school_desk','paper_city','craft_room','water_arena','cardboard_factory','paper_airport'];
const DIFF=['easy','normal','hard'];
const ACTIONS=['normal','special','q','e','dodge','transform','flight'];
const num=(v,lo,hi)=>typeof v==='number'&&Number.isFinite(v)&&v>=lo&&v<=hi;
const arr=(v,len,lo,hi)=>Array.isArray(v)&&v.length===len&&v.every(x=>num(x,lo,hi));
const str=(v,n)=>typeof v==='string'&&v.length>0&&v.length<=n;
export function validateBlueprint(bp,types){
 if(!bp||!str(bp.name,100)||!Array.isArray(bp.sheets)||bp.sheets.length<1||bp.sheets.length>12||!bp.loadout)throw Error('設計図が不正、または12パーツを超えています');
 const ids=new Set();let foldCount=0;
 for(const s of bp.sheets){if(!s||!str(s.id,100)||ids.has(s.id)||!str(s.name,100)||!Object.hasOwn(types.PAPER_TYPES,s.paperType)||!num(s.width,.2,4)||!num(s.height,.2,4)||!arr(s.offset,3,-6,6)||!arr(s.rotation,3,-Math.PI*2,Math.PI*2)||!/^#[0-9a-f]{6}$/i.test(s.color)||!Array.isArray(s.folds)||s.folds.length>16)throw Error('紙のサイズ・色・折り目の上限を確認してください');ids.add(s.id);foldCount+=s.folds.length;const foldIds=new Set();for(const f of s.folds){if(!f||!str(f.id,100)||foldIds.has(f.id)||!arr(f.p1,2,-.501,.501)||!arr(f.p2,2,-.501,.501)||!Object.hasOwn(types.FOLD_TYPE_LABELS,f.foldType)||!num(f.angle,0,180)||!num(f.altAngle,0,180)||![-1,1].includes(f.side)||typeof f.symmetric!=='boolean'||typeof f.isHinge!=='boolean')throw Error('折り目が不正です');foldIds.add(f.id);}}
 if(foldCount>100)throw Error('折り目が多すぎます（最大100）');
 for(const k of ['normal','special','skillQ','skillE'])if(!Object.hasOwn(types.ABILITY_SPECS,bp.loadout[k]))throw Error('能力が不正です');
 // Do not accept user override of classification in competitive matches.
 return {...bp,id: str(bp.id,100)?bp.id:randomUUID(),author: String(bp.author??'').slice(0,100),originalAuthor:String(bp.originalAuthor??'').slice(0,100),history:[],partOverrides:undefined,sheets:bp.sheets.map(s=>({id:s.id,name:s.name,width:s.width,height:s.height,color:s.color,paperType:s.paperType,offset:s.offset,rotation:s.rotation,folds:s.folds.map(f=>({id:f.id,p1:f.p1,p2:f.p2,foldType:f.foldType,angle:f.angle,altAngle:f.altAngle,side:f.side,symmetric:f.symmetric,isHinge:f.isHinge}))})),loadout:Object.fromEntries(['normal','special','skillQ','skillE'].map(k=>[k,bp.loadout[k]]))};
}
export function cleanInput(m){if(!Number.isSafeInteger(m.seq)||m.seq<1||!num(m.x,-1,1)||!num(m.z,-1,1)||!num(m.yaw,-10,10)||!Array.isArray(m.actions)||m.actions.length>7)return null;const l=Math.max(1,Math.hypot(m.x,m.z));return {x:m.x/l,z:m.z/l,yaw:m.yaw,normal:m.normal===true,special:m.special===true,actions:[...new Set(m.actions.filter(a=>ACTIONS.includes(a)))]};}
const neutral=(yaw=0)=>({x:0,z:0,yaw,normal:false,special:false,actions:[]});
export class Rooms {
 constructor({engineFactory,starterBlueprints,validate,saveResult=()=>{},clock=Date.now,maxRooms=4}){Object.assign(this,{engineFactory,starterBlueprints,validate,saveResult,clock,maxRooms});this.rooms=new Map();this.sessions=new Map();this.clients=new Map();}
 send(c,m){if(c)try{c.send(m);}catch{}}
 error(c,message,fatal=false){this.send(c,{type:'error',message,fatal});}
 state(r,p){return {code:r.code,mode:r.mode,map:r.map,difficulty:r.difficulty,maxPlayers:r.maxPlayers,cpu:r.cpu,selfId:p.id,started:!!r.match,transportStatus:r.match?'試合中':'オンライン待機ルーム',slots:r.members.map((m,i)=>({id:m.id,name:m.name,isHuman:true,isHost:r.host===m.id,team:r.mode==='royale'?i:i%2,ready:true,blueprintName:m.blueprint.name,connected:!!m.client}))};}
 broadcast(r){for(const p of r.members)this.send(p.client,{type:'room',room:this.state(r,p)});}
 startMsg(r,p){return {type:'start',matchId:r.match.id,config:r.match.config,roster:r.match.roster,selfId:p.id};}
 attach(c,p){if(p.client&&p.client!==c){this.clients.delete(p.client);p.client.close?.();}p.client=c;p.disconnectedAt=null;p.lastInput=this.clock();p.input=neutral(p.input?.yaw);this.clients.set(c,p);this.send(c,{type:'session',token:p.token});this.send(c,{type:'room',room:this.state(p.room,p)});if(p.room.match){this.send(c,this.startMsg(p.room,p));this.send(c,{type:'snapshot',matchId:p.room.match.id,state:p.room.match.engine.networkSnapshot()});}this.broadcast(p.room);}
 handle(c,m){if(!m||typeof m.type!=='string')return;if(m.type==='ping'){this.send(c,{type:'pong',t:m.t});return;}
  const p=this.clients.get(c);
  if(!p){if(m.type==='resume'){const found=this.sessions.get(m.token);if(!found||(found.disconnectedAt!==null&&this.clock()-found.disconnectedAt>60000)){this.error(c,'再接続期限切れ・サーバー再起動。ルームを作り直してください',true);return;}this.attach(c,found);return;}
   if(!['create','join','quick'].includes(m.type)){this.error(c,'最初にルームへ接続してください',true);return;}
   try{const blueprint=this.validate(m.blueprint);const name=String(m.name||'オリガミ職人').trim().slice(0,32)||'オリガミ職人';let r;
    if(m.type==='join'){r=this.rooms.get(String(m.code).toUpperCase());if(!r||r.match||r.members.length>=r.maxPlayers)throw Error('ルームが存在しないか、満員・試合中です');}
    else if(m.type==='quick'){r=[...this.rooms.values()].find(r=>r.public&&!r.match&&r.members.length<r.maxPlayers);}
    if(!r){if(this.rooms.size>=this.maxRooms)throw Error('サーバーが混雑しています');let code;do{code=Array.from(randomBytes(6),v=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[v%32]).join('');}while(this.rooms.has(code));r={code,mode:'team',map:'school_desk',difficulty:'normal',cpu:true,maxPlayers:8,host:null,members:[],match:null,public:m.type==='quick',created:this.clock()};this.rooms.set(code,r);}
    const member={id:randomUUID(),token:randomBytes(32).toString('hex'),name,blueprint,room:r,client:null,disconnectedAt:null,lastInput:0,lastSeq:0,input:neutral()};r.members.push(member);if(!r.host)r.host=member.id;this.sessions.set(member.token,member);this.attach(c,member);
   }catch(e){this.error(c,e.message,true);}return;}
  const r=p.room;
  if(m.type==='leave'){this.remove(p);return;}
  if(m.type==='config'&&!r.match&&r.host===p.id){if(!MODES.includes(m.mode)||!MAPS.includes(m.map)||!DIFF.includes(m.difficulty))return;const n=m.mode==='duel'?2:8;if(r.members.length>n){this.error(c,'人数が多いためモードを変更できません');return;}Object.assign(r,{mode:m.mode,map:m.map,difficulty:m.difficulty,maxPlayers:n,cpu:m.cpu===true});this.broadcast(r);return;}
  if(m.type==='start'&&r.host===p.id&&!r.match){if(r.members.some(m=>!m.client)){this.error(c,'切断中のメンバーがいます');return;}if(!r.cpu&&r.members.length<2){this.error(c,'CPUなしの場合は2人以上必要です');return;}try{this.start(r);}catch(e){console.error('start failure',e);this.error(c,'試合を開始できませんでした。設計図を確認してください');}return;}
  if(m.type==='input'&&r.match&&!r.match.engine.finished){const i=cleanInput(m);if(!i||m.seq<=p.lastSeq)return;const now=this.clock();if(now-p.lastInput<15)return;p.lastSeq=m.seq;p.lastInput=now;i.actions=[...new Set([...p.input.actions,...i.actions])].slice(0,7);p.input=i;return;}
 }
 start(r){const roster=r.members.map((p,i)=>({id:p.id,name:p.name,team:r.mode==='royale'?i:i%2,blueprint:p.blueprint,human:true}));if(r.cpu)while(roster.length<r.maxPlayers){const i=roster.length;roster.push({id:`cpu_${i}`,name:`CPU ${i+1}`,team:r.mode==='royale'?i:i%2,blueprint:this.starterBlueprints[i%this.starterBlueprints.length],human:false});}
 const config={mode:r.mode,map:r.map,difficulty:r.difficulty,durationSec:180,roomCode:r.code};const engine=this.engineFactory();try{engine.startMatch(config,roster[0].blueprint,roster[0].name,[],{roster,selfId:'',role:'server'});}catch(e){engine.cleanup();throw e;}r.match={id:randomUUID(),engine,config,roster,ticks:0,endedAt:null};for(const p of r.members){p.input=neutral();p.lastInput=0;p.lastSeq=0;this.send(p.client,this.startMsg(r,p));}this.broadcast(r);}
 disconnect(c){const p=this.clients.get(c);if(!p)return;this.clients.delete(c);p.client=null;p.disconnectedAt=this.clock();p.input=neutral(p.input.yaw);this.broadcast(p.room);}
 remove(p){const r=p.room;this.sessions.delete(p.token);if(p.client)this.clients.delete(p.client);p.client=null;r.members=r.members.filter(m=>m!==p);if(r.host===p.id)r.host=r.members[0]?.id;if(!r.members.length){this.destroy(r);return;}this.broadcast(r);}
 destroy(r){r.match?.engine.cleanup();for(const p of r.members){this.sessions.delete(p.token);if(p.client){this.clients.delete(p.client);this.error(p.client,'ルーム終了。新しいルームを作成してください',true);}}this.rooms.delete(r.code);}
 tick(dt=1/30){const now=this.clock();for(const r of this.rooms.values()){
  for(const p of [...r.members])if(p.disconnectedAt!==null&&now-p.disconnectedAt>60000)this.remove(p);
  if(!this.rooms.has(r.code))continue;
  if(!r.match){if(now-r.created>3600000)this.destroy(r);continue;}
  const m=r.match;try{if(!m.engine.finished){for(const player of m.roster.filter(p=>p.human)){const p=r.members.find(x=>x.id===player.id);if(!p||!p.client){m.engine.setRemoteInput(player.id,r.cpu?null:neutral(p?.input.yaw));}else if(now-p.lastInput>350){p.input=neutral(p.input.yaw);m.engine.setRemoteInput(player.id,p.input);}else m.engine.setRemoteInput(player.id,p.input);}m.engine.update(dt);}
    if(++m.ticks%2===0||m.engine.finished&&m.endedAt===null){const state=m.engine.networkSnapshot();const msg={type:'snapshot',matchId:m.id,state};for(const p of r.members)this.send(p.client,msg);if(m.engine.finished&&m.endedAt===null){m.endedAt=now;Promise.resolve().then(()=>this.saveResult(m,state)).catch(e=>console.warn('Result storage failed',e.message));}}
    if(m.endedAt!==null&&now-m.endedAt>90000)this.destroy(r);
  }catch(e){console.error('match error',e);this.destroy(r);}}
 }
}
