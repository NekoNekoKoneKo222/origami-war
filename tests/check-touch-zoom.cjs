const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const source = read('index.html');
const deployed = read('dist/index.html');
const css = read('styles.css');
const script = html => html.match(/<script id="pv-touch-zoom-guard">([\s\S]*?)<\/script>/)[1];
assert.equal(script(source), script(deployed));
assert.equal(css, read('dist/styles.css'));
assert.match(css, /\*\s*\{\s*\/\*[^*]*\*\/\s*touch-action: manipulation/);
assert.match(css, /#touch-controls, #touch-controls \*, #game-canvas, #weapon-preview-canvas\s*\{\s*touch-action: none !important/);
assert.match(source, /maximum-scale=1\.0, user-scalable=no/);
assert(deployed.includes(`styles.css?v=${require("../package.json").version}`));
class Element {
  constructor(control, editable=false) { this.control = control; this.editable=editable; }
  closest(selector) { return (selector.startsWith("input") ? this.editable : typeof this.control === "string" ? selector.split(",").map(x=>x.trim()).includes(this.control) : this.control) ? this : null; }
}
const listeners = {};
vm.runInNewContext(script(source), {Element, document: { addEventListener(type, callback, options) {
  assert.equal(options.passive, false); assert.equal(options.capture, true);
  listeners[type] = callback;
}}});
function fire(type, target, cancelable = true, touches = []) {
  const event = {target, cancelable, touches, prevented: false, preventDefault() { this.prevented = true; }};
  listeners[type](event); return event.prevented;
}
const control = new Element(true), menu = new Element(false);
for (let i = 0; i < 20; i++) { assert(fire('touchend', control)); assert(fire('touchend', new Element('.hud-bottom'))); }
assert(!fire('touchend', new Element('.hud-bottom',true)));
assert(!fire('touchend', new Element('.screen-title')));
assert(fire('touchend', control, true, [{identifier: 2}]));
assert(!fire('touchend', menu)); assert(!fire('touchend', menu));
assert(!fire('touchend', new Element(true,true)));
assert.match(source,/\.hud-bottom/);
assert(!fire('touchend', control, false)); assert(!fire('touchend', null));
for (const type of ['gesturestart', 'gesturechange', 'gestureend']) {
  assert(fire(type, menu)); assert(!fire(type, menu, false));
}
assert(!listeners.pointerdown && !listeners.pointerup && !listeners.touchmove && !listeners.click);
console.log('PASS touchend guard, multi-touch, menu clicks unaffected, gesture suppression, deployment HTML/CSS parity');
