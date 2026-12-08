import http from 'node:http';
import { createReadStream, statSync } from 'node:fs';
import { resolve, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer, WebSocket } from 'ws';
import * as engine from '../dist/serverEngine.mjs';
import { Rooms, validateBlueprint } from './rooms.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.mp3':'audio/mpeg','.ttf':'font/ttf','.txt':'text/plain; charset=utf-8'};
const rooms=new Rooms({engineFactory:()=>new engine.CombatEngine(1.5),starterBlueprints:engine.createStarterBlueprints(),validate:bp=>validateBlueprint(bp,engine),maxRooms:4});
const server=http.createServer((req,res)=>{
 try{const url=new URL(req.url,'http://localhost');if(url.pathname==='/healthz'){res.writeHead(200,{'content-type':'application/json','cache-control':'no-store'});return res.end(JSON.stringify({ok:true,rooms:rooms.rooms.size}));}
 if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);return res.end();}
 const path=decodeURIComponent(url.pathname);if(path!=='/'&&path!=='/index.html'&&path!=='/dist/bundle.js'&&path!=='/src/styles.css'&&!/^\/assets\/[a-zA-Z0-9_./-]+$/.test(path)){res.writeHead(404);return res.end('Not found');}
 const file=resolve(root,path==='/'?'index.html':'.'+path);if(!file.startsWith(resolve(root)+sep)||(path.startsWith('/assets/')&&!file.startsWith(resolve(root,'assets')+sep))||!statSync(file).isFile()){res.writeHead(404);return res.end();}
 res.writeHead(200,{'content-type':mime[extname(file)]??'application/octet-stream','x-content-type-options':'nosniff','cache-control':path.startsWith('/assets/')?'public, max-age=86400':'no-cache'});if(req.method==='HEAD')return res.end();const stream=createReadStream(file);stream.on('error',()=>res.destroy());stream.pipe(res);
 }catch{res.writeHead(404);res.end('Not found');}
});
const wss=new WebSocketServer({noServer:true,maxPayload:128*1024,perMessageDeflate:false});
server.on('upgrade',(req,socket,head)=>{try{const origin=req.headers.origin;const same=!origin||new URL(origin).host===req.headers.host;if(req.url!=='/ws'||!same||wss.clients.size>=48){socket.destroy();return;}wss.handleUpgrade(req,socket,head,ws=>wss.emit('connection',ws,req));}catch{socket.destroy();}});
wss.on('connection',ws=>{let count=0,windowStart=Date.now(),alive=true;
 const client={send:m=>{if(ws.readyState!==WebSocket.OPEN)return;if(ws.bufferedAmount>256*1024){if(m.type==='snapshot')return;ws.terminate();return;}ws.send(JSON.stringify(m));},close:()=>ws.close(1000)};
 ws.on('pong',()=>{alive=true});ws.heartbeat=()=>{if(!alive)return ws.terminate();alive=false;ws.ping();};
 ws.on('message',(data,isBinary)=>{const now=Date.now();if(now-windowStart>1000){windowStart=now;count=0;}if(++count>80||isBinary){ws.close(1008);return;}try{rooms.handle(client,JSON.parse(data.toString()));}catch(e){rooms.error(client,'Invalid request');}});ws.on('error',()=>{});ws.on('close',()=>rooms.disconnect(client));
});
let last=performance.now(),acc=0;const tick=setInterval(()=>{const now=performance.now();acc=Math.min(.1,acc+(now-last)/1000);last=now;while(acc>=1/30){rooms.tick(1/30);acc-=1/30;}},10);
const heartbeat=setInterval(()=>{for(const ws of wss.clients)ws.heartbeat?.();},15000);
server.listen(Number(process.env.PORT)||3035,'0.0.0.0',()=>console.log('ORIGAMI WAR listening'));
process.on('SIGTERM',()=>{clearInterval(tick);clearInterval(heartbeat);for(const ws of wss.clients)ws.close(1012,'Restart');server.close(()=>process.exit(0));setTimeout(()=>process.exit(0),5000).unref();});
