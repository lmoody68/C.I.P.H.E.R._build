// C.I.P.H.E.R. v3.0 — Unified Error Handler
import { showToast } from '../components/common/Toast';

export const handleError = (error, context = '') => {
  console.error(`[C.I.P.H.E.R.] ${context}:`, error);

  if (error.name === 'ApiError') {
    if (error.status === 401) {
      showToast('Authentication required. Please check your API keys.', 'error');
    } else if (error.status === 429) {
      showToast('Rate limit exceeded. Please wait a moment.', 'warning');
    } else if (error.status >= 500) {
      showToast('Server error. Please try again later.', 'error');
    } else {
      showToast(error.message || 'Request failed.', 'error');
    }
  } else if (error.name === 'TypeError' && error.message.includes('fetch')) {
    showToast('Cannot connect to server. Is the backend running?', 'error');
  } else {
    showToast(error.message || 'An unexpected error occurred.', 'error');
  }
};

export const withErrorHandling = (fn, context = '') => {
  return async (...args) => {
    try {
      return await fn(...args);
    } catch (error) {
      handleError(error, context);
      return null;
    }
  };
};

export default { handleError, withErrorHandling };
