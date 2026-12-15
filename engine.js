"use strict";
const rules={"ranks":["I","II","III","IV","V"],"base":[0,5,10,15,20],"rise":[5,7,10,12,15],"breach":[0,5,15,30,50],"effects":{"attack":[7,14,21],"heal":[6,12,18],"shield":[7,14,21],"drain":[1,2,3],"pierce":[5,10,15],"calm":[12,24,36],"draw":[1,2,3],"hybrid":[4,8,12]},"passives":{"regen":"毎ターン開始時 HP +2","armor":"毎ターン開始時 シールド +2","focus":"研究成功時 進捗 +5","force":"攻撃カードのダメージ +2","battery":"3回目以降の3の倍数の自ターンにエネルギー +1","cool":"自ターン開始時 失敗率 -4（初期値まで）"},"failure":["damage","discard","energy","setback"],"failText":{"damage":"施設にダメージ","discard":"手札1枚を破棄","energy":"エネルギーを1失う","setback":"研究進捗が10低下"},"typeText":{"attack":"攻撃","heal":"修復","shield":"防御","drain":"妨害","pierce":"貫通","calm":"鎮静","draw":"補給","hybrid":"吸収","research":"研究","observe":"観察","manufacture":"製造"},"initial":[{"name":"制圧射撃","type":"attack","power":8,"cost":1,"qty":2},{"name":"隔壁展開","type":"shield","power":9,"cost":1,"qty":2},{"name":"遠隔観測","type":"observe","power":20,"cost":1,"qty":2},{"name":"精密研究","type":"research","power":25,"cost":2,"qty":1},{"name":"鎮静処置","type":"calm","power":12,"cost":1,"qty":1},{"name":"施設修復","type":"heal","power":10,"cost":2,"qty":1},{"name":"製造補助","type":"manufacture","power":0,"cost":1,"qty":1}]};
const specs=[["A-01-012","雨を待つ猫",0,"水滴が逆向きに落ちる小さな猫。静かな観察を好む。","observe","damage",["heal","hybrid","attack"],["regen","cool"],["雨粒","雨雲の爪","逆さの豪雨"],"cat"],["A-01-021","灯火の標本",0,"冷たい光を放つ標本。光量に比例して防護膜が広がる。","research","energy",["shield","attack","pierce"],["armor","focus"],["光膜","残光弾","白夜の刃"],"lamp"],["A-02-014","鏡の中の猫",1,"鏡像が本体よりも先に動く。観測記録には異なる時刻が残る。","observe","discard",["draw","pierce","hybrid"],["focus","force"],["鏡像記録","反転爪","二重存在"],"cat"],["A-02-037","眠る発電機",1,"眠っている間だけ電力を生む機械。解析に反応する。","research","energy",["calm","attack","draw"],["battery","armor"],["静電膜","覚醒電流","無限電池"],"machine"],["A-03-025","25時の時計",2,"存在しない時刻を刻む時計。精密研究で針の動きが変わる。","research","setback",["drain","draw","pierce"],["battery","focus"],["遅延信号","余剰時間","25時の刃"],"clock"],["A-03-081","無音の楽団",2,"音のない音楽が観測機器を揺らす。遠くからの観察を好む。","observe","energy",["shield","drain","attack"],["armor","force"],["休符の壁","無音の拍子","終演"],"wave"],["A-04-006","逆さまの人形",3,"床から離れているほど重くなる人形。精密研究に敏感。","research","damage",["pierce","heal","shield"],["force","regen"],["反重力針","縫合糸","反転領域"],"doll"],["A-04-052","黒い温室",3,"光を吸収し、黒い葉を伸ばす温室。観察によって反応を記録する。","observe","setback",["heal","hybrid","shield"],["regen","armor"],["黒葉","吸光の根","夜の樹冠"],"plant"],["A-05-404","存在しない部屋",4,"扉の向こうに空間がない。測定時に周囲の記録が欠落する。","research","discard",["drain","pierce","attack"],["focus","force"],["消失記録","空白の刃","存在否定"],"door"],["A-05-009","終わらない実験",4,"実験記録が自分自身を複製する。観測のたびに反応が増幅する。","observe","damage",["draw","calm","hybrid"],["cool","battery"],["複製記録","強制停止","再帰現象"],"machine"],["A-01-047","青い折り紙",0,"折り目の内側に小さな空間が存在する。観察すると形が変化する。","observe","energy",["pierce","shield","draw"],["focus","armor"],["折り刃","紙の隔壁","内側の世界"],"doll"],["A-03-101","深海の郵便箱",2,"誰も投函していない手紙が届く。解析すると内容が変わる。","research","discard",["draw","heal","attack"],["cool","force"],["海底便","潮の手紙","最終配達"],"door"]];
function card(name,type,power,cost){return {name,type,power,cost}}
function makeAnomaly(s){let [id,name,rank,description,favorite,failure,types,passives,names,art]=s;return {id,name,rank,description,favorite,failure,passives,art,source:"収容記録",cards:types.map((t,i)=>card(names[i],t,rules.effects[t][i],(t==="draw"||t==="drain"?2:1)+i))}}
function normalizeAI(x,id){const clean=(v,n)=>{if(typeof v!=="string"||!v.trim()||v.length>n||/[\u0000-\u001f]/.test(v))throw Error("生成データの文字列が不正です");return v.trim()};if(!x||!Number.isInteger(x.rank)||x.rank<0||x.rank>4||!["observe","research"].includes(x.favorite)||!rules.failure.includes(x.failure)||!Array.isArray(x.cards)||x.cards.length!==3||!Array.isArray(x.passives)||x.passives.length!==2||new Set(x.passives).size!==2||!x.passives.every(p=>Object.hasOwn(rules.passives,p))||!["cat","lamp","machine","clock","wave","doll","plant","door"].includes(x.art))throw Error("生成データが規格外です");return {...makeAnomaly([id,clean(x.name,36),x.rank,clean(x.description,180),x.favorite,x.failure,x.cards.map(c=>{if(!c||!Object.hasOwn(rules.effects,c.type))throw Error("不正な効果");return c.type}),x.passives,x.cards.map(c=>clean(c.name,28)),x.art]),source:"Gemini 生成"}}
function shuffle(arr,rng=Math.random){for(let i=arr.length-1;i>0;i--){let j=Math.floor(rng()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]}return arr}
function log(g,t){g.log.unshift({n:g.seq++,t});g.log=g.log.slice(0,45)}
function draw(p,n=1,rng=Math.random){while(n--&&p.hand.length<8){if(!p.deck.length)p.deck=shuffle(p.discard.splice(0),rng);if(!p.deck.length)break;p.hand.push(p.deck.pop())}}

