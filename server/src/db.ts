import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { SKILLS } from './questions.js';
import { projectScore, type Thetas } from './engine.js';

function defaultPath() {
  if (process.env.DB_PATH) return process.env.DB_PATH;
  // Serverless functions can only write to /tmp.
  if (process.env.VERCEL) return '/tmp/studykite.db';
  return path.resolve(process.cwd(), 'data', 'studykite.db');
}

let db: DatabaseSync | null = null;

export function getDb(): DatabaseSync {
  if (db) return db;
  const file = defaultPath();
  if (file !== ':memory:') fs.mkdirSync(path.dirname(file), { recursive: true });
  db = new DatabaseSync(file);
  db.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS students (id TEXT PRIMARY KEY, name TEXT NOT NULL, target INTEGER NOT NULL, test_date TEXT NOT NULL, created_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS skill_state (student_id TEXT, skill TEXT, theta REAL, attempts INTEGER, correct INTEGER, PRIMARY KEY (student_id, skill));
    CREATE TABLE IF NOT EXISTS answers (id INTEGER PRIMARY KEY AUTOINCREMENT, student_id TEXT, question_id TEXT, skill TEXT, choice INTEGER, correct INTEGER, seconds INTEGER, before_total INTEGER, after_total INTEGER, created_at TEXT);
    CREATE TABLE IF NOT EXISTS snapshots (id INTEGER PRIMARY KEY AUTOINCREMENT, student_id TEXT, ts TEXT, math INTEGER, rw INTEGER, total INTEGER);
  `);
  return db;
}

/** Seeded starting point: a realistic ~1040 student with uneven skills and two weeks of history. */
export const SEED_THETAS: Thetas = { lin: 0.5, sys: 0.1, nonlin: -0.5, ratio: 0.9, data: 0.3, geo: -0.8, words: 0.7, central: 0.0, transitions: 1.0, boundaries: -0.6, form: 0.3 };

export function createStudent(id: string, now = new Date()) {
  const d = getDb();
  const testDate = new Date(now.getTime() + 52 * 864e5).toISOString().slice(0, 10);
  d.prepare('INSERT OR IGNORE INTO students (id, name, target, test_date, created_at) VALUES (?, ?, ?, ?, ?)').run(id, 'Demo student', 1400, testDate, now.toISOString());
  const ins = d.prepare('INSERT OR REPLACE INTO skill_state (student_id, skill, theta, attempts, correct) VALUES (?, ?, ?, ?, ?)');
  SKILLS.forEach((s, i) => {
    const attempts = 6 + ((i * 7) % 9);
    const correct = Math.round(attempts * (1 / (1 + Math.exp(-SEED_THETAS[s.id]))));
    ins.run(id, s.id, SEED_THETAS[s.id], attempts, correct);
  });
  // 14 days of history drifting up towards the current projection.
  const snap = d.prepare('INSERT INTO snapshots (student_id, ts, math, rw, total) VALUES (?, ?, ?, ?, ?)');
  for (let day = 14; day >= 1; day--) {
    const shift = -0.09 * day + 0.05 * Math.sin(day * 1.7);
    const t: Thetas = Object.fromEntries(Object.entries(SEED_THETAS).map(([k, v]) => [k, v + shift]));
    const p = projectScore(t);
    snap.run(id, new Date(now.getTime() - day * 864e5).toISOString(), p.math, p.rw, p.total);
  }
  const p = projectScore(SEED_THETAS);
  snap.run(id, now.toISOString(), p.math, p.rw, p.total);
}

export function ensureStudent(id: string) {
  const d = getDb();
  const row = d.prepare('SELECT id FROM students WHERE id = ?').get(id);
  if (!row) createStudent(id);
}

export function resetStudent(id: string) {
  const d = getDb();
  for (const t of ['students', 'skill_state', 'answers', 'snapshots']) d.prepare(`DELETE FROM ${t} WHERE ${t === 'students' ? 'id' : 'student_id'} = ?`).run(id);
  createStudent(id);
}

export function getThetas(id: string): Thetas {
  const rows = getDb().prepare('SELECT skill, theta FROM skill_state WHERE student_id = ?').all(id) as { skill: string; theta: number }[];
  return Object.fromEntries(rows.map((r) => [r.skill, r.theta]));
}

export function recentQuestionIds(id: string, n = 12): string[] {
  const rows = getDb().prepare('SELECT question_id FROM answers WHERE student_id = ? ORDER BY id DESC LIMIT ?').all(id, n) as { question_id: string }[];
  return rows.map((r) => r.question_id);
}
