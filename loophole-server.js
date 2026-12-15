"use strict";
function installLoop(http, crypto, send){
 const E=require('./loophole-engine'),rooms=new Map(),tokens=new Map(),limits=new Map();
 const fail=(m,s=400)=>{throw Object.assign(Error(m),{status:s})};
 const rng=()=>crypto.randomInt(1000000)/1000000;
 function add(r){let token=crypto.randomBytes(24).toString('hex'),id=r.members.length;r.members.push({id,bot:false,online:true,last:Date.now()});tokens.set(token,{r,id});r.tokens.push(token);return {token,...view(r,id)}}
 function view(r,id){return {code:r.code,you:id,mode:r.mode,members:r.members.map(({id,bot,online})=>({id,bot,online})),game:r.game,now:Date.now(),laws:E.laws.map(x=>x.slice(0,2))}}
 function start(r){if(r.game)fail('開始済み');if(r.members.length<2)fail('2人以上必要です');r.game=E.create(r.members.length,rng);r.last=Date.now()}
 function fill(r){while(r.members.length<r.size)r.members.push({id:r.members.length,bot:true,online:true,last:Date.now()})}
 function remove(r){rooms.delete(r.code);for(let t of r.tokens)tokens.delete(t)}
 setInterval(()=>{let n=Date.now();for(let r of rooms.values()){if(n-r.last>3600000){remove(r);continue}for(let m of r.members)if(!m.bot&&n-m.last>20000)m.online=false;if(r.game){E.tick(r.game,n,rng);if(!r.game.ended)for(let m of r.members)if(m.bot)E.cpu(r.game,m.id,n,rng)}}for(let [k,v] of limits)if(n-v.at>60000)limits.delete(k)},600).unref();
 async function json(req){if(!String(req.headers['content-type']).startsWith('application/json'))fail('JSON required',415);let a=[],n=0;for await(let b of req){n+=b.length;if(n>2048)fail('入力過多',413);a.push(b)}let o=JSON.parse(Buffer.concat(a));if(!o||typeof o!=='object'||Array.isArray(o))fail('入力不正');return o}
 return async function(req,res,p){
  const method=req.method,t=String(req.headers.authorization||'').replace(/^Bearer /,''),s=tokens.get(t),n=Date.now(),k=s?t:req.socket.remoteAddress;let lim=limits.get(k);if(!lim||n-lim.at>=1000){lim={at:n,c:0};limits.set(k,lim)}if(++lim.c>16)fail('操作が多すぎます',429);
  let b={};if(method==='POST'){let origin=req.headers.origin;if(origin){let h=new URL(origin).host;if(h!==req.headers.host&&h!==req.headers['x-forwarded-host'])fail('異なるサイトからの操作',403)}b=await json(req)}
  if(method==='POST'&&p==='/api/loop/create'){if(rooms.size>=100)fail('混雑しています',503);if(!['cpu','online'].includes(b.mode))fail('対戦方式が不正');let size=Number(b.size);if(!Number.isInteger(size)||size<2||size>8)fail('人数が不正');let code;do{code=crypto.randomBytes(3).toString('hex').toUpperCase()}while(rooms.has(code));let r={code,mode:b.mode,size,members:[],tokens:[],last:n,game:null};rooms.set(code,r);let v=add(r);if(b.mode==='cpu'){fill(r);start(r);v={token:v.token,...view(r,0)}}return send(res,200,v)}
  if(method==='POST'&&p==='/api/loop/join'){let r=rooms.get(String(b.code||'').trim().toUpperCase());if(!r||r.game||r.mode!=='online'||r.members.length>=r.size)fail('参加可能なルームがありません',404);r.last=n;return send(res,200,add(r))}
  if(!s)fail('セッション終了',401);let {r,id}=s;r.last=n;r.members[id].last=n;r.members[id].online=true;
  if(method==='GET'&&p==='/api/loop/state')return send(res,200,view(r,id));
  if(method==='POST'&&p==='/api/loop/start'){if(id!==0)fail('ホスト専用',403);if(r.game)fail('開始済み');if(b.fill===true)fill(r);start(r);return send(res,200,view(r,id))}
  if(method==='POST'&&p==='/api/loop/act'){if(!r.game)fail('未開始');E.act(r.game,id,b.action,n,rng);return send(res,200,view(r,id))}
  if(method==='POST'&&p==='/api/loop/leave'){r.members[id].online=false;tokens.delete(t);if(!r.game&&id===0)remove(r);else if(!r.game){r.members[id].bot=true}return send(res,200,{ok:true})}
  fail('APIがありません',404)
 }
}
module.exports=installLoop;
