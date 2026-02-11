/**
 * KnowledgeContext.jsx
 * C.I.P.H.E.R. v3.0 - Living/Learning Knowledge Base Context
 * Manages knowledge stats, recent learnings, and learn-from-interaction API.
 * N.O.R.M.A. pattern context provider.
 */

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { useUserProfile } from './UserProfileContext';
import { learnKnowledge, getKnowledgeStats } from '../services/api';

const KnowledgeContext = createContext(null);

export const KnowledgeProvider = ({ children }) => {
  const { activeProfileId } = useUserProfile();
  const [knowledgeStats, setKnowledgeStats] = useState({
    totalEntries: 0,
    categories: {},
    level: 1,
    xp: 0,
    lastActivity: null,
  });
  const [recentLearnings, setRecentLearnings] = useState([]);

  const refreshStats = useCallback(async () => {
    try {
      const stats = await getKnowledgeStats(activeProfileId);
      setKnowledgeStats({
        totalEntries: stats.total_entries || 0,
        categories: stats.categories || {},
        level: stats.level || 1,
        xp: stats.xp || 0,
        lastActivity: stats.last_activity || null,
      });
    } catch {
      // Backend not available -- use defaults
    }
  }, [activeProfileId]);

  useEffect(() => {
    refreshStats();
  }, [refreshStats]);

  const learnFromInteraction = useCallback(async (sourceModule, content, category = 'learning_history') => {
    try {
      await learnKnowledge(activeProfileId, category, sourceModule, content);
      setRecentLearnings((prev) => [
        { sourceModule, content, timestamp: new Date().toISOString() },
        ...prev.slice(0, 9),
      ]);
      refreshStats();
    } catch {
      // Silently fail -- knowledge is non-critical
    }
  }, [activeProfileId, refreshStats]);

  return (
    <KnowledgeContext.Provider value={{
      knowledgeStats,
      recentLearnings,
      learnFromInteraction,
      refreshStats,
    }}>
      {children}
    </KnowledgeContext.Provider>
  );
};

export const useKnowledge = () => {
  const context = useContext(KnowledgeContext);
  if (!context) throw new Error('useKnowledge must be used within KnowledgeProvider');
  return context;
};
