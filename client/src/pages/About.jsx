import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { useApi, useExplode, useJelly } from '../hooks/motion.js';
import { profile, experience as fallback } from '../data/content.js';

const NOTE = [
  ['Symptom', 'The same post and media went up twice on a business profile when traffic peaked.'],
  ['Cause', 'Duplicates were checked in memory. Every instance had its own memory, so none of them saw what the others were doing.'],
  ['Fix', 'A compound unique MongoDB index on (businessId, idempotencyKey), a Bull queue on Redis for the uploads, and a 202 Accepted reply so the API never waits on them.'],
  ['Lesson', 'Let the database refuse duplicates. Memory is per process; a unique index holds across every instance.'],
];

export default function About() {
  const titleRef = useRef(null);
  const experience = useApi('/api/experience', fallback);
  useExplode(titleRef);
  useJelly();

  return (
    <>
      <section className="wrap" style={{ paddingTop: 'clamp(56px,8vw,104px)', paddingBottom: 'var(--section)' }}>
        <h1 ref={titleRef} className="big-title" aria-label="About">
          {'About'.split('').map((c, i) => <span key={i} data-ex aria-hidden="true">{c}</span>)}
          <span data-ex aria-hidden="true" style={{ color: 'var(--accent)' }}>.</span>
        </h1>
        <div className="split" style={{ marginTop: 'clamp(40px,6vw,80px)' }}>
          <p className="intro" style={{ flexGrow: 1.6 }}>
            I'm Ravindar, a full-stack engineer in Gurugram. I started on the front end in 2021, moved into Node and
            MongoDB, led a small team, and for the last two years I've been building with LLMs: RAG, agents and the
            queues and indexes that keep them honest under load.
          </p>
          <dl className="facts" style={{ margin: 0 }}>
            <div><dt>Experience</dt><dd>5+ years, 5 companies</dd></div>
            <div><dt>Based in</dt><dd>{profile.location}</dd></div>
            <div><dt>Education</dt><dd>B.Tech, Computer Science<br /><span style={{ fontWeight: 400, color: 'var(--muted)' }}>Uttarakhand Technical University, 2016–2020</span></dd></div>
            <div><dt>Learning now</dt><dd>AWS Glue, Athena, EMR, DynamoDB</dd></div>
            <div><dt>Available</dt><dd>Right away</dd></div>
          </dl>
        </div>
      </section>

      <section className="wrap section split" aria-labelledby="note-h">
        <div>
          <h2 id="note-h" className="h2">Field note: the job that ran twice</h2>
          <p className="lede" style={{ marginTop: 24 }}>
            At Adglobal360 I worked on a platform that automates and reports on Google Business Profiles for brands with
            many locations. It ran on several instances and cores, and under real traffic two of them would take the same
            post and its media at the same moment.
          </p>
        </div>
        <div style={{ borderTop: '2px solid var(--ink)', flexGrow: 1.3 }}>
          {NOTE.map(([k, v]) => (
            <div key={k} className="note-row"><b>{k}</b><span style={{ color: 'var(--muted)' }}>{v}</span></div>
          ))}
        </div>
      </section>

      <section className="dark" aria-labelledby="exp-h">
        <div className="wrap section">
          <h2 id="exp-h" className="h2" style={{ marginBottom: 48 }}>Where I've worked</h2>
          <div data-jelly style={{ borderTop: '1px solid var(--ink-line)' }}>
            {experience.map((j) => (
              <div key={j.company} className="job">
                <time>{j.from} — {j.to}</time>
                <div style={{ flex: '1 1 420px' }}>
                  <h3>{j.role}</h3>
                  <p>{j.company} · {j.note}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap section">
        <div className="cta-band">
          <h2 style={{ fontSize: 'clamp(40px,6vw,84px)', lineHeight: 0.95, maxWidth: '11em' }}>Seen enough? Let's talk.</h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <a href={`mailto:${profile.email}`} className="btn btn--ink">Email me</a>
            <a href={profile.resume} download className="btn">Download résumé</a>
            <Link to="/work" className="btn">See the work</Link>
          </div>
        </div>
      </section>
    </>
  );
}
