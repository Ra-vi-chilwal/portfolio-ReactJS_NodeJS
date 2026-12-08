import { useEffect, useRef } from 'react';
import { prefersCalm } from '../hooks/motion.js';

/**
 * Particle scatter: dots start scattered across the canvas and gather into
 * the word when it scrolls into view. The pointer pushes them away; they
 * spring back. One canvas, plain fillRect, and the loop stops whenever the
 * dots are settled or the canvas is off screen.
 */
export default function ParticleWord({ text = "LET'S TALK", color = '#111613', accent = '#fbfcfa' }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    const calm = prefersCalm();
    let W = 0, H = 0, dpr = 1, size = 2, pts = [], raf = 0, visible = false, gather = 0, gatherAt = 0;
    const mouse = { x: -1e4, y: -1e4, on: false };

    let dead = false;
    const build = () => {
      // Skip when unmounted or not laid out yet (e.g. mid route change).
      if (dead || canvas.clientWidth < 2 || canvas.clientHeight < 2) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);

      // Rasterise the word offscreen and sample its pixels on a grid.
      const off = document.createElement('canvas');
      off.width = W; off.height = H;
      const o = off.getContext('2d');
      const family = getComputedStyle(document.documentElement).getPropertyValue('--display') || 'system-ui';
      let fs = H * 0.82;
      o.font = `800 ${fs}px ${family}`;
      const tw = o.measureText(text).width;
      if (tw > W * 0.96) fs *= (W * 0.96) / tw;
      o.font = `800 ${fs}px ${family}`;
      o.textAlign = 'center';
      o.textBaseline = 'middle';
      o.fillText(text, W / 2, H / 2 + fs * 0.04);
      const data = o.getImageData(0, 0, W, H).data;

      const gap = Math.max(4, Math.round(W / 260));
      size = Math.max(2, gap - 1.5);
      const prev = pts;
      pts = [];
      for (let y = 0; y < H; y += gap) {
        for (let x = 0; x < W; x += gap) {
          if (data[(y * W + x) * 4 + 3] > 128) {
            const old = prev[pts.length];
            pts.push({
              hx: x, hy: y, // home, inside the letter
              sx: Math.random() * W, sy: Math.random() * H, // scattered spot
              x: old ? old.x : Math.random() * W, y: old ? old.y : Math.random() * H,
              vx: 0, vy: 0,
              d: Math.random() * 0.35, // per-dot delay so they arrive in a wave
              a: Math.random() < 0.08,
            });
          }
        }
      }
      if (calm) pts.forEach((p) => { p.x = p.hx; p.y = p.hy; });
      draw();
    };

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = color;
      for (const p of pts) if (!p.a) ctx.fillRect(p.x, p.y, size, size);
      ctx.fillStyle = accent;
      for (const p of pts) if (p.a) ctx.fillRect(p.x, p.y, size, size);
    };

    const step = (now) => {
      raf = 0;
      if (gatherAt) gather = Math.min(1, (now - gatherAt) / 1400);
      const R = Math.max(70, W * 0.07), R2 = R * R;
      let moving = gather < 1;
      for (const p of pts) {
        const t = Math.max(0, Math.min(1, (gather - p.d) / (1 - p.d)));
        const e = 1 - (1 - t) ** 3;
        const tx = p.sx + (p.hx - p.sx) * e;
        const ty = p.sy + (p.hy - p.sy) * e;
        p.vx += (tx - p.x) * 0.07;
        p.vy += (ty - p.y) * 0.07;
        if (mouse.on) {
          const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
          if (d2 < R2 && d2 > 0.01) {
            const f = (1 - d2 / R2) * 5 / Math.sqrt(d2);
            p.vx += dx * f; p.vy += dy * f;
          }
        }
        p.vx *= 0.8; p.vy *= 0.8;
        p.x += p.vx; p.y += p.vy;
        if (!moving && (Math.abs(p.vx) > 0.05 || Math.abs(p.vy) > 0.05)) moving = true;
      }
      draw();
      if (visible && (moving || mouse.on)) raf = requestAnimationFrame(step);
    };
    const kick = () => { if (!calm && visible && !raf) raf = requestAnimationFrame(step); };

    const onMove = (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; mouse.on = true;
      kick();
    };
    const onLeave = () => { mouse.on = false; mouse.x = mouse.y = -1e4; kick(); };

    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      if (visible && !gatherAt) gatherAt = performance.now();
      if (visible) kick();
    }, { threshold: 0.35 });

    let ro;
    (document.fonts?.ready ?? Promise.resolve()).then(() => {
      if (dead) return;
      build();
      io.observe(canvas);
      let lastW = W;
      ro = new ResizeObserver(() => { if (canvas.clientWidth > 1 && Math.abs(canvas.clientWidth - lastW) > 4) { lastW = canvas.clientWidth; build(); kick(); } });
      ro.observe(canvas);
    });
    if (!calm) {
      canvas.addEventListener('pointermove', onMove);
      canvas.addEventListener('pointerleave', onLeave);
    }
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro?.disconnect();
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
    };
  }, [text, color, accent]);

  return <canvas ref={ref} className="pword" role="img" aria-label={text} />;
}
