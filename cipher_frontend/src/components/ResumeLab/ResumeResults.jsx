// C.I.P.H.E.R. v3.0 -- Resume Results Component
// N.O.R.M.A. Pattern: inline CSS-in-JS + companion .css

import React from 'react';
import THEME from '../../utils/theme';
import { useResponsive } from '../../hooks/useResponsive';
import Card from '../common/Card';
import Badge from '../common/Badge';
import Button from '../common/Button';
import ProgressBar from '../common/ProgressBar';

const getScoreColor = (score) => {
  if (score >= 70) return THEME.colors.success;
  if (score >= 40) return THEME.colors.warning;
  return THEME.colors.error;
};

const getScoreLabel = (score) => {
  if (score >= 85) return 'Excellent Match';
  if (score >= 70) return 'Strong Match';
  if (score >= 55) return 'Moderate Match';
  if (score >= 40) return 'Partial Match';
  return 'Low Match';
};

const getSuggestionIcon = (index) => {
  const icons = ['[>]', '[+]', '[^]', '[*]', '[!]'];
  return icons[index % icons.length];
};

const ResumeResults = ({ results, onReanalyze }) => {
  const { isMobile, isTablet } = useResponsive();

  if (!results) return null;

  const {
    skills_found = [],
    role_fit_score = 0,
    education = [],
    certifications = [],
    suggestions = [],
  } = results;

  const scoreColor = getScoreColor(role_fit_score);
  const scoreLabel = getScoreLabel(role_fit_score);

  // -- Inline Styles (N.O.R.M.A. pattern) --
  const styles = {
    wrapper: {
      display: 'flex',
      flexDirection: 'column',
      gap: THEME.spacing.xxxl,
    },
    scoreSection: {
      textAlign: 'center',
      padding: isMobile ? THEME.spacing.xl : THEME.spacing.section,
    },
    scoreValue: {
      fontFamily: THEME.fonts.heading,
      fontSize: isMobile ? '3.5rem' : '5rem',
      fontWeight: 900,
      color: scoreColor,
      margin: 0,
      lineHeight: 1,
      letterSpacing: '2px',
      textShadow: `0 0 30px ${scoreColor}40`,
    },
    scorePercent: {
      fontFamily: THEME.fonts.heading,
      fontSize: isMobile ? THEME.fontSizes.xxl : THEME.fontSizes.xxxl,
      color: scoreColor,
      opacity: 0.7,
    },
    scoreLabel: {
      fontFamily: THEME.fonts.heading,
      fontSize: THEME.fontSizes.lg,
      fontWeight: 700,
      color: scoreColor,
      letterSpacing: '2px',
      textTransform: 'uppercase',
      marginTop: THEME.spacing.md,
    },
    progressContainer: {
      maxWidth: '400px',
      margin: `${THEME.spacing.xl} auto 0`,
    },
    sectionHeader: {
      fontFamily: THEME.fonts.heading,
      fontSize: THEME.fontSizes.xl,
      fontWeight: 700,
      color: THEME.colors.cyan,
      letterSpacing: '1px',
      margin: `0 0 ${THEME.spacing.lg} 0`,
      paddingBottom: THEME.spacing.sm,
      borderBottom: `1px solid ${THEME.colors.border}`,
    },
    skillsGrid: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: THEME.spacing.sm,
    },
    cardsGrid: {
      display: 'grid',
      gridTemplateColumns: isMobile ? '1fr' : isTablet ? 'repeat(2, 1fr)' : 'repeat(2, 1fr)',
      gap: THEME.spacing.lg,
    },
    suggestionsGrid: {
      display: 'grid',
      gridTemplateColumns: '1fr',
      gap: THEME.spacing.md,
    },
    suggestionContent: {
      display: 'flex',
      alignItems: 'flex-start',
      gap: THEME.spacing.md,
    },
    suggestionIcon: {
      fontFamily: THEME.fonts.mono,
      fontSize: THEME.fontSizes.lg,
      color: THEME.colors.cyan,
      flexShrink: 0,
      marginTop: '2px',
    },
    suggestionText: {
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.base,
      color: THEME.colors.textPrimary,
      lineHeight: 1.6,
      margin: 0,
    },
    educationTitle: {
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.base,
      fontWeight: 700,
      color: THEME.colors.textPrimary,
      margin: 0,
    },
    educationDetail: {
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.sm,
      color: THEME.colors.textSecondary,
      margin: `${THEME.spacing.xs} 0 0 0`,
    },
    certName: {
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.base,
      fontWeight: 700,
      color: THEME.colors.textPrimary,
      margin: 0,
    },
    emptyState: {
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.sm,
      color: THEME.colors.textMuted,
      fontStyle: 'italic',
    },
    footer: {
      display: 'flex',
      justifyContent: 'center',
      paddingTop: THEME.spacing.xxl,
      borderTop: `1px solid ${THEME.colors.border}`,
    },
  };

  return (
    <div style={styles.wrapper} className="resume-results">
      {/* Role Fit Score */}
      <Card style={styles.scoreSection}>
        <div className="resume-results__score-display">
          <p style={{
            fontFamily: THEME.fonts.heading,
            fontSize: THEME.fontSizes.sm,
            color: THEME.colors.textMuted,
            letterSpacing: '2px',
            textTransform: 'uppercase',
            margin: `0 0 ${THEME.spacing.md} 0`,
          }}>
            Role Fit Score
          </p>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: '4px' }}>
            <span style={styles.scoreValue}>{role_fit_score}</span>
            <span style={styles.scorePercent}>%</span>
          </div>
          <p style={styles.scoreLabel}>{scoreLabel}</p>
          <div style={styles.progressContainer}>
            <ProgressBar
              value={role_fit_score}
              max={100}
              color={scoreColor}
              height={12}
            />
          </div>
        </div>
      </Card>

      {/* Skills Found */}
      <div className="resume-results__skills-section">
        <h3 style={styles.sectionHeader}>[S] Skills Detected</h3>
        {skills_found.length > 0 ? (
          <div style={styles.skillsGrid} className="resume-results__skills-grid">
            {skills_found.map((skill, idx) => (
              <Badge
                key={idx}
                variant="success"
                style={{
                  padding: '6px 14px',
                  fontSize: THEME.fontSizes.sm,
                  animation: `resumeResultsSlideIn 0.3s ease-out ${idx * 0.05}s backwards`,
                }}
              >
                {skill}
              </Badge>
            ))}
          </div>
        ) : (
          <p style={styles.emptyState}>No matching skills detected.</p>
        )}
      </div>

      {/* Education */}
      <div className="resume-results__education-section">
        <h3 style={styles.sectionHeader}>[E] Education</h3>
        {education.length > 0 ? (
          <div style={styles.cardsGrid}>
            {education.map((edu, idx) => (
              <Card
                key={idx}
                hoverable
                style={{
                  animation: `resumeResultsSlideIn 0.3s ease-out ${idx * 0.1}s backwards`,
                }}
              >
                <p style={styles.educationTitle}>
                  {typeof edu === 'string' ? edu : edu.degree || edu.title || 'Education Entry'}
                </p>
                {typeof edu === 'object' && edu.institution && (
                  <p style={styles.educationDetail}>{edu.institution}</p>
                )}
                {typeof edu === 'object' && edu.year && (
                  <p style={styles.educationDetail}>{edu.year}</p>
                )}
              </Card>
            ))}
          </div>
        ) : (
          <p style={styles.emptyState}>No education entries detected.</p>
        )}
      </div>

      {/* Certifications */}
      <div className="resume-results__certs-section">
        <h3 style={styles.sectionHeader}>[C] Certifications</h3>
        {certifications.length > 0 ? (
          <div style={styles.cardsGrid}>
            {certifications.map((cert, idx) => (
              <Card
                key={idx}
                hoverable
                style={{
                  animation: `resumeResultsSlideIn 0.3s ease-out ${idx * 0.1}s backwards`,
                }}
              >
                <p style={styles.certName}>
                  {typeof cert === 'string' ? cert : cert.name || cert.title || 'Certification'}
                </p>
                {typeof cert === 'object' && cert.issuer && (
                  <p style={styles.educationDetail}>{cert.issuer}</p>
                )}
              </Card>
            ))}
          </div>
        ) : (
          <p style={styles.emptyState}>No certifications detected.</p>
        )}
      </div>

      {/* Suggestions */}
      <div className="resume-results__suggestions-section">
        <h3 style={styles.sectionHeader}>[!] Suggestions</h3>
        {suggestions.length > 0 ? (
          <div style={styles.suggestionsGrid}>
            {suggestions.map((suggestion, idx) => (
              <Card
                key={idx}
                hoverable
                className="resume-results__suggestion-card"
                style={{
                  animation: `resumeResultsSlideIn 0.4s ease-out ${idx * 0.08}s backwards`,
                }}
              >
                <div style={styles.suggestionContent}>
                  <span style={styles.suggestionIcon}>{getSuggestionIcon(idx)}</span>
                  <p style={styles.suggestionText}>
                    {typeof suggestion === 'string' ? suggestion : suggestion.text || suggestion.message || ''}
                  </p>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <p style={styles.emptyState}>No suggestions at this time.</p>
        )}
      </div>

      {/* Re-analyze Button */}
      <div style={styles.footer}>
        <Button
          variant="secondary"
          onClick={onReanalyze}
          style={{
            padding: '12px 28px',
            fontSize: THEME.fontSizes.base,
            fontWeight: 700,
            letterSpacing: '1px',
          }}
        >
          Re-analyze Resume
        </Button>
      </div>
    </div>
  );
};

export default ResumeResults;
