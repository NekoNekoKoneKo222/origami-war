import test from 'node:test';
import assert from 'node:assert/strict';
import {stateDelta,applyStateDelta,packDelta,unpackRows,compactInput} from './public/snapshot-codec.js';
const base={t:0,remaining:300,players:[{id:'a',hp:100,x:10,y:20,cd:[0,0],bot:false},{id:'b',hp:80,x:30,y:40,cd:[1,2],bot:false}],bullets:[[10,20,500,0,5,'#fff',10],[11,20,500,0,5,'#fff',11]],effects:[],zones:[],events:[],result:null};
test('V3 delta preserves nested values, projectile movement, spawns, deletion and order',()=>{
 const next={...base,t:0.1,remaining:299.9,players:[{...base.players[0],x:15,hp:75,cd:[0,.1]},{...base.players[1],hp:80}],bullets:[[15,25,500,0,5,'#fff',11],[10,100,200,300,9,'#bad',12]],effects:[{id:1,x:20,y:20,life:.5}],zones:[],events:[{text:'A',t:0.1}]};
 assert.deepEqual(applyStateDelta(base,stateDelta(base,next)),next);
 const empty={...next,bullets:[],effects:[]};assert.deepEqual(applyStateDelta(next,stateDelta(next,empty)),empty);
 assert.equal(base.players[0].hp,100);
});
test('V3 original dictionary saves bytes and round-trips large burst',()=>{
 const rows=Array.from({length:36},(_,i)=>['p'+i,{id:'p'+i,positionX:i,positionY:20,velocityX:100,velocityY:0,damage:6,hitIds:[],active:true,note:null}]);
 const raw={shots:{ids:rows.map(x=>x[0]),patches:rows}};
 const packed=packDelta(raw);assert.ok(packed.shots.rows);assert.deepEqual(unpackRows(packed.shots),rows);assert.ok(JSON.stringify(packed).length<JSON.stringify(raw).length*.85);
});
test('compact input omits only inactive flags and preserves active input',()=>{assert.deepEqual(compactInput({angle:0,x:0,y:-1,fire:true,q:false,e:true,r:false,sub:false,auto:true}),{angle:0,y:-1,fire:true,e:true,auto:true})});
