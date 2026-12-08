export type SectionId = 'math' | 'rw';
export interface Skill { id: string; name: string; section: SectionId; weight: number; emoji: string; color: string; mastery: number; attempts: number; correct: number }
export interface PlanTask { skill: string; name: string; section: SectionId; emoji: string; color: string; mastery: number; gain: number; minutes: number; reason: string }
export interface Score { math: number; rw: number; total: number }
export interface Summary {
  student: { id: string; name: string; target: number; testDate: string };
  projected: Score; skills: Skill[]; plan: PlanTask[];
  history: { ts: string; math: number; rw: number; total: number }[];
  session: { answered: number; correct: number };
}
export interface Question { id: string; skill: string; skillName: string; section: SectionId; color: string; emoji: string; difficulty: -1 | 0 | 1; passage?: string; prompt: string; choices: string[] }
export interface AnswerResult { correct: boolean; answer: number; explanation: string; before: Score; after: Score; delta: number; mastery: { before: number; after: number }; summary: Summary }

export function studentId(): string {
  const key = 'studykite:student';
  let id = '';
  try { id = localStorage.getItem(key) || ''; } catch { /* private mode */ }
  if (!/^[a-z0-9-]{4,40}$/.test(id)) {
    id = 'kite-' + Math.random().toString(36).slice(2, 10);
    try { localStorage.setItem(key, id); } catch { /* ignore */ }
  }
  return id;
}

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, { headers: { 'content-type': 'application/json' }, ...init });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || `Request failed (${res.status})`);
  return res.json() as Promise<T>;
}

const base = () => `/api/students/${studentId()}`;
export const api = {
  summary: () => call<Summary>(`${base()}/summary`),
  next: (opts: { section?: SectionId; skill?: string }) => {
    const q = new URLSearchParams();
    if (opts.section) q.set('section', opts.section);
    if (opts.skill) q.set('skill', opts.skill);
    return call<{ question: Question; chance: number }>(`${base()}/next?${q}`);
  },
  answer: (questionId: string, choice: number, seconds: number) => call<AnswerResult>(`${base()}/answers`, { method: 'POST', body: JSON.stringify({ questionId, choice, seconds }) }),
  reset: () => call<Summary>(`${base()}/reset`, { method: 'POST' }),
};
