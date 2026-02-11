// C.I.P.H.E.R. v3.0 — Reusable Sub-Tab Component
// Used by StudyHub, ITKnowledge, and other modules with internal tab navigation

import React, { useMemo } from 'react';
import THEME from '../../utils/theme';

const Tabs = ({ tabs, activeTab, onTabChange }) => {
  const styles = useMemo(() => ({
    container: {
      display: 'flex',
      gap: '4px',
      padding: '4px',
      background: THEME.colors.bgSecondary,
      borderRadius: THEME.borderRadius.lg,
      border: `1px solid ${THEME.colors.border}`,
      overflowX: 'auto',
      WebkitOverflowScrolling: 'touch',
      scrollbarWidth: 'none',
    },
    tab: {
      padding: '8px 16px',
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.sm,
      fontWeight: 600,
      color: THEME.colors.textSecondary,
      background: 'transparent',
      border: 'none',
      borderRadius: THEME.borderRadius.md,
      cursor: 'pointer',
      transition: `all ${THEME.transitions.fast}`,
      whiteSpace: 'nowrap',
      letterSpacing: '0.5px',
      position: 'relative',
    },
    activeTab: {
      padding: '8px 16px',
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.sm,
      fontWeight: 600,
      color: THEME.colors.cyan,
      background: THEME.colors.bgTertiary,
      border: 'none',
      borderRadius: THEME.borderRadius.md,
      cursor: 'pointer',
      transition: `all ${THEME.transitions.fast}`,
      whiteSpace: 'nowrap',
      letterSpacing: '0.5px',
      position: 'relative',
      boxShadow: `0 0 8px ${THEME.colors.cyanGlow}`,
    },
  }), []);

  return (
    <div style={styles.container}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          style={activeTab === tab.id ? styles.activeTab : styles.tab}
          onClick={() => onTabChange(tab.id)}
          title={tab.description || tab.label}
        >
          {tab.icon && <span style={{ marginRight: '6px' }}>{tab.icon}</span>}
          {tab.label}
        </button>
      ))}
    </div>
  );
};

export default Tabs;
