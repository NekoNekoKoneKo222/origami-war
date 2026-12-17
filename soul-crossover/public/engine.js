export const VERSION='1.1.0',W=1200,H=720,TAU=Math.PI*2;
export const SOULS=[
['anchor','アンカー','源界','#ff6577','均衡','記憶点から復帰','bolt','rewind','burst',106,220],
['rivet','リベット','源界','#9ed5ff','制圧','貫通する金属弾','rail','gravity','fan',85,247],
['forge','フォージ','源界','#ffc264','攻撃','炎の扇形弾','fan','nova','wall',118,206],
['warden','ウォーデン','源界','#74e1b6','防御','盾で前方を守る','bolt','shield','rail',138,188],
['bloom','ブルーム','源界','#f5f08e','罠','種弾から棘を展開','seed','mine','heal',104,210],
['prism','プリズム','夜界','#c9a4ff','技巧','反射する結晶弾','bounce','blink','fan',95,235],
['tempest','テンペスト','夜界','#72baff','機動','旋風の連続弾','spiral','dash','gravity',94,255],
['glacier','グレイシア','夜界','#a2f4ff','制圧','敵の速度を低下','ice','freeze','rail',108,205],
['lumen','ルーメン','夜界','#fff8c4','補助','回復と光弾','bolt','heal','shield',112,218],
['quasar','クエーサー','夜界','#f88cff','射撃','高密度チャージ弾','rail','fan','nova',88,228],
['fracture','フラクチャー','分岐界','#ff986f','攻撃','破片を連続発射','fan','dash','mine',100,238],
['mosaic','モザイク','分岐界','#8bf3df','技巧','変化する弾道','spiral','bounce','wall',96,230],
['umbra','アンブラ','分岐界','#887efc','妨害','重力井戸を生成','seed','gravity','freeze',112,211],
['echo','エコー','分岐界','#e5b0db','機動','瞬間移動と残響弾','bolt','blink','rewind',87,258],
['ember','エンバー','分岐界','#ff7f61','攻撃','爆発する火球','seed','nova','fan',122,200],
['signal','シグナル','反転界','#80fff0','射撃','高速パルス弾','rail','wall','bounce',93,243],
['orbit','オービット','反転界','#bbddff','制圧','渦巻く軌道弾','spiral','gravity','shield',103,221],
['relic','レリック','反転界','#e5d1a6','防御','遺跡の障壁と回復','bounce','shield','heal',132,191],
// Original souls built around general bullet-combat/movement themes, not character reproductions.
['resolve','リゾルブ','UNDERTALE系','#ff6779','均衡','記憶点を使い、接近時に衝撃波を放つ','needle','rewind','repel',108,223],
['stillwater','スティルウォーター','UNDERTALE系','#76e9f0','制圧','減速弾と敵の弾を消す防護波','ice','pulseguard','freeze',112,212],
['cobalt','コバルト','UNDERTALE系','#779cff','機動','高速移動と引力制御','needle','gravity','dash',96,250],
['valor','ヴァラー','UNDERTALE系','#ffab59','近接','扇形弾と短距離の押し出し','shards','repel','surge',120,211],
['verdant','ヴァーダント','UNDERTALE系','#7be58d','防御','弾の消去とHP回復','bolt','pulseguard','heal',131,194],
['thread','スレッド','UNDERTALE系','#c192ff','技巧','屈曲弾と交差する弾道','curve','lattice','gravity',100,226],
['balance','バランス','UNDERTALE系','#f7dd68','射撃','精密射撃と弾幕の壁','precision','snipe','wall',95,238],
['sundial','サンダイアル','UNDERTALE YELLOW系','#ffdb61','射撃','狙い撃ちと連続跳弾','precision','snipe','ricochet',94,242],
['dustveil','ダストヴェイル','UNDERTALE YELLOW系','#e7b886','妨害','散弾と砂塵領域で足止め','shards','dust','lattice',114,208],
['giltwing','ギルトウィング','UNDERTALE YELLOW系','#f4d38b','機動','反射弾を撃ちながら素早く突進','bounce','surge','ricochet',93,253],
['furnace','ファーネス','UNDERTALE YELLOW系','#ff8760','攻撃','爆裂弾と高威力の十字斉射','seed','crossfire','repel',124,196],
['suncrest','サンクレスト','UNDERTALE YELLOW系','#f9ec93','防御','防護波と回復、安定した連射','needle','pulseguard','rally',119,209]
].map(([id,name,group,color,role,desc,shot,q,e,hp,speed])=>({id,name,group,color,role,desc,shot,q,e,hp,speed}));
export const SKILLS={bolt:'パルス',rail:'貫通光線',fan:'扇形斉射',spiral:'螺旋弾',seed:'破裂種子',ice:'冷却弾',bounce:'反射弾',rewind:'リコール',gravity:'重力井戸',burst:'連射',nova:'ノヴァ',wall:'障壁弾',shield:'シールド',mine:'地雷',heal:'修復',blink:'転位',dash:'突進',freeze:'凍結領域',needle:'双針弾',shards:'破片散弾',curve:'屈曲弾',precision:'精密射撃',pulseguard:'弾幕消去',repel:'反発波',surge:'加速突進',lattice:'交差弾列',snipe:'貫通精密弾',ricochet:'跳弾斉射',dust:'砂塵領域',crossfire:'十字斉射',rally:'再起'};
export const MAPS=[
{id:'atrium',name:'交差回廊',desc:'障害物の少ない基本アリーナ',color:'#91b9ff',walls:[]},
{id:'crystal',name:'結晶庭園',desc:'結晶の柱で弾幕を遮る',color:'#83e8e4',walls:[[390,170,70,110],[740,440,70,110],[740,170,70,110],[390,440,70,110]]},
{id:'circuit',name:'電脈都市',desc:'中央の障壁を回り込む',color:'#b39aff',walls:[[555,255,90,210],[190,315,145,90],[865,315,145,90]]},
{id:'rift',name:'虚空断層',desc:'開けた中央と狭い外周',color:'#fa9ead',walls:[[250,120,200,45],[750,555,200,45],[250,555,200,45],[750,120,200,45]]}
];
export const MODES={duel:{name:'SOUL DUEL',slots:2},brawl:{name:'SOUL BRAWL',slots:8},training:{name:'TRAINING',slots:2}};
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export const cleanName=x=>Array.from(String(x||'PLAYER').replace(/[<>\r\n]/g,'').trim()).slice(0,16).join('')||'PLAYER';
const soul=id=>SOULS.find(s=>s.id===id)||SOULS[0], finite=(v,d=0)=>Number.isFinite(v)?v:d;
let serial=0;
export class Arena{
 constructor({mode='duel',map='atrium',cpu=true,limit=300}={}){this.mode=MODES[mode]?mode:'duel';this.map=MAPS.find(m=>m.id===map)||MAPS[0];this.cpu=!!cpu;this.limit=this.mode==='training'?3600:limit;this.t=0;this.players=[];this.bullets=[];this.zones=[];this.effects=[];this.events=[];this.done=false;this.started=false;this.nextEvent=45;this.event='';this.eventUntil=0;this.result=null;}
 spawn(){for(let i=0;i<50;i++){let p={x:80+Math.random()*(W-160),y:85+Math.random()*(H-170)};if(!this.wall(p.x,p.y,24)&&this.players.every(q=>dist(p,q)>135||q.dead))return p}return {x:W/2+Math.random()*120-60,y:80};}
 add(id,name,main,sub,bot=false){if(this.players.length>=MODES[this.mode].slots||this.players.some(p=>p.id===id))return null;let a=soul(main),b=soul(sub);if(a.id===b.id)b=SOULS.find(s=>s.id!==a.id);const p={id,name:cleanName(name),main:a.id,sub:b.id,bot,...this.spawn(),hp:a.hp,max:a.hp,tp:0,kills:0,deaths:0,score:0,angle:0,cd:[0,0,0,0,0],input:{},dead:0,inv:1.2,shield:0,slow:0,mark:null,ai:0,graze:0,damage:0,hit:0,mode:''};this.players.push(p);return p}
 fill(){if(!this.cpu&&this.mode!=='training')return;while(this.players.length<MODES[this.mode].slots){let a=SOULS[Math.floor(Math.random()*SOULS.length)],b=SOULS[Math.floor(Math.random()*SOULS.length)];this.add('cpu-'+(++serial),'CPU '+a.name,a.id,b.id,true)}}
 start(){this.fill();this.started=true;}
 remove(id){this.players=this.players.filter(p=>p.id!==id);this.bullets=this.bullets.filter(b=>b.owner!==id);this.zones=this.zones.filter(z=>z.owner!==id);if(this.started&&!this.done)this.fill()}
 input(id,data){let p=this.players.find(x=>x.id===id);if(!p||p.bot||!data||typeof data!=='object')return;p.input={x:clamp(finite(data.x),-1,1),y:clamp(finite(data.y),-1,1),angle:clamp(finite(data.angle,p.angle),-TAU,TAU),fire:!!data.fire,q:!!data.q,e:!!data.e,r:!!data.r,sub:!!data.sub,auto:!!data.auto};}
 wall(x,y,r=11){return x<r||x>W-r||y<r||y>H-r||this.map.walls.some(([a,b,w,h])=>x+r>a&&x-r<a+w&&y+r>b&&y-r<b+h)}
 move(p,x,y){if(!this.wall(x,p.y))p.x=x;if(!this.wall(p.x,y))p.y=y;}
 target(p){return this.players.filter(q=>q.id!==p.id&&!q.dead).sort((a,b)=>dist(a,p)-dist(b,p))[0]}
 effect(x,y,color,kind='ring',size=60){if(this.effects.length<100)this.effects.push({id:++serial,x,y,color,kind,size,life:.55});}
 bullet(p,a,spec={}){if(this.bullets.length>=720)return;let s=spec.speed||390;this.bullets.push({id:++serial,owner:p.id,x:p.x+Math.cos(a)*19,y:p.y+Math.sin(a)*19,vx:Math.cos(a)*s,vy:Math.sin(a)*s,r:spec.r||5,damage:spec.damage||8,life:spec.life||2.1,type:spec.type||'bolt',bounce:spec.bounce||0,slow:spec.slow||0,turn:spec.turn||0,pierce:spec.pierce||0,grazed:new Set(),hits:new Set(),color:soul(p.main).color});}
 scatter(p,n,arc,damage,speed,type='bolt'){for(let i=0;i<n;i++)this.bullet(p,p.angle+(i-(n-1)/2)*arc/Math.max(1,n-1),{damage,speed,type,r:type==='rail'?4:5,life:2.4});}
 shot(p,type,strong=false){let k=strong?1.25:1;switch(type){case'rail':this.bullet(p,p.angle,{speed:720,damage:12*k,r:4,pierce:1});break;case'fan':this.scatter(p,5,.65,4*k,360);break;case'spiral':for(let i=0;i<3;i++)this.bullet(p,p.angle+(i-1)*.22,{damage:5*k,speed:355,turn:(i-1)*1.1});break;case'seed':this.bullet(p,p.angle,{speed:275,damage:10*k,r:9,type:'seed',life:1.3});break;case'ice':this.bullet(p,p.angle,{speed:390,damage:8*k,slow:1.4});break;case'bounce':this.bullet(p,p.angle,{speed:420,damage:10*k,bounce:2,life:3});break;case'needle':for(const j of [-1,1])this.bullet({...p,x:p.x-Math.sin(p.angle)*j*7,y:p.y+Math.cos(p.angle)*j*7},p.angle,{speed:530,damage:5*k,r:3});break;case'shards':this.scatter(p,6,.85,3*k,390);break;case'curve':for(const j of [-1,1])this.bullet(p,p.angle+j*.30,{speed:380,damage:6*k,turn:-j*.85,life:2.4});break;case'precision':this.bullet(p,p.angle,{speed:670,damage:14*k,r:4,life:1.35});break;default:this.bullet(p,p.angle,{damage:9*k,speed:450});}}
 zone(p,type,x,y,r,life){if(this.zones.length<60)this.zones.push({id:++serial,owner:p.id,type,x:clamp(x,40,W-40),y:clamp(y,40,H-40),r,life,max:life,cd:0});}
 ability(p,type,scale=1){let x=p.x+Math.cos(p.angle)*175,y=p.y+Math.sin(p.angle)*175,c=soul(p.main).color;this.effect(p.x,p.y,c,'ring',52);switch(type){case'rewind':if(p.mark){this.move(p,p.mark.x,p.mark.y);p.hp=Math.min(p.max,Math.max(p.hp,p.mark.hp*.75));p.mark=null;p.inv=.65}else{p.mark={x:p.x,y:p.y,hp:p.hp};p.hp=Math.min(p.max,p.hp+9);p.inv=.4}break;case'gravity':this.zone(p,'gravity',x,y,125,3.1);break;case'freeze':this.zone(p,'freeze',x,y,128,2.8);break;case'heal':p.hp=Math.min(p.max,p.hp+22*scale);this.effect(p.x,p.y,'#7dffba','heal',75);break;case'shield':p.shield=2.1*scale;break;case'blink':case'dash':for(let i=0;i<10;i++)this.move(p,p.x+Math.cos(p.angle)*15*scale,p.y+Math.sin(p.angle)*15*scale);p.inv=.55;this.scatter(p,3,.5,5,400);break;case'mine':this.zone(p,'mine',x,y,70,6);break;case'nova':for(let i=0;i<16;i++)this.bullet(p,i*TAU/16,{speed:350,damage:8*scale,r:6});break;case'wall':for(let i=-3;i<=3;i++){let o={...p,x:p.x-Math.sin(p.angle)*i*22,y:p.y+Math.cos(p.angle)*i*22};this.bullet(o,p.angle,{speed:300,damage:7*scale,r:8});}break;case'burst':this.scatter(p,9,1.2,5*scale,440);break;case'fan':this.scatter(p,7,1.05,7*scale,400);break;
 case'pulseguard':{let n=0;for(const b of this.bullets){if(b.owner!==p.id&&dist(b,p)<105*scale&&n<12){b.life=-10;b.type='spent';n++;}}p.tp=clamp(p.tp+n*1.8,0,100);p.shield=Math.max(p.shield,.7*scale);this.effect(p.x,p.y,c,'ring',105*scale);break;}
 case'repel':{for(const q of this.players){if(q.id===p.id||q.dead||q.inv>0||dist(p,q)>118*scale)continue;const d=Math.max(1,dist(p,q)),dx=(q.x-p.x)/d,dy=(q.y-p.y)/d;for(let j=0;j<5;j++)this.move(q,q.x+dx*13*scale,q.y+dy*13*scale);this.hit(q,p.id,12*scale);}this.effect(p.x,p.y,c,'burst',118*scale);break;}
 case'surge':for(let j=0;j<8;j++)this.move(p,p.x+Math.cos(p.angle)*15*scale,p.y+Math.sin(p.angle)*15*scale);p.inv=Math.max(p.inv,.35);for(let j of [-1,1])this.bullet(p,p.angle+j*.2,{speed:540,damage:9*scale,r:5});break;
 case'lattice':for(let j=-2;j<=2;j++){let o={...p,x:p.x-Math.sin(p.angle)*j*24,y:p.y+Math.cos(p.angle)*j*24};this.bullet(o,p.angle-j*.085,{speed:470,damage:7*scale,r:5});}break;
 case'snipe':this.bullet(p,p.angle,{speed:840,damage:25*scale,r:7,pierce:2,life:1.55});break;
 case'ricochet':for(let j=-2;j<=2;j++)this.bullet(p,p.angle+j*.24,{speed:480,damage:7*scale,bounce:2,r:5,life:2.5});break;
 case'dust':this.zone(p,'dust',x,y,112*scale,3.3);break;
 case'crossfire':for(let j=0;j<4;j++)for(let k of [-.1,.1])this.bullet(p,p.angle+j*Math.PI/2+k,{speed:490,damage:9*scale,r:7});break;
 case'rally':p.hp=Math.min(p.max,p.hp+14*scale);p.tp=clamp(p.tp+12*scale,0,100);p.shield=Math.max(p.shield,.65*scale);this.effect(p.x,p.y,'#fff2a4','heal',66);break;
 default:for(let i=-1;i<=1;i++)this.bullet(p,p.angle+i*.12,{speed:550,damage:10*scale,bounce:type==='bounce'?2:0,pierce:type==='rail'?1:0});}}
 hit(p,owner,amount){if(p.inv>0||p.dead)return;let damage=amount*(p.shield>0?.27:1);p.hp-=damage;p.hit=.14;p.tp=clamp(p.tp+damage*.25,0,100);let a=this.players.find(q=>q.id===owner);if(a){a.damage+=damage;a.tp=clamp(a.tp+damage*.28,0,100)}if(p.hp<=0){p.hp=0;p.dead=2.5;p.deaths++;if(a&&a!==p){a.kills++;a.score+=100;a.tp=clamp(a.tp+15,0,100);this.events.unshift({text:a.name+' → '+p.name,t:this.t});this.events=this.events.slice(0,5)}this.effect(p.x,p.y,'#fff','burst',90);}}
 ai(p,dt){let q=this.target(p);if(!q)return;let d=dist(p,q),a=Math.atan2(q.y-p.y,q.x-p.x);let orbit=Math.sin(this.t*1.9+p.name.length)>0?1:-1;let vx=Math.cos(a)*(d>320?1:d<175?-.8:0)+Math.cos(a+orbit*Math.PI/2)*.75,vy=Math.sin(a)*(d>320?1:d<175?-.8:0)+Math.sin(a+orbit*Math.PI/2)*.75;for(let b of this.bullets){if(b.owner!==p.id&&dist(b,p)<70){vx+=(p.x-b.x)/65;vy+=(p.y-b.y)/65;break}}p.input={x:vx,y:vy,angle:a+Math.sin(this.t*2+p.name.length)*.06,fire:d<650,q:d<380&&p.cd[1]===0,e:d<420&&p.cd[2]===0,r:p.tp>=100,sub:d<340&&p.cd[4]===0};}
 tick(dt){if(!this.started||this.done)return;dt=clamp(dt,0,.075);this.t+=dt;if(this.t>=this.limit){this.done=true;this.result=[...this.players].sort((a,b)=>b.kills-a.kills||b.damage-a.damage).map(p=>({id:p.id,name:p.name,main:p.main,kills:p.kills,deaths:p.deaths,damage:Math.round(p.damage),bot:p.bot}));return;}if(this.mode==='brawl'&&this.t>=this.nextEvent){this.event=['重力ゆらぎ','パルス過充電','防護領域'][Math.floor(Math.random()*3)];this.eventUntil=this.t+7;this.nextEvent+=45;}if(this.t>this.eventUntil)this.event='';
 for(let p of this.players){p.dead=Math.max(0,p.dead-dt);if(p.hp<=0){if(!p.dead){Object.assign(p,this.spawn());p.hp=p.max;p.inv=1.4;p.shield=0;p.slow=0;p.tp=0;p.cd=[0,1,1,0,1];p.mark=null;}else continue;}p.inv=Math.max(0,p.inv-dt);p.shield=Math.max(0,p.shield-dt);p.slow=Math.max(0,p.slow-dt);p.hit=Math.max(0,p.hit-dt);p.graze=Math.max(0,p.graze-dt);p.cd=p.cd.map(v=>Math.max(0,v-dt));if(p.bot)this.ai(p,dt);let i=p.input,s=soul(p.main),b=soul(p.sub);let a=i.angle??p.angle;if(i.auto){let q=this.target(p);if(q)a=Math.atan2(q.y-p.y,q.x-p.x)}p.angle=a;let n=Math.max(1,Math.hypot(i.x||0,i.y||0)),speed=s.speed*(b.speed>240?1.06:1)*(p.slow>0?.56:1)*(this.event==='重力ゆらぎ'?.8:1);this.move(p,p.x+(i.x||0)/n*speed*dt,p.y+(i.y||0)/n*speed*dt);p.tp=clamp(p.tp+dt*(this.event==='パルス過充電'?5:1.4),0,100);
 if(i.fire&&p.cd[0]===0){this.shot(p,s.shot);p.cd[0]=s.shot==='rail'?.56:s.shot==='precision'?.52:s.shot==='fan'||s.shot==='shards'?.47:s.shot==='needle'?.42:.39}
 if(i.q&&p.cd[1]===0){this.ability(p,s.q);p.cd[1]=s.q==='rewind'?(p.mark?3:13):9}
 if(i.e&&p.cd[2]===0){this.ability(p,s.e);p.cd[2]=7}
 if(i.r&&p.tp>=100&&p.cd[3]===0){p.tp=0;p.cd[3]=4;this.ability(p,s.q,1.25);this.ability(p,s.e,1.2);this.ability(p,'nova',1.3);p.inv=.7}
 if(i.sub&&p.cd[4]===0){this.ability(p,b.q,.7);p.cd[4]=13}
 }
 for(let z of this.zones){z.life-=dt;z.cd-=dt;let owner=this.players.find(p=>p.id===z.owner);if(!owner)continue;for(let p of this.players){if(p.id===z.owner||p.dead||dist(p,z)>z.r)continue;if(z.type==='gravity'){let a=Math.atan2(z.y-p.y,z.x-p.x);this.move(p,p.x+Math.cos(a)*115*dt,p.y+Math.sin(a)*115*dt);if(z.cd<=0)this.hit(p,z.owner,4);}if(z.type==='freeze'){p.slow=.35;if(z.cd<=0)this.hit(p,z.owner,4);}if(z.type==='dust'){p.slow=Math.max(p.slow,.28);if(z.cd<=0){this.hit(p,z.owner,3);this.effect(p.x,p.y,'#d5b57a','hit',18);}}if(z.type==='mine'){this.hit(p,z.owner,20);z.life=0;this.effect(z.x,z.y,soul(owner.main).color,'burst',99);break;}}if(z.cd<=0)z.cd=.55;}
 this.zones=this.zones.filter(z=>z.life>0);
 const before=[...this.bullets];for(let b of before){if(b.life<=-10)continue;b.life-=dt;if(b.turn){let a=Math.atan2(b.vy,b.vx)+b.turn*dt,s=Math.hypot(b.vx,b.vy);b.vx=Math.cos(a)*s;b.vy=Math.sin(a)*s;}let nx=b.x+b.vx*dt,ny=b.y+b.vy*dt;if(this.wall(nx,ny,b.r)){if(b.bounce>0){if(this.wall(nx,b.y,b.r))b.vx*=-1;if(this.wall(b.x,ny,b.r))b.vy*=-1;b.bounce--; }else b.life=0;}else{b.x=nx;b.y=ny;}if(b.life>0)for(let p of this.players){if(p.id===b.owner||p.dead||b.hits.has(p.id))continue;let d=dist(b,p);if(d<11+b.r){this.hit(p,b.owner,b.damage*(this.event==='防護領域'?.75:1));p.slow=Math.max(p.slow,b.slow);b.hits.add(p.id);if(b.pierce<=0)b.life=0;else b.pierce--;this.effect(b.x,b.y,b.color,'hit',22);if(b.life<=0)break;}else if(d<31+b.r&&!b.grazed.has(p.id)){b.grazed.add(p.id);p.tp=clamp(p.tp+3.5,0,100);p.graze=.5;}}
 if(b.life<=0&&b.type==='seed'){let p=this.players.find(p=>p.id===b.owner);if(p){for(let i=0;i<7;i++)this.bullet({...p,x:b.x,y:b.y},i*TAU/7,{speed:245,damage:4,life:.9});this.effect(b.x,b.y,b.color,'burst',42)}}}
 this.bullets=this.bullets.filter(b=>b.life>0);for(let e of this.effects)e.life-=dt;this.effects=this.effects.filter(e=>e.life>0);
 }
 snapshot(){return {t:this.t,remaining:Math.max(0,this.limit-this.t),mode:this.mode,map:this.map.id,started:this.started,done:this.done,event:this.event,players:this.players.map(({input,mark,ai,...p})=>p),bullets:this.bullets.map(({grazed,hits,...b})=>b),zones:this.zones,effects:this.effects,events:this.events,result:this.result};}
}
