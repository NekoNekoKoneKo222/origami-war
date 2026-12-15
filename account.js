"use strict";
const crypto=require("node:crypto");
const {promisify}=require("node:util");
const {Pool}=require("pg");
const scrypt=promisify(crypto.scrypt);
const pool=process.env.ANOMALY_DATABASE_URL?new Pool({connectionString:process.env.ANOMALY_DATABASE_URL,max:4,connectionTimeoutMillis:10000,idleTimeoutMillis:10000,statement_timeout:8000}):null;
if(pool)pool.on("error",()=>console.warn("Account database connection interrupted"));
const ttl=30*24*60*60;
const hashToken=t=>crypto.createHash("sha256").update(t).digest("hex");
function error(message,status=400){throw Object.assign(new Error(message),{status})}
function username(v){if(typeof v!=="string"||! /^[a-zA-Z0-9_]{3,20}$/.test(v.trim()))error("ログインIDは英数字・_ の3〜20文字です");return v.trim().toLowerCase()}
function displayName(v){if(typeof v!=="string"||!v.trim()||[...v.trim()].length>20||/[\u0000-\u001f\u007f]/.test(v))error("研究員名は1〜20文字です");return v.trim()}
function password(v){if(typeof v!=="string"||v.length<10||Buffer.byteLength(v)>256)error("パスワードは10文字以上、256バイト以下にしてください");return v}
async function derive(p,salt){return await scrypt(p,salt,64,{N:32768,r:8,p:1,maxmem:64*1024*1024})}
async function encode(p){const salt=crypto.randomBytes(16);return salt.toString("hex")+":"+ (await derive(p,salt)).toString("hex")}
async function verify(p,encoded){let [s,h]=encoded.split(":");const actual=await derive(p,Buffer.from(s,"hex")), expected=Buffer.from(h,"hex");return expected.length===actual.length&&crypto.timingSafeEqual(actual,expected)}
function cookie(req){const m=String(req.headers.cookie||"").match(/(?:^|;\s*)anomaly_account=([a-f0-9]{64})(?:;|$)/);return m?m[1]:null}
function setCookie(req,res,value,age){const secure=process.env.NODE_ENV==="production"||req.headers["x-forwarded-proto"]==="https";res.setHeader("Set-Cookie","anomaly_account="+value+"; Path=/; HttpOnly; SameSite=Strict; Max-Age="+age+(secure?"; Secure":""))}
function db(){if(!pool)error("アカウント機能は現在利用できません",503);return pool}
async function current(req){const t=cookie(req);if(!t||!pool)return null;let {rows}=await pool.query("SELECT a.id,a.username,a.display_name FROM sessions s JOIN accounts a ON a.id=s.account_id WHERE s.token_hash=$1 AND s.expires_at>now()",[hashToken(t)]);return rows[0]||null}
async function profile(a){if(!a)return null;const {rows}=await db().query("SELECT mode,outcome,count(*)::int AS total FROM match_results WHERE account_id=$1 GROUP BY mode,outcome",[a.id]);let stats={cpu:{win:0,lose:0,draw:0},online:{win:0,lose:0,draw:0}};for(const r of rows)stats[r.mode][r.outcome]=r.total;return {username:a.username,displayName:a.display_name,stats}}
async function issue(req,res,a){let t=crypto.randomBytes(32).toString("hex");await db().query("INSERT INTO sessions(token_hash,account_id,expires_at) VALUES($1,$2,now()+interval '30 days')",[hashToken(t),a.id]);setCookie(req,res,t,ttl);return {account:await profile(a)}}
const attempts=new Map();let hashing=0;
function throttle(req,action){const ip=String(req.headers["x-forwarded-for"]||req.socket.remoteAddress||"unknown").split(",").pop().trim(),key=ip+":"+action, now=Date.now();let v=attempts.get(key);if(!v||now-v.at>=600000){v={at:now,n:0};attempts.set(key,v)}if(++v.n>(action==="register"?5:15))error("試行回数の上限です。時間をおいて再試行してください",429);if(hashing>=3)error("認証が混雑しています",429)}
async function route(req,res,p,b){
 try{
 if(p==="/api/account/me"&&req.method==="GET"){return {enabled:!!pool,account:await profile(await current(req))}}
 if(req.method!=="POST")error("操作が不正です",405);
 if(p==="/api/account/register"){throttle(req,"register");db();let u=username(b.username),d=displayName(b.displayName),pw=password(b.password);hashing++;try{const h=await encode(pw);let a;try{const r=await pool.query("INSERT INTO accounts(id,username,display_name,password_hash) VALUES($1,$2,$3,$4) RETURNING id,username,display_name",[crypto.randomUUID(),u,d,h]);a=r.rows[0]}catch(e){if(e.code==="23505")error("このログインIDは使用されています",409);throw e}return await issue(req,res,a)}finally{hashing--}}
 if(p==="/api/account/login"){throttle(req,"login");db();let u=username(b.username),pw=password(b.password);hashing++;try{const {rows}=await pool.query("SELECT id,username,display_name,password_hash FROM accounts WHERE username=$1",[u]);const a=rows[0];const ok=await verify(pw,a?.password_hash||"00000000000000000000000000000000:"+"00".repeat(64));if(!a||!ok)error("ログインIDまたはパスワードが違います",401);return await issue(req,res,a)}finally{hashing--}}
 if(p==="/api/account/logout"){let t=cookie(req);if(t&&pool)await pool.query("DELETE FROM sessions WHERE token_hash=$1",[hashToken(t)]);setCookie(req,res,"",0);return {account:null}}
 error("APIがありません",404)
 }catch(e){if(e.status)throw e;console.warn("Account database operation failed",e.code||"connection");error("アカウントサービスに接続できません",503)}
}
async function recordMatch(r){if(!pool||!r.g||r.g.winner===null||r.saved||r.saving||!r.accountIds?.some(Boolean))return;r.saving=true;try{let rows=[];for(let i=0;i<2;i++){let a=r.accountIds[i];if(a&&(!i||a!==r.accountIds[0]))rows.push([r.matchId,a,r.g.winner===-1?"draw":r.g.winner===i?"win":"lose",r.mode])}if(rows.length){let params=rows.flat(),values=rows.map((_,i)=>"($"+(i*4+1)+",$"+(i*4+2)+",$"+(i*4+3)+",$"+(i*4+4)+")").join(",");await pool.query("INSERT INTO match_results(match_id,account_id,outcome,mode) VALUES "+values+" ON CONFLICT DO NOTHING",params)}r.saved=true}catch(e){console.warn("Match history save failed",e.code||"connection");r.nextSave=Date.now()+15000}finally{r.saving=false}}
function cleanup(){let now=Date.now();for(const[k,v]of attempts)if(now-v.at>600000)attempts.delete(k);if(pool)pool.query("DELETE FROM sessions WHERE expires_at<now()").catch(()=>{})}
async function saveBlueprint(c){await db().query("INSERT INTO card_blueprints(id,card) VALUES($1,$2::jsonb)",[c.id,JSON.stringify(c)])}
async function loadBlueprints(ids){if(!ids.length)return [];const {rows}=await db().query("SELECT card FROM card_blueprints WHERE id=ANY($1::uuid[])",[ids]);return rows.map(r=>r.card)}
module.exports={saveBlueprint,loadBlueprints,current,route,recordMatch,cleanup,encode,verify,username,displayName,password};
