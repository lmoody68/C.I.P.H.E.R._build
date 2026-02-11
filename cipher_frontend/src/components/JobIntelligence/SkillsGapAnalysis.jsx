// C.I.P.H.E.R. v3.0 — Skills Gap Analysis Results
// N.O.R.M.A. pattern: inline CSS-in-JS + companion .css file

import React from 'react';
import THEME from '../../utils/theme';
import { useResponsive } from '../../hooks/useResponsive';
import Badge from '../common/Badge';
import Card from '../common/Card';
import ProgressBar from '../common/ProgressBar';

const SkillsGapAnalysis = ({ data }) => {
  const { isMobile } = useResponsive();

  if (!data) return null;

  const {
    matching_skills = [],
    missing_skills = [],
    gap_score = 0,
    recommended_certifications = [],
    recommended_courses = [],
  } = data;

  // Compute a readiness percentage (inverse of gap: 100 - gap_score)
  const readiness = Math.max(0, Math.min(100, 100 - gap_score));

  // Determine color for gap score ring
  const getScoreColor = (score) => {
    if (score <= 30) return THEME.colors.success;
    if (score <= 60) return THEME.colors.warning;
    return THEME.colors.error;
  };

  const ringColor = getScoreColor(gap_score);

  // SVG circle parameters for the gap score ring
  const ringSize = isMobile ? 120 : 150;
  const ringStroke = 8;
  const ringRadius = (ringSize - ringStroke) / 2;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference - (readiness / 100) * ringCircumference;

  // -- Inline styles (N.O.R.M.A. pattern) --
  const styles = {
    container: {
      display: 'flex',
      flexDirection: 'column',
      gap: THEME.spacing.xxl,
    },
    scoreSection: {
      display: 'flex',
      flexDirection: isMobile ? 'column' : 'row',
      alignItems: 'center',
      gap: THEME.spacing.xxl,
      background: THEME.colors.bgCard,
      borderRadius: THEME.borderRadius.lg,
      border: `1px solid ${THEME.colors.border}`,
      padding: isMobile ? THEME.spacing.lg : THEME.spacing.xxl,
    },
    ringWrapper: {
      position: 'relative',
      width: `${ringSize}px`,
      height: `${ringSize}px`,
      flexShrink: 0,
    },
    ringCenter: {
      position: 'absolute',
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
      textAlign: 'center',
    },
    ringPercentage: {
      fontFamily: THEME.fonts.heading,
      fontSize: isMobile ? THEME.fontSizes.xxl : THEME.fontSizes.xxxl,
      color: ringColor,
      fontWeight: 900,
      lineHeight: 1,
    },
    ringLabel: {
      fontFamily: THEME.fonts.mono,
      fontSize: THEME.fontSizes.xs,
      color: THEME.colors.textMuted,
      marginTop: '2px',
      textTransform: 'uppercase',
      letterSpacing: '0.5px',
    },
    scoreDetails: {
      flex: 1,
    },
    scoreTitle: {
      fontFamily: THEME.fonts.heading,
      fontSize: THEME.fontSizes.xl,
      color: THEME.colors.textWhite,
      margin: `0 0 ${THEME.spacing.sm} 0`,
      letterSpacing: '1px',
    },
    scoreSubtext: {
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.sm,
      color: THEME.colors.textSecondary,
      marginBottom: THEME.spacing.lg,
      lineHeight: 1.5,
    },
    columnsRow: {
      display: 'grid',
      gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr',
      gap: THEME.spacing.lg,
    },
    columnCard: {
      background: THEME.colors.bgCard,
      borderRadius: THEME.borderRadius.lg,
      border: `1px solid ${THEME.colors.border}`,
      padding: isMobile ? THEME.spacing.lg : THEME.spacing.xl,
    },
    columnTitle: {
      fontFamily: THEME.fonts.heading,
      fontSize: THEME.fontSizes.sm,
      color: THEME.colors.textWhite,
      margin: `0 0 ${THEME.spacing.md} 0`,
      letterSpacing: '1px',
      textTransform: 'uppercase',
    },
    columnTitleAccentGreen: {
      color: THEME.colors.success,
    },
    columnTitleAccentRed: {
      color: THEME.colors.error,
    },
    badgeGrid: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: THEME.spacing.sm,
    },
    emptyNote: {
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.sm,
      color: THEME.colors.textMuted,
      fontStyle: 'italic',
    },
    recommendSection: {
      background: THEME.colors.bgCard,
      borderRadius: THEME.borderRadius.lg,
      border: `1px solid ${THEME.colors.border}`,
      padding: isMobile ? THEME.spacing.lg : THEME.spacing.xl,
    },
    recommendTitle: {
      fontFamily: THEME.fonts.heading,
      fontSize: THEME.fontSizes.sm,
      color: THEME.colors.cyan,
      margin: `0 0 ${THEME.spacing.md} 0`,
      letterSpacing: '1px',
      textTransform: 'uppercase',
    },
    recommendList: {
      listStyle: 'none',
      margin: 0,
      padding: 0,
      display: 'flex',
      flexDirection: 'column',
      gap: THEME.spacing.sm,
    },
    recommendItem: {
      display: 'flex',
      alignItems: 'center',
      gap: THEME.spacing.md,
      padding: `${THEME.spacing.sm} ${THEME.spacing.md}`,
      background: THEME.colors.bgSecondary,
      borderRadius: THEME.borderRadius.md,
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.sm,
      color: THEME.colors.textPrimary,
      transition: `background ${THEME.transitions.fast}`,
    },
    recommendIcon: {
      fontFamily: THEME.fonts.mono,
      fontSize: THEME.fontSizes.xs,
      color: THEME.colors.cyan,
      flexShrink: 0,
    },
  };

  return (
    <div style={styles.container} className="skills-gap-analysis">
      {/* ====== Gap Score Ring + Summary ====== */}
      <div style={styles.scoreSection} className="skills-gap-analysis__score">
        <div style={styles.ringWrapper} className="skills-gap-analysis__ring">
          <svg
            width={ringSize}
            height={ringSize}
            viewBox={`0 0 ${ringSize} ${ringSize}`}
            className="skills-gap-analysis__ring-svg"
          >
            {/* Background circle */}
            <circle
              cx={ringSize / 2}
              cy={ringSize / 2}
              r={ringRadius}
              fill="none"
              stroke={THEME.colors.border}
              strokeWidth={ringStroke}
            />
            {/* Foreground arc */}
            <circle
              cx={ringSize / 2}
              cy={ringSize / 2}
              r={ringRadius}
              fill="none"
              stroke={ringColor}
              strokeWidth={ringStroke}
              strokeLinecap="round"
              strokeDasharray={ringCircumference}
              strokeDashoffset={ringOffset}
              transform={`rotate(-90 ${ringSize / 2} ${ringSize / 2})`}
              className="skills-gap-analysis__ring-progress"
            />
          </svg>
          <div style={styles.ringCenter}>
            <div style={styles.ringPercentage}>{Math.round(readiness)}%</div>
            <div style={styles.ringLabel}>Ready</div>
          </div>
        </div>

        <div style={styles.scoreDetails}>
          <h3 style={styles.scoreTitle}>Skills Readiness</h3>
          <p style={styles.scoreSubtext}>
            You have {matching_skills.length} matching skill{matching_skills.length !== 1 ? 's' : ''} and
            are missing {missing_skills.length} skill{missing_skills.length !== 1 ? 's' : ''} for your
            target role. Gap score: {gap_score}/100.
          </p>
          <ProgressBar
            value={readiness}
            max={100}
            label="Readiness Score"
            color={ringColor}
            height={10}
          />
        </div>
      </div>

      {/* ====== Two Columns: Matching vs Missing Skills ====== */}
      <div style={styles.columnsRow} className="skills-gap-analysis__columns">
        {/* Matching Skills (Green) */}
        <div style={styles.columnCard}>
          <h4 style={styles.columnTitle}>
            <span style={styles.columnTitleAccentGreen}>Your Skills</span> ({matching_skills.length})
          </h4>
          {matching_skills.length > 0 ? (
            <div style={styles.badgeGrid} className="skills-gap-analysis__badges">
              {matching_skills.map((skill, idx) => (
                <Badge key={idx} variant="success">
                  {skill}
                </Badge>
              ))}
            </div>
          ) : (
            <p style={styles.emptyNote}>No matching skills found.</p>
          )}
        </div>

        {/* Missing Skills (Red/Orange) */}
        <div style={styles.columnCard}>
          <h4 style={styles.columnTitle}>
            <span style={styles.columnTitleAccentRed}>Missing Skills</span> ({missing_skills.length})
          </h4>
          {missing_skills.length > 0 ? (
            <div style={styles.badgeGrid} className="skills-gap-analysis__badges">
              {missing_skills.map((skill, idx) => (
                <Badge key={idx} variant="error">
                  {skill}
                </Badge>
              ))}
            </div>
          ) : (
            <p style={styles.emptyNote}>No missing skills -- you are fully qualified!</p>
          )}
        </div>
      </div>

      {/* ====== Recommended Certifications ====== */}
      {recommended_certifications && recommended_certifications.length > 0 && (
        <div style={styles.recommendSection} className="skills-gap-analysis__certifications">
          <h4 style={styles.recommendTitle}>Recommended Certifications</h4>
          <ul style={styles.recommendList}>
            {recommended_certifications.map((cert, idx) => (
              <li key={idx} style={styles.recommendItem} className="skills-gap-analysis__recommend-item">
                <span style={styles.recommendIcon}>[CERT]</span>
                <span>{cert}</span>
                <Badge variant="info" style={{ marginLeft: 'auto' }}>
                  Certification
                </Badge>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* ====== Recommended Courses ====== */}
      {recommended_courses && recommended_courses.length > 0 && (
        <div style={styles.recommendSection} className="skills-gap-analysis__courses">
          <h4 style={styles.recommendTitle}>Recommended Courses</h4>
          <ul style={styles.recommendList}>
            {recommended_courses.map((course, idx) => (
              <li key={idx} style={styles.recommendItem} className="skills-gap-analysis__recommend-item">
                <span style={styles.recommendIcon}>[EDU]</span>
                <span>{course}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default SkillsGapAnalysis;
