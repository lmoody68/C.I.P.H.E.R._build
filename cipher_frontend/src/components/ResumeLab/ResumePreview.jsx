// C.I.P.H.E.R. v3.0 -- Resume Preview Component
// N.O.R.M.A. Pattern: inline CSS-in-JS + companion .css

import React, { useState, useCallback } from 'react';
import THEME from '../../utils/theme';
import { useResponsive } from '../../hooks/useResponsive';
import Card from '../common/Card';
import Badge from '../common/Badge';
import { showToast } from '../common/Toast';

/**
 * Converts structured resume data into a plain-text string for copy/download.
 */
const resumeToText = (resumeData) => {
  const lines = [];

  if (resumeData.target_role) {
    lines.push(resumeData.target_role.toUpperCase());
    lines.push('='.repeat(resumeData.target_role.length));
    lines.push('');
  }

  if (resumeData.summary) {
    lines.push('PROFESSIONAL SUMMARY');
    lines.push('-'.repeat(20));
    lines.push(resumeData.summary);
    lines.push('');
  }

  if (resumeData.skills && resumeData.skills.length > 0) {
    lines.push('SKILLS');
    lines.push('-'.repeat(6));
    lines.push(resumeData.skills.join(' | '));
    lines.push('');
  }

  if (resumeData.experience && resumeData.experience.length > 0) {
    lines.push('EXPERIENCE');
    lines.push('-'.repeat(10));
    resumeData.experience.forEach((exp) => {
      lines.push(`* ${exp}`);
    });
    lines.push('');
  }

  if (resumeData.education && resumeData.education.length > 0) {
    lines.push('EDUCATION');
    lines.push('-'.repeat(9));
    resumeData.education.forEach((edu) => {
      lines.push(`* ${edu}`);
    });
    lines.push('');
  }

  if (resumeData.certifications && resumeData.certifications.length > 0) {
    lines.push('CERTIFICATIONS');
    lines.push('-'.repeat(14));
    resumeData.certifications.forEach((cert) => {
      lines.push(`* ${cert}`);
    });
    lines.push('');
  }

  return lines.join('\n');
};

