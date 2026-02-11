// C.I.P.H.E.R. v3.0 - Sidebar Component
// N.O.R.M.A. pattern: inline CSS-in-JS + companion Navigation.css

import React, { useMemo, useCallback } from 'react';
import { useApp } from '../../contexts/AppContext';
import { useResponsive } from '../../hooks/useResponsive';
import { TAB_CONFIG } from '../../utils/constants';
import THEME from '../../utils/theme';
import './Navigation.css';

const Sidebar = () => {
  const { activeTab, navigateTo, sidebarOpen, toggleSidebar } = useApp();
  const { isMobile } = useResponsive();

  // ── Inline styles (N.O.R.M.A. pattern) ──
  const styles = useMemo(() => ({
    sidebar: {
      position: 'fixed',
      top: isMobile ? 0 : '60px',
      left: 0,
      bottom: 0,
      width: isMobile ? '280px' : '260px',
      background: THEME.colors.bgSecondary,
      borderRight: `1px solid ${THEME.colors.border}`,
      overflowY: 'auto',
      overflowX: 'hidden',
      zIndex: isMobile ? 250 : 150,
      transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      transform: sidebarOpen ? 'translateX(0)' : 'translateX(-100%)',
      display: 'flex',
      flexDirection: 'column',
      paddingTop: isMobile ? '12px' : '0',
    },
    backdrop: {
      display: isMobile && sidebarOpen ? 'block' : 'none',
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0, 0, 0, 0.7)',
      zIndex: 140,
      opacity: isMobile && sidebarOpen ? 1 : 0,
      transition: 'opacity 0.3s ease',
    },
    closeBtn: {
      display: isMobile ? 'flex' : 'none',
      position: 'absolute',
      top: '8px',
      right: '8px',
      background: 'none',
      border: `1px solid ${THEME.colors.border}`,
      color: THEME.colors.textSecondary,
      width: '32px',
      height: '32px',
      borderRadius: THEME.borderRadius.md,
      cursor: 'pointer',
      fontSize: '18px',
      alignItems: 'center',
      justifyContent: 'center',
      transition: THEME.transitions.normal,
      zIndex: 10,
    },
    nav: {
      padding: '8px 0',
      flex: 1,
      marginTop: isMobile ? '32px' : '0',
    },
    footer: {
      padding: '12px 16px',
      borderTop: `1px solid ${THEME.colors.border}`,
      fontFamily: THEME.fonts.mono,
      fontSize: '0.7rem',
      color: THEME.colors.textMuted,
      textAlign: 'center',
    },
  }), [sidebarOpen, isMobile]);

  const getItemStyle = useCallback((tabId) => ({
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    width: '100%',
    padding: '10px 16px',
    background: activeTab === tabId ? 'rgba(0, 212, 255, 0.08)' : 'none',
    border: 'none',
    borderLeft: `3px solid ${activeTab === tabId ? THEME.colors.cyan : 'transparent'}`,
    color: activeTab === tabId ? THEME.colors.cyan : THEME.colors.textSecondary,
    fontFamily: THEME.fonts.body,
    fontSize: '0.95rem',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    textAlign: 'left',
    position: 'relative',
  }), [activeTab]);

  const getIconStyle = useCallback((tabId) => ({
    width: '32px',
    height: '32px',
    borderRadius: THEME.borderRadius.md,
    background: activeTab === tabId
      ? 'rgba(0, 212, 255, 0.2)'
      : 'rgba(255, 255, 255, 0.05)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: THEME.fonts.heading,
    fontSize: '0.75rem',
    fontWeight: 700,
    flexShrink: 0,
    transition: 'all 0.2s ease',
    color: activeTab === tabId ? THEME.colors.cyan : 'inherit',
    boxShadow: activeTab === tabId ? `0 0 10px ${THEME.colors.cyanGlow}` : 'none',
  }), [activeTab]);

  const labelDescStyle = useMemo(() => ({
    fontSize: '0.72rem',
    color: THEME.colors.textMuted,
    fontWeight: 400,
  }), []);

  const handleTabClick = useCallback((tabId) => {
    navigateTo(tabId);
  }, [navigateTo]);

  // Split tabs into main group and utility group for visual separation
  const mainTabs = TAB_CONFIG.slice(0, 10);   // Home through Help Desk
  const utilityTabs = TAB_CONFIG.slice(10);    // Dashboard, History, Settings

  return (
    <>
      {/* Mobile backdrop overlay */}
      <div
        className={`cipher-sidebar-backdrop${isMobile && sidebarOpen ? ' cipher-sidebar-backdrop--visible' : ''}`}
        style={styles.backdrop}
        onClick={toggleSidebar}
        aria-hidden="true"
      />

      {/* Sidebar panel */}
      <aside
        className={`cipher-sidebar${!sidebarOpen ? ' cipher-sidebar--hidden' : ''}`}
        style={styles.sidebar}
        role="navigation"
        aria-label="Main navigation"
      >
        {/* Mobile close button */}
        <button
          className="cipher-sidebar__close"
          style={styles.closeBtn}
          onClick={toggleSidebar}
          aria-label="Close sidebar"
        >
          {'\u2715'}
        </button>

        {/* Navigation items */}
        <nav className="cipher-sidebar__nav" style={styles.nav}>
          {mainTabs.map((tab) => (
            <button
              key={tab.id}
              className={`cipher-sidebar__item${activeTab === tab.id ? ' cipher-sidebar__item--active' : ''}`}
              style={getItemStyle(tab.id)}
              onClick={() => handleTabClick(tab.id)}
              aria-current={activeTab === tab.id ? 'page' : undefined}
              title={tab.description}
            >
              <span className="cipher-sidebar__icon" style={getIconStyle(tab.id)}>
                {tab.icon}
              </span>
              <span className="cipher-sidebar__label">
                <span className="cipher-sidebar__label-text" style={{ fontWeight: 600, fontSize: '0.95rem' }}>
                  {tab.label}
                </span>
                <span
                  className="cipher-sidebar__label-desc"
                  style={{
                    ...labelDescStyle,
                    color: activeTab === tab.id ? 'rgba(0, 212, 255, 0.6)' : THEME.colors.textMuted,
                  }}
                >
                  {tab.description}
                </span>
              </span>
            </button>
          ))}

          {/* Divider */}
          <div className="cipher-sidebar__divider" style={{ height: '1px', background: THEME.colors.border, margin: '8px 16px' }} />

          {/* Utility tabs */}
          {utilityTabs.map((tab) => (
            <button
              key={tab.id}
              className={`cipher-sidebar__item${activeTab === tab.id ? ' cipher-sidebar__item--active' : ''}`}
              style={getItemStyle(tab.id)}
              onClick={() => handleTabClick(tab.id)}
              aria-current={activeTab === tab.id ? 'page' : undefined}
              title={tab.description}
            >
              <span className="cipher-sidebar__icon" style={getIconStyle(tab.id)}>
                {tab.icon}
              </span>
              <span className="cipher-sidebar__label">
                <span className="cipher-sidebar__label-text" style={{ fontWeight: 600, fontSize: '0.95rem' }}>
                  {tab.label}
                </span>
                <span
                  className="cipher-sidebar__label-desc"
                  style={{
                    ...labelDescStyle,
                    color: activeTab === tab.id ? 'rgba(0, 212, 255, 0.6)' : THEME.colors.textMuted,
                  }}
                >
                  {tab.description}
                </span>
              </span>
            </button>
          ))}
        </nav>

        {/* Footer version */}
        <div className="cipher-sidebar__footer" style={styles.footer}>
          C.I.P.H.E.R. v3.0 // N.O.R.M.A.
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
