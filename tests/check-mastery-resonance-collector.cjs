'use strict';
const assert=require('node:assert/strict');
const {BattleSimulation,CHARACTERS,WEAPONS,CpuController,SOUL_RESONANCE,SOULVERSE_ROSTER,masteryMask,masterySlot,masteryQuests,recordMasteryMatch,sanitizeMasteryProfile}=require('../server/engine.cjs');
const {signMasteryProfile,decodeMasteryToken}=require('../server/mastery-profile.cjs');
function setup(a='collector',b='rei',mask=0,mode='duel'){
 const s=new BattleSimulation();s.soulCustomizeEnabled=true;s.playerMasteryMask=mask;s.playerSoulSelection=[1,2];s.reset(mode,a,'training_grid');
 const f=s.getPlayer(),old=s.fighters[1];const e=s.createFighter(old.id,CHARACTERS[b].name,b,false,5,0,1,'mobile_attack');s.fighters[1]=e;s.getStaticObstacles=()=>[];
 Object.assign(f,{x:0,z:0,facingX:1,facingZ:0,invulnTimer:0,imagination:100,ultGauge:100});Object.assign(e,{x:5,z:0,invulnTimer:0,hp:e.maxHp});s.elapsed=10;return [s,f,e];
}
assert.equal(Object.keys(CHARACTERS).length,36);assert.equal(WEAPONS.capcase.soul.name,'コイン');assert.equal(SOUL_RESONANCE.length,25);
for(const c of Object.keys(CHARACTERS)){assert.equal(masteryQuests(c).length,SOULVERSE_ROSTER.includes(c)?4:0);assert([1,2].includes(masterySlot(c)));}
{
 const [s,f,e]=setup();const hp=e.hp;assert.equal(f.collectorCaps,2);s.executeNormalAttack(f);
 assert.equal(s.projectiles[0].kind,'collector_cap');assert(s.projectiles[0].damage<=12);
 for(let i=0;i<30;i++){s.elapsed+=1/60;s.updateProjectiles(1/60);}
 assert(e.hp<hp);assert.equal(f.collectorCaps,3);
 f.collectorCaps=6;f.collectorCapTimer=0;f.nextAttackAllowedTime=0;f.attackCooldown=0;s.executeNormalAttack(f);
 for(let i=0;i<30;i++){s.elapsed+=1/60;s.updateProjectiles(1/60);}
 assert.equal(f.collectorCaps,6);
 f.nextAttackAllowedTime=0;f.attackCooldown=0;f.chargeTimer=1.25;s.executeChargeAttack(f);assert.equal(f.collectorCaps,4);
 console.log('PASS collector normal, hit collection, cap limit and charged consumption');
}
{
 const [s,f,e]=setup();for(let i=0;i<3;i++){f.skill1Cooldown=0;f.imagination=100;s.executeSkill1(f);}
 assert.equal(f.skill1Cooldown,7.5);assert.equal(f.collectorCoin,0);const coin=s.projectiles.filter(p=>p.kind==='collector_coin');assert.equal(coin.length,3);assert.equal(coin[0].bouncesLeft,1);assert.equal(coin[1].maxPierceHits,2);assert.equal(coin[2].slowDuration,1.4);
 f.collectorCaps=1;assert.equal(s.canUseSkill2(f),false);f.collectorCaps=4;f.imagination=100;s.executeSkill2(f);assert.equal(f.skill2Cooldown,9);assert.equal(f.collectorCaps,2);assert(s.walls.some(w=>w.id.startsWith('collectcase_')&&w.hp===55));
 console.log('PASS collector rotating coin, cap gate, wall and unique soul options');
}
{
 const [s,f,e]=setup();f.collectorCaps=6;s.executeUltimate(f);const shots=s.projectiles.filter(p=>p.kind==='collector_coin');assert.equal(shots.length,7);assert.equal(new Set(shots.map(p=>p.attackId)).size,1);assert(shots.every(p=>p.damage===38));e.x=2.5;for(let i=0;i<45;i++){s.elapsed+=1/60;e.invulnTimer=0;s.updateProjectiles(1/60);}
 assert(e.maxHp-e.hp<=42,'single enemy ultimate cap');assert.equal(f.collectorCaps,0);console.log('PASS collector ultimate shared hit cap');
}
{
 const [s,f,e]=setup('collector','rei',15);assert.equal(f.maxHp,120);assert.equal(f.masteryMask,15);assert.equal(e.masteryMask,0);
 const p=sanitizeMasteryProfile({collector:[2,15,0,6],aster:[30,25,5,10]});assert.equal(masteryMask(p,'collector'),0);assert.equal(masteryMask(p,'aster'),15);
 assert.deepEqual(recordMasteryMatch(p,f,'duel',true),p);assert.deepEqual(decodeMasteryToken(signMasteryProfile(p)),p);assert.deepEqual(decodeMasteryToken(signMasteryProfile(p)+'x'),{});console.log('PASS Soulverse collector mastery and signed progress preservation');
}
{
 const [s,f,e]=setup('patch','bug');f.patchPoints=80;e.bugDup=3;const ev=[];s.on('soul_resonance',x=>ev.push(x));s.executeSkill2(f);assert.equal(e.bugDup,0);assert(ev.some(x=>x.trigger==='counter'&&x.fighterIds.includes(f.id)));
 s.triggerSoulResonance(f,e,'counter');assert.equal(ev.length,1);s.soulResonanceCooldown=0;s.triggerSoulResonance(f,e,'enemy');assert.equal(ev.length,2);
 const [t,g,h]=setup('collector','drinker',0,'team_battle');h.team=g.team;const ally=[];t.on('soul_resonance',x=>ally.push(x));t.pollSoulResonance();assert(ally.some(x=>x.trigger==='ally'));console.log('PASS enemy, ally and actual PATCH/Bug counter dialogue with deduplication');
}
{
 const [s,f,e]=setup();f.isPlayer=false;const i=new CpuController().computeInput(s,f,1/60);assert(i&&Number.isFinite(i.aimX));
}
console.log('All v1.16 checks passed');
