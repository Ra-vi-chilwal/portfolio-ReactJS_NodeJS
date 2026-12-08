import { useCallback, useEffect, useRef, useState } from 'react';
import Matter from 'matter-js';
import { prefersCalm } from '../hooks/motion.js';

/**
 * Gravity: tech-stack pills start in a tidy wrap layout, then drop and stack
 * on the floor of the box when it scrolls into view. Drag and throw them.
 *
 * Kept neat and contained:
 *  - rotation is locked, so pills land flat and stack like bricks
 *  - four walls (ceiling included) plus a clamp keep every pill in the box
 *  - the box grows to fit the pile, so narrow screens never overflow
 *  - extra solver iterations stop pills sinking into each other
 *  - the loop sleeps when the pile settles and pauses off screen
 */
const PAD = 16;

export default function GravityStack({ stack }) {
  const box = useRef(null);
  const sim = useRef(null);
  const [live, setLive] = useState(false);

  const stop = useCallback(() => {
    const s = sim.current;
    if (!s) return;
    cancelAnimationFrame(s.raf);
    s.io.disconnect();
    s.el.removeEventListener('pointerdown', s.wake);
    const m = s.mouse;
    [['mousemove', m.mousemove], ['mousedown', m.mousedown], ['mouseup', m.mouseup],
      ['touchmove', m.mousemove], ['touchstart', m.mousedown], ['touchend', m.mouseup]]
      .forEach(([type, fn]) => m.element.removeEventListener(type, fn));
    Matter.Engine.clear(s.engine);
    sim.current = null;
  }, []);

  const drop = useCallback(() => {
    const el = box.current;
    if (!el) return;
    stop();
    el.classList.remove('is-live');
    el.style.height = '';
    const pills = Array.from(el.querySelectorAll('.pill'));
    pills.forEach((p) => (p.style.transform = ''));

    // Measure the wrap layout, then size the box so the settled pile fits.
    const b = el.getBoundingClientRect();
    const rects = pills.map((p) => {
      const r = p.getBoundingClientRect();
      return { x: r.left - b.left, y: r.top - b.top, w: r.width, h: r.height };
    });
    const W = el.clientWidth;
    const area = rects.reduce((sum, r) => sum + (r.w + 6) * (r.h + 2), 0);
    const layoutBottom = Math.max(...rects.map((r) => r.y + r.h)) + PAD;
    const H = Math.ceil(Math.max(360, layoutBottom, (area / (W - PAD * 2)) * 1.3 + 80));
    el.style.height = `${H}px`;

    const { Engine, Bodies, Body, Composite, Mouse, MouseConstraint, Sleeping } = Matter;
    const engine = Engine.create({ gravity: { y: 1 }, enableSleeping: true, positionIterations: 14, velocityIterations: 10 });
    const wall = { isStatic: true, friction: 0.4 };
    const T = 200;
    Composite.add(engine.world, [
      Bodies.rectangle(W / 2, H + T / 2, W + T * 2, T, wall), // floor
      Bodies.rectangle(W / 2, -T / 2, W + T * 2, T, wall), // ceiling
      Bodies.rectangle(-T / 2, H / 2, T, H * 2, wall), // left
      Bodies.rectangle(W + T / 2, H / 2, T, H * 2, wall), // right
    ]);

    const items = pills.map((p, i) => {
      const r = rects[i];
      const body = Bodies.rectangle(r.x + r.w / 2, r.y + r.h / 2, r.w, r.h, {
        chamfer: { radius: r.h / 2 - 1 },
        restitution: 0.15, friction: 0.5, frictionStatic: 0.8, frictionAir: 0.02, slop: 0.01,
        inertia: Infinity, // no spinning: pills stay level
      });
      return { p, body, w: r.w, h: r.h, lx: NaN, ly: NaN };
    });
    Composite.add(engine.world, items.map((it) => it.body));

    const mouse = Mouse.create(el);
    // Let the page keep scrolling over the box.
    el.removeEventListener('mousewheel', mouse.mousewheel);
    el.removeEventListener('DOMMouseScroll', mouse.mousewheel);
    el.removeEventListener('wheel', mouse.mousewheel);
    if (window.matchMedia('(pointer: coarse)').matches) {
      el.removeEventListener('touchmove', mouse.mousemove);
      el.removeEventListener('touchstart', mouse.mousedown);
      el.removeEventListener('touchend', mouse.mouseup);
    }
    const grab = MouseConstraint.create(engine, { mouse, constraint: { stiffness: 0.15, damping: 0.1, render: { visible: false } } });
    Composite.add(engine.world, grab);

    el.classList.add('is-live');
    const s = { engine, mouse, el, raf: 0, visible: true, io: null, wake: null };

    const tick = () => {
      s.raf = 0;
      Engine.update(engine, 1000 / 60);
      let awake = false;
      for (const it of items) {
        const bd = it.body;
        // Hard clamp: nothing can tunnel out, even after a hard throw.
        const cx = Math.min(W - it.w / 2, Math.max(it.w / 2, bd.position.x));
        const cy = Math.min(H - it.h / 2, Math.max(it.h / 2, bd.position.y));
        if (cx !== bd.position.x || cy !== bd.position.y) Body.setPosition(bd, { x: cx, y: cy });
        if (!bd.isSleeping) awake = true;
        const x = Math.round((cx - it.w / 2) * 2) / 2;
        const y = Math.round((cy - it.h / 2) * 2) / 2;
        if (x !== it.lx || y !== it.ly) {
          it.p.style.transform = `translate3d(${x}px, ${y}px, 0)`;
          it.lx = x; it.ly = y;
        }
      }
      if (s.visible && (awake || grab.body)) s.raf = requestAnimationFrame(tick);
    };
    const wake = () => {
      if (!s.visible || s.raf) return;
      items.forEach((it) => Sleeping.set(it.body, false));
      s.raf = requestAnimationFrame(tick);
    };
    s.wake = wake;
    el.addEventListener('pointerdown', wake);
    s.io = new IntersectionObserver(([e]) => {
      s.visible = e.isIntersecting;
      if (s.visible) wake();
    });
    s.io.observe(el);

    s.raf = requestAnimationFrame(tick);
    sim.current = s;
    setLive(true);
  }, [stop]);

  useEffect(() => {
    const el = box.current;
    if (!el || prefersCalm()) return;
    let started = false;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !started) {
        started = true;
        (document.fonts?.ready ?? Promise.resolve()).then(drop);
      }
    }, { threshold: 0.5 });
    io.observe(el);

    // Re-drop on width changes so the walls match the new box.
    let w = el.clientWidth, t;
    const onResize = () => {
      clearTimeout(t);
      t = setTimeout(() => {
        if (sim.current && Math.abs(el.clientWidth - w) > 20) { w = el.clientWidth; drop(); }
      }, 250);
    };
    window.addEventListener('resize', onResize);
    return () => {
      io.disconnect();
      clearTimeout(t);
      window.removeEventListener('resize', onResize);
      stop();
    };
  }, [drop, stop]);

  return (
    <section id="stack" className="wrap section" aria-labelledby="stack-h">
      <div className="head-row" style={{ marginBottom: 40 }}>
        <h2 id="stack-h" className="h2">Tools I reach for</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
          <p className="lede">The AI ones are orange. Grab any and throw it.</p>
          <button type="button" className="btn btn--sm" onClick={drop}>
            {live ? 'Drop it again' : 'Drop the stack'}
          </button>
        </div>
      </div>
      <div ref={box} className="gbox">
        {stack.ai.map((t) => <span key={t} className="pill pill--ai">{t}</span>)}
        {stack.other.map((t, i) => (
          <span key={t} className={`pill${i % 3 === 0 ? ' pill--ink' : ''}`}>{t}</span>
        ))}
      </div>
    </section>
  );
}
