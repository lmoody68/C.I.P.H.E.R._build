// C.I.P.H.E.R. v3.0 — Multi-LLM Consensus Service
import { queryLLM, getProviders } from './api';

export const queryWithConsensus = async (question, selectedProviders, options = {}) => {
  const { consensusMode = true, timeout = 30000 } = options;
  const result = await queryLLM(question, selectedProviders, consensusMode);
  return {
    consensus: result.consensus || null,
    responses: result.responses || [],
    agreement: result.agreement_score || 0,
    dissent: result.dissenting_views || [],
    sources: result.sources || [],
    cost: result.total_cost || 0,
    latency: result.latency_ms || 0,
  };
};

export const getProviderStatus = async () => {
  const result = await getProviders();
  return result.providers || [];
};

// Route query to best providers based on topic
export const getRecommendedProviders = (topic) => {
  const routes = {
    math: ['deepseek', 'gemini', 'wolfram'],
    code: ['groq', 'deepseek', 'claude'],
    concept: ['claude', 'gemini', 'openai'],
    research: ['perplexity', 'gemini'],
    troubleshooting: ['claude', 'openai', 'gemini'],
    quick: ['groq', 'gemini'],
  };
  return routes[topic] || routes.concept;
};

export default { queryWithConsensus, getProviderStatus, getRecommendedProviders };
