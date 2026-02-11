// C.I.P.H.E.R. v3.0 — Resolution Path (Timeline Steps)
// N.O.R.M.A. pattern: inline CSS-in-JS + companion .css

import React, { useState, useCallback } from 'react';
import THEME from '../../utils/theme';
import { useResponsive } from '../../hooks/useResponsive';

const ResolutionPath = ({ steps = [] }) => {
  const { isMobile } = useResponsive();
  const [expandedSteps, setExpandedSteps] = useState({});

  const toggleStep = useCallback((index) => {
    setExpandedSteps((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  }, []);

  if (!steps || steps.length === 0) return null;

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
      marginBottom: THEME.spacing.xxl,
      letterSpacing: '1px',
    },
    titleAccent: {
      color: THEME.colors.cyan,
    },
    timeline: {
      position: 'relative',
      paddingLeft: isMobile ? '36px' : '48px',
    },
    stepWrapper: {
      position: 'relative',
      marginBottom: THEME.spacing.xl,
    },
    stepNumber: {
      position: 'absolute',
      left: isMobile ? '-36px' : '-48px',
      top: '0',
      width: isMobile ? '28px' : '36px',
      height: isMobile ? '28px' : '36px',
      borderRadius: THEME.borderRadius.round,
      background: THEME.colors.bgPrimary,
      border: `2px solid ${THEME.colors.cyan}`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: THEME.fonts.mono,
      fontSize: isMobile ? THEME.fontSizes.xs : THEME.fontSizes.sm,
      color: THEME.colors.cyan,
      fontWeight: 700,
      zIndex: 2,
      boxShadow: `0 0 8px ${THEME.colors.cyanGlow}`,
    },
    stepCard: {
      background: THEME.colors.bgSecondary,
      borderRadius: THEME.borderRadius.md,
      border: `1px solid ${THEME.colors.border}`,
      padding: isMobile ? THEME.spacing.md : THEME.spacing.lg,
      cursor: 'pointer',
      transition: `all ${THEME.transitions.normal}`,
    },
    stepCardExpanded: {
      background: THEME.colors.bgTertiary,
      borderColor: THEME.colors.cyan,
      boxShadow: `0 0 12px ${THEME.colors.cyanGlow}`,
    },
    stepHeader: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: THEME.spacing.md,
    },
    stepTitle: {
      fontFamily: THEME.fonts.body,
      fontSize: isMobile ? THEME.fontSizes.base : THEME.fontSizes.lg,
      color: THEME.colors.textWhite,
      fontWeight: 600,
      margin: 0,
      flex: 1,
    },
    expandIcon: {
      fontFamily: THEME.fonts.mono,
      fontSize: THEME.fontSizes.sm,
      color: THEME.colors.cyan,
      transition: `transform ${THEME.transitions.fast}`,
      flexShrink: 0,
    },
    stepDescription: {
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.sm,
      color: THEME.colors.textSecondary,
      marginTop: THEME.spacing.sm,
      lineHeight: 1.5,
    },
    stepDetail: {
      marginTop: THEME.spacing.lg,
      paddingTop: THEME.spacing.lg,
      borderTop: `1px solid ${THEME.colors.border}`,
    },
    detailText: {
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.sm,
      color: THEME.colors.textPrimary,
      lineHeight: 1.7,
      whiteSpace: 'pre-wrap',
    },
    detailCode: {
      display: 'block',
      marginTop: THEME.spacing.md,
      padding: THEME.spacing.md,
      background: THEME.colors.bgPrimary,
      borderRadius: THEME.borderRadius.sm,
      border: `1px solid ${THEME.colors.border}`,
      fontFamily: THEME.fonts.mono,
      fontSize: THEME.fontSizes.sm,
      color: THEME.colors.cyan,
      overflowX: 'auto',
      whiteSpace: 'pre',
    },
    stepsCount: {
      fontFamily: THEME.fonts.mono,
      fontSize: THEME.fontSizes.xs,
      color: THEME.colors.textMuted,
      marginBottom: THEME.spacing.lg,
    },
  };

  const normalizeStep = (step, index) => {
    if (typeof step === 'string') {
      return { title: `Step ${index + 1}`, description: step, detail: null, code: null };
    }
    return {
      title: step.title || `Step ${index + 1}`,
      description: step.description || step.summary || '',
      detail: step.detail || step.details || step.explanation || null,
      code: step.code || step.command || null,
    };
  };

  return (
    <div style={styles.container} className="resolution-path resolution-results__card-entrance">
      <h3 style={styles.title}>
        <span style={styles.titleAccent}>Resolution</span> Path
      </h3>
      <div style={styles.stepsCount}>
        {steps.length} step{steps.length !== 1 ? 's' : ''} identified
      </div>

      <div style={styles.timeline} className="resolution-path__timeline">
        {steps.map((rawStep, index) => {
          const step = normalizeStep(rawStep, index);
          const isExpanded = !!expandedSteps[index];
          const isLast = index === steps.length - 1;

          return (
            <div
              key={index}
              style={{
                ...styles.stepWrapper,
                marginBottom: isLast ? 0 : THEME.spacing.xl,
              }}
              className="resolution-path__step"
            >
              {/* Step number circle */}
              <div style={styles.stepNumber} className="resolution-path__step-number">
                {index + 1}
              </div>

              {/* Step card */}
              <div
                style={{
                  ...styles.stepCard,
                  ...(isExpanded ? styles.stepCardExpanded : {}),
                }}
                className="resolution-path__step-card"
                onClick={() => toggleStep(index)}
                role="button"
                tabIndex={0}
                aria-expanded={isExpanded}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    toggleStep(index);
                  }
                }}
              >
                <div style={styles.stepHeader}>
                  <h4 style={styles.stepTitle}>{step.title}</h4>
                  <span
                    style={{
                      ...styles.expandIcon,
                      transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                    }}
                  >
                    {isExpanded ? '[-]' : '[+]'}
                  </span>
                </div>

                {step.description && (
                  <p style={styles.stepDescription}>{step.description}</p>
                )}

                {/* Expanded detail section */}
                {isExpanded && (step.detail || step.code) && (
                  <div style={styles.stepDetail} className="resolution-path__step-detail">
                    {step.detail && (
                      <div style={styles.detailText}>{step.detail}</div>
                    )}
                    {step.code && (
                      <code style={styles.detailCode}>{step.code}</code>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ResolutionPath;
