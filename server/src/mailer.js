import nodemailer from 'nodemailer';

/**
 * Sends contact-form messages to your inbox.
 *
 * Pick ONE of these in .env (or your host's environment settings):
 *   1. Gmail / any SMTP:  SMTP_USER + SMTP_PASS (Gmail needs an App Password),
 *                         optional SMTP_HOST (default smtp.gmail.com) and SMTP_PORT (default 465)
 *   2. Resend (HTTPS API, works where SMTP ports are blocked): RESEND_API_KEY
 * CONTACT_TO is where mail goes (defaults to the email in content.js).
 */
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let transport;
function smtp() {
  transport ??= nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT) || 465,
    secure: (Number(process.env.SMTP_PORT) || 465) === 465,
    // Gmail shows App Passwords with spaces; strip them.
    auth: { user: process.env.SMTP_USER.trim(), pass: process.env.SMTP_PASS.replace(/\s+/g, '') },
  });
  return transport;
}

export const mailConfigured = () => Boolean(process.env.RESEND_API_KEY || (process.env.SMTP_USER && process.env.SMTP_PASS));

export async function sendContactEmail(entry, fallbackTo) {
  const to = process.env.CONTACT_TO || fallbackTo;
  const subject = `Portfolio message from ${entry.name}`;
  const text = `${entry.message}\n\n— ${entry.name} <${entry.email}>\nSent ${entry.at} from your portfolio contact form.`;
  const html = `<p style="white-space:pre-wrap;font:15px/1.5 system-ui,sans-serif">${esc(entry.message)}</p>
<hr><p style="font:13px system-ui,sans-serif;color:#555">From <b>${esc(entry.name)}</b> &lt;<a href="mailto:${esc(entry.email)}">${esc(entry.email)}</a>&gt;<br>Hit reply to answer them directly.</p>`;

  if (process.env.RESEND_API_KEY) {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        from: process.env.MAIL_FROM || 'Portfolio <onboarding@resend.dev>',
        to: [to], reply_to: entry.email, subject, text, html,
      }),
      signal: AbortSignal.timeout(15_000),
    });
    if (!r.ok) throw new Error(`Resend ${r.status}: ${await r.text()}`);
    return;
  }

  await smtp().sendMail({
    from: process.env.MAIL_FROM || `Portfolio <${process.env.SMTP_USER}>`,
    to, replyTo: `${entry.name} <${entry.email}>`, subject, text, html,
  });
}
