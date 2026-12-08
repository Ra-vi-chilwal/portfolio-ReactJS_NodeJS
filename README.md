# Ravindar Chilwal — Portfolio

A three-page portfolio (Home, Work, About) built with **React + Vite** on the front end and **Node.js + Express** on the back end.

Design rules came from three design-skill repos: [taste-skill](https://github.com/Leonxlnx/taste-skill) (show the real product, not stock), [impeccable](https://github.com/pbakaus/impeccable) (no kicker labels, no card grids, themed browser details) and [emilkowalski/skills](https://github.com/emilkowalski/skills) (custom ease-out curves, press feedback, motion budgets). It's tested with [Playwright](https://github.com/microsoft/playwright).

## Motion patterns

| Pattern | Where | File |
|---|---|---|
| Exploded load | Hero app card, big page titles | `client/src/hooks/motion.js` → `useExplode` |
| Jelly scroll | Project cards, Work index, timeline | `client/src/hooks/motion.js` → `useJelly` |
| Sprite gallery | "Frame by frame" reels of real screenshots (`client/public/shots/`) | `client/src/components/Reels.jsx` |
| Gravity | Tech stack pills (Matter.js, rotation locked, contained) | `client/src/components/GravityStack.jsx` |
| Chat widget | RAG assistant in an iframe | `client/src/components/ChatWidget.jsx` |
| Particle scatter | Dots gather into "LET'S TALK"; the cursor scatters them | `client/src/components/ParticleWord.jsx` |
| Cursor preview | Hover a project on /work | `client/src/pages/Work.jsx` |

Every effect switches off under `prefers-reduced-motion`.

## Run it

```bash
npm run install:all   # root, server and client
npm run dev           # API on :5000, site on http://localhost:5173
```

Production (one process: Express serves the built site and the API):

```bash
npm run build
npm start             # http://localhost:5000
```

## API

| Method | Path | What |
|---|---|---|
| GET | `/api/health` | `{ ok: true }` |
| GET | `/api/profile` | Name, links, résumé path |
| GET | `/api/projects?kind=ai\|platform\|web` | All projects |
| GET | `/api/experience` | Work history |
| GET | `/api/stack` | Tools for the gravity section |
| POST | `/api/contact` | `{ name, email, message }`, validated and rate-limited |

Contact messages are **emailed to you** once you set either `SMTP_USER` + `SMTP_PASS` (a Gmail App Password) or `RESEND_API_KEY` in `.env` or in your host's environment settings (see `.env.example`). Without one of those, messages are only appended to `server/data/messages.jsonl`, which most hosts wipe on every deploy. Set `CONTACT_WEBHOOK_URL` to forward each one to n8n, Slack or Discord (see `.env.example`).

**Edit content in one place:** `server/src/data/content.js`. The client imports the same file as a fallback, so the site still renders if the API is down.

## Tests

```bash
npx playwright install chromium
npm run test:e2e
```

Covers all three pages on desktop and a Pixel 7, the project filters, and contact-form validation. Screenshots go to `test-results/shots/`. To use an installed Chrome instead: `CHROME_PATH=/path/to/chrome npm run test:e2e`.

## Deploy

- **Render / Railway:** build `npm run install:all && npm run build`, start `npm start`.
- **Vercel (front end only):** root `client`, build `npm run build`, output `dist`. Host the API separately, or turn `server/src/index.js` into serverless functions.
