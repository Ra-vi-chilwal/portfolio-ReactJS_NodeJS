import { Link } from 'react-router-dom';
import HeroCard from '../components/HeroCard.jsx';
import Reels from '../components/Reels.jsx';
import GravityStack from '../components/GravityStack.jsx';
import ContactSection from '../components/ContactSection.jsx';
import { Arrow } from '../components/Layout.jsx';
import { useApi, useJelly } from '../hooks/motion.js';
import { profile, projects, stack as stackFallback } from '../data/content.js';

export default function Home() {
  useJelly();
  const stack = useApi('/api/stack', stackFallback);

  return (
    <>
      <section className="wrap split hero">
        <div>
          <p className="hero__status enter"><span className="dot" />Open to AI engineer and founding roles · Gurugram or remote</p>
          <h1 className="enter" style={{ animationDelay: '80ms' }}>
            I build AI products end to end, and keep them <em>standing</em> in production.
          </h1>
          <p className="hero__sub enter" style={{ animationDelay: '180ms' }}>
            Full-stack engineer with 5+ years across React, Node, Python and AWS. Lately that means RAG pipelines, agentic
            workflows and GitHub Apps that real teams use.
          </p>
          <div className="hero__cta enter" style={{ animationDelay: '260ms' }}>
            <Link to="/work" className="btn btn--accent">See the work <Arrow /></Link>
            <a href={profile.resume} download className="btn">Download résumé</a>
          </div>
        </div>
        <div><HeroCard /></div>
      </section>

      <section className="wrap section" aria-labelledby="work-h">
        <div className="head-row">
          <h2 id="work-h" className="h2">Selected work</h2>
          <p className="lede">Products I've shipped on my own, all live. Click through and try them.</p>
        </div>

        <div data-jelly>
          <article className="card feature dark">
            <div style={{ padding: 'clamp(28px,4vw,56px)', display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <h3 style={{ fontSize: 36 }}>PR Summary</h3><span className="badge badge--live">Live</span>
              </div>
              <p style={{ color: '#c4cbc5', maxWidth: '32em' }}>
                Open a pull request and a GitHub App reads the diff, then posts a short summary and the risky lines a
                reviewer should look at first. Works on private repos.
              </p>
              <p className="mono" style={{ color: '#9ba59e' }}>FastAPI · React + Vite · GitHub App · Vercel</p>
              <div style={{ marginTop: 'auto', display: 'flex', flexWrap: 'wrap', gap: 12, paddingTop: 12 }}>
                <a href="https://github.com/Ra-vi-chilwal/pr-summary" target="_blank" rel="noreferrer" className="btn btn--accent btn--sm">See it on GitHub</a>
                <Link to="/work" className="btn btn--ghost-dark btn--sm">All projects</Link>
              </div>
            </div>
            <div style={{ background: 'var(--ink-2)', padding: 'clamp(24px,3vw,44px)', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 14 }}>
              <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                <span style={{ flex: 'none', width: 32, height: 32, borderRadius: '50%', background: 'var(--accent)' }} />
                <div style={{ flex: 1, minWidth: 0, background: 'var(--ink-3)', border: '1px solid var(--ink-line)', borderRadius: 12 }}>
                  <div style={{ padding: '10px 16px', borderBottom: '1px solid var(--ink-line)', fontSize: 13, color: '#9ba59e' }}>
                    <strong style={{ color: 'var(--paper)' }}>pr-summary</strong> bot commented just now
                  </div>
                  <div style={{ padding: 16, fontSize: 14, color: '#d6dcd7' }}>
                    Refactors session handling into one middleware and removes three duplicated token checks.
                    <div className="chips mono" style={{ marginTop: 12, fontSize: 12, color: '#d6dcd7' }}>
                      <span style={{ padding: '3px 8px', borderRadius: 6, background: '#2e3832' }}>6 files</span>
                      <span style={{ padding: '3px 8px', borderRadius: 6, background: '#2e3832' }}>+142 −97</span>
                      <span style={{ padding: '3px 8px', borderRadius: 6, background: '#4a2416', color: '#ffb59c' }}>1 risk</span>
                    </div>
                  </div>
                </div>
              </div>
              <div style={{ marginLeft: 44, padding: '12px 16px', borderRadius: 10, background: 'var(--ink-3)', border: '1px solid var(--ink-line)', fontSize: 13, color: '#c4cbc5' }}>
                Risk · refresh tokens are no longer rotated on logout <span className="mono" style={{ color: '#ffb59c' }}>auth/mw.ts:41</span>
              </div>
            </div>
          </article>
        </div>

        <div className="split" data-jelly style={{ marginTop: 24, gap: 24 }}>
          <article className="card card--light">
            <h3>TailorCV</h3>
            <p style={{ color: 'var(--muted)' }}>Paste a job description and upload a résumé. It scores the match, lists missing keywords and writes an ATS-friendly version for that one company.</p>
            <div style={{ background: 'var(--paper)', borderRadius: 14, padding: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontSize: 14, fontWeight: 600 }}>
                <span>Match with JD</span><span style={{ font: '800 32px var(--display)' }}>72%</span>
              </div>
              <div className="meter"><i /><b /></div>
              <p style={{ marginTop: 10, fontSize: 13, color: 'var(--muted)' }}>Below the 60% line it says “résumé too weak” instead of padding it.</p>
              <div className="chips" style={{ marginTop: 14 }}>
                <span className="chip-dashed">+ Kubernetes</span><span className="chip-dashed">+ gRPC</span><span className="chip-dashed">+ Terraform</span>
              </div>
            </div>
            <p className="mono">React · Python · LangChain · LangGraph · Render</p>
            <div style={{ marginTop: 'auto', display: 'flex', gap: 20, fontWeight: 600, fontSize: 15 }}>
              <a href="https://resume-builder-fjdz.onrender.com" target="_blank" rel="noreferrer" className="ul">Open TailorCV</a>
              <a href="https://github.com/Ra-vi-chilwal/TailorCV" target="_blank" rel="noreferrer" className="ul">Source</a>
            </div>
          </article>
          <article className="card card--light">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <h3>Whiteboard Hour</h3><span className="badge badge--live">Live</span>
            </div>
            <p style={{ color: 'var(--muted)' }}>A mock-interview coach for system design. It asks, scores the answer and pushes back with a follow-up, grounded in 212 Uber, Netflix, Stripe and Discord engineering-blog articles.</p>
            <div className="dark" style={{ borderRadius: 14, padding: 20, display: 'grid', gap: 12, fontSize: 14, lineHeight: 1.5 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span className="wave" aria-hidden="true">{[0, 1, 2, 3, 4].map((i) => <i key={i} style={{ animationDelay: `${i * 0.15}s` }} />)}</span>
                <span style={{ fontSize: 13, color: '#9ba59e' }}>Coach is speaking</span>
              </div>
              <p><strong style={{ color: '#ffb59c' }}>Coach</strong> Two workers grab the same ticket at the same moment. How do you stop the double booking?</p>
              <p style={{ color: '#c4cbc5' }}><strong style={{ color: 'var(--paper)' }}>You</strong> Make the claim atomic, a conditional update on status…</p>
            </div>
            <p className="mono">React · TypeScript · FastAPI · RAG · Langfuse · Postgres</p>
            <div style={{ marginTop: 'auto', display: 'flex', gap: 20, fontWeight: 600, fontSize: 15 }}>
              <a href="https://white-hours-app.vercel.app/" target="_blank" rel="noreferrer" className="ul">Open Whiteboard Hour</a>
              <a href="https://github.com/Ra-vi-chilwal/whiteHours" target="_blank" rel="noreferrer" className="ul">Source</a>
            </div>
          </article>
        </div>

        <div className="rows">
          <a href="https://app.360datacraft.com/" target="_blank" rel="noreferrer" className="row">
            <span className="row__name">360DataCraft</span>
            <span className="row__line">Archives old Salesforce data to S3 and keeps it queryable through Athena and Glue, cutting Salesforce storage costs.</span>
            <span className="mono hide-sm">Salesforce · AWS</span>
          </a>
          <a href={profile.assistant} target="_blank" rel="noreferrer" className="row">
            <span className="row__name">Personal Assistant</span>
            <span className="row__line">My résumé as a RAG chatbot that answers recruiters. Try it with the Ask my AI button.</span>
            <span className="mono hide-sm">RAG · Render</span>
          </a>
          <a href="https://dkt-lc.vitalicglobal.com/" target="_blank" rel="noreferrer" className="row">
            <span className="row__name">Pharma CRM</span>
            <span className="row__line">A CRM for DDReg Pharma and its international clients. Every screen hand-built in React and Material UI.</span>
            <span className="mono hide-sm">React · MUI</span>
          </a>
          <a href="https://starstake.netlify.app/#/GetBucks" target="_blank" rel="noreferrer" className="row">
            <span className="row__name">StarStake</span>
            <span className="row__line">A marketplace for NFT collectibles, GetBucks flow included.</span>
            <span className="mono hide-sm">Web3 · React</span>
          </a>
          <Link to="/work" className="row">
            <span className="row__name">Business Insights Chatbot</span>
            <span className="row__line">Plain-English analytics for each client, answered by a RAG pipeline.</span>
            <span className="mono hide-sm">LangChain · pgvector</span>
          </Link>
          <Link to="/work" className="btn btn--ink" style={{ marginTop: 32 }}>See all {projects.length} projects <Arrow /></Link>
        </div>
      </section>

      <Reels />
      <GravityStack stack={stack} />
      <ContactSection />
    </>
  );
}
