import { useEffect, useState } from 'react';
import { api, type SectionId, type Summary } from './api';
import { CountUp, Reveal, Segmented } from './motion';

function HistoryChart({ data }: { data: Summary['history'] }) {
  if (data.length < 2) return null;
  const W = 600, H = 200, pad = 24;
  const vals = data.map((d) => d.total);
  const lo = Math.min(...vals) - 20, hi = Math.max(...vals) + 20;
  const x = (i: number) => pad + (i * (W - pad * 2)) / (data.length - 1);
  const y = (v: number) => H - pad - ((v - lo) / (hi - lo)) * (H - pad * 2);
  const path = data.map((d, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(d.total).toFixed(1)}`).join(' ');
  const first = data[0].total, last = data[data.length - 1].total;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="history" role="img" aria-label={`Projected score history from ${first} to ${last}`}>
      {[0.25, 0.5, 0.75].map((k) => <line key={k} x1={pad} x2={W - pad} y1={pad + k * (H - pad * 2)} y2={pad + k * (H - pad * 2)} className="grid-line" />)}
      <path d={`${path} L${x(data.length - 1)} ${H - pad} L${x(0)} ${H - pad} Z`} className="history-area" />
      <path d={path} className="history-line" pathLength={1} />
      <circle cx={x(data.length - 1)} cy={y(last)} r={7} className="history-dot" />
      <text x={pad} y={14} className="mono axis">{hi - 20}</text>
      <text x={pad} y={H - 6} className="mono axis">{lo + 20}</text>
    </svg>
  );
}

export function Plan({ go }: { go: (to: string) => void }) {
  const [s, setS] = useState<Summary | null>(null);
  const [filter, setFilter] = useState<'all' | SectionId>('all');
  const [error, setError] = useState('');
  useEffect(() => { api.summary().then(setS).catch((e) => setError(e.message)); }, []);
  const reset = async () => { try { setS(await api.reset()); } catch (e) { setError((e as Error).message); } };

  const days = s ? Math.max(0, Math.ceil((new Date(s.student.testDate).getTime() - Date.now()) / 864e5)) : 0;
  const tasks = s?.plan.filter((t) => filter === 'all' || t.section === filter) ?? [];
  const totalGain = tasks.slice(0, 3).reduce((a, t) => a + t.gain, 0);

  return (
    <main id="main" className="app-page">
      <header className="app-head">
        <div>
          <p className="mono kicker">STUDY PLAN · RANKED BY POINT GAIN</p>
          <h1 className="app-title">Where your next <em className="serif">points</em> are</h1>
        </div>
        <Segmented label="Filter plan by section" value={filter} onChange={setFilter} options={[{ value: 'all', label: 'All' }, { value: 'math', label: 'Math' }, { value: 'rw', label: 'R&W' }]} />
      </header>
      {error && <p className="error" role="alert">{error}</p>}
      {!s ? <p className="muted">Loading your plan…</p> : (
        <>
          <div className="kpis">
            <div className="tile tile-dark"><span className="mono">PROJECTED</span><strong className="kpi"><CountUp value={s.projected.total} /></strong><span>Math {s.projected.math} · R&amp;W {s.projected.rw}</span></div>
            <div className="tile tile-lime"><span className="mono">TARGET GAP</span><strong className="kpi">{Math.max(0, s.student.target - s.projected.total)}</strong><span>to reach {s.student.target}</span></div>
            <div className="tile tile-sun"><span className="mono">TEST DAY</span><strong className="kpi">{days}</strong><span>days left ({s.student.testDate})</span></div>
            <div className="tile tile-coral"><span className="mono">TOP-3 UPSIDE</span><strong className="kpi">+{totalGain.toFixed(0)}</strong><span>pts from 3 short sets</span></div>
          </div>

          <div className="plan-grid">
            <section aria-labelledby="tasks-title">
              <h2 id="tasks-title" className="sub-title">Today’s queue</h2>
              <ol className="tasks">
                {tasks.map((t, i) => (
                  <Reveal as="li" key={t.skill} delay={i * 50} className="task">
                    <span className="task-rank mono">{String(i + 1).padStart(2, '0')}</span>
                    <span className="bubble" style={{ background: t.color }} aria-hidden="true">{t.emoji}</span>
                    <div className="task-body">
                      <p className="task-name">{t.name}</p>
                      <p className="small">{t.reason} · ~{t.minutes} min</p>
                      <div className="bar" aria-hidden="true"><span style={{ width: `${t.mastery}%`, background: t.color }} /></div>
                    </div>
                    <div className="task-side">
                      <b className="mono gain">+{t.gain.toFixed(1)}</b>
                      <button className="btn btn-small" onClick={() => go(`/practice?skill=${t.skill}`)} aria-label={`Start ${t.name}`}>Start →</button>
                    </div>
                  </Reveal>
                ))}
              </ol>
            </section>
            <section aria-labelledby="mastery-title" className="mastery">
              <h2 id="mastery-title" className="sub-title">Skill mastery</h2>
              <ul className="pill-bars">
                {s.skills.filter((k) => filter === 'all' || k.section === filter).map((k, i) => (
                  <Reveal as="li" key={k.id} delay={i * 40}>
                    <span className="pb-label">{k.emoji} {k.name}</span>
                    <span className="pb-track"><span className="pb-fill" style={{ width: `${k.mastery}%`, background: k.color }} /></span>
                    <span className="mono pb-val">{k.mastery}%</span>
                  </Reveal>
                ))}
              </ul>
              <h2 className="sub-title">Projected score over time</h2>
              <HistoryChart data={s.history} />
              <button className="link-btn" onClick={reset}>↺ Reset demo progress</button>
            </section>
          </div>
        </>
      )}
    </main>
  );
}
