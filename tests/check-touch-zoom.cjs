const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root=path.resolve(__dirname,'..');
const script=fs.readFileSync(path.join(root,'touch-zoom.js'),'utf8');
const handlers={}; let time=0;
class El {
  constructor(kind){this.kind=kind;this.isConnected=true;this.id='';this.clicks=0;this.disabled=false;}
  closest(s){if(s==='#ui-root')return this.kind==='canvas'?null:this;if(s==='#ui-root, #game-canvas')return this;if(s.startsWith('input:not'))return ['input','range','select'].includes(this.kind)?this:null;if(s.startsWith('.ma-joy-pad'))return ['joystick','canvas'].includes(this.kind)?this:null;if(s.startsWith('button,'))return ['button','checkbox','label'].includes(this.kind)?this:null;return null;}
  matches(){return this.disabled;}
  click(){this.clicks++;}
}
const doc={addEventListener:(n,h,o)=>{handlers[n]=h;if(n==='touchend')assert.equal(o.passive,false)}};
vm.runInNewContext(script,{document:doc,window:{addEventListener(){}},performance:{now:()=>time},Element:El,Math,Array});
function fire(name,el,xy=[20,20],touches=0){const touch={identifier:1,clientX:xy[0],clientY:xy[1]};const event={target:el,changedTouches:[touch],touches:Array(touches).fill(touch),cancelable:true,defaultPrevented:false,preventDefault(){this.defaultPrevented=true;}};handlers[name](event);return event;}
function tap(el,xy=[20,20]){time+=60;assert.equal(fire('touchstart',el,xy,1).defaultPrevented,false);time+=30;return fire('touchend',el,xy);}
const btn=new El('button');
for(let i=0;i<10;i++){const e=tap(btn);if(!e.defaultPrevented)btn.click();else assert(i>0);}
assert.equal(btn.clicks,10,'ten activations, no lost or doubled click');
time+=500;assert.equal(tap(btn).defaultPrevented,false);
const checkbox=new El('checkbox');assert.equal(tap(checkbox).defaultPrevented,true);assert.equal(checkbox.clicks,1);
const field=new El('input');assert.equal(tap(field).defaultPrevented,false);assert.equal(tap(field).defaultPrevented,false);
const range=new El('range');assert.equal(tap(range).defaultPrevented,false);
const stick=new El('joystick');assert.equal(tap(stick).defaultPrevented,false);assert.equal(tap(stick).defaultPrevented,false);
const list=new El('list');fire('touchstart',list,[20,20],1);assert.equal(fire('touchmove',list,[20,90],1).defaultPrevented,false);assert.equal(fire('touchend',list,[20,90]).defaultPrevented,false);
assert.equal(fire('touchmove',stick,[20,20],2).defaultPrevented,true);assert.equal(fire('gesturestart',btn).defaultPrevented,true);
assert.equal(fire('contextmenu',btn).defaultPrevented,true);assert.equal(fire('contextmenu',field).defaultPrevented,false);
for(const f of ['index.html','dist/index.html']){const s=fs.readFileSync(path.join(root,f),'utf8');assert(s.includes('touch-zoom.js?v=1.2.3'));assert(s.includes('styles.css?v=1.2.3'));}
assert.equal(fs.readFileSync(path.join(root,'dist/touch-zoom.js'),'utf8'),script);
assert.equal(fs.readFileSync(path.join(root,'dist/styles.css'),'utf8'),fs.readFileSync(path.join(root,'styles.css'),'utf8'));
assert(fs.readFileSync(path.join(root,'styles.css'),'utf8').includes('font-size: 16px;'));
console.log('PASS: rapid taps, checkbox, native inputs, joystick, scroll, pinch/contextmenu, and built asset parity');