const prepLimit=10, prepMs=12000, battleMs=180000, battleTurnMs=12000;
const copies=(name,type,power,cost,qty,category,alt)=>Array.from({length:qty},()=>({...card(name,type,power,cost),category,...(alt?{alt}:{})}));
const battleCards=[
 ...copies("制圧射撃","attack",10,1,6,"battle"),
 ...copies("隔壁展開","shield",10,1,4,"battle"),
 ...copies("貫通弾","pierce",8,1,3,"battle"),
 ...copies("施設修復","heal",12,2,3,"battle"),
 ...copies("電力遮断","drain",2,2,2,"battle"),
 ...copies("緊急補給","draw",2,1,2,"battle")
];
const researchCards=[
 ...copies("遠隔観測","observe",15,1,4,"research",{type:"draw",power:1}),
 ...copies("精密研究","research",22,2,3,"research",{type:"shield",power:15}),
 ...copies("鎮静処置","calm",16,1,2,"research",{type:"heal",power:7}),
 ...copies("製造補助","manufacture",0,1,1,"research",{type:"draw",power:2})
];
const fallback=()=>Array.from({length:10},(_,i)=>({...card(i%2?"未精製防護材":"未精製異常弾",i%2?"shield":"attack",6,1),category:"anomaly",fallback:true}));
rules.initial=[...battleCards,...researchCards,...fallback()].map(c=>({...c,qty:1}));
rules.deckCounts={anomaly:10,battle:20,research:10};
rules.prepTurns=prepLimit;
const defaultDesigns=Array.from({length:10},(_,i)=>({id:"default-"+i,name:["異常弾","異常防護材","共鳴弾","再生粒子","貫通針","補給記録","遮断波","吸収粒子","防護結晶","反響弾"][i],type:["attack","shield","attack","heal","pierce","draw","drain","hybrid","shield","attack"][i],power:rules.effects[["attack","shield","attack","heal","pierce","draw","drain","hybrid","shield","attack"][i]][2],cost:3,flavor:"共通製造設計"}));
rules.designs=defaultDesigns;
function validateDeck(input,available=[]){
 const d=input||{}, select=(key,pool,max)=>{let arr=d[key];if(arr===undefined)return pool.map(c=>({...c}));if(!Array.isArray(arr)||arr.length!==pool.length||arr.some(i=>!Number.isInteger(i)||!pool[i]))throw Error("デッキ枚数・カード指定が不正です");let counts={};return arr.map(i=>{let c=pool[i];counts[c.name]=(counts[c.name]||0)+1;if(counts[c.name]>max)throw Error("同名カードの上限を超えています");return {...c}})};
 let ids=d.anomaly??defaultDesigns.map(c=>c.id);if(!Array.isArray(ids)||ids.length!==10||new Set(ids).size!==10)throw Error("アノマリー設計は異なる10枚を選択してください");let map=new Map([...defaultDesigns,...available].map(c=>[c.id,c]));let designs=ids.map(id=>{let c=map.get(id);if(!c)throw Error("未登録のカード設計です");return {...c}});
 return {battle:select("battle",battleCards,8),research:select("research",researchCards,5),designs}
}
function materialize(p,j){
 let d=p.designs[j], tier=p.peak>=100?2:p.peak>=60?1:0;
 let max=rules.effects[d.type][tier], full=rules.effects[d.type][2],power=Math.max(1,Math.min(max,Math.round(d.power*max/full)));
 let cost=(d.type==="draw"||d.type==="drain"?2:1)+tier+Math.max(0,d.cost-((d.type==="draw"||d.type==="drain"?2:1)+2));
 return {...card(d.name,d.type,power,cost),category:"anomaly",fallback:false,ai:!!d.ai,flavor:d.flavor,source:p.a.name,designId:d.id}
}
function player(a,name,rng,loadout=validateDeck()){
 let p={name,a,hp:100,shield:0,energy:4,turns:0,research:0,peak:0,success:0,fail:rules.base[a.rank],hand:[],deck:shuffle(loadout.research.map(c=>({...c})),rng),discard:[],passives:[],manufactured:0,discount:0,slow:0,breach:0,prepTurn:1,ready:false,prepRev:0,privateLog:[],privateSeq:0,slots:loadout.designs.map(d=>({...card(d.name,d.type,Math.max(1,Math.round(rules.effects[d.type][0]*d.power/rules.effects[d.type][2])),(d.type==="draw"||d.type==="drain"?2:1)),category:"anomaly",fallback:false,ai:!!d.ai,flavor:d.flavor,designId:d.id})),inventory:[],made:0,loadoutBattle:loadout.battle,loadoutResearch:loadout.research,designs:loadout.designs};
 p.anomalies=[];p.selected=0;addAnomaly(p,a,rng);for(const k of ["a","research","peak","success","fail"]){delete p[k];Object.defineProperty(p,k,{get(){return p.anomalies[p.selected][k]},set(v){p.anomalies[p.selected][k]=v},enumerable:true})}
 draw(p,3,rng);privateLog(p,"準備ターン 1 / 10");return p;
}
function addAnomaly(p,a,rng){const rec={a,research:0,peak:0,success:0,fail:rules.base[a.rank]};p.anomalies.push(rec);privateLog(p,"新規収容： "+a.name);if(rng()*100<rules.breach[a.rank]){let loss=4+a.rank*4;p.breach+=loss;p.hp=Math.max(1,p.hp-loss);privateLog(p,"収容事故 -"+loss+" HP")}}
function privateLog(p,t){p.privateLog.unshift({n:p.privateSeq++,t});p.privateLog=p.privateLog.slice(0,45)}
function newGame(a,b,names,now=Date.now(),rng=Math.random,loadouts=[]){
 return {p:[player(a,names[0],rng,loadouts[0]),player(b,names[1],rng,loadouts[1])],phase:"prep",prepDeadline:now+prepMs,deadline:now+prepLimit*prepMs,active:0,turn:1,turnDeadline:now+prepMs,winner:null,reason:"",log:[],seq:0,rev:0};
}
function damage(p,v,pierce=false){let absorb=pierce?0:Math.min(p.shield,v);p.shield-=absorb;p.hp=Math.max(0,p.hp-v+absorb)}
function research(g,p,c,rng){if(rng()*100<p.fail){log(g,p.name+"：研究失敗 ("+p.fail+"%)");switch(p.a.failure){case"damage":damage(p,6+p.a.rank*2,true);break;case"discard":if(p.hand.length)p.discard.push(p.hand.splice(Math.floor(rng()*p.hand.length),1)[0]);break;case"energy":p.energy=Math.max(0,p.energy-1);break;case"setback":p.research=Math.max(0,p.research-10);break}return}let old=p.peak;p.success++;p.research=Math.min(100,p.research+c.power+(c.type===p.a.favorite?5:0)+(p.passives.includes("focus")?5:0));p.peak=Math.max(p.peak,p.research);p.fail=Math.min(95,p.fail+rules.rise[p.a.rank]);log(g,p.name+"：研究成功 "+p.research+"% / 次回失敗 "+p.fail+"%");[25,60,100].forEach((v,i)=>{if(old<v&&p.peak>=v)log(g,p.name+"：製造段階 "+(i+1)+" 解放")});[40,80].forEach((v,i)=>{if(old<v&&p.peak>=v){if(!p.passives.includes(p.a.passives[i]))p.passives.push(p.a.passives[i]);log(g,p.name+"：パッシブ獲得 "+rules.passives[p.a.passives[i]])}})}

