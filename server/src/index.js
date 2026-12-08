import express from 'express';
import cors from 'cors';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { profile, projects, experience, stack } from './data/content.js';
import { mailConfigured, sendContactEmail } from './mailer.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// Load .env from the project root (falls back to server/.env).
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config();
const PORT = Number(process.env.PORT) || 5000;
const DATA_DIR = path.resolve(__dirname, '../data');
const INBOX = path.join(DATA_DIR, 'messages.jsonl');
const CLIENT_DIST = path.resolve(__dirname, '../../client/dist');

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '20kb' }));
app.use(cors({ origin: process.env.CORS_ORIGIN?.split(',') ?? true }));

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.get('/api/profile', (_req, res) => res.json(profile));
app.get('/api/experience', (_req, res) => res.json(experience));
app.get('/api/stack', (_req, res) => res.json(stack));
app.get('/api/projects', (req, res) => {
  const { kind } = req.query;
  res.json(kind ? projects.filter((p) => p.kind === kind) : projects);
});

// --- Contact form -------------------------------------------------------
// Tiny in-memory rate limit: 5 messages per IP per 10 minutes.
const hits = new Map();
function limited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60 * 1000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 5;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

app.post('/api/contact', async (req, res) => {
  const { name = '', email = '', message = '', company = '' } = req.body ?? {};
  // `company` is a honeypot field hidden from people; bots fill it in.
  if (company) return res.status(202).json({ ok: true });

  const errors = {};
  if (String(name).trim().length < 2) errors.name = 'Add your name.';
  if (!EMAIL.test(String(email).trim())) errors.email = 'That email address looks incomplete.';
  if (String(message).trim().length < 10) errors.message = 'Write at least a sentence so I know how to help.';
  if (String(message).length > 4000) errors.message = 'Keep it under 4,000 characters.';
  if (Object.keys(errors).length) return res.status(400).json({ ok: false, errors });

  if (limited(req.ip)) {
    return res.status(429).json({ ok: false, errors: { form: 'Too many messages. Try again in a few minutes.' } });
  }

  const entry = {
    at: new Date().toISOString(),
    name: String(name).trim(),
    email: String(email).trim(),
    message: String(message).trim(),
  };

  // Email is the real delivery. The file and webhook are backups: the file is
  // wiped on every redeploy on hosts like Render, so don't rely on it.
  let emailed = false;
  if (mailConfigured()) {
    try {
      await sendContactEmail(entry, profile.email);
      emailed = true;
    } catch (err) {
      console.error('Contact email failed:', err.message);
      return res.status(502).json({ ok: false, errors: { form: `Could not send right now. Email me at ${profile.email} instead.` } });
    }
  } else {
    console.warn('Contact email is not configured (set SMTP_USER + SMTP_PASS or RESEND_API_KEY). Message saved to disk only.');
  }

  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.appendFile(INBOX, JSON.stringify(entry) + '\n');
    // Optional: forward to n8n, Slack or Discord.
    if (process.env.CONTACT_WEBHOOK_URL) {
      await fetch(process.env.CONTACT_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(entry),
      }).catch((err) => console.warn('Webhook failed:', err.message));
    }
    res.status(201).json({ ok: true });
  } catch (err) {
    console.error(err);
    if (emailed) return res.status(201).json({ ok: true });
    res.status(500).json({ ok: false, errors: { form: 'Could not save your message. Email me instead.' } });
  }
});

// --- AI assistant -------------------------------------------------------
// Proxies questions to the RAG assistant (a separate FastAPI app) so the
// browser never needs CORS on that service. 20 questions per IP per 10 min.
const ASSISTANT_URL = (process.env.ASSISTANT_API_URL || 'https://personal-assistant-s9yz.onrender.com').replace(/\/$/, '');
const chatHits = new Map();

// Free Render instances sleep; ping the assistant so the first answer is quicker.
app.post('/api/chat/warm', (_req, res) => {
  fetch(`${ASSISTANT_URL}/health`, { signal: AbortSignal.timeout(60_000) }).catch(() => {});
  res.status(202).json({ ok: true });
});

app.post('/api/chat', async (req, res) => {
  const question = String(req.body?.question ?? '').trim();
  const history = Array.isArray(req.body?.history) ? req.body.history.slice(-10) : [];
  if (!question) return res.status(400).json({ error: 'Ask a question first.' });
  if (question.length > 500) return res.status(400).json({ error: 'Keep the question under 500 characters.' });

  const now = Date.now();
  const recent = (chatHits.get(req.ip) ?? []).filter((t) => now - t < 10 * 60 * 1000);
  recent.push(now);
  chatHits.set(req.ip, recent);
  if (recent.length > 20) return res.status(429).json({ error: 'That is a lot of questions. Try again in a few minutes.' });

  const clean = history
    .filter((m) => (m?.role === 'user' || m?.role === 'assistant') && typeof m.content === 'string')
    .map((m) => ({ role: m.role, content: m.content.slice(0, 4000) }));

  try {
    const r = await fetch(`${ASSISTANT_URL}/chat`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ question, history: clean }),
      signal: AbortSignal.timeout(90_000),
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok || typeof data.answer !== 'string') {
      return res.status(r.status === 429 ? 429 : 502).json({ error: data.detail || 'The assistant had a problem. Try again in a moment.' });
    }
    res.json({ answer: data.answer });
  } catch (err) {
    console.warn('Assistant proxy failed:', err.message);
    res.status(504).json({ error: 'The assistant is still waking up. Try again in a few seconds.' });
  }
});

// --- Serve the built React app in production ----------------------------
app.use(express.static(CLIENT_DIST));
app.get(/^\/(?!api\/).*/, (_req, res, next) => {
  res.sendFile(path.join(CLIENT_DIST, 'index.html'), (err) => err && next());
});

app.listen(PORT, () => console.log(`API on http://localhost:${PORT}`));
