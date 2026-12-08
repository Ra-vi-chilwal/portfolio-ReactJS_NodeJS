import { useState } from 'react';

const EMPTY = { name: '', email: '', message: '', company: '' };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Same rules as the server, so people see mistakes instantly.
function check({ name, email, message }) {
  const e = {};
  if (name.trim().length < 2) e.name = 'Add your name.';
  if (!EMAIL.test(email.trim())) e.email = 'That email address looks incomplete.';
  if (message.trim().length < 10) e.message = 'Write at least a sentence so I know how to help.';
  if (message.length > 4000) e.message = 'Keep it under 4,000 characters.';
  return e;
}

export default function ContactForm() {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [state, setState] = useState('idle'); // idle | sending | sent

  const set = (k) => (e) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    if (errors[k]) setErrors(({ [k]: _, ...rest }) => rest);
  };

  async function submit(e) {
    e.preventDefault();
    const local = check(values);
    if (Object.keys(local).length) {
      setErrors(local);
      document.getElementById(`cf-${Object.keys(local)[0]}`)?.focus();
      return;
    }
    setState('sending');
    setErrors({});
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(values),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrors(body.errors ?? { form: 'Something went wrong. Email me instead.' });
        setState('idle');
        return;
      }
      setValues(EMPTY);
      setState('sent');
    } catch {
      setErrors({ form: 'Could not reach the server. Email me instead.' });
      setState('idle');
    }
  }

  if (state === 'sent') {
    return (
      <div className="form" role="status">
        <h3 style={{ fontSize: 28 }}>Message received.</h3>
        <p>Thanks. I'll get back to you by email.</p>
        <button type="button" className="btn btn--sm" onClick={() => setState('idle')}>Send another</button>
      </div>
    );
  }

  const field = (k, label, props = {}) => (
    <div className="field">
      <label htmlFor={`cf-${k}`}>{label}</label>
      {props.as === 'textarea' ? (
        <textarea id={`cf-${k}`} name={k} rows={5} maxLength={4000} value={values[k]} onChange={set(k)} aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `cf-${k}-err` : undefined} />
      ) : (
        <input id={`cf-${k}`} name={k} value={values[k]} onChange={set(k)} aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `cf-${k}-err` : undefined} {...props} />
      )}
      {errors[k] && <p id={`cf-${k}-err`} className="field__err" role="alert">{errors[k]}</p>}
    </div>
  );

  return (
    <form className="form" onSubmit={submit} noValidate>
      {field('name', 'Your name', { autoComplete: 'name' })}
      {field('email', 'Email', { type: 'email', autoComplete: 'email' })}
      {field('message', 'What are you building?', { as: 'textarea' })}
      <div className="hp" aria-hidden="true">
        <label htmlFor="cf-company">Company</label>
        <input id="cf-company" name="company" tabIndex={-1} autoComplete="off" value={values.company} onChange={set('company')} />
      </div>
      {errors.form && <p className="field__err" role="alert">{errors.form}</p>}
      <button type="submit" className="btn btn--ink" disabled={state === 'sending'}>
        {state === 'sending' ? 'Sending…' : 'Send message'}
      </button>
    </form>
  );
}
