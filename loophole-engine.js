"use strict";
function makeEngine(){
 const W=13,H=9, laws=[
 ['pick','コインを手で拾ってはいけない','magnet,cart'],
 ['carry','手持ちのコインは2枚まで','cart'],
 ['red','赤い床を直接踏んではいけない','bridge,portal'],
 ['door','扉を開けてはいけない','break,portal'],
 ['move','自分の足で移動してはいけない','belt,portal'],
 ['magnet','磁石を使ってはいけない','cart'],
 ['break','壁を壊してはいけない','door,portal'],
 ['cart','台車を使ってはいけない','magnet'],
 ['portal','ポータルを使ってはいけない','bridge,belt,door'],
 ['belt','ベルトコンベアを使ってはいけない','portal']
 ];
 const dirs={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}, key=(x,y)=>x+','+y, dist=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y), inside=(x,y)=>x>=0&&x<W&&y>=0&&y<H;
 function create(count=2,rng=Math.random,now=Date.now()){
  const starts=[[1,1],[11,7],[1,7],[11,1],[3,1],[9,7],[3,7],[9,1]];
  let g={start:now,phase:0,active:['pick','red','door'],coins:[],walls:{},red:[],bridges:[],players:[],log:[],winner:null,ended:false,serial:0,rev:0};
  for(let y=0;y<H;y++){if(y!==1&&y!==7)g.walls[key(6,y)]=y===4?'door':'wall';g.red.push(key(4,y),key(8,y))}
  for(let i=0;i<count;i++)g.players.push({id:i,x:starts[i][0],y:starts[i][1],home:starts[i],score:0,hand:0,cart:0,violations:0,found:[],cool:{},last:0});
  for(let i=0;i<32;i++)spawn(g,rng);return g
 }
 function spawn(g,rng){let free=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(!g.walls[key(x,y)]&&!g.coins.some(c=>c.x===x&&c.y===y)&&!g.players.some(p=>p.home[0]===x&&p.home[1]===y))free.push({x,y});if(free.length)g.coins.push({...free[Math.floor(rng()*free.length)],id:++g.serial})}
 function note(g,p,msg,type='info'){g.log.unshift({id:++g.serial,player:p?.id??null,msg,type});g.log.length=Math.min(g.log.length,20)}
 function tick(g,now=Date.now(),rng=Math.random){if(g.ended)return;let phase=Math.min(5,Math.floor((now-g.start)/60000));while(g.phase<phase){g.phase++;if(g.phase===5){g.ended=true;let sorted=[...g.players].sort((a,b)=>b.score-a.score||a.violations-b.violations);g.winner=sorted.filter(p=>p.score===sorted[0].score&&p.violations===sorted[0].violations).map(p=>p.id);note(g,null,'最終審査終了');break}
  if(g.phase===3){let old=g.active.splice(Math.floor(rng()*g.active.length),1)[0];note(g,null,'廃止：'+laws.find(l=>l[0]===old)[1])}
  else{let choices=laws.filter(l=>!g.active.includes(l[0]));let popular=g.players.flatMap(p=>p.found).map(s=>s.split(':')[1]);let pick=g.phase===2?choices.find(l=>popular.includes(l[0])):null;let l=pick||choices[Math.floor(rng()*choices.length)];g.active.push(l[0]);note(g,null,'新法：'+l[1])}g.rev++}
 }
 function act(g,id,a,now=Date.now(),rng=Math.random){tick(g,now,rng);let p=g.players[id];if(!p||g.ended||!a||typeof a!=='object')return false;let t=a.type,d=dirs[a.dir];if(!['move','belt','portal','bridge','door','break','pick','magnet','cart','deposit'].includes(t))return false;
 if(now-p.last<140)return false;p.last=now;const has=l=>g.active.includes(l), k=key(p.x,p.y);let violation=null, relevant=[],success=false;
 function earn(l){if(!has(l))return;let f=l+':'+t;if(p.found.includes(f))return;p.found.push(f);p.score+=15;note(g,p,'抜け穴認定 +15：'+laws.find(v=>v[0]===l)[1], 'good')}
 function enter(x,y,method){if(!inside(x,y)||g.walls[key(x,y)])return false;let rk=key(x,y);if(has('red')&&g.red.includes(rk)&&!g.bridges.includes(rk)&&method!=='portal'){violation='red';return false}if(has('red')&&g.red.includes(rk)&&(method==='portal'||g.bridges.includes(rk)))relevant.push('red');p.x=x;p.y=y;return true}
 if(['move','belt','portal','bridge','door','break'].includes(t)){if(!d)return false;let x=p.x+d[0],y=p.y+d[1],q=key(x,y);
  if(t==='move'){if(has('move'))violation='move';else success=enter(x,y,t)}
  if(t==='belt'||t==='portal'){if(has(t))violation=t;else if((p.cool[t]||0)<=now){let n=t==='portal'?2:1;success=enter(p.x+d[0]*n,p.y+d[1]*n,t);if(success){p.cool[t]=now+(t==='portal'?1800:650);relevant.push('move');if(t==='portal'&&g.walls[q]==='door')relevant.push('door');if(t==='portal'&&g.walls[q]==='wall')relevant.push('break')}}}
  if(t==='bridge'&&inside(x,y)&&g.red.includes(q)&&!g.bridges.includes(q)){g.bridges.push(q);success=true;relevant.push('red')}
  if(t==='door'&&g.walls[q]==='door'){if(has('door'))violation='door';else {delete g.walls[q];success=true}}
  if(t==='break'&&g.walls[q]){if(has('break'))violation='break';else{if(g.walls[q]==='door')relevant.push('door');delete g.walls[q];success=true}}
 } else if(t==='deposit'){if(p.x===p.home[0]&&p.y===p.home[1]&&p.hand+p.cart){let n=p.hand+p.cart;p.score+=n*10;p.hand=p.cart=0;note(g,p,'納品 +'+n*10,'good');success=true}}
 else{
  let limit=t==='pick'?1:t==='magnet'?2:3, capacity=t==='cart'?8-p.cart:Math.max(0,12-p.hand), cs=g.coins.filter(c=>dist(p,c)<=(t==='magnet'?2:t==='cart'?1:0)).sort((a,b)=>dist(p,a)-dist(p,b)).slice(0,Math.min(limit,capacity));
  if(cs.length){if(has(t))violation=t;else if(t!=='cart'&&has('carry')&&p.hand+cs.length>2)violation='carry';else {if(t==='cart'){p.cart+=cs.length;relevant.push('pick','carry','magnet')}else{p.hand+=cs.length;if(t==='magnet')relevant.push('pick','cart')}let ids=new Set(cs.map(c=>c.id));g.coins=g.coins.filter(c=>!ids.has(c.id));for(let i=0;i<cs.length;i++)spawn(g,rng);success=true}}
 }
 if(violation){p.violations++;p.score-=10;note(g,p,'違反 -10：'+laws.find(l=>l[0]===violation)[1],'bad');g.rev++;return false}
 if(success){for(let l of new Set(relevant))earn(l);g.rev++}return success
 }
 function cpu(g,id,now=Date.now(),rng=Math.random){let p=g.players[id];if(!p||g.ended)return;let has=l=>g.active.includes(l);if(p.x===p.home[0]&&p.y===p.home[1]&&p.hand+p.cart){act(g,id,{type:'deposit'},now,rng);return}let tools=['cart','magnet','pick'].filter(t=>!has(t)&&(t==='cart'?p.cart<8:p.hand<(has('carry')?1:10)));if(p.hand+p.cart<7){for(let t of tools){let range=t==='pick'?0:t==='cart'?1:2;if(g.coins.some(c=>dist(p,c)<=range)){act(g,id,{type:t},now,rng);return}}}let target=p.hand+p.cart>=7||!tools.length?{x:p.home[0],y:p.home[1]}:[...g.coins].sort((a,b)=>dist(p,a)-dist(p,b))[0];if(!target)return;let opts=Object.entries(dirs).map(([dir,[dx,dy]])=>({dir,x:p.x+dx,y:p.y+dy,dx,dy})).filter(o=>inside(o.x,o.y)).sort((a,b)=>dist(a,target)-dist(b,target)+rng()-.5);for(let o of opts){let q=key(o.x,o.y);if(g.walls[q]){if(g.walls[q]==='door'&&!has('door')){act(g,id,{type:'door',dir:o.dir},now,rng);return}if(!has('break')){act(g,id,{type:'break',dir:o.dir},now,rng);return}continue}if(has('red')&&g.red.includes(q)&&!g.bridges.includes(q)){act(g,id,{type:'bridge',dir:o.dir},now,rng);return}let t=!has('move')?'move':!has('belt')?'belt':!has('portal')?'portal':null;if(t){if(t==='portal'&&(!inside(p.x+o.dx*2,p.y+o.dy*2)||g.walls[key(p.x+o.dx*2,p.y+o.dy*2)]))continue;act(g,id,{type:t,dir:o.dir},now,rng);return}}}
 return {W,H,laws,create,act,tick,cpu}
}
module.exports=makeEngine();
