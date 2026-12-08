import type { CombatModeId, CpuDifficulty, MapId, MatchConfig, OrigamiBlueprint } from './types';
export interface RoomSlot { id:string; name:string; isHuman:boolean; isHost:boolean; team:number; ready:boolean; blueprintName:string; connected?:boolean }
export interface RoomState { code:string; mode:CombatModeId; map:MapId; difficulty:CpuDifficulty; maxPlayers:number; slots:RoomSlot[]; transportStatus:string; cpu:boolean; selfId:string; started?:boolean }
export interface NetRoster {id:string;name:string;team:number;blueprint:OrigamiBlueprint;human:boolean}
export interface NetInput {x:number;z:number;yaw:number;normal:boolean;special:boolean;actions:string[]}
export interface NetUnit {id:string;x:number;y:number;z:number;yaw:number;vx:number;vz:number;hp:number;energy:number;alive:boolean;flying:boolean;transformed:boolean;transformT:number;wetTimer:number;kills:number;normalCd:number;specialCd:number;skillQCd:number;skillECd:number;dodgeCooldown:number;transformCooldown:number;parts:[number,boolean][]}
export interface NetSnapshot {timeLeft:number;blue:number;red:number;finished:boolean;killFeed:string[];units:NetUnit[];shots:{id:number;x:number;y:number;z:number;vx:number;vy:number;vz:number;color:number;large:boolean}[];pickups:boolean[];zones:number[];radius:number}
export interface NetStart {type:'start';matchId:string;config:MatchConfig;roster:NetRoster[];selfId:string}
export class RoomManager {
  public currentRoom:RoomState|null=null;
  public status='未接続'; public latency=0; public connected=false;
  public onChange=()=>{}; public onStart=(msg:NetStart)=>{}; public onSnapshot=(s:NetSnapshot)=>{}; public onError=(s:string)=>{}; public onLost=()=>{};
  private ws:WebSocket|null=null; private generation=0;private token='';private wanted:any=null;private retry=0;private retryTimer=0;private pingTimer=0;private attemptTimer=0;private deadline=0;private lastMessage=0;
  private matchId=''; private seq=0;
  private url(){const configured=(window as any).ORIGAMI_SERVER_URL; if(configured){const u=new URL(configured,location.href);if(u.protocol==='https:')u.protocol='wss:';if(u.protocol==='http:')u.protocol='ws:';return u.href;}return `${location.protocol==='https:'?'wss:':'ws:'}//${location.host}/ws`;}
  public openLobby(){this.leave();this.status='ルームを作成するか、コードを入力してください';this.onChange();}
  public createRoom(name:string,blueprint:OrigamiBlueprint){this.begin({type:'create',name,blueprint});}
  public joinRoom(code:string,name:string,blueprint:OrigamiBlueprint){const clean=code.trim().toUpperCase();if(!/^[A-Z2-9]{6}$/.test(clean)){this.onError('6文字のルームコードを入力してください');return;}this.begin({type:'join',code:clean,name,blueprint});}
  private begin(req:any){this.leave();this.wanted=req;this.deadline=Date.now()+75000;this.connect();}
  private setStatus(s:string){this.status=s;this.onChange();}
  private connect(){if(!this.wanted&&!this.token)return;const g=++this.generation;let ws:WebSocket;try{ws=new WebSocket(this.url());}catch{this.schedule();return;}this.ws=ws;this.setStatus(this.token?'再接続中…':'サーバーへ接続中…');
    this.attemptTimer=window.setTimeout(()=>{if(g===this.generation&&ws.readyState!==WebSocket.OPEN)ws.close();},8000);
    ws.onopen=()=>{if(g!==this.generation)return;clearTimeout(this.attemptTimer);this.lastMessage=Date.now();this.send(this.token?{type:'resume',token:this.token}:this.wanted);this.pingTimer=window.setInterval(()=>{if((this.deadline&&Date.now()>this.deadline)||Date.now()-this.lastMessage>12000){ws.close();return;}this.send({type:'ping',t:Date.now()});},3000);};
    ws.onmessage=(e)=>{if(g!==this.generation)return;this.lastMessage=Date.now();try{const m=JSON.parse(e.data);if(m.type==='session'){this.token=m.token;this.connected=true;this.retry=0;this.deadline=0;this.setStatus('接続済み');}else if(m.type==='room'){this.currentRoom=m.room;this.onChange();}else if(m.type==='start'){if(this.matchId!==m.matchId){this.matchId=m.matchId;this.seq=0;this.onStart(m);} }else if(m.type==='snapshot'){if(m.matchId===this.matchId)this.onSnapshot(m.state);}else if(m.type==='pong'){this.latency=Date.now()-m.t;}else if(m.type==='error'){this.onError(m.message);if(m.fatal){this.leave();this.setStatus(m.message);this.onLost();}}}catch(err){console.warn('Network message ignored',err);}};
    ws.onerror=()=>{};ws.onclose=()=>{if(g!==this.generation)return;clearInterval(this.pingTimer);clearTimeout(this.attemptTimer);this.connected=false;if(!this.deadline)this.deadline=Date.now()+60000;this.schedule();};
  }
  private schedule(){this.connected=false;if(Date.now()>=this.deadline){this.leave();this.setStatus('接続できませんでした。CPU戦は利用できます');this.onLost();return;}const delay=Math.min(5000,500*2**Math.min(this.retry++,4));this.setStatus('通信待機・自動再接続中…');this.retryTimer=window.setTimeout(()=>this.connect(),delay);}
  private send(data:any){const ws=this.ws;if(ws?.readyState!==WebSocket.OPEN||ws.bufferedAmount>128*1024)return false;try{ws.send(JSON.stringify(data));return true;}catch{return false;}}
  public sendInput(input:NetInput){if(this.connected&&this.matchId)this.send({type:'input',seq:++this.seq,...input});}
  public updateRoomConfig(mode:CombatModeId,map:MapId,difficulty:CpuDifficulty,cpu?:boolean){this.send({type:'config',mode,map,difficulty,cpu:cpu??this.currentRoom?.cpu??true});}
  public start(){if(!this.connected||!this.send({type:'start'}))this.onError('サーバーに接続していません');}
  public leave(){++this.generation;clearTimeout(this.retryTimer);clearTimeout(this.attemptTimer);clearInterval(this.pingTimer);this.send({type:'leave'});try{this.ws?.close();}catch{}this.ws=null;this.token='';this.wanted=null;this.matchId='';this.currentRoom=null;this.connected=false;this.status='未接続';this.deadline=0;this.retry=0;}
}
export const roomManager=new RoomManager();
