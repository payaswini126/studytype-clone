import { StrictMode, useCallback, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import Lenis from 'lenis';
import { Landing } from './Landing';
import { Practice } from './Practice';
import { Plan } from './Plan';
import { reducedMotion } from './motion';
import './styles.css';

let lenis: Lenis | null = null;

function useRoute() {
  const [loc, setLoc] = useState(() => ({ path: window.location.pathname, search: window.location.search }));
  useEffect(() => {
    const pop = () => setLoc({ path: window.location.pathname, search: window.location.search });
    window.addEventListener('popstate', pop);
    return () => window.removeEventListener('popstate', pop);
  }, []);
  const go = useCallback((to: string) => {
    const url = new URL(to, window.location.origin);
    const apply = () => {
      window.history.pushState(null, '', url.pathname + url.search);
      flushSync(() => setLoc({ path: url.pathname, search: url.search }));
      if (lenis) lenis.scrollTo(0, { immediate: true }); else window.scrollTo(0, 0);
    };
    const d = document as Document & { startViewTransition?: (cb: () => void) => void };
    if (d.startViewTransition && !reducedMotion()) d.startViewTransition(apply); else apply();
  }, []);
  return { ...loc, go };
}

function Nav({ path, go }: { path: string; go: (to: string) => void }) {
  const [small, setSmall] = useState(false);
  useEffect(() => {
    const on = () => setSmall(window.scrollY > 40);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  const link = (to: string, label: string) => (
    <a href={to} className={`nav-link ${path === to ? 'active' : ''}`} aria-current={path === to ? 'page' : undefined} onClick={(e) => { e.preventDefault(); go(to); }}>{label}</a>
  );
  return (
    <header className={`nav ${small ? 'small' : ''}`}>
      <a href="/" className="brand" onClick={(e) => { e.preventDefault(); go('/'); }}>
        <img src="/kite.svg" alt="" width={28} height={28} /> StudyKite
      </a>
      <nav aria-label="Main">
        {link('/practice', 'Practice')}
        {link('/plan', 'Study plan')}
      </nav>
      <a href="/practice" className="btn btn-primary btn-small nav-cta" onClick={(e) => { e.preventDefault(); go('/practice'); }}>Start free</a>
    </header>
  );
}

function App() {
  const { path, search, go } = useRoute();
  useEffect(() => {
    if (reducedMotion()) return;
    lenis = new Lenis({ duration: 1.1, easing: (t) => 1 - Math.pow(1 - t, 4) });
    let raf = 0;
    const loop = (t: number) => { lenis?.raf(t); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); lenis?.destroy(); lenis = null; };
  }, []);
  useEffect(() => {
    document.title = path === '/practice' ? 'Practice · StudyKite' : path === '/plan' ? 'Study plan · StudyKite' : 'StudyKite · Adaptive SAT practice (educational clone)';
  }, [path]);
  const skill = new URLSearchParams(search).get('skill') || undefined;
  let page;
  if (path === '/practice') page = <Practice key={search} skill={skill} go={go} />;
  else if (path === '/plan') page = <Plan go={go} />;
  else if (path === '/') page = <Landing go={go} />;
  else page = (
    <main id="main" className="app-page notfound">
      <h1 className="app-title">This page flew <em className="serif">away</em>.</h1>
      <button className="btn btn-primary" onClick={() => go('/')}>Back home</button>
    </main>
  );
  return (
    <>
      <a href="#main" className="skip">Skip to content</a>
      <Nav path={path} go={go} />
      {page}
      <footer className="footer">
        <p><b>StudyKite</b> is an educational clone inspired by <a href="https://www.studytype.org/" target="_blank" rel="noreferrer">StudyType</a>, found on <a href="https://trustmrr.com/startup/studytype" target="_blank" rel="noreferrer">TrustMRR</a>. Not affiliated. Original code, copy and practice questions. SAT is a trademark of its owner, used here only descriptively.</p>
        <p className="mono small">Built by Payaswini N · 2026</p>
      </footer>
    </>
  );
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
