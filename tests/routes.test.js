const request = require('supertest');
const app = require('../app');
const db = require('../config/db');
const Feedback = require('../models/feedbackModel');
const { csrfFrom, loginAs } = require('./helpers/session');

const validSubmission = {
  type: 'Feedback',
  category: 'General Suggestion',
  subject: 'Longer library hours',
  message: 'Please keep the library open later.',
  urgency: 'Low'
};

describe('Campus Voice routes', () => {
  let studentOne;
  let studentTwo;
  let admin;
  let guidance;
  let teacher;

  beforeAll(async () => {
    studentOne = await loginAs('s1@example.test');
    studentTwo = await loginAs('s2@example.test');
    admin = await loginAs('admin@example.test');
    guidance = await loginAs('guidance@example.test');
    teacher = await loginAs('teacher@example.test');
  });

  afterAll(() => db.close());

  it('GET /health reports ok', async () => {
    const response = await request(app).get('/health');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ok' });
  });

  it('redirects an anonymous visitor away from the student dashboard', async () => {
    const response = await request(app).get('/student/dashboard');

    expect(response.status).toBe(302);
    expect(response.headers.location).toBe('/login');
  });

  it('lets a student see their own submission', async () => {
    const response = await studentOne.get('/student/dashboard');

    expect(response.status).toBe(200);
    expect(response.text).toContain('student-one-only');
  });

  it('does not expose another student’s submission', async () => {
    const response = await studentTwo.get('/student/dashboard');

    expect(response.status).toBe(200);
    expect(response.text).not.toContain('student-one-only');
    expect(response.text).toContain('guidance-only-safety');
  });

  it('refuses a student access to the admin dashboard', async () => {
    const response = await studentOne.get('/admin/dashboard');

    expect(response.status).toBe(403);
  });

  it('refuses an admin access to a Guidance-only feedback item', async () => {
    const response = await admin.get('/admin/feedback/12');

    expect(response.status).toBe(403);
  });

  it('lets Guidance open a Safety item assigned to its queue', async () => {
    const response = await guidance.get('/guidance/feedback/12');

    expect(response.status).toBe(200);
    expect(response.text).toContain('guidance-only-safety');
  });

  it('lets a teacher use the student submissions dashboard', async () => {
    const response = await teacher.get('/student/dashboard');

    expect(response.status).toBe(200);
  });

  it('rejects an invalid submission and retains the typed subject', async () => {
    const subject = 'x'.repeat(101);
    const csrfToken = await csrfFrom(studentOne, '/submit');
    const response = await studentOne.post('/submit').type('form').send({
      ...validSubmission,
      _csrf: csrfToken,
      subject
    });

    expect(response.status).toBe(400);
    expect(response.text).toContain('Subject is too long (max 100 characters).');
    expect(response.text).toContain(`value="${subject}"`);
  });

  it('rejects an overlong message and retains the typed text', async () => {
    const message = 'x'.repeat(2001);
    const csrfToken = await csrfFrom(studentOne, '/submit');
    const response = await studentOne.post('/submit').type('form').send({
      ...validSubmission,
      _csrf: csrfToken,
      message
    });

    expect(response.status).toBe(400);
    expect(response.text).toContain('Message is too long (max 2000 characters).');
    expect(response.text).toContain(message);
  });

  it('redirects after a valid submission and renders the success page on GET', async () => {
    const csrfToken = await csrfFrom(studentOne, '/submit');
    const response = await studentOne.post('/submit').type('form').send({
      ...validSubmission,
      _csrf: csrfToken
    });

    expect(response.status).toBe(303);
    expect(response.headers.location).toMatch(/^\/success\?code=CV-[A-F0-9]+$/);

    const successPage = await studentOne.get(response.headers.location);
    expect(successPage.status).toBe(200);
    expect(successPage.text).toContain('Thank you, we received it.');
  });

  it('refuses a POST without a valid CSRF token', async () => {
    const response = await studentOne.post('/submit').type('form').send(validSubmission);

    expect(response.status).toBe(403);
    expect(response.text).toContain('Your form has expired.');
  });

  it('keeps anonymous submissions unowned and date-only', async () => {
    const csrfToken = await csrfFrom(studentOne, '/submit');
    const response = await studentOne.post('/submit').type('form').send({
      ...validSubmission,
      _csrf: csrfToken,
      anonymous: 'on'
    });

    expect(response.status).toBe(303);
    const code = new URL(response.headers.location, 'http://localhost').searchParams.get('code');
    const item = Feedback.findByCode(code);
    expect(item.user_id).toBeNull();
    expect(item.created_at).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
