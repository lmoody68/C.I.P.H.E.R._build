// C.I.P.H.E.R. v3.0 - Header Component
// N.O.R.M.A. pattern: inline CSS-in-JS + companion Navigation.css

import React, { useMemo } from 'react';
import { useApp } from '../../contexts/AppContext';
import { useResponsive } from '../../hooks/useResponsive';
import { TABS } from '../../utils/constants';
import THEME from '../../utils/theme';
import ProfileSelector from './ProfileSelector';
import './Navigation.css';

const Header = () => {
  const { sidebarOpen, toggleSidebar, darkMode, toggleDarkMode, navigateTo } = useApp();
  const { isMobile } = useResponsive();

  // ── Inline styles (N.O.R.M.A. pattern) ──
  const styles = useMemo(() => ({
    header: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      height: '60px',
      background: THEME.colors.bgSecondary,
      borderBottom: `1px solid ${THEME.colors.border}`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 16px',
      zIndex: THEME.zIndex.sticky,
      backdropFilter: 'blur(12px)',
      WebkitBackdropFilter: 'blur(12px)',
    },
    leftSection: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
    },
    rightSection: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
    },
    hamburger: {
      background: sidebarOpen ? `rgba(0, 212, 255, 0.15)` : 'none',
      border: `1px solid ${sidebarOpen ? THEME.colors.cyan : THEME.colors.border}`,
      color: sidebarOpen ? THEME.colors.cyan : THEME.colors.textPrimary,
      width: '40px',
      height: '40px',
      borderRadius: THEME.borderRadius.md,
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '18px',
      transition: THEME.transitions.normal,
      flexShrink: 0,
    },
    logo: {
      fontFamily: THEME.fonts.heading,
      fontSize: isMobile ? '1rem' : '1.25rem',
      fontWeight: 700,
      letterSpacing: isMobile ? '3px' : '4px',
      background: `linear-gradient(135deg, ${THEME.colors.cyan} 0%, ${THEME.colors.cyanLight} 50%, ${THEME.colors.cyan} 100%)`,
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
      backgroundClip: 'text',
      userSelect: 'none',
      cursor: 'pointer',
      transition: `opacity ${THEME.transitions.normal}`,
    },
    iconBtn: {
      background: 'none',
      border: `1px solid ${THEME.colors.border}`,
      color: THEME.colors.textSecondary,
      width: '36px',
      height: '36px',
      borderRadius: THEME.borderRadius.md,
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '16px',
      transition: THEME.transitions.normal,
    },
    darkModeBtn: {
      background: darkMode ? 'rgba(0, 212, 255, 0.15)' : 'none',
      border: `1px solid ${darkMode ? THEME.colors.cyan : THEME.colors.border}`,
      color: darkMode ? THEME.colors.cyan : THEME.colors.textSecondary,
      width: '36px',
      height: '36px',
      borderRadius: THEME.borderRadius.md,
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '16px',
      transition: THEME.transitions.normal,
    },
  }), [sidebarOpen, darkMode, isMobile]);

  const handleLogoClick = () => {
    navigateTo(TABS.HOME);
  };

  return (
    <header className="cipher-header" style={styles.header}>
      {/* Left: Hamburger + Logo */}
      <div className="cipher-header__left" style={styles.leftSection}>
        <button
          className={`cipher-header__hamburger${sidebarOpen ? ' cipher-header__hamburger--active' : ''}`}
          style={styles.hamburger}
          onClick={toggleSidebar}
          aria-label={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
          aria-expanded={sidebarOpen}
        >
          {sidebarOpen ? '\u2715' : '\u2630'}
        </button>

        <span
          className="cipher-header__logo"
          style={styles.logo}
          onClick={handleLogoClick}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && handleLogoClick()}
          aria-label="Go to Home"
        >
          C.I.P.H.E.R.
        </span>
      </div>

      {/* Right: Profile selector + Dark mode toggle + Settings */}
      <div className="cipher-header__right" style={styles.rightSection}>
        <ProfileSelector />
        <button
          className={`cipher-header__btn${darkMode ? ' cipher-header__btn--active' : ''}`}
          style={styles.darkModeBtn}
          onClick={toggleDarkMode}
          aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          title={darkMode ? 'Light Mode' : 'Dark Mode'}
        >
          {darkMode ? '\u263E' : '\u2600'}
        </button>

        <button
          className="cipher-header__btn"
          style={styles.iconBtn}
          onClick={() => navigateTo(TABS.SETTINGS)}
          aria-label="Settings"
          title="Settings"
        >
          \u2699
        </button>
      </div>
    </header>
  );
};

export default Header;
