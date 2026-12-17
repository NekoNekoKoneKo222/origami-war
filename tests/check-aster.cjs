'use strict';
const assert=require('node:assert/strict');
const {BattleSimulation,CHARACTERS,WEAPONS,BATTLE_ROLES,ROLE_INFO,battleRole,masteryQuests,masteryMask,recordMasteryMatch}=require('../server/engine.cjs');
function setup(mask=0){const s=new BattleSimulation();s.soulCustomizeEnabled=true;s.playerMasteryMask=mask;s.playerSoulSelection=[0,2];s.reset('duel','aster','training_grid');const f=s.getPlayer(),e=s.fighters[1];s.getStaticObstacles=()=>[];Object.assign(f,{x:0,z:0,facingX:1,facingZ:0,invulnTimer:0,imagination:100,ultGauge:100,autoAimTargetDist:5});Object.assign(e,{x:5,z:0,hp:e.maxHp,invulnTimer:0});s.elapsed=10;return [s,f,e];}
function zones(s,dt){s.elapsed+=dt;s.updateZones(dt);}
function shots(s,dt){s.elapsed+=dt;s.updateProjectiles(dt);}
assert.equal(CHARACTERS.aster.name,'STAR DREAMER');assert.equal(CHARACTERS.aster.jpName,'スタードリーマー');
assert.equal(Object.keys(BATTLE_ROLES).length,36);assert.equal(Object.keys(ROLE_INFO).length,8);
for(const c of Object.keys(CHARACTERS)){const s=new BattleSimulation();s.reset('duel',c,'training_grid');assert.equal(s.getPlayer().maxHp,battleRole(c).hp,c);}
assert(battleRole('crusher').hp>battleRole('mirror').hp);assert.equal(battleRole('aster').en,'CONTROLLER');console.log('PASS 36 combat roles and role-specific HP');
{
 const [s,f,e]=setup();const hp=e.hp;s.executeSkill1(f);assert.equal(s.projectiles.length,1);assert.equal(s.projectiles[0].kind,'aster_orb');assert(s.canRecastAsterOrb(f));assert(f.skill1Cooldown>0);const orb=s.projectiles[0];
 for(let k=0;k<25;k++){e.invulnTimer=0;shots(s,1/60);}
 assert(e.hp<hp,'orb damages without placement');const before=s.projectiles.find(p=>p.id===orb.id);assert(before,'orb persists after hit');
 const imag=f.imagination;s.executeSkill1(f);assert.equal(f.imagination,imag);assert.equal(s.projectiles.filter(p=>p.kind==='aster_split').length,8);assert(!s.canRecastAsterOrb(f));assert(!s.canUseSkill1(f));
 const v=s.projectiles.filter(p=>p.kind==='aster_split');assert.equal(new Set(v.map(p=>p.attackId)).size,1);assert.equal(v.filter(p=>p.vz>0).length,4);assert.equal(v.filter(p=>p.vz<0).length,4);
 assert.equal(f.masteryMatch.links,1);console.log('PASS star shot hit, free recast, 8 lateral shots and cooldown');
}
{
 const [s,f,e]=setup(1);f.fourHold1=.6;s.executeSkill1(f);assert.equal(f.skill1Cooldown,9);assert.equal(s.zones.filter(z=>z.kind==='aster_blaster_wave').length,3);assert.equal(s.zones.filter(z=>z.kind==='aster_beam').length,1);
 zones(s,.07);assert.equal(s.projectiles.length,12);zones(s,.36);assert.equal(s.projectiles.length,24);zones(s,.36);assert.equal(s.projectiles.length,36);
 const groups=new Map();for(const p of s.projectiles)groups.set(p.attackId,(groups.get(p.attackId)||0)+1);assert.deepEqual([...groups.values()],[12,12,12]);
 const hp=e.hp;for(let i=0;i<45;i++){e.invulnTimer=0;shots(s,1/60);zones(s,1/60);}
 assert(e.hp<hp);assert(hp-e.hp<=30);console.log('PASS blaster 3 x 12 projectiles, beam, total single target cap 30');
}
{
 const [s,f,e]=setup();f.asterWish=0;assert(s.canUseSkill2(f));e.x=6;const hp=e.hp;s.executeSkill2(f);const z=s.zones.filter(z=>z.kind==='aster_lightning');assert.equal(z.length,9);assert.deepEqual([...new Set(z.map(z=>z.x))],[3,6,9]);assert.equal(new Set(z.map(z=>z.asterAttackId)).size,3);
 for(let i=0;i<65;i++){e.invulnTimer=0;zones(s,1/60);}assert(e.hp<hp);assert(hp-e.hp<=21);console.log('PASS shock breaker 3 spaced points x 3 waves, no setup or wish required');
}
{
 const [s,f,e]=setup(4);f.fourHold2=.6;e.x=3;const hp=e.hp;s.executeSkill2(f);assert.equal(s.zones.filter(z=>z.kind==='aster_slicer').length,4);assert(f.asterSlicerTimer>0);
 for(let i=0;i<75;i++){e.invulnTimer=0;zones(s,1/60);}assert(e.hp<hp);assert(hp-e.hp<=29);console.log('PASS shock slicer three cuts and final thrust');
}
{
 const [s,f,e]=setup(0);f.fourHold1=.6;s.executeSkill1(f);assert(s.projectiles.some(p=>p.kind==='aster_orb'));f.fourHold2=.6;s.executeSkill2(f);assert(s.zones.some(z=>z.kind==='aster_lightning'));assert(!s.zones.some(z=>z.kind==='aster_slicer'));console.log('PASS mastery gates; no unlocked moves without quests');
}
{
 const [s,f,e]=setup(2);s.asterShot(f,true,'test_charge',1);assert.equal(s.projectiles.filter(x=>x.kind==='aster_orbit').length,3);
 const hp=e.hp;for(let i=0;i<60;i++){e.invulnTimer=0;shots(s,1/60);}assert(hp-e.hp<=24);assert(e.hp<hp);assert.equal(f.masteryMatch.charges,1);console.log('PASS retained orbit mastery and charge cap');
}
for(const mask of [0,8]){const [s,f,e]=setup(mask);const hp=e.hp;s.executeUltimate(f);const z=s.zones.filter(x=>x.kind==='aster_ult_line'||x.kind==='aster_final');assert.equal(z.length,mask?4:3);assert.equal(z.reduce((n,x)=>n+x.asterDamage,0),42);
 for(let i=0;i<145;i++){e.invulnTimer=0;zones(s,1/60);}assert(e.hp<hp);assert(hp-e.hp<=42);console.log('PASS ultimate base cap, mask '+mask);}
{
 const [s,f,e]=setup(4);f.fourHold2=.6;s.executeSkill2(f);f.hp=1;s.applyDamage(f,e,20,0,0,0xffffff,false,{attackId:'ko'});assert(!f.alive);const hp=e.hp;zones(s,2);assert.equal(e.hp,hp);console.log('PASS queued attacks cancel on KO');
}
{
 const [s,f,e]=setup();f.hp=20;e.hp=1;e.invulnTimer=0;s.applyDamage(e,f,12,0,0,0xffffff,false,{attackId:'aster_r_quest',noUltCharge:true});assert.equal(f.masteryMatch.clutch,1);assert.equal(f.masteryMatch.ultKOs,1);
 f.masteryMatch.links=30;f.masteryMatch.charges=25;const p=recordMasteryMatch({rei:[2,15,300,6]},f,'duel',true);assert.deepEqual(p.aster,[30,25,1,1]);assert.equal(masteryMask(p,'aster'),3);assert.equal(masteryMask(p,'rei'),0);assert.equal(masteryQuests('rei').length,0);assert.equal(masteryQuests('aster')[0].name,'STAR BLASTER');console.log('PASS signed-profile compatible mastery progression');
}
{
 const [s,f,e]=setup(5);e.x=12;e.z=0;const input={...s.emptyInput(f),aimX:1,aimZ:0};
 for(let i=0;i<34;i++)s.step(1/60,new Map([[f.id,{...input,skill1Held:true,skill1Pressed:i===0}]]));
 s.step(1/60,new Map([[f.id,input]]));assert(s.zones.some(z=>z.kind==='aster_blaster_wave'||z.kind==='aster_beam'),'held Q release activates blaster');
 for(let i=0;i<34;i++)s.step(1/60,new Map([[f.id,{...input,skill2Held:true,skill2Pressed:i===0}]]));
 s.step(1/60,new Map([[f.id,input]]));assert(f.asterSlicerTimer>0,'held E release activates slicer');
 console.log('PASS real input-step long press and release for both mastery skills');
}
console.log('All STAR DREAMER checks passed.');
