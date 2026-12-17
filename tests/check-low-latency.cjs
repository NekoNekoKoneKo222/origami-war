'use strict';
const assert=require('node:assert/strict');
const {packDelta,unpackRows}=require('../server/snapshot-codec.cjs');
// A 36-shot mastery's simultaneous spawn, frequent position updates, mixed
// entity IDs, null/false/array fields, and deletion-only order updates.
const shots=Array.from({length:36},(_,i)=>['star_'+i,{id:'star_'+i,kind:'aster_blaster',ownerId:'p_star',weaponId:'starchart',x:i*.25,y:1,z:3,vx:10,vz:-6,damage:3,radius:.3,life:1.2,cracked:false,optional:null,hitIds:[]}]);
const raw={projectiles:{ids:shots.map(p=>p[0]),patches:shots},fighters:{patches:[['p_star',{hp:100}]]},zones:{ids:[],patches:[]},elapsed:1.2};
const packed=packDelta(raw);
assert(packed.projectiles.rows,'barrage should use field dictionary');
const unpacked={...packed,projectiles:{ids:packed.projectiles.ids,patches:unpackRows(packed.projectiles)}};
assert.deepEqual(unpacked,raw);
const before=Buffer.byteLength(JSON.stringify(raw)),after=Buffer.byteLength(JSON.stringify(packed));
assert(after<before*.85,'burst should materially shrink');
console.log('PASS V3 36-shot spawn delta round-trip:',before,'→',after,'bytes ('+Math.round((1-after/before)*100)+'% smaller)');
const motion={projectiles:{patches:shots.map(([id,p])=>[id,{x:p.x+1,z:p.z+1,life:.9}])}};
const compact=packDelta(motion);
assert.deepEqual(unpackRows(compact.projectiles),motion.projectiles.patches);
assert.equal(packDelta({fighters:{patches:[['id',{hp:80}]]}}).fighters.rows,undefined);
console.log('PASS position updates, sparse patches and removal-only compatibility');
