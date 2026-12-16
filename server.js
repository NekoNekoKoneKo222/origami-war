"use strict";
const http=require("node:http"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),E=require("./shogi-engine");
const rooms=new Map(),sessions=new Map(),limits=new Map(),rng=()=>crypto.randomInt(1000000)/1000000;
const send=(res,n,o)=>{res.writeHead(n,{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store"});res.end(JSON.stringify(o))};
function fail(m,n=400){throw Object.assign(Error(m),{status:n})}
async function body(req){if(!String(req.headers["content-type"]).startsWith("application/json"))fail("JSON required",415);let a=[],n=0;for await(let b of req){n+=b.length;if(n>4096)fail("入力が大きすぎます",413);a.push(b)}return JSON.parse(Buffer.concat(a))}
function view(r,i){return {code:r.code,mode:r.mode,you:i,game:r.g,legal:r.g&&(r.mode==="local"||r.g.side===i)?E.legal(r.g):[]}}
function session(r,i){let t=crypto.randomBytes(24).toString("hex");sessions.set(t,{r,i});r.tokens.push(t);return {token:t,...view(r,i)}}
function advance(r){if(r.mode==="cpu"&&r.g&&r.g.side===1&&r.g.winner===null&&Date.now()>=r.next){E.cpu(r.g,rng);r.next=Date.now()+450}}
function cleanup(){let n=Date.now();for(let [k,r] of rooms)if(n-r.last>3600000){rooms.delete(k);for(let t of r.tokens)sessions.delete(t)}for(let [k,v] of limits)if(n-v.at>120000)limits.delete(k)}
setInterval(cleanup,60000).unref();
const loop=require("./loophole-server")(http,crypto,send);
const routes={"/loophole":"loop.html","/loophole/":"loop.html","/loop.js":"loop.js","/loop.css":"loop.css","/shogi":"index.html","/shogi/":"index.html","/app.js":"app.js","/style.css":"style.css","/shogi-engine.js":"../shogi-engine.js"};
const server=http.createServer(async(req,res)=>{res.setHeader("X-Content-Type-Options","nosniff");res.setHeader("Content-Security-Policy","default-src 'self'; script-src 'self'; style-src 'self'; frame-ancestors 'none'; base-uri 'none'");try{let p=new URL(req.url,"http://localhost").pathname;if(require("./anomaly-static")(req,res,p))return;if(req.method==="GET"&&Object.hasOwn(routes,p)){let f=routes[p];res.writeHead(200,{"Content-Type":f.endsWith(".html")?"text/html; charset=utf-8":f.endsWith(".css")?"text/css; charset=utf-8":"text/javascript; charset=utf-8","Cache-Control":"no-cache"});return res.end(fs.readFileSync(path.join(__dirname,"public",f)))}if(p.startsWith("/api/loop/"))return await loop(req,res,p);if(p==="/health"||p==="/healthz")return send(res,200,{ok:true,game:"LOOPHOLE",version:"1.0.0"});if(p==="/api/info"&&req.method==="GET")return send(res,200,{defs:E.defs,combos:E.combos,names:E.names,prom:E.prom});if(!p.startsWith("/api/"))fail("ページがありません",404);
let t=String(req.headers.authorization||"").replace(/^Bearer /,""),key=sessions.has(t)?t:req.socket.remoteAddress,n=Date.now(),v=limits.get(key);if(!v||n-v.at>=60000){v={at:n,c:0};limits.set(key,v)}if(++v.c>240)fail("アクセス過多",429);let b={};if(req.method==="POST"){if(req.headers.origin&&new URL(req.headers.origin).host!==req.headers.host&&new URL(req.headers.origin).host!==req.headers["x-forwarded-host"])fail("異なるサイトからの操作",403);b=await body(req);if(!b||typeof b!=="object")fail("入力が不正")}
if(p==="/api/create"&&req.method==="POST"){if(!["cpu","local","online"].includes(b.mode))fail("対戦方式が不正");if(rooms.size>=150)fail("混雑しています",503);let code;do{code=crypto.randomBytes(4).toString("hex").toUpperCase()}while(rooms.has(code));let r={code,mode:b.mode,g:b.mode==="online"?null:E.make(),last:n,next:n,tokens:[]};rooms.set(code,r);return send(res,200,session(r,0))}
if(p==="/api/join"&&req.method==="POST"){let r=rooms.get(String(b.code||"").trim().toUpperCase());if(!r||r.mode!=="online"||r.g)fail("参加可能なルームがありません",404);r.g=E.make();r.last=n;return send(res,200,session(r,1))}
let s=sessions.get(t);if(!s)fail("セッションが終了しました",401);let {r,i}=s;r.last=n;advance(r);
if(p==="/api/state"&&req.method==="GET"){let rev=new URL(req.url,"http://localhost").searchParams.get("rev");if(r.g&&rev!==null&&Number(rev)===r.g.rev)return send(res,200,{unchanged:true,rev:r.g.rev});return send(res,200,view(r,i))}
if(p==="/api/act"&&req.method==="POST"){if(!r.g||b.rev!==r.g.rev)fail("盤面が更新されました",409);E.act(r.g,r.mode==="local"?r.g.side:i,b.action,rng);r.next=n+450;return send(res,200,view(r,i))}
if(p==="/api/leave"&&req.method==="POST"){if(r.g&&r.g.winner===null&&r.mode==="online"){r.g.winner=1-i;r.g.phase="end";r.g.rev++}else if(!r.g||r.mode!=="online"){rooms.delete(r.code);for(let k of r.tokens)sessions.delete(k)}sessions.delete(t);return send(res,200,{ok:true})}fail("APIがありません",404)
}catch(e){if(!res.headersSent)send(res,e.status||400,{error:e.message});else res.end()}});
require("./anomaly-online.cjs").installAnomalyOnline(server);
server.listen(Number(process.env.PORT)||10000,"0.0.0.0",()=>console.log("LOOPHOLE / INFLATION SHOGI ready"));
