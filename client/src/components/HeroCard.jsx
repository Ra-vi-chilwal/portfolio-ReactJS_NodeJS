import { useRef } from 'react';
import { useExplode } from '../hooks/motion.js';

/** The PR Summary app screen. Its pieces fly in on load (exploded load). */
export default function HeroCard() {
  const ref = useRef(null);
  useExplode(ref);

  return (
    <div ref={ref} className="frame" role="img" aria-label="PR Summary summarising a pull request and flagging two risky changes">
      <div data-ex className="frame__bar">
        <span className="frame__title">acme/checkout · #482 Add retry to payment webhook</span>
        <span className="badge badge--ok">Summarised in 38s</span>
      </div>
      <div style={{ padding: '20px 22px 6px' }}>
        <p data-ex className="label">Summary</p>
        <p data-ex style={{ marginTop: 6, fontSize: 15, lineHeight: 1.5 }}>
          Adds exponential retry to the payment webhook and moves idempotency keys from memory into Redis, so restarts
          no longer lose them.
        </p>
        <p data-ex className="label" style={{ margin: '20px 0 8px' }}>Check these first</p>
        <div style={{ display: 'grid', gap: 8 }}>
          <div data-ex className="risk" style={{ background: '#fcebe5' }}>
            <b style={{ background: '#b83a13' }}>HIGH</b>
            <span>
              A failed key write still lets the retry run, which can charge twice.{' '}
              <span className="mono" style={{ fontSize: 12, color: '#7a2a10' }}>webhooks/pay.py:88</span>
            </span>
          </div>
          <div data-ex className="risk" style={{ background: '#f6f0da' }}>
            <b style={{ background: '#7a5a00' }}>MED</b>
            <span>
              A 24h key TTL drops refunds that settle late.{' '}
              <span className="mono" style={{ fontSize: 12, color: '#5c4400' }}>config/redis.py:12</span>
            </span>
          </div>
        </div>
      </div>
      <div data-ex className="diff">
        <div style={{ background: '#f2f4f0', color: '#5a635d' }}>@@ -84,6 +84,9 @@ def handle(event):</div>
        <div style={{ background: '#fdecea', color: '#8a1f12' }}>-    key = cache.get(event.id)</div>
        <div style={{ background: '#e3f4e8', color: '#145c33' }}>+    key = redis.get(f"idem:{'{event.id}'}")</div>
        <div style={{ background: '#e3f4e8', color: '#145c33' }}>+    for attempt in backoff(max_tries=5):</div>
        <div style={{ color: '#3f4842' }}>         charge(event, key)</div>
      </div>
    </div>
  );
}
