import { useCallback, useEffect, useRef, useState } from 'react';
import { api, type AnswerResult, type Question, type SectionId, type Summary } from './api';
import { CountUp, Magnetic, Segmented } from './motion';

type Mode = 'auto' | SectionId;
const LETTERS = ['A', 'B', 'C', 'D'];
const DIFF = { '-1': 'Warm-up', '0': 'Medium', '1': 'Hard' } as const;

export function Gauge({ value, min = 400, max = 1600, label }: { value: number; min?: number; max?: number; label: string }) {
  const k = Math.max(0, Math.min(1, (value - min) / (max - min)));
  const len = Math.PI * 90;
  return (
    <svg viewBox="0 0 220 130" className="gauge" role="img" aria-label={`${label}: ${value}`}>
      <path d="M20 115 A90 90 0 0 1 200 115" className="gauge-track" />
      <path d="M20 115 A90 90 0 0 1 200 115" className="gauge-fill" style={{ strokeDasharray: len, strokeDashoffset: len * (1 - k) }} />
    </svg>
  );
}

export function Practice({ skill, go }: { skill?: string; go: (to: string) => void }) {
  const [mode, setMode] = useState<Mode>('auto');
  const [focus, setFocus] = useState<string | undefined>(skill);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [q, setQ] = useState<Question | null>(null);
  const [chance, setChance] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [result, setResult] = useState<AnswerResult | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const started = useRef(Date.now());
  const nextBtn = useRef<HTMLButtonElement>(null);

  const load = useCallback(async (m: Mode, f?: string) => {
    setBusy(true); setError('');
    try {
      const r = await api.next({ section: m === 'auto' ? undefined : m, skill: f });
      setQ(r.question); setChance(r.chance); setPicked(null); setResult(null); started.current = Date.now();
    } catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  }, []);

  useEffect(() => { api.summary().then(setSummary).catch((e) => setError(e.message)); }, []);
  useEffect(() => { load(mode, focus); }, [mode, focus, load]);

  const submit = useCallback(async () => {
    if (!q || picked === null || result || busy) return;
    setBusy(true);
    try {
      const r = await api.answer(q.id, picked, (Date.now() - started.current) / 1000);
      setResult(r); setSummary(r.summary);
      requestAnimationFrame(() => nextBtn.current?.focus());
    } catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  }, [q, picked, result, busy]);

  const next = useCallback(() => {
    const run = () => load(mode, focus);
    const d = document as Document & { startViewTransition?: (cb: () => void) => void };
    if (d.startViewTransition && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) d.startViewTransition(run); else run();
  }, [load, mode, focus]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toLowerCase();
      const i = LETTERS.map((l) => l.toLowerCase()).indexOf(k);
      if (i >= 0 && q && i < q.choices.length && !result) setPicked(i);
      else if (k === 'enter' && !result && picked !== null) { e.preventDefault(); submit(); }
      else if (k === 'n' && result) next();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [q, result, picked, submit, next]);

  const changeMode = (m: Mode) => { setFocus(undefined); setMode(m); };
  const focusName = focus && summary?.skills.find((s) => s.id === focus)?.name;

  return (
    <main id="main" className="app-page">
      <header className="app-head">
        <div>
          <p className="mono kicker">PRACTICE · ADAPTIVE</p>
          <h1 className="app-title">Next best <em className="serif">question</em></h1>
        </div>
        <Segmented label="Which section to practise" value={mode} onChange={changeMode} options={[{ value: 'auto', label: 'Auto' }, { value: 'math', label: 'Math' }, { value: 'rw', label: 'Reading & Writing' }]} />
      </header>
      {focusName && (
        <p className="focus-chip">Focusing on <b>{focusName}</b> <button className="link-btn" onClick={() => setFocus(undefined)}>clear ✕</button></p>
      )}
      {error && <p className="error" role="alert">{error} <button className="link-btn" onClick={() => load(mode, focus)}>Try again</button></p>}

      <div className="practice-grid">
        <section className="q-card" aria-labelledby="q-prompt" style={{ viewTransitionName: 'qcard' }}>
          {!q ? <p className="muted">Picking a question pitched for you…</p> : (
            <>
              <div className="q-tab" style={{ background: q.color }}>
                <span aria-hidden="true">{q.emoji}</span> {q.skillName}
                <span className="mono q-diff">{DIFF[String(q.difficulty) as keyof typeof DIFF]} · {chance}% chance</span>
              </div>
              {q.passage && <blockquote className="passage">{q.passage}</blockquote>}
              <h2 id="q-prompt" className="q-prompt">{q.prompt}</h2>
              <div className="choices" role="radiogroup" aria-labelledby="q-prompt">
                {q.choices.map((c, i) => {
                  const state = result ? (i === result.answer ? 'right' : i === picked ? 'wrong' : 'dim') : i === picked ? 'picked' : '';
                  return (
                    <button key={i} type="button" role="radio" aria-checked={picked === i} disabled={!!result} className={`choice ${state}`} onClick={() => setPicked(i)}>
                      <span className="letter mono" aria-hidden="true">{LETTERS[i]}</span>
                      <span>{c}</span>
                      {result && i === result.answer && <span className="sr-only"> (correct answer)</span>}
                    </button>
                  );
                })}
              </div>
              <div aria-live="polite" className="result-slot">
                {result && (
                  <div className={`result ${result.correct ? 'ok' : 'miss'}`}>
                    <p className="result-head">
                      <strong>{result.correct ? 'Nice, that’s right!' : `Not quite: it’s ${LETTERS[result.answer]}.`}</strong>
                      <span className={`delta mono ${result.delta >= 0 ? 'up' : 'down'}`}>{result.delta >= 0 ? '+' : ''}{result.delta} pts</span>
                    </p>
                    <p>{result.explanation}</p>
                    <p className="mono small">Mastery {result.mastery.before}% → {result.mastery.after}%</p>
                  </div>
                )}
              </div>
              <div className="q-actions">
                {!result
                  ? <Magnetic className="btn-primary" disabled={picked === null || busy} onClick={submit}>Check answer</Magnetic>
                  : <button ref={nextBtn} className="btn btn-primary" onClick={next}>Next question →</button>}
                <span className="mono hint">A–D to pick · Enter to check · N for next</span>
              </div>
            </>
          )}
        </section>

        <aside className="side" aria-label="Your projected score">
          <div className="score-card">
            <p className="mono kicker">PROJECTED SCORE</p>
            <div className="gauge-wrap">
              <Gauge value={summary?.projected.total ?? 400} label="Projected total" />
              <strong className="score-num">{summary ? <CountUp value={summary.projected.total} /> : '—'}</strong>
            </div>
            <div className="score-split">
              <span className="pill" style={{ background: 'var(--sky)' }}>Math <b>{summary?.projected.math ?? '—'}</b></span>
              <span className="pill" style={{ background: 'var(--pink)' }}>R&amp;W <b>{summary?.projected.rw ?? '—'}</b></span>
            </div>
            {summary && <p className="small">Target {summary.student.target} · {Math.max(0, summary.student.target - summary.projected.total)} pts to go</p>}
            {summary && <p className="mono small">Session: {summary.session.correct}/{summary.session.answered} correct</p>}
          </div>
          <div className="mini-plan">
            <p className="mono kicker">BIGGEST POINT GAINS</p>
            {summary?.plan.slice(0, 3).map((t) => (
              <button key={t.skill} className="mini-task" style={{ background: t.color }} onClick={() => { setMode('auto'); setFocus(t.skill); }} aria-label={`Practise ${t.name}, worth about ${t.gain.toFixed(1)} points`}>
                <span aria-hidden="true">{t.emoji}</span> <span>{t.name}</span> <b className="mono">+{t.gain.toFixed(1)}</b>
              </button>
            ))}
            <button className="link-btn" onClick={() => go('/plan')}>Full study plan →</button>
          </div>
        </aside>
      </div>
    </main>
  );
}