const ResumePreview = ({ resumeData, mode = 'preview', originalText = '' }) => {
  const { isMobile } = useResponsive();
  const [copyLabel, setCopyLabel] = useState('Copy All');

  const handleCopyAll = useCallback(async () => {
    try {
      const text = resumeToText(resumeData);
      await navigator.clipboard.writeText(text);
      setCopyLabel('Copied!');
      showToast('Resume copied to clipboard.', 'success');
      setTimeout(() => setCopyLabel('Copy All'), 2000);
    } catch {
      showToast('Failed to copy to clipboard.', 'error');
    }
  }, [resumeData]);

  const handleDownloadTxt = useCallback(() => {
    try {
      const text = resumeToText(resumeData);
      const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      const safeName = (resumeData.target_role || 'resume').replace(/[^a-zA-Z0-9]/g, '_');
      link.download = `${safeName}_resume.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      showToast('Resume downloaded as TXT.', 'success');
    } catch {
      showToast('Failed to download resume.', 'error');
    }
  }, [resumeData]);

  // -- Inline Styles (N.O.R.M.A. pattern) --
  const styles = {
    container: {
      display: 'flex',
      flexDirection: 'column',
      gap: THEME.spacing.xxl,
      animation: 'resumeLabFadeIn 0.4s ease-out',
    },
    toolbar: {
      display: 'flex',
      gap: THEME.spacing.md,
      alignItems: 'center',
      flexWrap: 'wrap',
    },
    toolbarBtn: {
      padding: `${THEME.spacing.sm} ${THEME.spacing.xl}`,
      fontFamily: THEME.fonts.heading,
      fontSize: THEME.fontSizes.xs,
      fontWeight: 700,
      letterSpacing: '1px',
      textTransform: 'uppercase',
      background: 'transparent',
      color: THEME.colors.cyan,
      border: `1px solid ${THEME.colors.cyan}`,
      borderRadius: THEME.borderRadius.md,
      cursor: 'pointer',
      transition: `all ${THEME.transitions.fast}`,
    },
    modeTag: {
      marginLeft: 'auto',
      fontFamily: THEME.fonts.mono,
      fontSize: THEME.fontSizes.xs,
      color: THEME.colors.textMuted,
    },
    sectionHeading: {
      fontFamily: THEME.fonts.heading,
      fontSize: THEME.fontSizes.lg,
      fontWeight: 700,
      color: THEME.colors.cyan,
      letterSpacing: '1px',
      margin: `0 0 ${THEME.spacing.md} 0`,
    },
    summaryText: {
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.base,
      color: THEME.colors.textPrimary,
      lineHeight: 1.7,
      margin: 0,
    },
    skillsGrid: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: THEME.spacing.sm,
    },
    bulletList: {
      listStyle: 'none',
      padding: 0,
      margin: 0,
      display: 'flex',
      flexDirection: 'column',
      gap: THEME.spacing.md,
    },
    bulletItem: {
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.sm,
      color: THEME.colors.textPrimary,
      lineHeight: 1.6,
      paddingLeft: THEME.spacing.lg,
      borderLeft: `2px solid ${THEME.colors.border}`,
    },
    improvementItem: {
      display: 'flex',
      alignItems: 'flex-start',
      gap: THEME.spacing.md,
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.sm,
      color: THEME.colors.textPrimary,
      lineHeight: 1.6,
    },
    checkIcon: {
      color: THEME.colors.success,
      fontFamily: THEME.fonts.mono,
      fontSize: THEME.fontSizes.base,
      fontWeight: 700,
      flexShrink: 0,
      marginTop: '1px',
    },
    compareContainer: {
      display: 'flex',
      flexDirection: isMobile ? 'column' : 'row',
      gap: THEME.spacing.xxl,
    },
    compareColumn: {
      flex: 1,
      minWidth: 0,
    },
    compareLabel: {
      fontFamily: THEME.fonts.heading,
      fontSize: THEME.fontSizes.sm,
      fontWeight: 700,
      color: THEME.colors.textMuted,
      letterSpacing: '1px',
      textTransform: 'uppercase',
      marginBottom: THEME.spacing.md,
    },
    originalText: {
      fontFamily: THEME.fonts.mono,
      fontSize: THEME.fontSizes.sm,
      color: THEME.colors.textSecondary,
      lineHeight: 1.7,
      whiteSpace: 'pre-wrap',
      wordBreak: 'break-word',
      padding: THEME.spacing.lg,
      background: THEME.colors.bgSecondary,
      border: `1px solid ${THEME.colors.border}`,
      borderRadius: THEME.borderRadius.md,
      maxHeight: '500px',
      overflowY: 'auto',
    },
  };

  const showCompare = mode === 'compare' && originalText;
  const hasImprovements = resumeData.improvements && resumeData.improvements.length > 0;

  const renderResumeContent = () => (
    <>
      {/* Professional Summary */}
      {resumeData.summary && (
        <Card>
          <div className="resume-preview__section">
            <h3 style={styles.sectionHeading}>Professional Summary</h3>
            <p style={styles.summaryText}>{resumeData.summary}</p>
          </div>
        </Card>
      )}

      {/* Skills */}
      {resumeData.skills && resumeData.skills.length > 0 && (
        <Card>
          <div className="resume-preview__section">
            <h3 style={styles.sectionHeading}>Skills</h3>
            <div style={styles.skillsGrid}>
              {resumeData.skills.map((skill, i) => (
                <Badge
                  key={i}
                  variant="info"
                  style={{
                    padding: '4px 14px',
                    fontSize: THEME.fontSizes.xs,
                    fontFamily: THEME.fonts.mono,
                    border: `1px solid ${THEME.colors.cyan}`,
                    borderRadius: THEME.borderRadius.pill,
                  }}
                >
                  {skill}
                </Badge>
              ))}
            </div>
          </div>
        </Card>
      )}

      {/* Experience */}
      {resumeData.experience && resumeData.experience.length > 0 && (
        <Card>
          <div className="resume-preview__section">
            <h3 style={styles.sectionHeading}>Experience</h3>
            <ul style={styles.bulletList}>
              {resumeData.experience.map((exp, i) => (
                <li key={i} style={styles.bulletItem}>{exp}</li>
              ))}
            </ul>
          </div>
        </Card>
      )}

      {/* Education */}
      {resumeData.education && resumeData.education.length > 0 && (
        <Card>
          <div className="resume-preview__section">
            <h3 style={styles.sectionHeading}>Education</h3>
            <ul style={styles.bulletList}>
              {resumeData.education.map((edu, i) => (
                <li key={i} style={styles.bulletItem}>{edu}</li>
              ))}
            </ul>
          </div>
        </Card>
      )}

      {/* Certifications */}
      {resumeData.certifications && resumeData.certifications.length > 0 && (
        <Card>
          <div className="resume-preview__section">
            <h3 style={styles.sectionHeading}>Certifications</h3>
            <div style={styles.skillsGrid}>
              {resumeData.certifications.map((cert, i) => (
                <Badge
                  key={i}
                  variant="success"
                  style={{
                    padding: '4px 14px',
                    fontSize: THEME.fontSizes.xs,
                    fontFamily: THEME.fonts.mono,
                    borderRadius: THEME.borderRadius.pill,
                  }}
                >
                  {cert}
                </Badge>
              ))}
            </div>
          </div>
        </Card>
      )}

      {/* Improvements Made */}
      {hasImprovements && (
        <Card>
          <div className="resume-preview__section">
            <h3 style={styles.sectionHeading}>Improvements Made</h3>
            <ul style={styles.bulletList}>
              {resumeData.improvements.map((imp, i) => (
                <li key={i} className="resume-preview__improvement" style={styles.improvementItem}>
                  <span style={styles.checkIcon}>[+]</span>
                  <span>{imp}</span>
                </li>
              ))}
            </ul>
          </div>
        </Card>
      )}
    </>
  );

  return (
    <div style={styles.container} className="resume-preview">
      {/* Toolbar */}
      <div style={styles.toolbar}>
        <button
          className="resume-preview__copy-btn"
          style={styles.toolbarBtn}
          onClick={handleCopyAll}
        >
          {copyLabel}
        </button>
        <button
          className="resume-preview__copy-btn"
          style={styles.toolbarBtn}
          onClick={handleDownloadTxt}
        >
          Download as TXT
        </button>
        {resumeData.rewrite_mode && (
          <span style={styles.modeTag}>
            Mode: {resumeData.rewrite_mode} | Role: {resumeData.target_role}
          </span>
        )}
      </div>

      {/* Compare Mode: split view */}
      {showCompare ? (
        <div style={styles.compareContainer} className="resume-preview__compare">
          {/* Original */}
          <div style={styles.compareColumn}>
            <div style={styles.compareLabel}>Original Resume</div>
            <div style={styles.originalText} className="resume-lab__textarea">
              {originalText}
            </div>
          </div>

          {/* Rewritten */}
          <div style={styles.compareColumn}>
            <div style={styles.compareLabel}>Rewritten Resume</div>
            {renderResumeContent()}
          </div>
        </div>
      ) : (
        renderResumeContent()
      )}
    </div>
  );
};

export default ResumePreview;
