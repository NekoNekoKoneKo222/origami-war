import type { MatchConfig, FighterDef, MatchResult } from '../types';
import { createEmptyInput, type InputState } from '../combat/FighterEntity';
export type NetStateSnapshot = any;
const edges = ['jumpPressed','attackPressed','specialPressed','shieldPressed'] as const;
export class MultiplayerClient {
  private ws: WebSocket | null = null;
  public roomCode = '';
  public connected = false;
  public statusText = '';
  public online = false;
  public host = false;
  public slot = 0;
  public roster: FighterDef[] = [];
  public snapshot: any = null;
  public inputs = new Map<number,{input:InputState,at:number}>();
  public onLobby: ((m:any)=>void)|null = null;
  public onStart: ((c:MatchConfig)=>void)|null = null;
  public onError: ((s:string)=>void)|null = null;
  public onEnd: ((r:MatchResult)=>void)|null = null;
  public generateRoomCode(): string { return Array.from(crypto.getRandomValues(new Uint8Array(6)),n=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[n%32]).join(''); }
  public send(m:any) { if(this.ws?.readyState===WebSocket.OPEN && this.ws.bufferedAmount<256000) this.ws.send(JSON.stringify(m)); }
  public connectRoom(mode:'quick'|'friend', code:string, fighter:FighterDef, config:MatchConfig, cpu:number) {
    this.disconnect(); this.online=true; this.roomCode=code;
    const ws=new WebSocket(`${location.protocol==='https:'?'wss:':'ws:'}//${location.host}/ws`); this.ws=ws;
    ws.onopen=()=>{if(this.ws!==ws)return;this.connected=true;this.send({type:'join',mode,code,fighter,config,cpu});};
    ws.onmessage=e=>{if(this.ws!==ws)return;try{const m=JSON.parse(e.data);switch(m.type){
      case 'lobby': this.roomCode=m.code;this.host=m.host;this.slot=m.slot;this.onLobby?.(m);break;
      case 'start': this.host=m.host;this.slot=m.slot;this.roster=m.roster;this.snapshot=null;this.inputs.clear();this.onStart?.(m.config);break;
      case 'input': {const prev=this.inputs.get(m.slot);const input={...createEmptyInput(),...m.input};for(const k of edges) input[k]=input[k]||!!prev?.input[k];this.inputs.set(m.slot,{input,at:performance.now()});break;}
      case 'state': this.snapshot=m.snapshot;break;
      case 'end': this.onEnd?.({...m.result,playerWon:m.result.winnerLabel===`P${this.slot+1}`});break;
      case 'leave': this.inputs.delete(m.slot);break;
      case 'error': this.onError?.(m.message);break;
    }}catch{}};
    ws.onclose=()=>{if(this.ws!==ws)return;this.connected=false;this.onError?.('オンライン接続が切断されました。メニューから再参加してください。');};
    ws.onerror=()=>{if(this.ws===ws)this.onError?.('サーバーに接続できません。');};
  }
  public takeInput(slot:number):InputState {const v=this.inputs.get(slot); if(!v||performance.now()-v.at>350)return createEmptyInput(); const i={...v.input};for(const k of edges)v.input[k]=false;return i;}
  public disconnect(){const ws=this.ws;this.ws=null;ws?.close();this.connected=false;this.online=false;this.host=false;this.slot=0;this.roster=[];this.snapshot=null;this.inputs.clear();}
}
