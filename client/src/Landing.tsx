import { useEffect, useRef, useState } from 'react';
import { KiteHero } from './Hero';
import { CountUp, Magnetic, Reveal } from './motion';
import { api, type Summary } from './api';

const MARQUEE = ['Linear equations', 'Words in context', 'Quadratics', 'Transitions', 'Data & probability', 'Sentence boundaries', 'Geometry & trig', 'Central ideas', 'Ratios & percents', 'Systems'];

export function Landing({ go }: { go: (to: string) => void }) {
  const altRef = useRef<HTMLSpanElement>(null);
  const [demo, setDemo] = useState<Summary | null>(null);
  useEffect(() => { api.summary().then(setDemo).catch(() => setDemo(null)); }, []);
  const top = demo?.plan.slice(0, 3) ?? [];

  return (
    <main id="main">
      <section className="hero" aria-labelledby="hero-title">
        <KiteHero onAltitude={(s) => { if (altRef.current) altRef.current.textContent = s.toLocaleString('en-US'); }} />
        <div className="hud hud-tl mono" aria-hidden="true">
          <span>2026 EDITION · CLONE NO.07</span>
          <span>LAT 12.97°N · LON 77.59°E</span>
        </div>
        <div className="hud hud-tr mono" aria-hidden="true">
          <span>ALTITUDE ▲ <b ref={altRef}>1,000</b> PTS</span>
          <span>WIND 12 KN · NNE · STEADY</span>
        </div>
        <div className="hero-copy">
          <p className="eyebrow mono">Adaptive SAT practice · no sign-up</p>
          <h1 id="hero-title">Practice that <em className="serif">lifts</em> your score, one answer at a time.</h1>
          <p className="lede">StudyKite re-projects your SAT score after every question and lines up the skills worth the most points for you next. Less guessing what to study. More climbing.</p>
          <div className="cta-row">
            <Magnetic className="btn-primary" onClick={() => go('/practice')}>Start practising →</Magnetic>
            <button className="btn btn-ghost" onClick={() => go('/plan')}>See my study plan</button>
          </div>
          <ol className="directions mono" aria-label="How to play with the kite">
            <li>1. Move your cursor to steer</li>
            <li>2. Grab and fling the kite</li>
            <li>3. Scroll to climb</li>
          </ol>
        </div>
        <span className="sticker s1" aria-hidden="true">+40 pts this week ✦</span>
        <span className="sticker s2" aria-hidden="true">no sign-up</span>
        <span className="sticker s3" aria-hidden="true">adaptive ✺</span>
        <a className="scroll-cue mono" href="#story">Scroll to continue ↓</a>
      </section>

      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[...MARQUEE, ...MARQUEE].map((m, i) => <span key={i}>{m} <i>✦</i></span>)}
        </div>
      </div>

      <section id="story" className="story">
        <Reveal as="p" className="mono kicker">01 · The problem</Reveal>
        <Reveal as="h2" className="big-statement" delay={80}>
          Most SAT prep hands you <span className="hl-coral">a 600-page book</span> and wishes you luck. You only find out what worked <em className="serif">on test day.</em>
        </Reveal>
        <Reveal as="p" className="story-body" delay={160}>
          StudyKite flips that. Every answer nudges a mastery estimate for one of eleven skills, your projected score moves right away, and the plan re-ranks itself by the points each skill could still win you.
        </Reveal>
      </section>

      <section className="steps" aria-labelledby="steps-title">
        <Reveal as="p" className="mono kicker">02 · How it works</Reveal>
        <h2 id="steps-title" className="section-title">Three moves, on repeat</h2>
        <div className="steps-grid">
          {[
            { n: '01', t: 'Answer a pitched question', d: 'Each question is chosen so you have about a 70% chance of getting it right: hard enough to teach, easy enough to keep you going.', c: 'var(--sky)' },
            { n: '02', t: 'Watch the score re-project', d: 'Right or wrong, your Math and Reading & Writing projections update instantly, with the exact point change.', c: 'var(--sun)' },
            { n: '03', t: 'Follow the point-gain plan', d: 'Skills are ranked by how many points a short focused set is worth, so your next ten minutes go where they count.', c: 'var(--pink)' },
          ].map((s, i) => (
            <Reveal key={s.n} variant="wipe" delay={i * 120} className="step-card" style={{ background: s.c }}>
              <span className="mono step-n">{s.n}</span>
              <h3>{s.t}</h3>
              <p>{s.d}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="showcase" aria-labelledby="show-title">
        <div className="show-copy">
          <Reveal as="p" className="mono kicker">03 · Live from the demo account</Reveal>
          <Reveal as="h2" className="section-title" delay={60}><span id="show-title">Your plan, ranked by</span> <em className="serif">points</em></Reveal>
          <Reveal as="p" delay={120}>This phone is reading the real API right now. The demo student starts with uneven skills and two weeks of history, so you can see the plan shift as you practise.</Reveal>
          <div className="bento">
            <Reveal className="tile tile-dark" delay={80}>
              <span className="mono">PROJECTED</span>
              <strong className="kpi">{demo ? <CountUp value={demo.projected.total} /> : '—'}</strong>
              <span>of 1600</span>
            </Reveal>
            <Reveal className="tile tile-lime" delay={160}>
              <span className="mono">SKILLS TRACKED</span>
              <strong className="kpi">11</strong>
              <span>6 Math · 5 R&amp;W</span>
            </Reveal>
            <Reveal className="tile tile-coral" delay={240}>
              <span className="mono">QUESTION TARGET</span>
              <strong className="kpi">70%</strong>
              <span>chance you get it right</span>
            </Reveal>
          </div>
        </div>
        <Reveal className="phone" delay={100}>
          <div className="phone-notch" aria-hidden="true" />
          <div className="phone-screen">
            <p className="mono phone-label">TODAY’S BIGGEST WINS</p>
            {top.length === 0 && <p className="muted">Loading plan…</p>}
            {top.map((t, i) => (
              <div className="phone-task" key={t.skill} style={{ background: t.color }}>
                <span className="phone-rank mono">#{i + 1}</span>
                <span className="emoji" aria-hidden="true">{t.emoji}</span>
                <span className="phone-name">{t.name}</span>
                <span className="phone-gain mono">+{t.gain.toFixed(1)}</span>
              </div>
            ))}
            {demo && (
              <div className="phone-score">
                <span>Math <b>{demo.projected.math}</b></span>
                <span>R&amp;W <b>{demo.projected.rw}</b></span>
              </div>
            )}
            <button className="btn btn-primary phone-btn" onClick={() => go('/practice')}>Practise #1 →</button>
          </div>
        </Reveal>
      </section>

      <section className="features" aria-labelledby="feat-title">
        <Reveal as="p" className="mono kicker">04 · What’s inside</Reveal>
        <h2 id="feat-title" className="section-title">Built for <em className="serif">steady</em> climbs</h2>
        <div className="feature-grid">
          {[
            { e: '🎯', t: 'Adaptive difficulty', d: 'An Elo-style model per skill picks warm-up, medium or hard items to match you.', c: 'var(--mint)' },
            { e: '📊', t: 'Live projection', d: 'Weighted by how often each skill appears, mapped to 200–800 per section.', c: 'var(--lilac)' },
            { e: '🧭', t: 'Point-gain plan', d: 'Tasks sorted by expected points per focused set, with time estimates.', c: 'var(--sun)' },
            { e: '💡', t: 'Explain every answer', d: 'Short, plain-language reasoning after each question, right or wrong.', c: 'var(--pink)' },
            { e: '⌨️', t: 'Keyboard friendly', d: 'Press A–D to pick, Enter to check, N for the next question.', c: 'var(--sky)' },
            { e: '🔁', t: 'Reset anytime', d: 'Your demo progress lives on the server; one click restarts it.', c: 'var(--lime)' },
          ].map((f, i) => (
            <Reveal key={f.t} className="feature" delay={(i % 3) * 90} style={{ background: f.c }}>
              <span className="bubble" aria-hidden="true">{f.e}</span>
              <h3>{f.t}</h3>
              <p>{f.d}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="final-cta">
        <Reveal variant="wipe" className="final-card">
          <h2>Ten questions. <em className="serif">Watch it move.</em></h2>
          <p>No account, no paywall. Just a kite, a score and the next best question.</p>
          <Magnetic className="btn-lime" onClick={() => go('/practice')}>Fly a practice set →</Magnetic>
        </Reveal>
      </section>
    </main>
  );
}
