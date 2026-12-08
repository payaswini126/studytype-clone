import request from 'supertest';
import { describe, expect, it } from 'vitest';
import app from '../src/app.js';

describe('api', () => {
  it('health', async () => {
    const r = await request(app).get('/api/health');
    expect(r.status).toBe(200);
    expect(r.body.ok).toBe(true);
  });
  it('seeds a student and answers a question end to end', async () => {
    const s = await request(app).get('/api/students/test-1234/summary');
    expect(s.status).toBe(200);
    expect(s.body.projected.total).toBeGreaterThan(400);
    expect(s.body.history.length).toBeGreaterThan(5);
    const n = await request(app).get('/api/students/test-1234/next');
    expect(n.body.question.answer).toBeUndefined();
    const a = await request(app).post('/api/students/test-1234/answers').send({ questionId: n.body.question.id, choice: 0, seconds: 30 });
    expect(a.status).toBe(200);
    expect(typeof a.body.correct).toBe('boolean');
    expect(a.body.summary.session.answered).toBe(1);
  });
  it('validates input', async () => {
    expect((await request(app).get('/api/students/BAD!/summary')).status).toBe(400);
    expect((await request(app).post('/api/students/test-1234/answers').send({ questionId: 'nope', choice: 0 })).status).toBe(400);
    expect((await request(app).get('/api/nope')).status).toBe(404);
  });
});
