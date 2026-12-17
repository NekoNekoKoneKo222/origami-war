const assert=require('node:assert/strict');
const {BattleSimulation,CHARACTERS,SOUL_CUSTOMIZE,SOUL_EFFECTS,hasSoul,sanitizeSoulSelection,battleScore}=require('../server/engine.cjs');
function setup(c,slots=[],mode='duel'){
 const s=new BattleSimulation();s.reset(mode,c,'training_grid');const f=s.getPlayer(),e=s.fighters[1];
 s.getStaticObstacles=()=>[]; Object.assign(f,{soulSelection:slots.slice(),x:0,z:0,facingX:1,facingZ:0,invulnTimer:0,imagination:100,ultGauge:100});
 Object.assign(e,{x:10,z:0,invulnTimer:0,hp:e.maxHp});s.elapsed=10;return [s,f,e];
}
function attack(s,f,e,dmg,id='atk_test',more={}){
 e.invulnTimer=0;e.universalParryTimer=0;return s.applyDamage(e,f,dmg,0,0,0xffffff,false,{attackId:id,...more});
}
assert.equal(Object.keys(SOUL_CUSTOMIZE).length,36);
const ids=Object.values(SOUL_CUSTOMIZE).flatMap(opts=>opts.map(x=>x[1]));
assert.equal(ids.length,144);assert.equal(new Set(ids).size,144);assert.equal(Object.keys(SOUL_EFFECTS).length,144);

for(const c of Object.keys(CHARACTERS)){
 assert.equal(SOUL_CUSTOMIZE[c].length,4);
 assert.equal(new Set(SOUL_CUSTOMIZE[c].map(x=>x[0])).size,4);
 for(let a=0;a<4;a++)for(let b=a+1;b<4;b++){
  const s=new BattleSimulation();s.soulCustomizeEnabled=true;s.playerSoulSelection=[a,b];s.reset('duel',c,'training_grid');
  const f=s.getPlayer();assert.deepEqual(f.soulSelection,[a,b]);assert.equal(new Set(s.fighters[1].soulSelection).size,2);
  s.step(1/60,new Map());assert(Number.isFinite(f.hp));assert(Number.isFinite(f.imagination));
 }
}
assert.deepEqual(sanitizeSoulSelection([3,3,-1,7,'0',1,2]),[3,1]);
assert.deepEqual(sanitizeSoulSelection(null),[0,2]);assert.deepEqual(sanitizeSoulSelection([2]),[2,0]);
console.log('PASS 36 characters × all six loadout combinations; malformed input validation');
{
 const [s,f,e]=setup('rei',[0,1]);f.reiComboCount=15;f.reiComboMilestones=1;s.registerReiComboHit(f,'new_hit');assert.equal(f.reiComboTimer,7);assert.equal(f.reiComboMilestones&2,2);
 const [t,g,h]=setup('rei',[]);g.reiComboCount=15;g.reiComboMilestones=1;t.registerReiComboHit(g,'new_hit');assert.equal(g.reiComboTimer,5);assert.equal(g.reiComboMilestones&2,0);
 console.log('PASS REI combo memory and milestone are exclusive to equipped options');
}
{
 const [s,f,e]=setup('chronos',[0,1]);f.hp=40;f.chronosHistory=[{t:6,x:8,z:0,hp:100,slowTimer:0,stunTimer:0}];s.executeSkill2(f);assert.equal(f.hp,85);assert(e.slowTimer>=2);assert.equal(e.slowFactor,.8);
 const [t,g,h]=setup('chronos',[2,3]);g.chronosClockHours=3;h.x=2;t.executeNormalAttack(g);assert.equal(g.chronosClockHours,0);
 g.chronosFast=5;t.elapsed+=3;g.nextAttackAllowedTime=0;t.executeNormalAttack(g);assert(g.attackCooldown<.65);
 console.log('PASS CHRONOS rewind, slow, three-stage bell, acceleration');
}
{
 const [s,f,e]=setup('chalk',[0,2]);f.chalkActiveSlot=f.chalkNotebook.findIndex(n=>n.shape==='triangle');e.x=8;s.executeChalkNotebookInstant(f,4);const z=s.zones.find(z=>z.kind==='chalk_triangle');assert(z);assert(z.radius>f.chalkNotebook[f.chalkActiveSlot].radius);
 s.executeUltimate(f);assert.equal(f.chalkUltQueue.length,6);
 console.log('PASS CHALK enlarged shapes and sixth auto-ultimate shape');
}
{
 const [s,f,e]=setup('musician',[1,3]);f.musicCombo=15;s.musicBeatCombo(f,'PERFECT');assert.equal(f.musicFever,8);
 const [t,g,h]=setup('aquarium',[0,1]);g.imaginationReleased=true;g.aquariumCreature='shark';g.aquariumFishStacks=3;t.executeSkill1(g);assert.equal(g.aquariumFishStacks,0);assert(t.projectiles.some(p=>p.kind==='aqua_shark'));t.executeSkill2(g);assert(t.zones.some(z=>z.kind==='aquarium_stream'&&z.width===6.5));
 console.log('PASS MUSICIAN FEVER, AQUARIUM shark cost and expanded stream');
}
{
 const [s,f,e]=setup('bug',[0,1]);f.bugGauge=100;s.executeSkill2(f);assert.equal(f.bugDup,6);assert(s.bugClipPreview(f,1,0).x>=8.9);
 const [t,g,h]=setup('patch',[0,1]);g.patchPoints=100;g.hp=60;g.slowTimer=2;t.executeSkill1(g);assert.equal(g.hp,68);t.executeSkill2(g);assert.equal(h.patchNerf,4);
 const [v,b,k]=setup('broom',[0,1]);b.dustGauge=50;v.executeUltimate(b);assert(v.zones.some(z=>z.kind==='broom_tornado'&&z.radius===7));
 console.log('PASS BUG copy and clip, PATCH heal and debuff, BROOM tornado');
}
{
 const [s,f,e]=setup('mousetrap',[0,1]);for(let i=0;i<9;i++){f.skill1Cooldown=0;f.imagination=100;f.mousetrapSelectedTrap='snare';s.executeSkill1(f);}
 assert.equal(s.zones.filter(z=>z.kind==='mousetrap_snare').length,8);
 assert(s.zones.filter(z=>z.kind==='mousetrap_snare').every(z=>z.radius>1.75));
 console.log('PASS MOUSETRAP cap and trigger radius');
}
{
 const [s,f,e]=setup('rei');f.kos=1;
 for(let i=0;i<10*60+1;i++)s.updateEscapePressure(1/60);
 assert(f.escapeTimer>=10);assert.equal(battleScore(f),1);
 e.x=3;for(let i=0;i<60;i++)s.updateEscapePressure(1/60);
 assert(f.escapeTimer>10.4&&f.escapeTimer<10.6,'close but idle accrues half pressure');
 e.x=10;for(let i=0;i<10*60;i++)s.updateEscapePressure(1/60);
 assert.equal(f.kos,1);assert.equal(f.escapePenalties,1);assert.equal(battleScore(f),0);assert.equal(s.getRankings()[0],e);
 console.log('PASS 1-KO runaway warning, pause, score penalty and fair tiebreak');
}
{
 const [s,f,e]=setup('rei');f.kos=2;
 s.updateEscapePressure(11);attack(s,f,e,4,'hit1');assert.equal(f.escapeTimer,11);
 s.updateEscapePressure(2);attack(s,f,e,6,'hit2');assert.equal(f.escapeTimer,0);
 e.kos=2;s.updateEscapePressure(30);assert.equal(f.escapePenalties,0);
 e.kos=0;e.alive=false;s.updateEscapePressure(30);assert.equal(f.escapeTimer,0);
 console.log('PASS real damage refresh, tied scores and opponent respawn exemption');
}
for(const mode of ['sandbox','team_battle']){
 const [s,f,e]=setup('rei',[],mode);f.kos=2;s.updateEscapePressure(60);assert.equal(f.escapePenalties,0);
}
console.log('PASS sandbox and team modes excluded');

