import type { PlayerInputState } from './combat';
const buttons=['jumpPressed','dashPressed','ukemiPressed','attackPressed','abilityPressed','qPressed'] as const;
export class OnlineBattle {
 private ws:WebSocket|null=null;
 private session:any=null;
 private request:any=null;
 private stopped=true;
 private retry:any=null;
 private timer:any=null;
 private seq=0;
 private disconnectedAt=0;
 private pending:PlayerInputState|null=null;
 public active=false;
 constructor(private onWelcome:(m:any)=>void,private onState:(m:any)=>void,private onNotice:(text:string)=>void,private onEnd:()=>void){}
 start(request:any){this.close();this.stopped=false;this.request=request;this.onNotice('オンラインに接続中…');this.connect();}
 private connect(){
   if(this.stopped)return;
   const ws=new WebSocket((location.protocol==='https:'?'wss:':'ws:')+'//'+location.host+'/anomaly/socket');
   this.ws=ws;
   ws.onopen=()=>{if(ws!==this.ws)return;ws.send(JSON.stringify(this.session?{type:'resume',code:this.session.code,token:this.session.token}:this.request));};
   ws.onmessage=e=>{if(ws!==this.ws)return;try{const m=JSON.parse(e.data);
     if(m.type==='welcome'){this.session=m;this.active=true;this.disconnectedAt=0;this.onWelcome(m);clearInterval(this.timer);this.timer=setInterval(()=>this.flush(),33);}
     else if(m.type==='state'&&this.active)this.onState(m);
     else if(m.type==='error'){this.onNotice(m.message);if(!this.active||this.session){this.close();this.onEnd();}}
   }catch{}};
   ws.onclose=()=>{if(ws!==this.ws||this.stopped)return;clearInterval(this.timer);
     if(!this.session){this.onNotice('接続できませんでした');this.close();this.onEnd();return;}
     this.disconnectedAt ||= Date.now();if(Date.now()-this.disconnectedAt>25000){this.onNotice('再接続期限切れ');this.close();this.onEnd();return;}this.onNotice('通信切断：再接続中…');this.retry=setTimeout(()=>this.connect(),1200);
   };
   ws.onerror=()=>{};
 }
 input(i:PlayerInputState){const old=this.pending;this.pending={...i};if(old)for(const b of buttons)this.pending[b]=old[b]||i[b];}
 private flush(){if(!this.pending||this.ws?.readyState!==WebSocket.OPEN||this.ws.bufferedAmount>64000)return;
   const input=document.hidden?{...this.pending,moveX:0,moveZ:0,...Object.fromEntries(buttons.map(b=>[b,false]))}:this.pending;
   this.ws.send(JSON.stringify({type:'input',seq:++this.seq,input}));for(const b of buttons)this.pending[b]=false;}
 bath(index:number){if(this.ws?.readyState===WebSocket.OPEN)this.ws.send(JSON.stringify({type:'bath',index}));}
 close(){this.stopped=true;this.active=false;clearInterval(this.timer);clearTimeout(this.retry);
   const ws=this.ws;this.ws=null;this.session=null;this.pending=null;this.seq=0;this.disconnectedAt=0;
   if(ws){if(ws.readyState===WebSocket.OPEN)ws.send(JSON.stringify({type:'leave'}));ws.close();}}
}
