import express, { type NextFunction, type Request, type Response } from 'express';
import { QUESTIONS, SKILLS, type SectionId } from './questions.js';
import { buildPlan, pickNext, probabilityCorrect, projectScore, publicQuestion, sigmoid, updateTheta } from './engine.js';
import { ensureStudent, getDb, getThetas, recentQuestionIds, resetStudent } from './db.js';

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '16kb' }));

const ID_RE = /^[a-z0-9-]{4,40}$/;

function student(req: Request, res: Response): string | null {
  const id = String(req.params.id || '').toLowerCase();
  if (!ID_RE.test(id)) { res.status(400).json({ error: 'Invalid student id' }); return null; }
  ensureStudent(id); // serverless instances are ephemeral, so unknown ids are re-seeded on demand
  return id;
}

function summary(id: string) {
  const d = getDb();
  const s = d.prepare('SELECT name, target, test_date FROM students WHERE id = ?').get(id) as { name: string; target: number; test_date: string };
  const thetas = getThetas(id);
  const states = d.prepare('SELECT skill, attempts, correct FROM skill_state WHERE student_id = ?').all(id) as { skill: string; attempts: number; correct: number }[];
  const history = d.prepare('SELECT ts, math, rw, total FROM snapshots WHERE student_id = ? ORDER BY id DESC LIMIT 40').all(id).reverse();
  const answered = (d.prepare('SELECT COUNT(*) AS n, COALESCE(SUM(correct),0) AS c FROM answers WHERE student_id = ?').get(id) as { n: number; c: number });
  return {
    student: { id, name: s.name, target: s.target, testDate: s.test_date },
    projected: projectScore(thetas),
    skills: SKILLS.map((k) => {
      const st = states.find((x) => x.skill === k.id);
      return { ...k, mastery: Math.round(sigmoid(thetas[k.id] ?? 0) * 100), attempts: st?.attempts ?? 0, correct: st?.correct ?? 0 };
    }),
    plan: buildPlan(thetas),
    history,
    session: { answered: Number(answered.n), correct: Number(answered.c) },
  };
}

app.get('/api/health', (_req, res) => {
  getDb();
  res.json({ ok: true, service: 'studykite-api', questions: QUESTIONS.length, skills: SKILLS.length, time: new Date().toISOString() });
});

app.get('/api/skills', (_req, res) => res.json({ skills: SKILLS }));

app.get('/api/students/:id/summary', (req, res) => {
  const id = student(req, res); if (!id) return;
  res.json(summary(id));
});

app.get('/api/students/:id/next', (req, res) => {
  const id = student(req, res); if (!id) return;
  const section = req.query.section === 'math' || req.query.section === 'rw' ? (req.query.section as SectionId) : undefined;
  const skill = typeof req.query.skill === 'string' ? req.query.skill : undefined;
  const thetas = getThetas(id);
  const q = pickNext(thetas, recentQuestionIds(id), { skill, section });
  res.json({ question: publicQuestion(q), chance: Math.round(probabilityCorrect(thetas[q.skill] ?? 0, q.difficulty) * 100) });
});

app.post('/api/students/:id/answers', (req, res) => {
  const id = student(req, res); if (!id) return;
  const { questionId, choice, seconds } = req.body ?? {};
  const q = QUESTIONS.find((x) => x.id === questionId);
  if (!q) return res.status(400).json({ error: 'Unknown questionId' });
  if (!Number.isInteger(choice) || choice < 0 || choice >= q.choices.length) return res.status(400).json({ error: 'choice must be an option index' });
  const d = getDb();
  const thetas = getThetas(id);
  const before = projectScore(thetas);
  const correct = choice === q.answer;
  const prev = thetas[q.skill] ?? 0;
  const next = updateTheta(prev, q.difficulty, correct);
  thetas[q.skill] = next;
  const after = projectScore(thetas);
  const now = new Date().toISOString();
  d.prepare('UPDATE skill_state SET theta = ?, attempts = attempts + 1, correct = correct + ? WHERE student_id = ? AND skill = ?').run(next, correct ? 1 : 0, id, q.skill);
  d.prepare('INSERT INTO answers (student_id, question_id, skill, choice, correct, seconds, before_total, after_total, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .run(id, q.id, q.skill, choice, correct ? 1 : 0, Number.isFinite(seconds) ? Math.round(seconds) : null, before.total, after.total, now);
  d.prepare('INSERT INTO snapshots (student_id, ts, math, rw, total) VALUES (?, ?, ?, ?, ?)').run(id, now, after.math, after.rw, after.total);
  res.json({
    correct, answer: q.answer, explanation: q.explanation,
    before, after, delta: after.total - before.total,
    mastery: { before: Math.round(sigmoid(prev) * 100), after: Math.round(sigmoid(next) * 100) },
    summary: summary(id),
  });
});

app.post('/api/students/:id/reset', (req, res) => {
  const id = String(req.params.id || '').toLowerCase();
  if (!ID_RE.test(id)) return res.status(400).json({ error: 'Invalid student id' });
  resetStudent(id);
  res.json(summary(id));
});

app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found' }));

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res.status(500).json({ error: 'Something went wrong' });
});

export default app;
