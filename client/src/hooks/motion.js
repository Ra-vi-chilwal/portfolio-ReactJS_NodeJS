import { useEffect, useState } from 'react';

export const prefersCalm = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Exploded load: every [data-ex] element inside `ref` starts scattered
 * (random offset, spin and scale) and flies back into place, staggered.
 */
export function useExplode(ref, deps = []) {
  useEffect(() => {
    const root = ref.current;
    if (!root || prefersCalm()) return;
    const els = Array.from(root.querySelectorAll('[data-ex]'));
    els.forEach((el) => {
      const a = Math.random() * Math.PI * 2;
      const d = 220 + Math.random() * 340;
      el.style.transition = 'none';
      el.style.opacity = '0';
      el.style.transform = `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d}px) rotate(${(Math.random() - 0.5) * 100}deg) scale(.6)`;
    });
    root.getBoundingClientRect(); // commit the scattered state
    const raf = requestAnimationFrame(() =>
      els.forEach((el, i) => {
        const delay = 120 + i * 60;
        el.style.transition = `transform 1300ms cubic-bezier(.23,1,.32,1) ${delay}ms, opacity 420ms ease ${delay}ms`;
        el.style.opacity = '1';
        el.style.transform = 'none';
      }),
    );
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/**
 * Jelly scroll: elements marked [data-jelly] skew with scroll velocity
 * and spring back when scrolling stops. One rAF loop for the whole page.
 */
export function useJelly() {
  useEffect(() => {
    if (prefersCalm()) return;
    let last = window.scrollY;
    let skew = 0;
    let shown = 0;
    let raf;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const y = window.scrollY;
      const v = y - last;
      last = y;
      skew += (Math.max(-7, Math.min(7, v * 0.22)) - skew) * 0.14;
      const k = Math.abs(skew) < 0.02 ? 0 : skew;
      if (k === shown) return;
      shown = k;
      document.querySelectorAll('[data-jelly]').forEach((el, i) => {
        const s = k * (1 + i * 0.12);
        el.style.transform = s ? `skewY(${s.toFixed(2)}deg) scaleY(${(1 + Math.abs(s) * 0.006).toFixed(4)})` : '';
        el.style.transformOrigin = `50% ${s > 0 ? '0%' : '100%'}`;
      });
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, []);
}

/** Fetch JSON from the API, falling back to bundled data if the API is down. */
export function useApi(path, fallback) {
  const [data, setData] = useState(fallback);
  useEffect(() => {
    let alive = true;
    fetch(path)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d) => alive && setData(d))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [path]);
  return data;
}
