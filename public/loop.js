"use strict";
(function client(){
 const $=id=>document.getElementById(id), canvas=$('board'),ctx=canvas.getContext('2d'),colors=['#63d6e0','#ef8d74','#a9dc78','#d4a0ef','#f1d16b','#7b9af4','#f08dc3','#a5a9af'];
 const tools=[['move','歩く','方向を選択'],['pick','拾う','足元のコインを拾う'],['magnet','磁石','2マス以内から2枚回収'],['cart','台車','隣接コインを最大3枚、台車容量8'],['deposit','納品','自分の拠点でコインを納品'],['bridge','橋','隣の赤床に橋を架ける'],['door','開扉','隣の扉を開ける'],['break','破壊','隣の壁・扉を壊す'],['belt','ベルト','床に運んでもらう'],['portal','転送','指定方向に2マス転送']];
 const directional=new Set(['move','bridge','door','break','belt','portal']);
 let token='',state=null,selected='move',busy=false,polling=false,epoch=0,lastSync=0,baseTime=0;
 function status(s){$('status').textContent=s}
 async function api(route,body){let headers={};if(token)headers.Authorization='Bearer '+token;if(body!==undefined)headers['Content-Type']='application/json';let response=await fetch('/api/loop/'+route,{method:body===undefined?'GET':'POST',headers,body:body===undefined?undefined:JSON.stringify(body),cache:'no-store'});let data=await response.json();if(!response.ok)throw Object.assign(Error(data.error||'通信エラー'),{status:response.status});return data}
 function show(id){for(let v of ['menu','lobby','arena'])$(v).hidden=v!==id}
 function accept(data){if(data.token)token=data.token;if(data.game&&state?.game&&data.code===state.code&&data.game.rev<state.game.rev)return;state=data;lastSync=performance.now();baseTime=data.now;render()}
 async function command(route,body){if(busy)return;busy=true;let e=epoch;try{let data=await api(route,body);if(e===epoch){accept(data);status('')}}catch(err){if(e===epoch)status(err.message)}finally{busy=false}}
 async function poll(){if(!token||busy||polling)return;polling=true;let e=epoch;try{let d=await api('state');if(e===epoch&&!busy){accept(d);status('')}}catch(err){if(e===epoch){status(err.message);if(err.status===401)reset()}}finally{polling=false}}
 setInterval(poll,500);
 function reset(){epoch++;token='';state=null;selected='move';show('menu');$('result').hidden=true}
 async function leave(){if(busy)return;busy=true;try{if(token)await api('leave',{})}catch(e){status(e.message)}finally{reset();busy=false}}
 $('solo').onclick=()=>command('create',{mode:'cpu',size:Number($('size').value)});
 $('create').onclick=()=>command('create',{mode:'online',size:Number($('size').value)});
 $('join').onclick=()=>command('join',{code:$('code').value});
 $('start').onclick=()=>command('start',{fill:$('fill').checked});
 document.querySelectorAll('.leave').forEach(b=>b.onclick=leave);$('again').onclick=leave;
 function action(type,dir){if(!state?.game||state.game.ended)return;command('act',{action:{type,dir}})}
 function choose(t){selected=t;updateTools();if(!directional.has(t))action(t)}
 for(let [t,label] of tools){let b=document.createElement('button');b.type='button';b.dataset.tool=t;b.textContent=label;b.onclick=()=>choose(t);$('tools').append(b)}
 function updateTools(){document.querySelectorAll('[data-tool]').forEach(b=>{b.classList.toggle('selected',b.dataset.tool===selected);let active=state?.game?.active||[];let banned=active.includes(b.dataset.tool);b.textContent=tools.find(t=>t[0]===b.dataset.tool)[1]+(banned?' !':'')});$('tip').textContent=tools.find(t=>t[0]===selected)[2]+(state?.game?.active.includes(selected)?' / 現在は禁止行動':'')}
 for(let b of document.querySelectorAll('[data-dir]')){let hold=null;const stop=()=>{clearInterval(hold);hold=null};b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);let t=directional.has(selected)?selected:'move';action(t,b.dataset.dir);if(['move','belt'].includes(t))hold=setInterval(()=>action(t,b.dataset.dir),220)});for(let ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,stop);b.addEventListener('click',e=>{if(e.detail===0&&e.pointerType===undefined)action(directional.has(selected)?selected:'move',b.dataset.dir)})}
 document.addEventListener('keydown',e=>{if(!state?.game||state.game.ended||/INPUT|SELECT|BUTTON/.test(e.target.tagName)&&e.target.tagName!=='BUTTON')return;let dir={w:'up',a:'left',s:'down',d:'right',ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right'}[e.key];if(dir){e.preventDefault();action(directional.has(selected)?selected:'move',dir)}else if(/^[0-9]$/.test(e.key)){e.preventDefault();let t=tools[Number(e.key||0)===0?9:Number(e.key)-1];if(t&&!e.repeat)choose(t[0])}});
 document.addEventListener('dblclick',e=>{if(e.target.tagName!=='INPUT')e.preventDefault()},{passive:false});document.addEventListener('contextmenu',e=>{if(e.target.tagName!=='INPUT')e.preventDefault()});document.addEventListener('gesturestart',e=>e.preventDefault(),{passive:false});
 function list(id,arr,cls){let el=$(id);el.replaceChildren();for(let item of arr){let d=document.createElement('div');d.className=cls+(item.type?' '+item.type:'');d.textContent=item.text;el.append(d)}}
 function name(id){return (state?.members[id]?.bot?'CPU ':'P')+(id+1)+(id===state?.you?' (自分)':'')}
 function render(){if(!state)return;if(!state.game){show('lobby');$('room').textContent=state.code;$('start').hidden=state.you!==0;$('fill').parentElement.hidden=state.you!==0;list('members',state.members.map(m=>({text:name(m.id)+(m.online?' / 接続中':' / 切断')})),'rank');return}
 show('arena');let g=state.game,p=g.players[state.you];$('inventory').textContent='得点 '+p.score+' ｜ 手持ち '+p.hand+' ｜ 台車 '+p.cart+'/8 ｜ 違反 '+p.violations;
 list('laws',g.active.map(l=>({text:state.laws.find(x=>x[0]===l)[1]})),'law');
 list('rank',[...g.players].sort((a,b)=>b.score-a.score||a.violations-b.violations).map(p=>({text:name(p.id)+'　'+p.score+' pt / 違反 '+p.violations})),'rank');
 list('logs',g.log.map(l=>({text:(l.player===null?'法廷':name(l.player))+'：'+l.msg,type:l.type})),'log');
 $('result').hidden=!g.ended;if(g.ended)$('resultText').textContent=g.winner.includes(state.you)?(g.winner.length>1?'同点優勝！':'勝利！'):'勝者：'+g.winner.map(name).join(' / ');
 updateTools();draw();clock()
 }
 function clock(){if(!state?.game)return;let n=state.game.ended?0:Math.max(0,Math.ceil((state.game.start+300000-baseTime-(performance.now()-lastSync))/1000));$('timer').textContent=Math.floor(n/60)+':'+String(n%60).padStart(2,'0')}
 setInterval(clock,200);
 function draw(){let g=state.game,S=60;ctx.clearRect(0,0,780,540);ctx.font='bold 13px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
 for(let y=0;y<9;y++)for(let x=0;x<13;x++){let k=x+','+y,red=g.red.includes(k),wall=g.walls[k];ctx.fillStyle=wall?(wall==='door'?'#87654a':'#56616e'):red?'#713a42':(x+y)%2?'#202f3b':'#243542';ctx.fillRect(x*S+1,y*S+1,S-2,S-2);if(red){ctx.fillStyle='#a95660';ctx.fillRect(x*S+4,y*S+4,5,52)}if(wall==='door'){ctx.fillStyle='#dcb375';ctx.fillRect(x*S+43,y*S+26,6,6)}if(g.bridges.includes(k)){ctx.fillStyle='#b58b52';for(let i=0;i<4;i++)ctx.fillRect(x*S+3,y*S+4+i*14,54,12)}}
 for(let p of g.players){let [x,y]=p.home;ctx.strokeStyle=colors[p.id];ctx.lineWidth=3;ctx.strokeRect(x*S+4,y*S+4,S-8,S-8);ctx.fillStyle=colors[p.id];ctx.fillText('BASE '+(p.id+1),x*S+30,y*S+10)}
 for(let c of g.coins){let x=c.x*S+30,y=c.y*S+30;ctx.beginPath();ctx.arc(x,y,10,0,Math.PI*2);ctx.fillStyle='#e9bd55';ctx.fill();ctx.strokeStyle='#926e29';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='#6b4e20';ctx.fillText('C',x,y)}
 let overlaps={};for(let p of g.players){let k=p.x+','+p.y,i=overlaps[k]||0;overlaps[k]=i+1;let x=p.x*S+30+(i%3)*9,y=p.y*S+33+Math.floor(i/3)*8;ctx.beginPath();ctx.arc(x,y,14,0,Math.PI*2);ctx.fillStyle=colors[p.id];ctx.fill();ctx.strokeStyle=p.id===state.you?'white':'#101923';ctx.lineWidth=p.id===state.you?3:2;ctx.stroke();ctx.fillStyle='#101923';ctx.fillText(String(p.id+1),x,y);if(p.cart){ctx.fillStyle='#bb9862';ctx.fillRect(x+10,y+9,13,9);ctx.fillStyle='#151c25';ctx.fillText(String(p.cart),x+17,y+13)}}
 }
})();
