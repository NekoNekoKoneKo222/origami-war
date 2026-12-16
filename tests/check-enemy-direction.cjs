const assert=require('node:assert/strict');
const {enemyDirectionMarker:m}=require('../server/engine.cjs');
assert.equal(m(0,0,false,900,600),null);
assert.equal(m(.8,-.9,false,900,600),null);
for(const [x,y,angle] of [[2,0,0],[-2,0,180],[0,2,-90],[0,-2,90]]) {
 const p=m(x,y,false,900,600);assert(p);assert(Math.abs(Math.abs(p.angle)-Math.abs(angle))<.01);assert(p.x>=74&&p.x<=826&&p.y>=115&&p.y<=465);
}
assert.equal(m(2,0,true,900,600).angle,180);
for(const [w,h] of [[320,568],[1024,768],[1920,1080]])for(let i=0;i<100;i++){
 const a=i*.0628,p=m(Math.cos(a)*3,Math.sin(a)*3,false,w,h);
 assert(p&&p.x>=0&&p.x<=w&&p.y>=0&&p.y<=h);
}
assert.equal(m(NaN,0,false,900,600),null);
console.log('PASS screen edge, four directions, behind-camera, responsive bounds');
