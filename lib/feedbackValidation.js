const CATEGORIES = [
  'Academics',
  'Facilities',
  'Safety',
  'Bullying / Well-being',
  'Teacher Concern',
  'Canteen',
  'Extracurriculars',
  'General Suggestion',
  'Others'
];
const URGENCY = ['Low', 'Medium', 'High'];
const TYPES = ['Feedback', 'Suggestion'];

function validateFeedback(input = {}) {
  const body = input && typeof input === 'object' && !Array.isArray(input) ? input : {};
  const value = {
    type: typeof body.type === 'string' ? body.type : '',
    category: typeof body.category === 'string' ? body.category : '',
    subject: typeof body.subject === 'string' ? body.subject.trim() : '',
    message: typeof body.message === 'string' ? body.message.trim() : '',
    urgency: typeof body.urgency === 'string' ? body.urgency : '',
    anonymous: body.anonymous === 'on' || body.anonymous === true
  };
  const errors = [];

  if (!value.category || !value.subject || !value.message) {
    errors.push('Please fill in all required fields.');
  }
  if (value.category && !CATEGORIES.includes(value.category)) {
    errors.push('Choose a category from the list.');
  }
  if (!TYPES.includes(value.type)) errors.push('Choose Feedback or Suggestion.');
  if (!URGENCY.includes(value.urgency)) errors.push('Choose an urgency level from the list.');
  if (value.subject.length > 100) errors.push('Subject is too long (max 100 characters).');
  if (value.message.length > 2000) errors.push('Message is too long (max 2000 characters).');

  return { valid: errors.length === 0, errors, value };
}

module.exports = { CATEGORIES, URGENCY, TYPES, validateFeedback };
