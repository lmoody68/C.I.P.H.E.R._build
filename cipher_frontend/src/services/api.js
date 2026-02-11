// C.I.P.H.E.R. v3.0 — Centralized API Client
// Uses fetch() directly — NO axios (matches N.O.R.M.A. pattern)

import config from '../config/config';

const API_URL = config.API_URL;

class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

const handleResponse = async (response) => {
  if (!response.ok) {
    let errorData;
    try { errorData = await response.json(); } catch { errorData = null; }
    throw new ApiError(
      errorData?.detail || `Request failed with status ${response.status}`,
      response.status,
      errorData
    );
  }
  return response.json();
};

const request = async (endpoint, options = {}) => {
  const url = `${API_URL}${endpoint}`;
  const defaultHeaders = { 'Content-Type': 'application/json' };
  const config = {
    ...options,
    headers: { ...defaultHeaders, ...options.headers },
  };
  const response = await fetch(url, config);
  return handleResponse(response);
};

// Health
export const checkHealth = () => request('/health');

// Resolution Engine
export const analyzeIssue = (issueType, description) =>
  request('/analyze', { method: 'POST', body: JSON.stringify({ issue_type: issueType, description }) });

// Job Intelligence
export const searchJobs = (title, location = 'Remote', maxResults = 10) =>
  request(`/jobs/search?title=${encodeURIComponent(title)}&location=${encodeURIComponent(location)}&max_results=${maxResults}`);

// Interview
export const startInterview = (domain, difficulty) =>
  request('/api/interview/start', { method: 'POST', body: JSON.stringify({ domain, difficulty }) });

export const answerInterview = (sessionId, questionId, answer) =>
  request('/api/interview/answer', { method: 'POST', body: JSON.stringify({ session_id: sessionId, question_id: questionId, answer }) });

export const gradeInterview = (sessionId) =>
  request(`/api/interview/${sessionId}/grade`);

// Resume
export const analyzeResume = (resumeText, targetRole) =>
  request('/api/resume/analyze', { method: 'POST', body: JSON.stringify({ resume_text: resumeText, target_role: targetRole }) });

// Skills Gap
export const analyzeSkillsGap = (resumeText, jobTitle) =>
  request('/api/skills-gap/analyze', { method: 'POST', body: JSON.stringify({ resume_text: resumeText, job_title: jobTitle }) });

// Multi-LLM
export const getProviders = () => request('/api/llm/providers');

export const queryLLM = (query, providers, consensusMode = true) =>
  request('/api/llm/query', { method: 'POST', body: JSON.stringify({ query, providers, consensus_mode: consensusMode }) });

// Sessions
export const getSessionHistory = () => request('/api/sessions/history');

// OJT Agent
export const askOJT = (question, domain, level) =>
  request('/api/ojt/ask', { method: 'POST', body: JSON.stringify({ question, domain, level }) });

export const getITDomains = () => request('/api/ojt/it-domains');

// Notebook
export const uploadNotebook = (formData) =>
  fetch(`${API_URL}/api/notebook/upload`, { method: 'POST', body: formData }).then(handleResponse);

export const analyzeNotebook = (notebookId) =>
  request('/api/notebook/analyze', { method: 'POST', body: JSON.stringify({ notebook_id: notebookId }) });

// Resume File Upload
export const uploadResumeFile = (contentBase64, filename, fileType) =>
  request('/api/resume/upload-file', { method: 'POST', body: JSON.stringify({ content_base64: contentBase64, filename, file_type: fileType }) });

// Resume Rewrite
export const rewriteResume = (resumeText, jobDescription, targetRole, rewriteMode) =>
  request('/api/resume/rewrite', { method: 'POST', body: JSON.stringify({ resume_text: resumeText, job_description: jobDescription, target_role: targetRole, rewrite_mode: rewriteMode }) });

// Knowledge Base
export const learnKnowledge = (profileId, category, sourceModule, content) =>
  request('/api/knowledge/learn', { method: 'POST', body: JSON.stringify({ profile_id: profileId, category, source_module: sourceModule, content }) });

export const recallKnowledge = (profileId, category, query, limit = 20) =>
  request(`/api/knowledge/recall?profile_id=${encodeURIComponent(profileId)}&category=${encodeURIComponent(category || '')}&query=${encodeURIComponent(query || '')}&limit=${limit}`);

export const getKnowledgeStats = (profileId) =>
  request(`/api/knowledge/stats?profile_id=${encodeURIComponent(profileId)}`);

// Chat / Conversational Q&A
export const askCipher = (question, profileName, domain = null) =>
  request('/api/chat/ask', { method: 'POST', body: JSON.stringify({ question, profile_name: profileName, domain }) });

export { ApiError };
export default { checkHealth, analyzeIssue, searchJobs, startInterview, answerInterview, gradeInterview, analyzeResume, analyzeSkillsGap, getProviders, queryLLM, getSessionHistory, askOJT, getITDomains, uploadNotebook, analyzeNotebook, uploadResumeFile, rewriteResume, learnKnowledge, recallKnowledge, getKnowledgeStats, askCipher };
