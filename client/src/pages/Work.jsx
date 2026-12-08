import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApi, useExplode, useJelly, prefersCalm } from '../hooks/motion.js';
import { profile, projects as fallback } from '../data/content.js';
import { Arrow } from '../components/Layout.jsx';

const FILTERS = [['all', 'All'], ['ai', 'AI products'], ['platform', 'Platforms'], ['web', 'Web and Web3']];
const KIND = { ai: 'AI product', platform: 'Platform', web: 'Web' };
const LOOKS = [['var(--accent)', 'var(--ink)'], ['var(--ink)', 'var(--paper)'], ['#1f5c3b', 'var(--paper)'], ['#f2c230', 'var(--ink)'], ['var(--card)', 'var(--ink)']];

function ProjectLink({ p, ...rest }) {
  if (!p.href) return <div {...rest} />;
  if (p.href.startsWith('/')) return <Link to={p.href} {...rest} />;
  return <a href={p.href} target="_blank" rel="noreferrer" {...rest} />;
}

export default function Work() {
  const titleRef = useRef(null);
  const previewRef = useRef(null);
  const projects = useApi('/api/projects', fallback);
  const [filter, setFilter] = useState('all');
  const [hover, setHover] = useState(null);
  useExplode(titleRef);
  useJelly();

  const shown = useMemo(() => projects.filter((p) => filter === 'all' || p.kind === filter), [projects, filter]);
  const h = hover != null ? projects[hover] : projects[0];
  const look = LOOKS[(hover ?? 0) % LOOKS.length];
  const canHover = typeof window !== 'undefined' && window.matchMedia('(hover: hover)').matches;

  const move = (e) => {
    const el = previewRef.current;
    if (el) el.style.transform = `translate(${e.clientX + 24}px, ${e.clientY - 105}px) rotate(${prefersCalm() ? 0 : -3}deg)`;
  };

  return (
    <>
      <section className="wrap" style={{ paddingTop: 'clamp(56px,8vw,104px)', paddingBottom: 40 }}>
        <div className="split" style={{ alignItems: 'flex-end', justifyContent: 'space-between' }}>
          <h1 ref={titleRef} className="big-title" aria-label="Work">
            {'Work'.split('').map((c, i) => <span key={i} data-ex aria-hidden="true">{c}</span>)}
            <span data-ex aria-hidden="true" style={{ color: 'var(--accent)' }}>.</span>
          </h1>
          <p className="lede" style={{ fontSize: 19, marginBottom: 12 }}>
            {projects.length} projects since 2021. AI products I built on my own, platforms I built at work, and sites
            for clients in India and abroad.
          </p>
        </div>
        <div className="filters" role="group" aria-label="Filter projects">
          {FILTERS.map(([id, label]) => (
            <button key={id} type="button" className="fchip" aria-pressed={filter === id} onClick={() => setFilter(id)}>
              {label} <span>{id === 'all' ? projects.length : projects.filter((p) => p.kind === id).length}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="wrap" aria-label="All projects" style={{ paddingBottom: 'clamp(80px,10vw,140px)' }}>
        <div className="pindex" data-jelly onPointerMove={move} onMouseLeave={() => setHover(null)}>
          {shown.map((p) => (
            <ProjectLink key={p.slug} p={p} className="prow" onMouseEnter={() => setHover(projects.indexOf(p))} onFocus={() => setHover(projects.indexOf(p))}>
              <span className="mono hide-sm">{p.where}</span>
              <span className="prow__name"><strong>{p.name}</strong><span>{p.line}</span></span>
              <span className="hide-sm" style={{ fontSize: 14, fontWeight: 600 }}>{KIND[p.kind]}</span>
              <span className="mono hide-sm">{p.stack.join(' · ')}</span>
              {p.href ? <Arrow size={28} /> : <span />}
            </ProjectLink>
          ))}
        </div>
      </section>

      <section className="dark">
        <div className="wrap section split" style={{ alignItems: 'flex-end', justifyContent: 'space-between' }}>
          <h2 style={{ fontSize: 'clamp(40px,6vw,84px)', lineHeight: 0.95, maxWidth: '11em' }}>Want the story behind these?</h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <Link to="/about" className="btn btn--accent">Read about me</Link>
            <a href={`mailto:${profile.email}`} className="btn btn--ghost-dark">Email me</a>
          </div>
        </div>
      </section>

      <div ref={previewRef} className={`preview${hover != null && canHover ? ' on' : ''}`} aria-hidden="true">
        <div className="preview__in" style={{ background: look[0], color: look[1] }}>
          <span className="mono" style={{ color: 'inherit', opacity: 0.75, fontSize: 12 }}>{h?.where}</span>
          <span className="preview__name">{h?.name}</span>
          <span style={{ fontSize: 14, lineHeight: 1.4, opacity: 0.9 }}>{h?.line}</span>
        </div>
      </div>
    </>
  );
}