function prepResearch(p,c,rng){
 const local={log:p.privateLog,seq:p.privateSeq};
 research(local,p,c,rng);p.privateLog=local.log;p.privateSeq=local.seq;p.hp=Math.max(1,p.hp)
}
function beginSetup(g,now){g.phase="setup";g.deadline=now+5000;g.turnDeadline=g.deadline;for(const p of g.p){p.bonus=[...p.inventory,...fallback().slice(0,10-p.inventory.length).map(c=>({...c,name:"補充："+c.name,power:3}))];p.ready=true;p.prepRev++;privateLog(p,"自動編成：初期40枚 + 製造"+p.made+"枚 + 補充"+(10-p.made)+"枚 = 50枚")}}
function beginBattle(g,now,rng){
 g.phase="battle";g.deadline=now+battleMs;g.active=Math.floor(rng()*2);g.turn=1;g.rev=100000;g.log=[];g.seq=0;
 for(const p of g.p){p.hand=[];p.discard=[];p.deck=shuffle([...p.loadoutBattle,...p.loadoutResearch,...p.slots,...p.bonus].map(c=>({...c})),rng);p.turns=0;p.energy=0;p.shield=0;p.slow=0;p.discount=0;p.manufactured=0;draw(p,3,rng)}
 log(g,"自動編成完了。50枚デッキで戦闘開始");begin(g,now,rng);
}
function advancePrep(g,now,rng){
 while(g.phase==="prep"&&(g.p.every(p=>p.ready)||now>=g.prepDeadline)){
  if(g.p.every(p=>p.prepTurn===prepLimit)){beginSetup(g,now);return}
  for(const p of g.p){p.prepTurn++;p.ready=false;p.energy=4;p.manufactured=0;p.discount=0;p.prepRev++;if(p.prepTurn%2===1){let pool=catalog.filter(a=>!p.anomalies.some(r=>r.a.id===a.id));addAnomaly(p,pool[Math.floor(rng()*pool.length)],rng)}if(p.passives.includes("cool"))for(const r of p.anomalies)r.fail=Math.max(rules.base[r.a.rank],r.fail-4);draw(p,1,rng);privateLog(p,"準備ターン "+p.prepTurn+" / 10")}
  g.prepDeadline=Math.min(g.deadline,now+prepMs);g.turnDeadline=g.prepDeadline;
 }
}
function prepAct(g,i,a,now,rng){
 let p=g.p[i];if(p.ready)throw Error("次の準備ターンを待っています");
 if(a.kind==="select"){if(!Number.isInteger(a.index)||!p.anomalies[a.index])throw Error("個体がありません");p.selected=a.index;p.prepRev++;return}
 if(a.kind==="end"){p.ready=true;p.prepRev++;privateLog(p,"準備完了");advancePrep(g,now,rng);return}
 if(a.kind==="make"){let j=a.index;if(!Number.isInteger(j)||j<0||j>=10||p.peak<25)throw Error("研究25%以上の個体を選択してください");if(p.manufactured)throw Error("製造は1ターン1枚まで");let c=materialize(p,j);if(p.made>=10)throw Error("製造上限です");let cost=Math.max(0,2-p.discount);if(p.energy<cost)throw Error("エネルギー不足");p.energy-=cost;p.discount=0;p.manufactured=1;p.made++;p.inventory.push(c);privateLog(p,c.name+" を製造 ("+p.made+"/10)");p.prepRev++;return}
 if(a.kind!=="play"||!Number.isInteger(a.index)||!p.hand[a.index])throw Error("不正なカード");
 let c=p.hand[a.index];if(c.cost>p.energy)throw Error("エネルギー不足");if(["observe","research"].includes(c.type)&&p.research>=100)throw Error("研究完了");if(c.type==="manufacture"&&(p.peak<25||p.manufactured||p.discount))throw Error("製造補助を使える状態ではありません");
 p.energy-=c.cost;p.hand.splice(a.index,1);p.discard.push(c);privateLog(p,c.name);
 if(c.type==="observe"||c.type==="research")prepResearch(p,c,rng);else if(c.type==="calm")p.fail=Math.max(rules.base[p.a.rank],p.fail-c.power);else if(c.type==="manufacture")p.discount=2;
 p.prepRev++;
}
function aiRequest(g,i,input,now){
 if(g.phase!=="prep"||g.winner!==null||now>=g.prepDeadline)throw Error("準備ターンのみ製造できます");
 let p=g.p[i];if(p.ready||p.manufactured||p.made>=10||p.peak<25||p.energy<Math.max(0,2-p.discount))throw Error("研究25%以上・製造可能な状態が必要です");
 if(typeof input.name!=="string"||!input.name.trim()||[...input.name.trim()].length>28||/[\u0000-\u001f\u007f]/.test(input.name))throw Error("カード名は1〜28文字");
 if(!Object.hasOwn(rules.effects,input.type))throw Error("カード種類が不正です");
 return {name:input.name.trim(),type:input.type,tier:p.peak>=100?2:p.peak>=60?1:0,anomaly:p.a.name,description:p.a.description,turn:p.prepTurn,selected:p.selected,rev:p.prepRev}
}
function aiNormalize(req,x){
 if(!x||!Number.isInteger(x.power))throw Error("AIの効果数値が不正です");
 let max=rules.effects[req.type][req.tier],min=Math.max(1,Math.ceil(max*.65)),power=Math.max(min,Math.min(max,x.power));
 let cost=(req.type==="draw"||req.type==="drain"?2:1)+req.tier;
 if(!Number.isInteger(x.cost)||x.cost<1||x.cost>5)throw Error("AIのコストが不正です");
 cost=Math.max(cost,Math.min(cost+1,x.cost));
 let flavor=typeof x.flavor==="string"?[...x.flavor.replace(/[\u0000-\u001f\u007f]/g," ")].slice(0,80).join(""):"";
 return {...card(req.name,req.type,power,cost),category:"anomaly",fallback:false,ai:true,flavor,source:req.anomaly}
}
function aiCommit(g,i,req,result,now){
 let p=g.p[i];if(g.phase!=="prep"||g.winner!==null||p.prepTurn!==req.turn||p.selected!==req.selected||p.prepRev!==req.rev||now>=g.prepDeadline)throw Error("準備ターンが変わったため製造を取り消しました");
 aiRequest(g,i,req,now);let c=aiNormalize(req,result);
 p.energy-=Math.max(0,2-p.discount);p.discount=0;p.manufactured=1;p.inventory.push(c);p.made++;p.prepRev++;privateLog(p,"AI製造： "+c.name+" ("+p.made+"/10)");return c
}
function begin(g,now,rng){let p=g.p[g.active];p.turns++;p.energy=Math.max(1,Math.min(6,4+Math.floor((p.turns-1)/3))+(p.passives.includes("battery")&&p.turns%3===0?1:0)-p.slow);p.slow=0;if(p.turns>1)draw(p,1,rng);if(p.passives.includes("regen"))p.hp=Math.min(100,p.hp+2);if(p.passives.includes("armor"))p.shield=Math.min(30,p.shield+2);g.turnDeadline=Math.min(g.deadline,now+battleTurnMs);log(g,p.name+" のターン");g.rev++}
function finish(g,reason){g.winner=g.p[0].hp===g.p[1].hp?-1:g.p[0].hp>g.p[1].hp?0:1;g.reason=reason;log(g,reason);g.rev++}
function check(g,now){if(g.winner!==null)return true;if(g.phase!=="battle")return false;if(g.p.some(p=>p.hp<=0)){finish(g,"施設機能停止");return true}if(now>=g.deadline){finish(g,"制限時間終了");return true}return false}
function end(g,now,rng=Math.random){if(check(g,now))return;if(g.turn>=30){finish(g,"15ラウンド終了");return}g.turn++;g.active=1-g.active;begin(g,now,rng)}
function tick(g,now=Date.now(),rng=Math.random){if(check(g,now))return;if(g.phase==="prep"){advancePrep(g,now,rng);return}if(g.phase==="setup"){if(now>=g.deadline){beginBattle(g,now,rng)}return}if(now>=g.turnDeadline)end(g,now,rng)}
function effect(c){return c.category==="research"?c.alt:c}
function act(g,i,a,now=Date.now(),rng=Math.random){
 if(check(g,now))throw Error("試合は終了しました");
 if(g.phase==="setup")throw Error("自動編成中です");
 if(g.phase==="prep"){if(now>=g.prepDeadline){tick(g,now,rng);throw Error("準備ターン時間切れ")}return prepAct(g,i,a,now,rng)}
 if(g.active!==i)throw Error("相手のターンです");if(now>=g.turnDeadline){end(g,now,rng);throw Error("ターン時間切れ")}
 let p=g.p[i],q=g.p[1-i];if(a.kind==="end"){end(g,now,rng);return}
 if(a.kind!=="play"||!Number.isInteger(a.index)||!p.hand[a.index])throw Error("戦闘中の製造・研究はできません");
 let c=p.hand[a.index];if(c.cost>p.energy)throw Error("エネルギー不足");p.energy-=c.cost;p.hand.splice(a.index,1);p.discard.push(c);log(g,p.name+"： "+c.name);let e=effect(c),v=e.power,b=p.passives.includes("force")?2:0;
 switch(e.type){case"attack":damage(q,v+b);break;case"pierce":damage(q,v+b,true);break;case"hybrid":damage(q,v+b);p.hp=Math.min(100,p.hp+v);break;case"heal":p.hp=Math.min(100,p.hp+v);break;case"shield":p.shield=Math.min(30,p.shield+v);break;case"drain":q.slow=Math.min(3,q.slow+v);break;case"calm":p.shield=Math.min(30,p.shield+Math.ceil(v/2));break;case"draw":draw(p,v,rng);break}
 g.rev++;check(g,now)
}
function cpu(g,now=Date.now(),rng=Math.random,i=1){
 if(g.winner!==null)return;if(g.phase==="setup")return;if(g.phase==="prep"){let p=g.p[i];if(p.ready)return;let best=p.anomalies.map((r,j)=>({j,v:r.peak>=100?100:r.peak>=60?85:r.peak>=25?70:30-r.fail})).sort((a,b)=>b.v-a.v)[0].j;if(best!==p.selected)p.selected=best;let options=[];if(!p.manufactured&&p.peak>=25&&p.energy>=Math.max(0,2-p.discount))for(let j=0;j<10;j++){let c=materialize(p,j);options.push({kind:"make",index:j,v:16+c.power/c.cost})}
 p.hand.forEach((c,j)=>{if(c.cost>p.energy)return;let v=0;if(["observe","research"].includes(c.type)&&p.research<100)v=(100-p.fail)/100*(p.peak<25?35:p.peak<80?23:18);if(c.type==="calm"&&p.research<100)v=Math.min(c.power,p.fail-rules.base[p.a.rank])*1.2;if(c.type==="manufacture"&&p.peak>=25&&!p.manufactured&&!p.discount)v=18;if(v>0)options.push({kind:"play",index:j,v})});
 let a=options.sort((a,b)=>b.v-a.v)[0]||{kind:"end"};try{act(g,i,a,now,rng)}catch{if(g.phase==="prep"&&!p.ready)prepAct(g,i,{kind:"end"},now,rng)}return}
 i=g.active;let p=g.p[i],q=g.p[1-i],opts=p.hand.map((c,j)=>{let v=-1,e=effect(c);if(c.cost<=p.energy)switch(e.type){case"attack":case"pierce":case"hybrid":v=e.power+(q.hp<=e.power?50:0);break;case"heal":v=Math.min(e.power,100-p.hp)*1.1;break;case"shield":case"calm":v=Math.min(e.power,30-p.shield)*.65;break;case"draw":v=p.hand.length<5?8:0;break;case"drain":v=5+e.power;break}return {kind:"play",index:j,v}});
 let a=opts.sort((a,b)=>b.v-a.v)[0];if(!a||a.v<=0)a={kind:"end"};try{act(g,i,a,now,rng)}catch{end(g,now,rng)}
}
function publicP(x){return {name:x.name,a:x.a,hp:x.hp,shield:x.shield,energy:x.energy,turns:x.turns,research:x.research,peak:x.peak,fail:x.fail,success:x.success,passives:x.passives,deckCount:x.deck.length,discardCount:x.discard.length,handCount:x.hand.length,manufactured:x.manufactured,discount:x.discount,breach:x.breach,made:x.made,selected:x.selected,anomalies:x.anomalies.map(r=>({a:r.a,research:r.research,peak:r.peak,success:r.success,fail:r.fail}))}}
function outcome(g,i){return g.winner===null?null:g.winner===-1?"draw":g.winner===i?"win":"lose"}
function view(g,i){let p=g.p[i];if(g.phase!=="battle"){return {phase:g.phase,me:{...publicP(p),hand:p.hand,slots:p.slots,designs:p.designs,inventory:p.inventory,bonus:p.bonus,loadoutBattle:p.loadoutBattle,loadoutResearch:p.loadoutResearch,ready:p.ready},enemy:null,yourTurn:g.phase==="prep"&&!p.ready&&g.winner===null,turn:p.prepTurn,deadline:g.deadline,turnDeadline:g.phase==="setup"?g.deadline:g.prepDeadline,winner:outcome(g,i),reason:g.reason,log:p.privateLog,rev:p.prepRev+(g.winner===null?0:99999)}}
 return {phase:"battle",me:{...publicP(p),hand:p.hand,slots:p.slots,inventory:p.inventory,bonus:p.bonus,designs:p.designs},enemy:publicP(g.p[1-i]),yourTurn:g.active===i,turn:g.turn,deadline:g.deadline,turnDeadline:g.turnDeadline,winner:outcome(g,i),reason:g.reason,log:g.log,rev:g.rev}}
const catalog=specs.map(makeAnomaly);
module.exports={rules,catalog,normalizeAI,newGame,act,cpu,view,check,end,tick,card,battleCards,researchCards,aiRequest,aiNormalize,aiCommit,validateDeck,defaultDesigns,materialize};
