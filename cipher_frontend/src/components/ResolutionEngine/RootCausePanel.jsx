// C.I.P.H.E.R. v3.0 — Root Cause Analysis Panel
// N.O.R.M.A. pattern: inline CSS-in-JS + companion .css

import React from 'react';
import THEME from '../../utils/theme';
import { useResponsive } from '../../hooks/useResponsive';
import ConfidenceBar from '../common/ConfidenceBar';

const PREVENTION_TIPS = {
  high: [
    'Implement automated monitoring for early detection.',
    'Add comprehensive logging around the affected area.',
    'Schedule regular maintenance windows for preventive checks.',
  ],
  medium: [
    'Review and update documentation for affected systems.',
    'Set up alerting thresholds for key performance indicators.',
    'Conduct periodic reviews of system configurations.',
  ],
  low: [
    'Gather additional diagnostic data to improve analysis.',
    'Consult vendor documentation or community resources.',
    'Consider engaging a specialist for deeper investigation.',
  ],
};

const RootCausePanel = ({ rootCause, confidence = 0 }) => {
  const { isMobile } = useResponsive();

  if (!rootCause) return null;

  const confidencePercent = Math.round(confidence * 100);

  const getConfidenceLevel = (value) => {
    if (value >= 0.7) return 'high';
    if (value >= 0.4) return 'medium';
    return 'low';
  };

  const getConfidenceColor = (value) => {
    if (value >= 0.8) return THEME.colors.highConfidence;
    if (value >= 0.5) return THEME.colors.mediumConfidence;
    return THEME.colors.lowConfidence;
  };

  const level = getConfidenceLevel(confidence);
  const tips = PREVENTION_TIPS[level] || PREVENTION_TIPS.medium;
  const confidenceColor = getConfidenceColor(confidence);

  // -- Inline styles (N.O.R.M.A. pattern) --
  const styles = {
    container: {
      background: THEME.colors.bgCard,
      borderRadius: THEME.borderRadius.lg,
      border: `1px solid ${THEME.colors.border}`,
      padding: isMobile ? THEME.spacing.lg : THEME.spacing.xxl,
    },
    title: {
      fontFamily: THEME.fonts.heading,
      fontSize: THEME.fontSizes.lg,
      color: THEME.colors.textWhite,
      marginTop: 0,
      marginBottom: THEME.spacing.xl,
      letterSpacing: '1px',
    },
    titleAccent: {
      color: THEME.colors.cyan,
    },
    rootCauseBox: {
      background: THEME.colors.bgSecondary,
      borderRadius: THEME.borderRadius.md,
      border: `1px solid ${THEME.colors.border}`,
      padding: THEME.spacing.lg,
      marginBottom: THEME.spacing.xl,
    },
    rootCauseLabel: {
      fontFamily: THEME.fonts.mono,
      fontSize: THEME.fontSizes.xs,
      color: THEME.colors.textMuted,
      textTransform: 'uppercase',
      letterSpacing: '1px',
      marginBottom: THEME.spacing.sm,
    },
    rootCauseText: {
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.base,
      color: THEME.colors.textPrimary,
      lineHeight: 1.7,
      margin: 0,
      whiteSpace: 'pre-wrap',
    },
    confidenceSection: {
      marginBottom: THEME.spacing.xl,
    },
    confidenceHeader: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: THEME.spacing.md,
    },
    confidenceLabel: {
      fontFamily: THEME.fonts.mono,
      fontSize: THEME.fontSizes.xs,
      color: THEME.colors.textMuted,
      textTransform: 'uppercase',
      letterSpacing: '1px',
    },
    confidenceValue: {
      fontFamily: THEME.fonts.mono,
      fontSize: THEME.fontSizes.sm,
      color: confidenceColor,
      fontWeight: 700,
    },
    barContainer: {
      width: '100%',
      height: '8px',
      background: THEME.colors.bgPrimary,
      borderRadius: THEME.borderRadius.pill,
      overflow: 'hidden',
      border: `1px solid ${THEME.colors.border}`,
    },
    barFill: {
      height: '100%',
      width: `${confidencePercent}%`,
      background: `linear-gradient(90deg, ${confidenceColor}, ${confidenceColor}88)`,
      borderRadius: THEME.borderRadius.pill,
      transition: `width 0.8s ease-out`,
      boxShadow: `0 0 6px ${confidenceColor}44`,
    },
    preventionSection: {
      borderTop: `1px solid ${THEME.colors.border}`,
      paddingTop: THEME.spacing.xl,
    },
    preventionTitle: {
      fontFamily: THEME.fonts.heading,
      fontSize: THEME.fontSizes.base,
      color: THEME.colors.textWhite,
      marginTop: 0,
      marginBottom: THEME.spacing.lg,
      letterSpacing: '0.5px',
    },
    preventionTitleAccent: {
      color: THEME.colors.cyan,
    },
    tipsList: {
      listStyle: 'none',
      padding: 0,
      margin: 0,
      display: 'flex',
      flexDirection: 'column',
      gap: THEME.spacing.md,
    },
    tipItem: {
      display: 'flex',
      alignItems: 'flex-start',
      gap: THEME.spacing.md,
      padding: THEME.spacing.md,
      background: THEME.colors.bgSecondary,
      borderRadius: THEME.borderRadius.md,
      border: `1px solid ${THEME.colors.border}`,
      transition: `border-color ${THEME.transitions.normal}`,
    },
    tipBullet: {
      width: '20px',
      height: '20px',
      borderRadius: THEME.borderRadius.round,
      background: `${THEME.colors.cyan}20`,
      border: `1px solid ${THEME.colors.cyan}`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
      marginTop: '2px',
    },
    tipBulletDot: {
      width: '6px',
      height: '6px',
      borderRadius: THEME.borderRadius.round,
      background: THEME.colors.cyan,
    },
    tipText: {
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.sm,
      color: THEME.colors.textSecondary,
      lineHeight: 1.5,
      margin: 0,
    },
  };

  return (
    <div style={styles.container} className="root-cause-panel resolution-results__card-entrance">
      <h3 style={styles.title}>
        <span style={styles.titleAccent}>Root Cause</span> Analysis
      </h3>

      {/* Root Cause Display */}
      <div style={styles.rootCauseBox}>
        <div style={styles.rootCauseLabel}>Identified Root Cause</div>
        <p style={styles.rootCauseText}>{rootCause}</p>
      </div>

      {/* Confidence Bar */}
      <div style={styles.confidenceSection}>
        <div style={styles.confidenceHeader}>
          <span style={styles.confidenceLabel}>Analysis Confidence</span>
          <span style={styles.confidenceValue}>{confidencePercent}%</span>
        </div>
        <div style={styles.barContainer}>
          <div style={styles.barFill} className="root-cause-panel__confidence-fill" />
        </div>
      </div>

      {/* Prevention Tips */}
      <div style={styles.preventionSection}>
        <h4 style={styles.preventionTitle}>
          <span style={styles.preventionTitleAccent}>Prevention</span> Tips
        </h4>
        <ul style={styles.tipsList}>
          {tips.map((tip, index) => (
            <li key={index} style={styles.tipItem} className="root-cause-panel__tip-item">
              <div style={styles.tipBullet}>
                <div style={styles.tipBulletDot} />
              </div>
              <p style={styles.tipText}>{tip}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default RootCausePanel;
