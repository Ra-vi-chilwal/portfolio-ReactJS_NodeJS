/**
 * Sprite gallery: each reel is a strip of real screenshots from the live
 * product. Hover or tab onto one and it steps through the frames; on touch
 * screens it plays on its own. Single-frame reels just sit still.
 */
const REELS = [
  {
    name: 'Whiteboard Hour', tag: 'React · TypeScript · FastAPI · RAG', href: 'https://white-hours-app.vercel.app/',
    frames: [
      ['whiteboard-1', 'Stripe: design the rate limiter'],
      ['whiteboard-2', 'Real questions, real follow-ups'],
      ['whiteboard-3', 'Discord: trillions of messages'],
      ['whiteboard-4', 'Every question cites its source'],
    ],
  },
  {
    name: 'TailorCV', tag: 'React · FastAPI · LangGraph', href: 'https://resume-builder-fjdz.onrender.com',
    frames: [
      ['tailorcv-1', 'Will this résumé get shortlisted?'],
      ['tailorcv-2', 'Why good candidates get filtered'],
      ['tailorcv-3', 'Ten steps, only three use AI'],
      ['tailorcv-4', 'Upload, get a match report'],
    ],
  },
  {
    name: 'Personal Assistant', tag: 'RAG · FastAPI · Render', href: 'https://personal-assistant-s9yz.onrender.com/',
    frames: [
      ['assistant-1', 'A portfolio with a brain'],
      ['assistant-3', 'Ask it anything'],
      ['assistant-4', 'It answers from my résumé'],
      ['assistant-2', 'Skills, straight from the source'],
    ],
  },
  {
    name: 'LC Vitalic · Pharma CRM', tag: 'React · Material UI · Node.js · MongoDB', href: 'https://dkt-lc.vitalicglobal.com/',
    blurb: 'The CRM I built at DDReg Pharma for regulatory work with international clients. No AI here: every screen is hand-built in React and Material UI.',
    frames: [['ddreg-1', 'Sign-in for DDReg Pharma staff']],
  },
  {
    name: '360DataCraft', tag: 'Salesforce · n8n · S3 · Glue · Athena', href: 'https://app.360datacraft.com/', wide: true,
    blurb: 'Salesforce charges a lot to keep old records. 360DataCraft signs in with Salesforce, archives and backs up that data to S3, and keeps it searchable through Glue and Athena, so teams stop paying Salesforce storage for history.',
    frames: [['360datacraft-1', 'Sign in with Salesforce']],
  },
];

function Reel({ r }) {
  const n = r.frames.length;
  return (
    <a href={r.href} className={`reel${r.wide ? ' reel--wide' : ''}`} target="_blank" rel="noreferrer">
      <div className="reel__win">
        <div className="reel__bar" aria-hidden="true"><i /><i /><i /><span>{r.href.replace(/^https?:\/\//, '').replace(/\/$/, '')}</span></div>
        <div className="reel__view">
          <div className={`reel__strip${n > 1 ? ' is-anim' : ''}`} style={{ width: `${n * 100}%`, '--n': n }}>
            {r.frames.map(([img, label], i) => (
              <figure key={img} className="fr" style={{ flexBasis: `${100 / n}%` }}>
                <img src={`/shots/${img}.webp`} alt={`${r.name}: ${label}`} loading="lazy" decoding="async" width="1280" height="800" />
                <figcaption>
                  {n > 1 && <span className="fr__n">0{i + 1} / 0{n}</span>}
                  <span className="fr__l">{label}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
      <div className="reel__meta">
        <div>
          <p className="reel__name">{r.name}</p>
          <p className="mono reel__tag">{r.tag}</p>
          {r.blurb && <p className="reel__blurb">{r.blurb}</p>}
        </div>
        <span className="reel__open">Open live ↗</span>
      </div>
    </a>
  );
}

export default function Reels() {
  return (
    <section className="reels section" aria-labelledby="reels-h">
      <div className="wrap head-row">
        <h2 id="reels-h" className="h2">Frame by frame</h2>
        <p className="lede">
          Real screenshots from the live products. Hover one and it steps through the frames.
        </p>
      </div>
      <div className="wrap reels__grid" data-jelly>
        {REELS.map((r) => <Reel key={r.name} r={r} />)}
      </div>
    </section>
  );
}
