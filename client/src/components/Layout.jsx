import { NavLink, Link, Outlet, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { profile } from '../data/content.js';
import ChatWidget from './ChatWidget.jsx';

// Same-page jump to #contact without a full reload; works when the hash is already set.
function toContact(e) {
  const el = document.getElementById('contact');
  if (el) { e.preventDefault(); el.scrollIntoView({ behavior: 'smooth' }); history.replaceState(null, '', '/#contact'); }
}

export function Nav() {
  return (
    <header className="nav">
      <nav className="wrap nav__in" aria-label="Main">
        <Link to="/" className="brand ul">
          <span className="brand__mark">RC</span>Ravindar Chilwal
        </Link>
        <div className="nav__links">
          <NavLink to="/" end className="ul">Home</NavLink>
          <NavLink to="/work" className="ul">Work</NavLink>
          <NavLink to="/about" className="ul">About</NavLink>
          <Link to="/#contact" onClick={toContact} className="ul">Contact</Link>
        </div>
        <Link to="/#contact" onClick={toContact} className="btn btn--ink btn--sm">Get in touch</Link>
      </nav>
    </header>
  );
}

export default function Layout() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      // Coming from another page: jump (a long smooth scroll gets cut short
      // while sections settle), then correct once the layout has settled.
      const go = () => document.querySelector(hash)?.scrollIntoView({ behavior: 'instant' });
      const raf = requestAnimationFrame(go);
      const t = setTimeout(go, 600);
      return () => { cancelAnimationFrame(raf); clearTimeout(t); };
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname, hash]);

  return (
    <>
      <a href="#main" className="sr-only">Skip to content</a>
      <Nav />
      <main id="main">
        <Outlet />
      </main>
      {pathname !== '/' && (
        <footer className="wrap footer">
          <span>© {new Date().getFullYear()} {profile.name}</span>
          <a href={profile.github} target="_blank" rel="noreferrer" className="ul">GitHub</a>
        </footer>
      )}
      <ChatWidget />
    </>
  );
}

export const Arrow = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <path d="M3 8h10M9 4l4 4-4 4" />
  </svg>
);
