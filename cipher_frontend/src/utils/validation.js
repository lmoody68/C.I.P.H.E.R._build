// C.I.P.H.E.R. v3.0 — Form Validation Helpers

export const validateResumeText = (text) => {
  if (!text || typeof text !== 'string') return { valid: false, error: 'Resume text is required' };
  const trimmed = text.trim();
  if (trimmed.length < 50) return { valid: false, error: 'Resume text is too short (min 50 characters)' };
  if (trimmed.length > 20000) return { valid: false, error: 'Resume text is too long (max 20,000 characters)' };
  return { valid: true, error: null };
};

export const validateQuery = (query) => {
  if (!query || typeof query !== 'string') return { valid: false, error: 'Query is required' };
  const trimmed = query.trim();
  if (trimmed.length < 3) return { valid: false, error: 'Query is too short (min 3 characters)' };
  if (trimmed.length > 5000) return { valid: false, error: 'Query is too long (max 5,000 characters)' };
  return { valid: true, error: null };
};

export const validateJobSearch = (title) => {
  if (!title || typeof title !== 'string') return { valid: false, error: 'Job title is required' };
  if (title.trim().length < 2) return { valid: false, error: 'Job title is too short' };
  return { valid: true, error: null };
};

export const validateNotebookFile = (file) => {
  if (!file) return { valid: false, error: 'No file selected' };
  if (!file.name.endsWith('.ipynb')) return { valid: false, error: 'Only .ipynb files are accepted' };
  if (file.size > 50 * 1024 * 1024) return { valid: false, error: 'File is too large (max 50MB)' };
  return { valid: true, error: null };
};

export const validateInterviewAnswer = (answer) => {
  if (!answer || typeof answer !== 'string') return { valid: false, error: 'Answer is required' };
  if (answer.trim().length < 10) return { valid: false, error: 'Please provide a more detailed answer' };
  return { valid: true, error: null };
};

export default { validateResumeText, validateQuery, validateJobSearch, validateNotebookFile, validateInterviewAnswer };
