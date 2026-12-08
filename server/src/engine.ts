// Pure scoring + adaptivity logic (no I/O) so it can be unit-tested.
import { QUESTIONS, SKILLS, type Question, type SectionId, type Skill } from './questions.js';

export const K = 0.6; // learning-rate of the Elo-style update
export const TARGET_P = 0.7; // aim for questions the student gets right ~70% of the time

export const sigmoid = (x: number) => 1 / (1 + Math.exp(-x));
export const clampTheta = (t: number) => Math.max(-3, Math.min(3, t));

export type Thetas = Record<string, number>;

export function probabilityCorrect(theta: number, difficulty: number) {
  return sigmoid(theta - difficulty);
}

/** Elo / Rasch-style update after one answer. */
export function updateTheta(theta: number, difficulty: number, correct: boolean) {
  const p = probabilityCorrect(theta, difficulty);
  return clampTheta(theta + K * ((correct ? 1 : 0) - p));
}

export function sectionWeight(section: SectionId) {
  return SKILLS.filter((s) => s.section === section).reduce((a, s) => a + s.weight, 0);
}

const round10 = (n: number) => Math.round(n / 10) * 10;

/** Projected SAT score: each section 200-800, skill mastery weighted by how often the skill shows up. */
export function projectScore(thetas: Thetas) {
  const section = (id: SectionId) => {
    const w = sectionWeight(id);
    const m = SKILLS.filter((s) => s.section === id).reduce((a, s) => a + s.weight * sigmoid(thetas[s.id] ?? 0), 0) / w;
    return round10(200 + 600 * m);
  };
  const math = section('math');
  const rw = section('rw');
  return { math, rw, total: math + rw };
}

/** Points a student could gain on the 1600 scale by lifting this skill one "step" (+0.8 θ ≈ a focused 10-question set). */
export function pointGain(skill: Skill, theta: number) {
  const w = sectionWeight(skill.section);
  const raw = (600 * skill.weight * (sigmoid(theta + 0.8) - sigmoid(theta))) / w;
  return Math.round(raw * 10) / 10;
}

export interface PlanTask { skill: string; name: string; section: SectionId; emoji: string; color: string; mastery: number; gain: number; minutes: number; reason: string }

export function buildPlan(thetas: Thetas): PlanTask[] {
  return SKILLS.map((s) => {
    const theta = thetas[s.id] ?? 0;
    const mastery = Math.round(sigmoid(theta) * 100);
    const gain = pointGain(s, theta);
    const minutes = 10 + Math.round((1 - sigmoid(theta)) * 15);
    const reason = mastery < 40 ? 'Foundations first: big room to grow' : mastery < 70 ? 'Sweet spot: fastest points per minute' : 'Polish: protect these points';
    return { skill: s.id, name: s.name, section: s.section, emoji: s.emoji, color: s.color, mastery, gain, minutes, reason };
  }).sort((a, b) => b.gain - a.gain || a.mastery - b.mastery);
}

/**
 * Pick the next question. If no skill is forced, practise the skill with the biggest point gain
 * (within the optional section). Inside the skill, pick the unseen-recently item whose difficulty is
 * closest to the one that gives a ~70% chance of success.
 */
export function pickNext(thetas: Thetas, recentIds: string[], opts: { skill?: string; section?: SectionId } = {}): Question {
  let skillId = opts.skill;
  if (!skillId || !SKILLS.some((s) => s.id === skillId)) {
    const plan = buildPlan(thetas).filter((t) => !opts.section || t.section === opts.section);
    // Avoid drilling the same skill three times in a row: skip skills of the last 2 answers when possible.
    const lastSkills = recentIds.slice(0, 2).map((id) => QUESTIONS.find((q) => q.id === id)?.skill);
    skillId = (plan.find((t) => !lastSkills.includes(t.skill)) ?? plan[0]).skill;
  }
  const theta = thetas[skillId] ?? 0;
  const ideal = theta - Math.log(TARGET_P / (1 - TARGET_P));
  const pool = QUESTIONS.filter((q) => q.skill === skillId);
  const recency = (id: string) => { const i = recentIds.indexOf(id); return i === -1 ? Infinity : i; };
  return [...pool].sort((a, b) => {
    const ra = recency(a.id), rb = recency(b.id);
    const freshA = ra > 3 ? 1 : 0, freshB = rb > 3 ? 1 : 0; // items not in the last few answers win
    if (freshA !== freshB) return freshB - freshA;
    if (!freshA && ra !== rb) return rb - ra; // all recent: least recently seen first
    return Math.abs(a.difficulty - ideal) - Math.abs(b.difficulty - ideal);
  })[0];
}

export function publicQuestion(q: Question) {
  const skill = SKILLS.find((s) => s.id === q.skill)!;
  const { answer: _a, explanation: _e, ...rest } = q;
  return { ...rest, skillName: skill.name, section: skill.section, color: skill.color, emoji: skill.emoji };
}
