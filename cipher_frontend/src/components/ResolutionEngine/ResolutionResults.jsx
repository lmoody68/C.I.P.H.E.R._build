// C.I.P.H.E.R. v3.0 — Resolution Results Display
// N.O.R.M.A. pattern: inline CSS-in-JS + companion .css

import React from 'react';
import THEME from '../../utils/theme';
import { useResponsive } from '../../hooks/useResponsive';
import Badge from '../common/Badge';
import ResolutionPath from './ResolutionPath';
import RootCausePanel from './RootCausePanel';

const ResolutionResults = ({ results }) => {
  const { isMobile } = useResponsive();

  if (!results) return null;

  const {
    resolution_steps = [],
    root_cause = '',
    confidence = 0,
    sources = [],
    estimated_time = 'N/A',
  } = results;

  const getConfidenceColor = (value) => {
    if (value >= 0.8) return THEME.colors.highConfidence;
    if (value >= 0.5) return THEME.colors.mediumConfidence;
    return THEME.colors.lowConfidence;
  };

  const confidencePercent = Math.round(confidence * 100);
  const confidenceColor = getConfidenceColor(confidence);

  // -- Inline styles (N.O.R.M.A. pattern) --
  const styles = {
    container: {
      display: 'flex',
      flexDirection: 'column',
      gap: THEME.spacing.xxl,
    },
    header: {
      display: 'flex',
      flexDirection: isMobile ? 'column' : 'row',
      alignItems: isMobile ? 'flex-start' : 'center',
      justifyContent: 'space-between',
      gap: THEME.spacing.lg,
      background: THEME.colors.bgCard,
      borderRadius: THEME.borderRadius.lg,
      border: `1px solid ${THEME.colors.border}`,
      padding: isMobile ? THEME.spacing.lg : THEME.spacing.xxl,
    },
    headerLeft: {
      display: 'flex',
      alignItems: 'center',
      gap: THEME.spacing.lg,
    },
    headerTitle: {
      fontFamily: THEME.fonts.heading,
      fontSize: THEME.fontSizes.xl,
      color: THEME.colors.textWhite,
      margin: 0,
      letterSpacing: '1px',
    },
    headerTitleAccent: {
      color: THEME.colors.cyan,
    },
    metaRow: {
      display: 'flex',
      alignItems: 'center',
      gap: THEME.spacing.lg,
      flexWrap: 'wrap',
    },
    metaItem: {
      display: 'flex',
      alignItems: 'center',
      gap: THEME.spacing.sm,
      fontFamily: THEME.fonts.mono,
      fontSize: THEME.fontSizes.sm,
      color: THEME.colors.textSecondary,
    },
    metaLabel: {
      color: THEME.colors.textMuted,
      textTransform: 'uppercase',
      fontSize: THEME.fontSizes.xs,
    },
    metaValue: {
      color: THEME.colors.textPrimary,
      fontWeight: 600,
    },
    confidenceBadge: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: THEME.spacing.xs,
      padding: `${THEME.spacing.xs} ${THEME.spacing.md}`,
      background: `${confidenceColor}15`,
      border: `1px solid ${confidenceColor}`,
      borderRadius: THEME.borderRadius.pill,
      fontFamily: THEME.fonts.mono,
      fontSize: THEME.fontSizes.sm,
      color: confidenceColor,
      fontWeight: 700,
    },
    timeBadge: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: THEME.spacing.xs,
      padding: `${THEME.spacing.xs} ${THEME.spacing.md}`,
      background: `${THEME.colors.cyan}15`,
      border: `1px solid ${THEME.colors.cyan}`,
      borderRadius: THEME.borderRadius.pill,
      fontFamily: THEME.fonts.mono,
      fontSize: THEME.fontSizes.sm,
      color: THEME.colors.cyan,
    },
    sourcesSection: {
      background: THEME.colors.bgCard,
      borderRadius: THEME.borderRadius.lg,
      border: `1px solid ${THEME.colors.border}`,
      padding: isMobile ? THEME.spacing.lg : THEME.spacing.xxl,
    },
    sourcesTitle: {
      fontFamily: THEME.fonts.heading,
      fontSize: THEME.fontSizes.lg,
      color: THEME.colors.textWhite,
      marginTop: 0,
      marginBottom: THEME.spacing.lg,
      letterSpacing: '1px',
    },
    sourcesTitleAccent: {
      color: THEME.colors.cyan,
    },
    sourcesList: {
      listStyle: 'none',
      padding: 0,
      margin: 0,
      display: 'flex',
      flexDirection: 'column',
      gap: THEME.spacing.sm,
    },
    sourceItem: {
      display: 'flex',
      alignItems: 'center',
      gap: THEME.spacing.md,
      padding: THEME.spacing.md,
      background: THEME.colors.bgSecondary,
      borderRadius: THEME.borderRadius.md,
      border: `1px solid ${THEME.colors.border}`,
      transition: `border-color ${THEME.transitions.normal}`,
    },
    sourceBullet: {
      width: '6px',
      height: '6px',
      borderRadius: THEME.borderRadius.round,
      background: THEME.colors.cyan,
      flexShrink: 0,
    },
    sourceText: {
      fontFamily: THEME.fonts.mono,
      fontSize: THEME.fontSizes.sm,
      color: THEME.colors.cyan,
      textDecoration: 'none',
      wordBreak: 'break-all',
    },
    noSources: {
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.sm,
      color: THEME.colors.textMuted,
      fontStyle: 'italic',
    },
  };

  return (
    <div style={styles.container} className="resolution-results">
      {/* Header with confidence and time */}
      <div style={styles.header} className="resolution-results__header resolution-results__card-entrance">
        <div>
          <h2 style={styles.headerTitle}>
            <span style={styles.headerTitleAccent}>Analysis</span> Results
          </h2>
        </div>
        <div style={styles.metaRow}>
          <div style={styles.confidenceBadge}>
            Confidence: {confidencePercent}%
          </div>
          <div style={styles.timeBadge}>
            Est. Time: {estimated_time}
          </div>
        </div>
      </div>

      {/* Resolution Steps */}
      {resolution_steps.length > 0 && (
        <ResolutionPath steps={resolution_steps} />
      )}

      {/* Root Cause Analysis */}
      {root_cause && (
        <RootCausePanel rootCause={root_cause} confidence={confidence} />
      )}

      {/* Sources */}
      {sources && sources.length > 0 && (
        <div style={styles.sourcesSection} className="resolution-results__sources resolution-results__card-entrance">
          <h3 style={styles.sourcesTitle}>
            <span style={styles.sourcesTitleAccent}>Reference</span> Sources
          </h3>
          <ul style={styles.sourcesList}>
            {sources.map((source, index) => (
              <li key={index} style={styles.sourceItem} className="resolution-results__source-item">
                <div style={styles.sourceBullet} />
                {typeof source === 'string' ? (
                  source.startsWith('http') ? (
                    <a
                      href={source}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={styles.sourceText}
                    >
                      {source}
                    </a>
                  ) : (
                    <span style={{ ...styles.sourceText, color: THEME.colors.textPrimary }}>
                      {source}
                    </span>
                  )
                ) : (
                  <span style={{ ...styles.sourceText, color: THEME.colors.textPrimary }}>
                    {source.title || source.url || JSON.stringify(source)}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default ResolutionResults;
