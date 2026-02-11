// C.I.P.H.E.R. v3.0 — Job Card
// N.O.R.M.A. pattern: inline CSS-in-JS + companion .css file

import React, { useState, useMemo } from 'react';
import THEME from '../../utils/theme';
import { useResponsive } from '../../hooks/useResponsive';
import Badge from '../common/Badge';

const formatPostedDate = (dateStr) => {
  if (!dateStr) return null;
  try {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now - date;
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return '1 day ago';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} week(s) ago`;
    return `${Math.floor(diffDays / 30)} month(s) ago`;
  } catch {
    return dateStr;
  }
};

const JobCard = ({ job }) => {
  const { isMobile } = useResponsive();
  const [hovered, setHovered] = useState(false);

  const { title, company, location, salary, url, posted_date, skills } = job;

  const postedLabel = useMemo(() => formatPostedDate(posted_date), [posted_date]);

  // -- Inline styles (N.O.R.M.A. pattern) --
  const styles = {
    card: {
      background: hovered ? THEME.colors.bgCardHover : THEME.colors.bgCard,
      borderRadius: THEME.borderRadius.lg,
      border: `1px solid ${hovered ? THEME.colors.cyan : THEME.colors.border}`,
      padding: isMobile ? THEME.spacing.lg : THEME.spacing.xl,
      transition: `all ${THEME.transitions.normal}`,
      boxShadow: hovered ? THEME.shadows.cardHover : THEME.shadows.card,
      cursor: 'default',
      display: 'flex',
      flexDirection: 'column',
      gap: THEME.spacing.md,
    },
    topRow: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      gap: THEME.spacing.sm,
    },
    titleBlock: {
      flex: 1,
      minWidth: 0,
    },
    jobTitle: {
      fontFamily: THEME.fonts.heading,
      fontSize: THEME.fontSizes.lg,
      color: THEME.colors.textWhite,
      margin: 0,
      letterSpacing: '0.5px',
      lineHeight: 1.3,
      wordBreak: 'break-word',
    },
    company: {
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.base,
      color: THEME.colors.cyan,
      fontWeight: 600,
      margin: `${THEME.spacing.xs} 0 0 0`,
    },
    metaRow: {
      display: 'flex',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: THEME.spacing.md,
    },
    metaItem: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: THEME.spacing.xs,
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.sm,
      color: THEME.colors.textSecondary,
    },
    metaIcon: {
      fontFamily: THEME.fonts.mono,
      fontSize: THEME.fontSizes.xs,
      color: THEME.colors.textMuted,
    },
    salary: {
      fontFamily: THEME.fonts.mono,
      fontSize: THEME.fontSizes.sm,
      color: THEME.colors.success,
      fontWeight: 600,
    },
    skillsRow: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: THEME.spacing.sm,
    },
    skillPill: {
      display: 'inline-block',
      padding: `${THEME.spacing.xs} ${THEME.spacing.md}`,
      border: `1px solid ${THEME.colors.cyan}`,
      borderRadius: THEME.borderRadius.pill,
      fontFamily: THEME.fonts.mono,
      fontSize: THEME.fontSizes.xs,
      color: THEME.colors.cyan,
      background: 'rgba(0, 212, 255, 0.06)',
      whiteSpace: 'nowrap',
      transition: `all ${THEME.transitions.fast}`,
    },
    footer: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: 'auto',
      paddingTop: THEME.spacing.md,
      borderTop: `1px solid ${THEME.colors.border}`,
    },
    postedDate: {
      fontFamily: THEME.fonts.mono,
      fontSize: THEME.fontSizes.xs,
      color: THEME.colors.textMuted,
    },
    viewButton: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: THEME.spacing.xs,
      padding: `${THEME.spacing.sm} ${THEME.spacing.lg}`,
      background: 'transparent',
      border: `1px solid ${THEME.colors.cyan}`,
      borderRadius: THEME.borderRadius.sm,
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.sm,
      fontWeight: 600,
      color: THEME.colors.cyan,
      cursor: 'pointer',
      textDecoration: 'none',
      transition: `all ${THEME.transitions.fast}`,
    },
  };

  return (
    <div
      style={styles.card}
      className="job-card"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Title + Company */}
      <div style={styles.topRow}>
        <div style={styles.titleBlock}>
          <h4 style={styles.jobTitle}>{title}</h4>
          <p style={styles.company}>{company}</p>
        </div>
      </div>

      {/* Location + Salary */}
      <div style={styles.metaRow}>
        {location && (
          <span style={styles.metaItem}>
            <span style={styles.metaIcon}>[LOC]</span>
            {location}
          </span>
        )}
        {salary && (
          <span style={{ ...styles.metaItem, ...styles.salary }}>
            <span style={styles.metaIcon}>[$$]</span>
            {salary}
          </span>
        )}
      </div>

      {/* Skills Tags */}
      {skills && skills.length > 0 && (
        <div style={styles.skillsRow} className="job-card__skills">
          {skills.map((skill, idx) => (
            <span
              key={idx}
              style={styles.skillPill}
              className="job-card__skill-pill"
            >
              {skill}
            </span>
          ))}
        </div>
      )}

      {/* Footer: Posted Date + View Button */}
      <div style={styles.footer}>
        <span style={styles.postedDate}>
          {postedLabel ? `Posted ${postedLabel}` : ''}
        </span>
        {url && (
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            style={styles.viewButton}
            className="job-card__view-btn"
          >
            View Job &rarr;
          </a>
        )}
      </div>
    </div>
  );
};

export default JobCard;
