'use strict';
const assert=require('node:assert/strict');
const {BattleSimulation,CHARACTERS,SOULVERSE_ROSTER,SOULVERSE_MAPS,SOULVERSE_PROFILES,SOUL_MODES,masteryMask,masteryQuests,recordMasteryMatch,masteryGoals}=require('../server/engine.cjs');
assert.equal(SOULVERSE_ROSTER.length,12);
assert.equal(new Set(SOULVERSE_ROSTER).size,12);
assert.equal(SOULVERSE_MAPS.length,6);
assert.equal(new Set(SOULVERSE_PROFILES.map(p=>p.timeline)).size,5);
assert.equal(new Set(SOULVERSE_PROFILES.map(p=>p.mode)).size,7);
for(const c of SOULVERSE_ROSTER){
 const s=new BattleSimulation();s.reset('team_battle',c,'training_grid');assert.equal(s.fighters.length,8);
 assert(s.fighters.every(f=>SOULVERSE_ROSTER.includes(f.characterId)));
 assert.equal(masteryQuests(c).length,4);
 assert.equal(CHARACTERS[c].name,SOULVERSE_PROFILES.find(p=>p.templateId===c).name);
}
console.log('PASS 12 playable heroes, five timelines, seven modes, all team CPU rosters');
function setup(c,mask=0){const s=new BattleSimulation();s.playerMasteryMask=mask;s.reset('duel',c,'training_grid');const f=s.getPlayer(),e=s.fighters[1];Object.assign(f,{x:0,z:0,soulShiftCooldown:0,invulnTimer:0,hp:50,ultGauge:0});Object.assign(e,{x:3,z:0,invulnTimer:0});return [s,f,e];}
{
 const [s,f,e]=setup('aster');s.applyDamage(e,f,20,0,0,0xffffff,false);const normal=e.maxHp-e.hp;e.hp=e.maxHp;e.invulnTimer=0;e.hitStopTimer=0;f.hitStopTimer=0;assert(s.trySoulShift(f));assert(!s.trySoulShift(f));s.applyDamage(e,f,20,0,0,0xffffff,false);assert(e.maxHp-e.hp>normal);
}
{
 const [s,f,e]=setup('crusher');assert(s.trySoulShift(f));const start=f.hp;s.applyDamage(f,e,20,0,0,0xffffff,false);assert(start-f.hp<20);
}
{
 const [s,f]=setup('strider');assert(s.trySoulShift(f));assert.equal(f.speedBuffTimer,3);
}
{
 const [s,f,e]=setup('chronos');assert(s.trySoulShift(f));assert.equal(e.slowFactor,.75);assert.equal(e.slowTimer,2.5);
}
{
 const [s,f]=setup('lightbearer',15);assert(s.trySoulShift(f));assert.equal(f.hp,59);assert.equal(f.soulShiftCooldown,17);assert.equal(f.soulShiftTimer,4.5);
}
{
 const [s,f]=setup('patch',15);f.skill1Cooldown=5;f.skill2Cooldown=6;assert(s.trySoulShift(f));assert.equal(f.skill1Cooldown,2.5);assert.equal(f.skill2Cooldown,3.5);assert.equal(f.masteryMatch.shifts,1);
}
{
 const [s,f,e]=setup('signal');e.x=25;assert(!s.trySoulShift(f));e.x=3;f.hp=20;assert(s.trySoulShift(f));assert.equal(f.ultGauge,12);assert(!s.trySoulShift(f));
}
{
 const [s,f]=setup('signal',15);f.hp=20;assert(s.trySoulShift(f));assert.equal(f.hp,25);assert.equal(f.ultGauge,15);
 f.masteryMatch={skills:0,otherSkills:0,damage:900,ults:11,shifts:20};f.kos=6;
 const profile=recordMasteryMatch({},f,'duel',true);assert.deepEqual(profile.signal,[20,300,5,10]);assert.equal(masteryMask(profile,'signal'),15);assert.deepEqual(recordMasteryMatch({},f,'sandbox',true),{});
}
console.log('PASS all seven mode effects, range/CT enforcement, mastery upgrades and completed-match progression');
