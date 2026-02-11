import React, { createContext, useContext, useState, useCallback } from 'react';

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  const [activeTab, setActiveTab] = useState('home');
  const [darkMode, setDarkMode] = useState(true);
  const [globalLoading, setGlobalLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [entranceComplete, setEntranceComplete] = useState(false);

  const toggleSidebar = useCallback(() => setSidebarOpen(prev => !prev), []);
  const toggleDarkMode = useCallback(() => setDarkMode(prev => !prev), []);

  const navigateTo = useCallback((tab) => {
    setActiveTab(tab);
    setSidebarOpen(false);
  }, []);

  return (
    <AppContext.Provider value={{
      activeTab, setActiveTab, navigateTo,
      darkMode, toggleDarkMode,
      globalLoading, setGlobalLoading,
      sidebarOpen, setSidebarOpen, toggleSidebar,
      entranceComplete, setEntranceComplete,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
