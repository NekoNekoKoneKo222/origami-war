/* Install before game startup: GUI is rebuilt dynamically, so delegate on document. */
(() => {
  'use strict';
  const options = {capture: true, passive: false};
  const nativeControl = 'input:not([type="checkbox"]):not([type="radio"]), textarea, select, [contenteditable]:not([contenteditable="false"])';
  const pointerControl = '.ma-joy-pad, .ma-tbtn, #game-canvas';
  const clickable = 'button, a[href], label, input[type="checkbox"], input[type="radio"], [role="button"], [data-select-weapon], [data-unlock-weapon], [data-try-weapon], [data-filter-weapon], [data-filter-codex], [data-pick-mode], [data-pick-map], [data-open-modal], #ma-modal-bg';
  let tap = null, previous = null;
  const now = () => performance.now();
  const element = t => t instanceof Element ? t : t?.parentElement;
  const cancel = e => { if (e.cancelable) e.preventDefault(); };
  const reset = () => { tap = null; previous = null; };
  document.addEventListener('gesturestart', cancel, options);
  document.addEventListener('gesturechange', cancel, options);
  document.addEventListener('gestureend', cancel, options);
  document.addEventListener('contextmenu', e => {
    const el = element(e.target);
    if (el?.closest('#ui-root, #game-canvas') && !el.closest(nativeControl)) cancel(e);
  }, options);
  document.addEventListener('touchstart', e => {
    if (e.touches.length !== 1) { reset(); return; }
    const el = element(e.target);
    if (!el?.closest('#ui-root') || el.closest(nativeControl) || el.closest(pointerControl)) { reset(); return; }
    const t = e.changedTouches[0];
    if (t) tap = {id:t.identifier, x:t.clientX, y:t.clientY, time:now()};
  }, {capture:true, passive:true});
  document.addEventListener('touchmove', e => {
    if (e.touches.length > 1) { reset(); cancel(e); return; }
    if (!tap) return;
    const t = Array.from(e.changedTouches).find(t => t.identifier === tap.id);
    if (t && Math.hypot(t.clientX-tap.x,t.clientY-tap.y)>12) reset();
  }, options);
  document.addEventListener('touchcancel', reset, {capture:true,passive:true});
  document.addEventListener('touchend', e => {
    if (!tap || e.touches.length) { reset(); return; }
    const t = Array.from(e.changedTouches).find(t => t.identifier === tap.id);
    const current = tap; tap = null;
    if (!t || now()-current.time>450 || Math.hypot(t.clientX-current.x,t.clientY-current.y)>12) { previous=null; return; }
    const el = element(e.target);
    if (!el?.closest('#ui-root') || el.closest(nativeControl) || el.closest(pointerControl)) { previous=null; return; }
    const time = now();
    const rapid = previous && time-previous.time <= 400 && Math.hypot(t.clientX-previous.x,t.clientY-previous.y)<=40;
    previous = {time,x:t.clientX,y:t.clientY};
    if (!rapid || !e.cancelable) return;
    // Cancel Safari's second-tap default action, not the game's intended activation.
    // touchend cancellation suppresses the native compatibility click; replay it once.
    e.preventDefault();
    const control = el.closest(clickable);
    if (control && (control.id !== 'ma-modal-bg' || control===el) && !control.matches(':disabled,[aria-disabled="true"]') && control.isConnected) {
      // Keep native form label/checkbox activation and bubbling click handlers intact.
      if (typeof el.click === 'function') el.click();
      else if (typeof control.click === 'function') control.click();
    }
  }, options);
  window.addEventListener('blur', reset);
  document.addEventListener('visibilitychange', reset);
})();
