"use strict";
/** Animus Map Engine 2.0 — dependency-free pan/zoom for iPhone Safari. */
(() => {
  const viewport = document.getElementById("viewport");
  const stage = document.getElementById("stage");
  if (!viewport || !stage) return;

  const state = { x: 0, y: 0, scale: 1, min: 1, max: 5, pointers: new Map(), velocityX: 0, velocityY: 0, raf: 0, lastTime: 0, pinchDistance: 0, pinchScale: 1 };
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

  function bounds() {
    const vw = viewport.clientWidth, vh = viewport.clientHeight;
    const sw = vw * state.scale, sh = vh * state.scale;
    return { minX: Math.min(0, vw - sw), maxX: 0, minY: Math.min(0, vh - sh), maxY: 0 };
  }
  function constrain() {
    const b = bounds();
    state.x = clamp(state.x, b.minX, b.maxX);
    state.y = clamp(state.y, b.minY, b.maxY);
  }
  function render() {
    constrain();
    stage.style.transform = `translate3d(${state.x}px,${state.y}px,0) scale(${state.scale})`;
    document.documentElement.style.setProperty("--marker-scale", String(1 / Math.sqrt(state.scale)));
  }
  function zoomAt(nextScale, clientX, clientY) {
    const rect = viewport.getBoundingClientRect();
    const px = clientX - rect.left, py = clientY - rect.top;
    const old = state.scale;
    nextScale = clamp(nextScale, state.min, state.max);
    if (Math.abs(nextScale - old) < 0.001) return;
    const worldX = (px - state.x) / old, worldY = (py - state.y) / old;
    state.scale = nextScale;
    state.x = px - worldX * nextScale;
    state.y = py - worldY * nextScale;
    render();
  }
  function stopInertia() { if (state.raf) cancelAnimationFrame(state.raf); state.raf = 0; }
  function inertia() {
    stopInertia();
    let last = performance.now();
    const tick = now => {
      const dt = Math.min(32, now - last) / 16.67; last = now;
      state.x += state.velocityX * dt; state.y += state.velocityY * dt;
      state.velocityX *= Math.pow(0.91, dt); state.velocityY *= Math.pow(0.91, dt);
      render();
      if (Math.hypot(state.velocityX, state.velocityY) > 0.18) state.raf = requestAnimationFrame(tick);
      else state.raf = 0;
    };
    state.raf = requestAnimationFrame(tick);
  }
  function pointerDistance() {
    const p = [...state.pointers.values()];
    return p.length < 2 ? 0 : Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y);
  }
  function pointerMidpoint() {
    const p = [...state.pointers.values()];
    return { x: (p[0].x + p[1].x) / 2, y: (p[0].y + p[1].y) / 2 };
  }

  viewport.addEventListener("pointerdown", e => {
    if (e.target.closest("button")) return;
    stopInertia(); viewport.setPointerCapture?.(e.pointerId);
    state.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, t: performance.now() });
    if (state.pointers.size === 2) { state.pinchDistance = pointerDistance(); state.pinchScale = state.scale; }
  });
  viewport.addEventListener("pointermove", e => {
    const prev = state.pointers.get(e.pointerId); if (!prev) return;
    const now = performance.now(), dx = e.clientX - prev.x, dy = e.clientY - prev.y, dt = Math.max(8, now - prev.t);
    state.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, t: now });
    if (state.pointers.size === 1) {
      state.x += dx; state.y += dy;
      state.velocityX = dx * 16.67 / dt; state.velocityY = dy * 16.67 / dt; render();
    } else if (state.pointers.size === 2) {
      const d = pointerDistance(), m = pointerMidpoint();
      if (state.pinchDistance) zoomAt(state.pinchScale * d / state.pinchDistance, m.x, m.y);
    }
  });
  const endPointer = e => {
    if (!state.pointers.has(e.pointerId)) return;
    state.pointers.delete(e.pointerId);
    if (!state.pointers.size) inertia();
    else if (state.pointers.size === 1) { const p = [...state.pointers.values()][0]; p.t = performance.now(); }
  };
  viewport.addEventListener("pointerup", endPointer); viewport.addEventListener("pointercancel", endPointer);
  viewport.addEventListener("dblclick", e => { e.preventDefault(); zoomAt(state.scale < 2.5 ? state.scale * 1.75 : 1, e.clientX, e.clientY); });
  viewport.addEventListener("wheel", e => { e.preventDefault(); zoomAt(state.scale * Math.exp(-e.deltaY * 0.0015), e.clientX, e.clientY); }, { passive: false });

  document.getElementById("zoomIn")?.addEventListener("click", () => { const r=viewport.getBoundingClientRect(); zoomAt(state.scale*1.35,r.left+r.width/2,r.top+r.height/2); });
  document.getElementById("zoomOut")?.addEventListener("click", () => { const r=viewport.getBoundingClientRect(); zoomAt(state.scale/1.35,r.left+r.width/2,r.top+r.height/2); });
  document.getElementById("reset")?.addEventListener("click", () => { stopInertia(); Object.assign(state,{x:0,y:0,scale:1,velocityX:0,velocityY:0}); render(); window.dispatchEvent(new CustomEvent("acbf:map-reset")); });
  window.addEventListener("resize", render, { passive: true });
  window.ACBF_MAP = { reset: () => document.getElementById("reset")?.click(), getState: () => ({x:state.x,y:state.y,scale:state.scale}), zoomTo: zoomAt };
  render();
})();
