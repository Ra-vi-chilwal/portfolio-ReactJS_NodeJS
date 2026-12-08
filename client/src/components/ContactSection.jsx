import ContactForm from './ContactForm.jsx';
import ParticleWord from './ParticleWord.jsx';
import { profile } from '../data/content.js';

/**
 * Contact: a particle "LET'S TALK" that gathers as it scrolls into view
 * (hover to scatter it), then the contact panel in normal flow. No sticky
 * scroll track, so there is nothing to scroll-jack or lag.
 */
export default function ContactSection() {
  return (
    <section id="contact" className="contact contact-p" aria-labelledby="contact-h">
      <div className="wrap">
        <ParticleWord text="LET'S TALK" />
        <div className="contact-grid" style={{ marginTop: 'clamp(32px,5vw,64px)' }}>
          <div>
            <h2 id="contact-h">Got something to ship?</h2>
            <p style={{ marginTop: 24, fontSize: 19, maxWidth: '28em' }}>
              I can join right away. Remote first; Gurugram, Noida, Delhi or Chandigarh also work.
            </p>
            <div style={{ marginTop: 28, display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <a href={`mailto:${profile.email}`} className="btn btn--ink">Email me</a>
              <a href={profile.github} className="btn">GitHub</a>
              <a href={profile.linkedin} className="btn">LinkedIn</a>
            </div>
          </div>
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
