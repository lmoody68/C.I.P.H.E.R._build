// C.I.P.H.E.R. v3.0 - TabBar Component (Mobile Bottom Navigation)
// N.O.R.M.A. pattern: inline CSS-in-JS + companion Navigation.css

import React, { useMemo, useCallback } from 'react';
import { useApp } from '../../contexts/AppContext';
import { useResponsive } from '../../hooks/useResponsive';
import { TABS } from '../../utils/constants';
import THEME from '../../utils/theme';
import './Navigation.css';

// The 5 most important tabs for quick mobile access
const MOBILE_TABS = [
  { id: TABS.HOME, label: 'Home', icon: 'H' },
  { id: TABS.OJT, label: 'OJT', icon: 'Q' },
  { id: TABS.STUDY_HUB, label: 'Study', icon: 'J' },
  { id: TABS.RESOLUTION, label: 'Resolve', icon: 'R' },
  { id: TABS.SETTINGS, label: 'Settings', icon: 'G' },
];

const TabBar = () => {
  const { activeTab, navigateTo } = useApp();
  const { isMobile } = useResponsive();

  // ── Inline styles (N.O.R.M.A. pattern) ──
  const styles = useMemo(() => ({
    tabbar: {
      display: isMobile ? 'flex' : 'none',
      position: 'fixed',
      bottom: 0,
      left: 0,
      right: 0,
      height: '56px',
      background: THEME.colors.bgSecondary,
      borderTop: `1px solid ${THEME.colors.border}`,
      zIndex: THEME.zIndex.sticky,
      alignItems: 'center',
      justifyContent: 'space-around',
      padding: '0 4px',
      backdropFilter: 'blur(12px)',
      WebkitBackdropFilter: 'blur(12px)',
    },
  }), [isMobile]);

  const getItemStyle = useCallback((tabId) => {
    const isActive = activeTab === tabId;
    return {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '2px',
      flex: 1,
      height: '100%',
      background: 'none',
      border: 'none',
      color: isActive ? THEME.colors.cyan : THEME.colors.textMuted,
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      padding: '4px 0',
      position: 'relative',
    };
  }, [activeTab]);

  const getIconStyle = useCallback((tabId) => {
    const isActive = activeTab === tabId;
    return {
      width: '28px',
      height: '28px',
      borderRadius: '6px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: THEME.fonts.heading,
      fontSize: '0.7rem',
      fontWeight: 700,
      transition: 'all 0.2s ease',
      background: isActive ? 'rgba(0, 212, 255, 0.15)' : 'transparent',
      boxShadow: isActive ? '0 0 8px rgba(0, 212, 255, 0.2)' : 'none',
    };
  }, [activeTab]);

  const getLabelStyle = useCallback(() => ({
    fontFamily: THEME.fonts.body,
    fontSize: '0.62rem',
    fontWeight: 600,
    letterSpacing: '0.3px',
  }), []);

  const getIndicatorStyle = useCallback((tabId) => {
    const isActive = activeTab === tabId;
    return {
      position: 'absolute',
      top: 0,
      left: '50%',
      transform: 'translateX(-50%)',
      width: '24px',
      height: '2px',
      background: isActive ? THEME.colors.cyan : 'transparent',
      borderRadius: '0 0 2px 2px',
      boxShadow: isActive ? `0 0 8px ${THEME.colors.cyanGlow}` : 'none',
      transition: 'all 0.2s ease',
    };
  }, [activeTab]);

  const handleTabClick = useCallback((tabId) => {
    navigateTo(tabId);
  }, [navigateTo]);

  // Only render on mobile
  if (!isMobile) return null;

  return (
    <nav
      className="cipher-tabbar"
      style={styles.tabbar}
      role="tablist"
      aria-label="Quick navigation"
    >
      {MOBILE_TABS.map((tab) => (
        <button
          key={tab.id}
          className={`cipher-tabbar__item${activeTab === tab.id ? ' cipher-tabbar__item--active' : ''}`}
          style={getItemStyle(tab.id)}
          onClick={() => handleTabClick(tab.id)}
          role="tab"
          aria-selected={activeTab === tab.id}
          aria-label={tab.label}
        >
          {/* Active indicator bar */}
          <span style={getIndicatorStyle(tab.id)} aria-hidden="true" />

          {/* Icon */}
          <span
            className="cipher-tabbar__icon"
            style={getIconStyle(tab.id)}
            aria-hidden="true"
          >
            {tab.icon}
          </span>

          {/* Label */}
          <span className="cipher-tabbar__label" style={getLabelStyle()}>
            {tab.label}
          </span>
        </button>
      ))}
    </nav>
  );
};

export default TabBar;
