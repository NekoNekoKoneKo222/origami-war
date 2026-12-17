'use strict';
const assert=require('node:assert/strict');
const {BattleSimulation,CHARACTERS,masteryQuests,masteryMask,recordMasteryMatch,sanitizeMasteryProfile}=require('../server/engine.cjs');
function setup(mask=0){const s=new BattleSimulation();s.soulCustomizeEnabled=true;s.playerMasteryMask=mask;s.playerSoulSelection=[0,2];s.reset('duel','aster','training_grid');const f=s.getPlayer(),e=s.fighters[1];s.getStaticObstacles=()=>[];Object.assign(f,{x:0,z:0,facingX:1,facingZ:0,invulnTimer:0,imagination:100,ultGauge:100,autoAimTargetDist:5});Object.assign(e,{x:5,z:0,hp:120,invulnTimer:0});s.elapsed=10;return [s,f,e];}
function seed(s,f,x,z){const d=Math.hypot(x-f.x,z-f.z);Object.assign(f,{facingX:(x-f.x)/d,facingZ:(z-f.z)/d,autoAimTargetDist:d,skill1Cooldown:0,imagination:100,fourHold1:0});s.executeSkill1(f);}
function tickZones(s,dt){s.elapsed+=dt;s.updateZones(dt);}
{
 const [s,f,e]=setup();assert.equal(f.masteryMask,0);assert.equal(f.maxHp,120);
 seed(s,f,3,-2);seed(s,f,7,2);assert.equal(f.asterStarCount,2);assert(s.asterSeeds(f).every(z=>z.life===25));
 e.x=5;e.z=0;f.asterWish=50;f.imagination=100;s.executeSkill2(f);assert.equal(f.asterWish,35);assert.equal(s.zones.filter(z=>z.kind==='aster_link').length,1);tickZones(s,.4);assert(e.hp<120);assert.equal(f.masteryMatch.links,1);console.log('PASS base Q and E with actual hit mastery progress');
}
{
 const [s,f,e]=setup(1);seed(s,f,5,2);assert.equal(f.asterStarCount,1);
 Object.assign(f,{skill1Cooldown:0,imagination:100,fourHold1:.6});s.executeSkill1(f);assert(Math.hypot(f.x-5,f.z-2)<1.5);assert.equal(f.asterStarCount,0);
 seed(s,f,8,2);f.escapeTimer=99;Object.assign(f,{skill1Cooldown:0,imagination:100,fourHold1:.6});const pos=f.x;s.executeSkill1(f);assert.equal(f.x,pos);assert.equal(f.asterStarCount,1);console.log('PASS STAR WALK consumes seed, safe movement, disabled during retreat penalty');
}
{
 const [s,f,e]=setup(2);s.asterShot(f,true,'test_charge',1);const p=s.projectiles;
 assert.equal(p.filter(x=>x.kind==='aster_charge').length,1);assert.equal(p.filter(x=>x.kind==='aster_orbit').length,3);assert.equal(new Set(p.filter(x=>x.kind==='aster_orbit').map(x=>x.attackId)).size,1);
 for(let i=0;i<60;i++){s.elapsed+=1/60;e.invulnTimer=0;s.updateProjectiles(1/60);}
 assert(120-e.hp<=24);assert(e.hp<120);assert.equal(f.masteryMatch.charges,1);console.log('PASS ORBIT STAR damage cap, charge mastery progress');
}
{
 const [s,f,e]=setup(4);seed(s,f,5,2);f.asterWish=0;assert(s.canUseSkill2(f),'touch button must be ready for guard with one star and no wish');Object.assign(f,{skill2Cooldown:0,imagination:100,fourHold2:.6});s.executeSkill2(f);assert.equal(f.asterStarCount,0);assert.equal(f.asterGuardHp,18);assert.equal(f.asterGuardTimer,2);
 Object.assign(e,{x:4,z:0,facingX:-1,facingZ:0});s.spawnProjectile(e,'digital',-1,0,20,.3,10,0,1,false,true,0xffffff,'guardtest');const hp=f.hp;for(let i=0;i<20;i++){s.elapsed+=1/60;s.updateProjectiles(1/60);}
 assert.equal(f.hp,hp);assert.equal(f.asterGuardHp,8);
 s.applyDamage(f,e,5,0,0,0xffffff,false,{attackId:'melee',isMelee:true});assert(f.hp<hp);console.log('PASS WISH GUARD projectile-only protection');
}
for(const mask of [0,8]){
 const [s,f,e]=setup(mask);f.autoAimTargetDist=5;f.facingX=1;f.facingZ=0;s.executeUltimate(f);
 const z=s.zones.filter(x=>x.kind.startsWith('aster_ult')||x.kind==='aster_final');assert.equal(z.length,mask?4:3);assert.equal(z.reduce((n,x)=>n+x.asterDamage,0),42);
 for(let i=0;i<145;i++){e.invulnTimer=0;tickZones(s,1/60);}assert(e.hp<120);assert(120-e.hp<=42);console.log('PASS R base damage cap, mask '+mask);
}
{
 const [s,f,e]=setup();f.imaginationReleased=true;
 for(const [x,z] of [[3,2],[6,2],[9,2],[3,-2],[6,-2],[9,-2]])seed(s,f,x,z);
 assert.equal(f.asterStarCount,5);f.imaginationReleased=false;s.asterPrune(f);assert.equal(f.asterStarCount,3);
 f.hp=20;e.hp=1;e.invulnTimer=0;s.applyDamage(e,f,12,0,0,0xffffff,false,{attackId:'aster_r_quest',noUltCharge:true});assert.equal(f.masteryMatch.clutch,1);assert.equal(f.masteryMatch.ultKOs,1);
 f.masteryMatch.links=30;f.masteryMatch.charges=25;const profile=recordMasteryMatch({rei:[2,15,300,6]},f,'duel',true);assert.deepEqual(profile.aster,[30,25,1,1]);assert.equal(masteryMask(profile,'aster'),3);assert.equal(masteryMask(profile,'rei'),0);assert.equal(recordMasteryMatch(profile,f,'sandbox',true),profile);assert.equal(recordMasteryMatch(profile,f,'duel',false),profile);assert.equal(masteryQuests('rei').length,0);console.log('PASS release cap, clutch/ultimate KO quests, inactive legacy mastery');
}
console.log('All ASTER checks passed.');
