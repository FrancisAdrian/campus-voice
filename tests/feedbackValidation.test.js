const { validateFeedback } = require('../lib/feedbackValidation');

const validInput = {
  type: 'Feedback',
  category: 'General Suggestion',
  subject: 'Campus library hours',
  message: 'Please extend the library hours.',
  urgency: 'Low'
};

describe('validateFeedback', () => {
  it('accepts a valid feedback submission', () => {
    const result = validateFeedback(validInput);

    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('trims text fields before returning their values', () => {
    const result = validateFeedback({
      ...validInput,
      subject: '  Library hours  ',
      message: '  Please extend the hours.  '
    });

    expect(result.value.subject).toBe('Library hours');
    expect(result.value.message).toBe('Please extend the hours.');
  });

  it('rejects an unknown category', () => {
    const result = validateFeedback({ ...validInput, category: 'Diplomas' });

    expect(result.errors).toContain('Choose a category from the list.');
  });

  it('rejects an unknown feedback type', () => {
    const result = validateFeedback({ ...validInput, type: 'Complaint' });

    expect(result.errors).toContain('Choose Feedback or Suggestion.');
  });

  it('rejects an unknown urgency', () => {
    const result = validateFeedback({ ...validInput, urgency: 'Immediate' });

    expect(result.errors).toContain('Choose an urgency level from the list.');
  });

  it('rejects missing required fields', () => {
    const result = validateFeedback({ ...validInput, subject: ' ', message: '' });

    expect(result.errors).toContain('Please fill in all required fields.');
  });

  it.each([
    ['empty after trimming', ' ', false],
    ['one character (minimum)', 'x', true],
    ['2000 characters (maximum)', 'x'.repeat(2000), true],
    ['2001 characters (above maximum)', 'x'.repeat(2001), false]
  ])('validates message length: %s', (_label, message, expected) => {
    expect(validateFeedback({ ...validInput, message }).valid).toBe(expected);
  });

  it.each([
    ['100 characters (maximum)', 'x'.repeat(100), true],
    ['101 characters (above maximum)', 'x'.repeat(101), false]
  ])('validates subject length: %s', (_label, subject, expected) => {
    expect(validateFeedback({ ...validInput, subject }).valid).toBe(expected);
  });

  it('handles a missing or non-object body without throwing', () => {
    expect(validateFeedback().valid).toBe(false);
    expect(validateFeedback(null).valid).toBe(false);
    expect(validateFeedback('not a form body').valid).toBe(false);
  });

  it('accepts Unicode and apostrophes in text fields', () => {
    const result = validateFeedback({
      ...validInput,
      subject: 'Peñafrancia O’Brien',
      message: 'Please consider this student’s suggestion.'
    });

    expect(result.valid).toBe(true);
  });

  it('sets anonymous only for the checked form value', () => {
    expect(validateFeedback({ ...validInput, anonymous: 'on' }).value.anonymous).toBe(true);
    expect(validateFeedback(validInput).value.anonymous).toBe(false);
  });
});
