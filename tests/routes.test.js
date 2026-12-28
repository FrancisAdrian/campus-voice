const request = require('supertest');
const app = require('../app');
const db = require('./setup/test-db');
const { csrfFrom, loginAs } = require('./helpers/session');

beforeAll(async () => {
  await db.reset();
});

afterAll(async () => {
  await db.pool.end();
});

describe('public routes', () => {
  it('GET /health reports ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('GET /track renders a PostgreSQL timestamp', async () => {
    const res = await request(app).get('/track?code=CV-TEST-0007');
    expect(res.status).toBe(200);
    expect(res.text).toContain('Library hours');
    expect(res.text).toContain('2026-10-24');
  });
});

describe('anonymous access', () => {
  it('redirects an anonymous user away from a protected dashboard', async () => {
    const res = await request(app).get('/student/dashboard');
    expect([302, 303]).toContain(res.status);
    expect(res.headers.location).toBe('/login');
  });
});

describe('POST /submit', () => {
  let s1;
  beforeAll(async () => {
    s1 = await loginAs('s1@school.edu');
  });

  it('redirects with 303 after a valid submission', async () => {
    const _csrf = await csrfFrom(s1, '/submit');
    const res = await s1.post('/submit').type('form').send({
      _csrf,
      type: 'Feedback',
      category: 'General Suggestion',
      subject: 'Library hours',
      message: 'Please extend library hours.',
      urgency: 'Medium'
    });
    expect(res.status).toBe(303);
    expect(res.headers.location).toBe('/submit/success');
  });

  it('rejects invalid input with 422 and keeps typed values', async () => {
    const _csrf = await csrfFrom(s1, '/submit');
    const res = await s1.post('/submit').type('form').send({
      _csrf,
      type: 'Feedback',
      category: 'General Suggestion',
      subject: 'abc',
      message: 'Test',
      urgency: 'Low'
    });
    expect(res.status).toBe(422);
    expect(res.text).toContain('Subject must be 5–100 characters.');
    expect(res.text).toContain('value="abc"');
  });

  it('refuses a POST without a CSRF token', async () => {
    const res = await s1.post('/submit').type('form').send({
      type: 'Feedback',
      category: 'General Suggestion',
      subject: 'Library hours',
      message: 'Please extend library hours.',
      urgency: 'Medium'
    });
    expect(res.status).toBe(403);
  });
});

describe('ownership and roles', () => {
  it('student s2 cannot read request 7 owned by s1', async () => {
    const s2 = await loginAs('s2@school.edu');
    const res = await s2.get('/student/feedback/7');
    expect(res.status).toBe(404);
    expect(res.text).not.toContain('Please extend library hours');
  });

  it('student s1 can read their own request 7', async () => {
    const s1 = await loginAs('s1@school.edu');
    const res = await s1.get('/student/feedback/7');
    expect(res.status).toBe(200);
    expect(res.text).toContain('CV-TEST-0007');
  });

  it('a student is refused the admin dashboard with 403', async () => {
    const s1 = await loginAs('s1@school.edu');
    const res = await s1.get('/admin/dashboard');
    expect(res.status).toBe(403);
  });

  it('staff can open reports', async () => {
    const staff = await loginAs('staff1@school.edu');
    const res = await staff.get('/reports');
    expect(res.status).toBe(200);
  });

  it('a new student sees the empty state', async () => {
    const s3 = await loginAs('s3@school.edu');
    const res = await s3.get('/student/dashboard');
    expect(res.status).toBe(200);
    expect(res.text).toContain('You have not sent anything under your name yet');
  });
});
