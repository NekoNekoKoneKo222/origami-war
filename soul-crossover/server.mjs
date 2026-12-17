import http from 'node:http';
import {stateDelta} from './public/snapshot-codec.js';
import {gzipSync} from 'node:zlib';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import crypto from 'node:crypto';
import {WebSocketServer,WebSocket} from 'ws';
import pg from 'pg';
import {Arena,MODES,SOULS,MAPS,cleanName,VERSION} from './public/engine.js';
const dir=path.join(path.dirname(fileURLToPath(import.meta.url)),'public');
const rooms=new Map(), scores=new Map(), MAX_ROOMS=40, MAX_CLIENTS=128;
const pool=process.env.DATABASE_URL?new pg.Pool({connectionString:process.env.DATABASE_URL,max:3,connectionTimeoutMillis:5000,idleTimeoutMillis:10000}):null;
let persistent=false;const schema='CREATE TABLE IF NOT EXISTS soul_crossover_scores (name text PRIMARY KEY, wins integer NOT NULL DEFAULT 0, kills integer NOT NULL DEFAULT 0, matches integer NOT NULL DEFAULT 0, updated_at timestamptz NOT NULL DEFAULT now())';
async function initDB(){if(!pool)return;try{await pool.query(schema);persistent=true;console.log('Neon rankings ready')}catch(e){console.warn('Database unavailable; fallback to temporary rankings');persistent=false}}
initDB();
function tempRecord(rows){for(let [i,p] of rows.entries()){if(p.bot)continue;const k=p.name;let s=scores.get(k)||{name:k,wins:0,kills:0,matches:0};s.wins+=i===0?1:0;s.kills+=p.kills;s.matches++;scores.set(k,s)}while(scores.size>5000)scores.delete(scores.keys().next().value)}
async function record(rows){tempRecord(rows);if(pool){try{await pool.query(schema);for(let [i,p] of rows.entries()){if(p.bot)continue;await pool.query('INSERT INTO soul_crossover_scores(name,wins,kills,matches) VALUES($1,$2,$3,1) ON CONFLICT(name) DO UPDATE SET wins=soul_crossover_scores.wins+EXCLUDED.wins,kills=soul_crossover_scores.kills+EXCLUDED.kills,matches=soul_crossover_scores.matches+1,updated_at=now()',[p.name,i===0?1:0,p.kills])}persistent=true}catch(e){persistent=false;console.warn('Rankings save unavailable')}}}
async function rankings(){if(pool&&persistent){try{const r=await pool.query('SELECT name,wins,kills,matches FROM soul_crossover_scores ORDER BY wins DESC,kills DESC,name LIMIT 25');return {persistent:true,rows:r.rows}}catch{persistent=false}}return {persistent:false,rows:[...scores.values()].sort((a,b)=>b.wins-a.wins||b.kills-a.kills).slice(0,25)}}
const files={'/':'index.html','/index.html':'index.html','/style.css':'style.css','/engine.js':'engine.js','/client.js':'client.js','/snapshot-codec.js':'snapshot-codec.js'},types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8'};
// Phantom Vessel's preload compression/ETag approach, adapted to this app.
const staticCache=new Map();
async function warmStaticCache(){for(const f of new Set(Object.values(files))){const body=await fs.readFile(path.join(dir,f));staticCache.set(f,{body,gzip:gzipSync(body),etag:'"'+crypto.createHash('sha256').update(body).digest('hex')+'"'});}}
await warmStaticCache();
const srv=http.createServer(async(req,res)=>{const pathname=new URL(req.url,'http://localhost').pathname;res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('Cache-Control','no-store');if(req.method!=='GET'){res.writeHead(405);res.end();return}if(pathname==='/healthz'){res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify({ok:true,version:VERSION,souls:SOULS.length,rooms:rooms.size,rankings:persistent?'neon':'memory'}));return}if(pathname==='/api/rankings'){res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify(await rankings()));return}let f=files[pathname];if(!f){res.writeHead(404);res.end('Not found');return}try{const cached=staticCache.get(f);if(!cached)throw Error('missing asset');res.setHeader('Cache-Control','no-cache');res.setHeader('ETag',cached.etag);res.setHeader('Vary','Accept-Encoding');if(req.headers['if-none-match']===cached.etag){res.writeHead(304);res.end();return}const compress=/(^|,|\s)gzip(?:,|;|$)/i.test(req.headers['accept-encoding']||'')&&!/gzip\s*;\s*q=0(?:\D|$)/i.test(req.headers['accept-encoding']||'');if(compress)res.setHeader('Content-Encoding','gzip');res.writeHead(200,{'Content-Type':types[path.extname(f)]});res.end(compress?cached.gzip:cached.body)}catch{res.writeHead(500);res.end('Unavailable')}});
const wss=new WebSocketServer({server:srv,path:'/ws',maxPayload:2048,perMessageDeflate:false});
function out(ws,m){if(ws?.readyState===WebSocket.OPEN&&ws.bufferedAmount<512000)ws.send(JSON.stringify(m))}
function error(ws,message){out(ws,{type:'error',message})}
function code(){let c;do{c=crypto.randomBytes(4).toString('hex').slice(0,6).toUpperCase()}while(rooms.has(c));return c}
// Send only render-relevant bullet fields; compact arrays and quantized coordinates
// reduce bandwidth while keeping the simulation authoritative on the server.
function wireState(arena){
  const snap=arena.snapshot(),num=x=>Math.round(x*10)/10;
  snap.t=num(snap.t);snap.remaining=num(snap.remaining);
  snap.players=snap.players.map(p=>({...p,x:num(p.x),y:num(p.y),hp:num(p.hp),tp:num(p.tp),angle:Math.round(p.angle*100)/100,cd:p.cd.map(num),dead:num(p.dead),inv:num(p.inv),shield:num(p.shield),slow:num(p.slow),graze:num(p.graze),hit:num(p.hit)}));
  snap.bullets=snap.bullets.map(b=>[Math.round(b.x),Math.round(b.y),Math.round(b.vx),Math.round(b.vy),b.r,b.color,b.id]);
  snap.effects=snap.effects.map(e=>({...e,x:Math.round(e.x),y:Math.round(e.y),life:num(e.life)}));
  snap.zones=snap.zones.map(z=>({...z,x:Math.round(z.x),y:Math.round(z.y),life:num(z.life)}));
  snap.compact=true;return snap;
}
function broadcastRoom(r){for(let m of r.members.values())out(m.ws,{type:'room',id:m.id,token:m.token,host:r.host,code:r.code,mode:r.arena.mode,map:r.arena.map.id,members:[...r.members.values()].map(x=>({id:x.id,name:x.name,connected:!!x.ws}))})}
function add(r,ws,data){if(r.arena.started||r.members.size>=MODES[r.arena.mode].slots)return false;const id=crypto.randomUUID(),token=crypto.randomBytes(24).toString('hex'),name=cleanName(data.name);const p=r.arena.add(id,name,data.main,data.sub);if(!p)return false;const member={id,token,name,ws,disconnectAt:0,lastInput:Date.now(),protocol:data.protocol===3?3:1,lastSeq:null};r.members.set(id,member);if(!r.host)r.host=id;ws.room=r;ws.member=member;broadcastRoom(r);return true}
function remove(r,m){if(!r.members.has(m.id))return;r.members.delete(m.id);r.arena.remove(m.id);if(r.host===m.id)r.host=r.members.keys().next().value;if(!r.members.size)rooms.delete(r.code);else broadcastRoom(r)}
wss.on('connection',(ws,req)=>{if(wss.clients.size>MAX_CLIENTS){ws.close(1013,'Server busy');return}ws.alive=true;ws.on('pong',()=>ws.alive=true);ws.windowAt=Date.now();ws.messages=0;ws.on('message',raw=>{let now=Date.now();if(now-ws.windowAt>1000){ws.windowAt=now;ws.messages=0}if(++ws.messages>100){ws.close(1008,'Rate limit');return}let msg;try{msg=JSON.parse(raw.toString())}catch{return}if(!msg||typeof msg!=='object')return;if(msg.type==='ping'){if(Number.isFinite(msg.at))out(ws,{type:'pong',at:msg.at});return}if(msg.type==='create'){if(ws.room)return;if(rooms.size>=MAX_ROOMS){error(ws,'サーバーが混雑しています。');return}let r={code:code(),host:null,members:new Map(),arena:new Arena({mode:msg.mode,map:msg.map,cpu:msg.cpu!==false}),created:now,recorded:false,finished:0};rooms.set(r.code,r);if(!add(r,ws,msg))rooms.delete(r.code);return}
 if(msg.type==='join'){if(ws.room)return;let r=rooms.get(String(msg.code||'').toUpperCase());if(!r||!add(r,ws,msg))error(ws,'ルームが存在しないか、満員・対戦中です。');return}
 if(msg.type==='resume'){if(ws.room)return;let r=rooms.get(String(msg.code||'').toUpperCase()),m=r&&[...r.members.values()].find(x=>x.token===msg.token);if(!m){error(ws,'再接続の有効期限が切れました。');return}if(m.ws&&m.ws!==ws){let old=m.ws;m.ws=ws;old.close()}else m.ws=ws;m.disconnectAt=0;m.lastInput=now;m.protocol=msg.protocol===3?3:1;m.lastSeq=null;ws.room=r;ws.member=m;broadcastRoom(r);out(ws,{type:'state',data:wireState(r.arena)});return}
 let r=ws.room,m=ws.member;if(!r||!m||m.ws!==ws)return;if(msg.type==='start'&&r.host===m.id&&!r.arena.started){if(!r.arena.cpu&&r.arena.mode!=='training'&&r.members.size<2){error(ws,'2人以上になるまで開始できません。');return}r.arena.start();return}
 if(msg.type==='sync'){m.lastSeq=null;return}
 if(msg.type==='input'&&r.arena.started&&!r.arena.done){r.arena.input(m.id,msg.data);m.lastInput=now}
 });
 ws.on('close',()=>{let r=ws.room,m=ws.member;if(r&&m&&m.ws===ws){m.ws=null;m.disconnectAt=Date.now();r.arena.input(m.id,{});if(!r.arena.started)remove(r,m)}});ws.on('error',()=>{});
});
function publishState(r){
 const data=wireState(r.arena),seq=(r.seq||0)+1;
 const full=JSON.stringify({type:'state',seq,data});
 let delta=null;
 if(r.wire&&seq%30!==0){const candidate=JSON.stringify({type:'delta',base:r.seq,seq,delta:stateDelta(r.wire,data)});if(candidate.length<full.length)delta=candidate;}
 for(const m of r.members.values()){
   if(m.ws?.readyState!==WebSocket.OPEN||m.ws.bufferedAmount>128000){m.lastSeq=null;continue}
   m.ws.send(m.protocol===3&&m.lastSeq===r.seq&&delta?delta:full);
   m.lastSeq=seq;
 }
 r.wire=data;r.seq=seq;
}
let last=performance.now(),count=0;const tick=setInterval(()=>{let now=performance.now(),dt=Math.min(.075,(now-last)/1000);last=now;let wall=Date.now();count++;for(let r of rooms.values()){for(let m of r.members.values()){if(!m.ws&&m.disconnectAt&&wall-m.disconnectAt>25000)remove(r,m);else if(wall-m.lastInput>600)r.arena.input(m.id,{})}if(!rooms.has(r.code))continue;if(!r.arena.started&&wall-r.created>15*60*1000){for(let m of r.members.values())m.ws?.close(1000,'Room expired');rooms.delete(r.code);continue}r.arena.tick(dt);if(r.arena.started&&count%4===0)publishState(r);if(r.arena.done&&!r.recorded){r.recorded=true;r.finished=wall;if(r.arena.mode!=='training'&&r.arena.result.filter(p=>!p.bot).length>=2)record(r.arena.result)}if(r.finished&&wall-r.finished>60000){for(let m of r.members.values())m.ws?.close(1000,'Match ended');rooms.delete(r.code)}}},1000/60);
const heartbeat=setInterval(()=>{for(let ws of wss.clients){if(!ws.alive){ws.terminate();continue}ws.alive=false;ws.ping()}},12000);
const port=Number(process.env.PORT)||3000;srv.listen(port,'0.0.0.0',()=>console.log('SOUL CROSSOVER listening on '+port));
process.on('SIGTERM',()=>{clearInterval(tick);clearInterval(heartbeat);for(let ws of wss.clients)ws.close(1001,'Server restarting');srv.close(()=>process.exit(0));pool?.end().catch(()=>{});setTimeout(()=>process.exit(0),3000).unref()});