{
 const [s,f,e]=setup('rei');f.kos=1;f.hp=60;f.combatLockTimer=0;e.x=20;
 const speed=s.getOnlineMoveSpeed(f);
 for(let i=0;i<10*60+1;i++)s.step(1/60,new Map());
 assert(f.escapeTimer>=10);
 assert(s.getOnlineMoveSpeed(f)<speed*.81);
 f.hp=60;for(let i=0;i<60;i++)s.step(1/60,new Map());assert.equal(f.hp,60,'natural healing stopped during escape warning');
 for(let i=0;i<10*60;i++)s.step(1/60,new Map());
 assert.equal(f.escapePenalties,1);assert.equal(s.getRankings()[0],e);
 console.log('PASS full simulation 20s stalling, movement slowdown and healing suspension');
}

{
 // CLICK's delayed selection can outlast the presence of its owner.
 // No equipped ability when the owner no longer exists; keep the base effect.
 for(const [slots,missing,expected] of [[[2],false,7],[[],false,5],[[2],true,5]]){
  const [s,f,e]=setup('click',slots);e.x=5;e.z=0;
  f.x=-8;
  s.zones.push({id:'click_selection_test',ownerId:f.id,kind:'click_select',x:e.x,z:e.z,dirX:1,dirZ:0,radius:4.2,width:6,depth:6,life:0.02,maxLife:0.22,tickTimer:22,phase:1,color:0x22d3ee});
  if(missing)s.fighters=s.fighters.filter(t=>t!==f);
  s.updateZones(0.01);
  assert.equal(e.clickSelectedTimer,expected);
 }
 console.log('PASS CLICK equipped selection (7s), baseline and missing owner (5s)');
}

{const [s,f,e]=setup('rei');f.kos=1;e.x=18;f.escapeLastX=f.x;f.escapeLastZ=f.z;f.escapeTimer=9;for(let i=0;i<10;i++){f.x+=.3;s.updateEscapePressure(.1);}assert.equal(f.escapeTimer,9);f.vx=9;s.updateEscapePressure(1);assert(f.escapeTimer>9);console.log('PASS actual pursuit exemption, fake velocity rejected');}
