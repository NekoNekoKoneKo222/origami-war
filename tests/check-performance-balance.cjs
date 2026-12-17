'use strict';
const assert=require('node:assert/strict');
const {BattleSimulation,CHARACTERS}=require('../server/engine.cjs');
const {packState}=require('../server/snapshot-codec.cjs');
const s=new BattleSimulation();s.reset('soul_battle','rei','training_grid');
const st={fighters:s.fighters.map(x=>JSON.parse(JSON.stringify(x))),projectiles:[],walls:[],mode:s.mode,timeRemaining:300};
const packed=packState(st);
assert(packed.compactState);const decoded={...packed.compactState,fighters:packed.compactState.fighters.map(x=>({...packed.fighterDefaults,...x}))};
assert.deepEqual(decoded,st);
const raw=Buffer.byteLength(JSON.stringify({state:st})),small=Buffer.byteLength(JSON.stringify(packed));
assert(small<raw*.65);console.log('PASS exact round-trip full snapshot',raw,'→',small,'bytes',Math.round((1-small/raw)*100)+'% reduction');
let g=new BattleSimulation();g.reset('duel','broom','training_grid');
let f=g.getPlayer(),e=g.fighters[1];Object.assign(f,{x:0,z:0,facingX:1,facingZ:0,invulnTimer:0});Object.assign(e,{x:4,z:0,invulnTimer:0});g.getStaticObstacles=()=>[];g.executeNormalAttack(f);assert(e.hp<e.maxHp);assert(f.dustGauge>=7);console.log('PASS BROOM extended sweep and resource gain');
// No mastery progress from overkill. The authoritative hit removes just one HP.
g=new BattleSimulation();g.reset('duel','rei','training_grid');f=g.getPlayer();e=g.fighters[1];Object.assign(e,{hp:1,invulnTimer:0});g.applyDamage(e,f,50,0,0,0xffffff,false,{attackId:'mastery_overkill'});assert.equal(f.masteryMatch.damage,1);console.log('PASS mastery actual HP damage instead of overkill');
