import { describe, expect, it } from 'vitest';
import { buildPlan, pickNext, projectScore, updateTheta } from '../src/engine.js';
import { QUESTIONS, SKILLS } from '../src/questions.js';

describe('question bank', () => {
  it('has 3 difficulties per skill and valid answers', () => {
    for (const s of SKILLS) {
      const qs = QUESTIONS.filter((q) => q.skill === s.id);
      expect(qs.map((q) => q.difficulty).sort()).toEqual([-1, 0, 1]);
    }
    for (const q of QUESTIONS) expect(q.answer).toBeLessThan(q.choices.length);
    expect(new Set(QUESTIONS.map((q) => q.id)).size).toBe(QUESTIONS.length);
  });
});

describe('scoring', () => {
  it('projects 400-1600 and is 1000 at neutral mastery', () => {
    const zero = Object.fromEntries(SKILLS.map((s) => [s.id, 0]));
    expect(projectScore(zero)).toEqual({ math: 500, rw: 500, total: 1000 });
    const top = Object.fromEntries(SKILLS.map((s) => [s.id, 3]));
    expect(projectScore(top).total).toBeLessThanOrEqual(1600);
  });
  it('correct answers raise theta, wrong answers lower it, harder items move it more when right', () => {
    expect(updateTheta(0, 0, true)).toBeGreaterThan(0);
    expect(updateTheta(0, 0, false)).toBeLessThan(0);
    expect(updateTheta(0, 1, true)).toBeGreaterThan(updateTheta(0, -1, true));
  });
  it('plan is sorted by point gain', () => {
    const plan = buildPlan({});
    for (let i = 1; i < plan.length; i++) expect(plan[i - 1].gain).toBeGreaterThanOrEqual(plan[i].gain);
  });
});

describe('adaptive picking', () => {
  it('matches difficulty to ability and avoids recent items', () => {
    expect(pickNext({ lin: 2 }, [], { skill: 'lin' }).difficulty).toBe(1);
    expect(pickNext({ lin: -2 }, [], { skill: 'lin' }).difficulty).toBe(-1);
    const q = pickNext({ lin: 2 }, ['lin-3'], { skill: 'lin' });
    expect(q.id).not.toBe('lin-3');
  });
  it('respects section filter', () => {
    expect(pickNext({}, [], { section: 'rw' }).skill).toMatch(/words|central|transitions|boundaries|form/);
  });
});
