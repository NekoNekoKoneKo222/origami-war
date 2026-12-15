"use strict";(function client(){
const $=x=>document.getElementById(x);let data=null,info=null,token="",busy=false,selected=null,drop=null,shot=false,lastRev=-2,timer=null,polling=false,epoch=0,preview=null,targets=new Map(),cells=[],cpuTimer=null,previous=null,fxTimer=null,fxSerial=0,previewTo=-1;
const esc=x=>String(x).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
async function api(p,b){let r=await fetch("/api/"+p,{method:b===undefined?"GET":"POST",headers:{"Content-Type":"application/json",...(token?{Authorization:"Bearer "+token}:{})},...(b===undefined?{}:{body:JSON.stringify(b)})});let j=await r.json();if(!r.ok)throw Error(j.error||"通信エラー");return j}
function error(e){$("error").textContent=e.message||String(e)}
const localMode=()=>data&&data.mode!=="online";
function localView(){data.legal=(data.mode==="local"||data.game.side===0)?ShogiEngine.legal(data.game):[]}
function cpuNext(){clearTimeout(cpuTimer);if(data?.mode!=="cpu"||data.game.side!==1||data.game.winner!==null)return;let e=epoch;cpuTimer=setTimeout(()=>{if(e!==epoch||data?.mode!=="cpu")return;try{ShogiEngine.cpu(data.game);localView();render(true);cpuNext()}catch(err){error(err)}},180)}
async function enter(p,b){if(busy)return;busy=true;epoch++;try{if(p==="create"&&b.mode!=="online"){info={defs:ShogiEngine.defs,combos:ShogiEngine.combos,names:ShogiEngine.names,prom:ShogiEngine.prom};data={mode:b.mode,you:0,game:ShogiEngine.make()};token="";localView()}else{if(!info)info=await api("info");let d=await api(p,b);token=d.token;data=d}lastRev=-2;selected=drop=null;shot=false;preview=null;previewTo=-1;previous=null;clearFX();$("lobby").hidden=true;$("match").hidden=false;$("error").textContent="";render(true);clearTimeout(timer);if(token)schedulePoll();else cpuNext()}catch(e){error(e)}finally{busy=false}}
function schedulePoll(){clearTimeout(timer);if(!token)return;let g=data?.game;timer=setTimeout(poll,!g||g.side!==data.you?350:1200)}
async function poll(){if(!token)return;if(busy||polling){schedulePoll();return}polling=true;let e=epoch,rev=data?.game?.rev;try{let d=await api("state"+(rev===undefined?"":"?rev="+rev));if(e===epoch&&!busy&&!d.unchanged&&(!data.game||d.game&&d.game.rev>=data.game.rev)){if(d.game?.rev!==data.game?.rev){selected=drop=null;shot=false}data=d;render(false)}}catch(err){if(e===epoch&&!busy)error(err)}finally{polling=false;if(e===epoch)schedulePoll()}}
async function act(a){if(busy||!data?.game)return;busy=true;let e=epoch;try{if(localMode()){ShogiEngine.act(data.game,data.game.side,a);localView();selected=drop=null;shot=false;render(true);cpuNext()}else{let g=data.game;if(a.type==="move"||a.type==="drop"||a.type==="respawn"){preview=g.board.slice();if(a.type==="move"){let p={...preview[a.from]};if(a.shot)preview[a.to]=null;else{preview[a.from]=null;if(a.promote&&info.prom[p.k]){let m=data.legal.find(m=>m.type==="move"&&m.from===a.from&&m.to===a.to&&m.shot===!!a.shot);if(m?.promote)p.p=true}preview[a.to]=p}}else preview[a.to]={s:g.side,k:a.type==="drop"?a.k:"K",p:false};selected=drop=null;shot=false;drawBoard();previewTo=a.to;cellFX(a.to,"move");$("status").textContent="移動を確認中…"}let d=await api("act",{rev:g.rev,action:a});if(e!==epoch)return;data=d;preview=null;selected=drop=null;shot=false;render(true)}$("error").textContent=""}catch(err){if(e===epoch){preview=null;previewTo=-1;render(true);error(err)}}finally{busy=false;if(token)schedulePoll()}}
function el(tag,cls,txt){let n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n}
function drawBoard(){let g=data?.game;if(!g)return;let own=data.mode==="local"?0:data.you,active=(data.mode==="local"||g.side===data.you)&&g.winner===null;
let board=preview||g.board,ls=busy&&preview?[]:data.legal||[];targets=new Map(ls.filter(m=>g.phase==="respawn"?m.type==="respawn":drop?m.type==="drop"&&m.k===drop:m.type==="move"&&m.from===selected&&m.shot===shot).map(m=>[m.to,m]));
if(cells.length!==81){let frag=document.createDocumentFragment();for(let n=0;n<81;n++){let c=el("button","cell");c.type="button";let piece=el("span","piece");c.append(piece);cells.push({c,piece,sig:""});frag.append(c)}$("board").replaceChildren(frag)}
for(let n=0;n<81;n++){let i=own===1?80-n:n,q=board[i],m=targets.get(i),{c,piece}=cells[n];c.dataset.index=i;let cls="cell"+(g.last===i?" last":"")+(m?" target":"")+(selected===i?" selected":"");if(c.className!==cls)c.className=cls;let weak=q&&g.effects[1-q.s].includes("weak"+q.k),sig=q?[q.s,q.k,q.p,q.guard,weak,own,i].join("|"):"empty"+i;if(cells[n].sig!==sig){cells[n].sig=sig;c.setAttribute("aria-label",(i%9+1)+","+(Math.floor(i/9)+1)+(q?" "+(q.s?"後手":"先手")+" "+info.names[q.k]:" 空き"));piece.hidden=!q;if(q){piece.className="piece"+(q.s!==own?" enemy":"")+(q.p?" promoted":"")+(q.guard?" guard":"")+(weak?" weak":"");piece.textContent=q.p?info.prom[q.k]:info.names[q.k]}}}
for(let btn of $("hand").querySelectorAll("button"))btn.classList.toggle("selected",btn.dataset.kind===drop);
}
$("board").addEventListener("click",ev=>{let c=ev.target.closest(".cell"),g=data?.game;if(!c||!g||busy||g.winner!==null||!(data.mode==="local"||g.side===data.you))return;let i=Number(c.dataset.index),m=targets.get(i),q=g.board[i];if(m){act({...m,promote:$("promote").checked});return}if(g.phase==="play"){selected=q?.s===g.side?i:null;drop=null;drawBoard()}});
// Presentation only: no waits, no additional network requests.
const motion=window.matchMedia("(prefers-reduced-motion: reduce)");
try{$("fx-toggle").checked=localStorage.getItem("shogi-effects")!=="off"}catch{}
function fxEnabled(){return $("fx-toggle").checked&&!motion.matches}
function clearFX(){clearTimeout(fxTimer);fxSerial++;$("fx-banner").hidden=true;$("fx-banner").className="";$("board").querySelectorAll(".fx-ring").forEach(n=>n.remove());$("score").classList.remove("score-pulse")}
$("fx-toggle").addEventListener("change",()=>{try{localStorage.setItem("shogi-effects",$("fx-toggle").checked?"on":"off")}catch{}if(!fxEnabled())clearFX()});
if(motion.addEventListener)motion.addEventListener("change",()=>{if(motion.matches)clearFX()});
function cellFX(i,type){if(!fxEnabled()||!Number.isInteger(i)||i<0||i>80)return;let n=data.you===1&&data.mode!=="local"?80-i:i,cell=cells[n]?.c;if(!cell)return;cell.querySelector(".fx-ring")?.remove();let e=el("span","fx-ring fx-"+type);e.setAttribute("aria-hidden","true");cell.append(e);e.addEventListener("animationend",()=>e.remove(),{once:true});setTimeout(()=>e.remove(),700)}
function announce(title,sub,type){let b=$("fx-banner");clearTimeout(fxTimer);let serial=++fxSerial;b.replaceChildren(el("small","fx-kicker",sub),el("strong","",title));b.className="fx-banner fx-"+type+(fxEnabled()?" fx-animate":"");b.hidden=false;fxTimer=setTimeout(()=>{if(serial===fxSerial)b.hidden=true},type==="victory"?3400:1900)}
function stage(g){let t=Math.max(...g.turns)+1;return t>=40?5:t>=30?4:t>=20?3:t>=10?2:t>=5?1:0}
const stages=["通常","覚醒","進化","超越","崩壊","限界突破"];
function effects(g){let old=previous;let level=stage(g);$("phase-meter").textContent="INFLATION "+(level+1)+" / 6 — "+stages[level];$("match").dataset.stage=level;
for(let n of $("phase-bars").children)n.classList.toggle("lit",Number(n.dataset.level)<=level);
previous={rev:g.rev,board:g.board.map(p=>p?{...p}:null),score:[...g.score],effects:g.effects.map(a=>[...a]),phase:g.phase,level,winner:g.winner};
if(!old||old.rev===g.rev)return;
let label=s=>s?"後手":"先手",messages=[],rank=0;
const push=(priority,title,sub,type)=>{if(priority>=rank){rank=priority;messages=[title,sub,type]}};
let changed=g.board.flatMap((q,i)=>{let p=old.board[i];return (q?.k!==p?.k||q?.s!==p?.s||q?.p!==p?.p)?[i]:[]});
let captures=changed.filter(i=>old.board[i]&&((g.board[i]&&g.board[i].s!==old.board[i].s)||(!g.board[i]&&i===g.last&&changed.length===1)));
let respawns=changed.filter(i=>g.board[i]?.k==="K"&&!old.board.some(p=>p&&p.s===g.board[i].s&&p.k==="K"));
let promotions=changed.filter(i=>g.board[i]?.p&&!old.board[i]?.p);
if(g.last>=0&&changed.includes(g.last)&&g.last!==previewTo)cellFX(g.last,"move");
for(let i of captures)cellFX(i,old.board[i].k==="K"?"king":"capture");
for(let i of promotions)if(!captures.includes(i))cellFX(i,"promote");
for(let i of respawns){cellFX(i,"respawn");push(2,"王将復活",label(g.board[i].s)+" / REBIRTH","respawn")}
if(captures.length&&captures.some(i=>old.board[i].k!=="K"))push(1,"駒を捕獲","CAPTURE","capture");
if(promotions.length)push(2,"成駒覚醒","PROMOTION","promote");
for(let s=0;s<2;s++){let gained=g.effects[s].filter(id=>!old.effects[s].includes(id));for(let id of gained){let d=info.defs.find(d=>d.id===id);if(!d)continue;push(3,d.name,label(s)+(d.weak?" / DEBUFF":" / UPGRADE"),d.weak?"weak":"upgrade");if(d.weak)for(let i=0;i<81;i++)if(g.board[i]?.s===1-s&&g.board[i].k===d.weak)cellFX(i,"weak")}
let completed=info.combos.filter(c=>c.req.every(id=>g.effects[s].includes(id))&&!c.req.every(id=>old.effects[s].includes(id)));if(completed.length)push(5,completed.map(c=>c.name).join("・"),label(s)+" / COMBINATION","combo");
if(g.score[s]>old.score[s]){if(fxEnabled()){$("score").classList.remove("score-pulse");requestAnimationFrame(()=>$("score").classList.add("score-pulse"))}push(6,"王将捕獲 +"+(g.score[s]-old.score[s]),label(s)+" / "+g.score[s]+" POINT","king")}}
if(level>old.level)push(4,stages[level],"INFLATION LEVEL "+(level+1),"upgrade");
if(g.phase==="upgrade"&&old.phase!=="upgrade"){push(2,"強化選択","CHOOSE YOUR UPGRADE","upgrade");if(fxEnabled())$("options").classList.add("choice-in")}
if(g.phase!=="upgrade")$("options").classList.remove("choice-in");
if(g.winner!==null&&old.winner===null)push(9,label(g.winner)+"の勝利",g.score[0]+" — "+g.score[1]+" / MATCH COMPLETE","victory");
if(messages.length)announce(...messages);previewTo=-1;
}

function render(force){let g=data.game;if(!g){$("waiting").textContent="参加コード："+data.code+" / 相手の参加を待っています";$("status").textContent="オンラインルーム";$("board").hidden=true;return}if(!force&&g.rev===lastRev)return;lastRev=g.rev;$("board").hidden=false;$("waiting").textContent=data.mode==="online"?"ROOM "+data.code:"";let own=data.mode==="local"?0:data.you,active=data.mode==="local"||g.side===data.you,handSide=data.mode==="local"?g.side:data.you;let label=s=>s===0?"先手":"後手";$("score").innerHTML='<span class="s0">先手 '+g.score[0]+'</span><span> : </span><span class="s1">'+g.score[1]+' 後手</span>';
$("status").textContent=g.winner!==null?label(g.winner)+"の勝利！":label(g.side)+" / TURN "+(g.turns[g.side]+1)+" / "+(g.phase==="upgrade"?"強化選択":g.phase==="respawn"?"王の復活場所を選択":g.phase==="pass"?"行動不可":"残り "+g.actions+" 行動")+(active?"":" / 相手の操作待ち");
const defs=info.defs,combos=info.combos,legal=data.legal||[];drawBoard();
function hand(id,s,enabled){let c=$(id);c.replaceChildren(el("span","",label(s)+" 持駒："));for(let [k,n] of Object.entries(g.hands[s]))if(n>0){let b=el("button",drop===k&&enabled?"selected":"",info.names[k]+" ×"+n);b.disabled=!enabled;b.dataset.kind=k;b.onclick=()=>{if(busy)return;drop=k;selected=null;shot=false;$("shot").textContent="通常移動";drawBoard()};c.append(b)}}
hand("enemy",1-handSide,false);hand("hand",handSide,active&&g.phase==="play"&&g.winner===null);
$("shot").textContent=shot?"砲撃モード":"通常移動";$("shot").disabled=!active||g.phase!=="play"||g.winner!==null||!g.effects[g.side].includes("cannon");$("pass").hidden=!(active&&g.phase==="pass");$("pass").onclick=()=>act({type:"pass"});
$("upgrade").hidden=g.phase!=="upgrade";$("options").replaceChildren();if(g.phase==="upgrade"){if(!active)$("options").append(el("p","","相手が強化を選択中"));else for(let id of g.choices){let d=defs.find(d=>d.id===id),b=el("button",d.weak?"weak":"",d.name);b.append(el("span","",d.desc));for(let c of combos.filter(c=>c.req.includes(id)&&c.req.every(k=>k===id||g.effects[g.side].includes(k))))b.append(el("span","","完成："+c.name));b.onclick=()=>act({type:"upgrade",id});$("options").append(b)}}
$("effects").replaceChildren();for(let s of [0,1]){$("effects").append(el("h2",s?"s1":"s0",label(s)));for(let id of g.effects[s]){let d=defs.find(d=>d.id===id);$("effects").append(el("div","effect",d.name+" — "+d.desc))}for(let c of combos.filter(c=>c.req.every(k=>g.effects[s].includes(k))))$("effects").append(el("div","effect combo",c.name+" — "+c.desc))}
$("log").replaceChildren(...g.log.slice(0,10).map(t=>el("div","logline",t)));$("catalog").replaceChildren(...combos.map(c=>el("div","effect",c.name+"： "+c.req.map(k=>defs.find(d=>d.id===k).name).join(" ＋ ")+" / "+c.desc)));effects(g);
}
document.querySelectorAll("[data-mode]").forEach(b=>b.onclick=()=>enter("create",{mode:b.dataset.mode}));$("join").onclick=()=>enter("join",{code:$("code").value});$("shot").onclick=()=>{if(busy)return;shot=!shot;$("shot").textContent=shot?"砲撃モード":"通常移動";drawBoard()};$("leave").onclick=async()=>{if(busy||!confirm("対局を退出しますか？ オンライン対戦中は降参になります。"))return;busy=true;try{epoch++;if(token)await api("leave",{})}catch(e){error(e)}finally{clearTimeout(timer);clearTimeout(cpuTimer);token="";data=null;preview=null;previous=null;previewTo=-1;clearFX();$("match").hidden=true;$("lobby").hidden=false;busy=false}};document.addEventListener("dblclick",e=>{if(e.target.closest("button,#board"))e.preventDefault()},{passive:false});$("board").addEventListener("contextmenu",e=>e.preventDefault());
})();
