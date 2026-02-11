import React, { createContext, useContext, useState, useCallback } from 'react';

const MultiLLMContext = createContext(null);

const DEFAULT_PROVIDERS = [
  { id: 'gemini', name: 'Google Gemini', tier: 'free', status: 'unknown', costPer1M: 0 },
  { id: 'groq', name: 'Groq (Llama)', tier: 'free', status: 'unknown', costPer1M: 0 },
  { id: 'deepseek', name: 'DeepSeek-V3', tier: 'cheap', status: 'unknown', costPer1M: 0.27 },
  { id: 'together', name: 'Together.ai', tier: 'cheap', status: 'unknown', costPer1M: 0.50 },
  { id: 'claude', name: 'Claude Sonnet', tier: 'premium', status: 'unknown', costPer1M: 3.00 },
  { id: 'openai', name: 'GPT-4o-mini', tier: 'premium', status: 'unknown', costPer1M: 0.15 },
  { id: 'perplexity', name: 'Perplexity Sonar', tier: 'premium', status: 'unknown', costPer1M: 1.00 },
  { id: 'mistral', name: 'Mistral Large', tier: 'premium', status: 'unknown', costPer1M: 2.00 },
  { id: 'wolfram', name: 'WolframAlpha', tier: 'specialized', status: 'unknown', costPer1M: 0 },
  { id: 'cohere', name: 'Cohere', tier: 'specialized', status: 'unknown', costPer1M: 1.00 },
  { id: 'huggingface', name: 'HuggingFace', tier: 'specialized', status: 'unknown', costPer1M: 0 },
];

export const MultiLLMProvider = ({ children }) => {
  const [providers, setProviders] = useState(DEFAULT_PROVIDERS);
  const [consensusMode, setConsensusMode] = useState(true);
  const [selectedProviders, setSelectedProviders] = useState(['gemini', 'groq', 'deepseek']);
  const [totalCost, setTotalCost] = useState(0);
  const [queryCount, setQueryCount] = useState(0);
  const [queryHistory, setQueryHistory] = useState([]);

  const updateProviderStatus = useCallback((providerId, status) => {
    setProviders(prev => prev.map(p => p.id === providerId ? { ...p, status } : p));
  }, []);

  const addQueryCost = useCallback((cost) => {
    setTotalCost(prev => prev + cost);
    setQueryCount(prev => prev + 1);
  }, []);

  const addToHistory = useCallback((query) => {
    setQueryHistory(prev => [{ ...query, timestamp: new Date().toISOString() }, ...prev].slice(0, 200));
  }, []);

  const toggleProvider = useCallback((providerId) => {
    setSelectedProviders(prev =>
      prev.includes(providerId)
        ? prev.filter(id => id !== providerId)
        : [...prev, providerId]
    );
  }, []);

  return (
    <MultiLLMContext.Provider value={{
      providers, setProviders, updateProviderStatus,
      consensusMode, setConsensusMode,
      selectedProviders, setSelectedProviders, toggleProvider,
      totalCost, addQueryCost, queryCount,
      queryHistory, addToHistory,
    }}>
      {children}
    </MultiLLMContext.Provider>
  );
};

export const useMultiLLM = () => {
  const context = useContext(MultiLLMContext);
  if (!context) throw new Error('useMultiLLM must be used within MultiLLMProvider');
  return context;
};
