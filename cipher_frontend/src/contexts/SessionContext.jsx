import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';

const SessionContext = createContext(null);

const STORAGE_KEY = 'cipher_sessions';

export const SessionProvider = ({ children }) => {
  const [sessions, setSessions] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch { return []; }
  });

  const [currentSession, setCurrentSession] = useState(null);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions)); } catch {}
  }, [sessions]);

  const addSession = useCallback((session) => {
    const newSession = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2),
      timestamp: new Date().toISOString(),
      ...session,
    };
    setSessions(prev => [newSession, ...prev].slice(0, 100));
    setCurrentSession(newSession);
    return newSession;
  }, []);

  const clearSessions = useCallback(() => {
    setSessions([]);
    setCurrentSession(null);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  const getSession = useCallback((id) => {
    return sessions.find(s => s.id === id) || null;
  }, [sessions]);

  return (
    <SessionContext.Provider value={{
      sessions, currentSession, setCurrentSession,
      addSession, clearSessions, getSession,
      sessionCount: sessions.length,
    }}>
      {children}
    </SessionContext.Provider>
  );
};

export const useSession = () => {
  const context = useContext(SessionContext);
  if (!context) throw new Error('useSession must be used within SessionProvider');
  return context;
};
