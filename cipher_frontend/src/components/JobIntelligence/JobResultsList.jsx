// C.I.P.H.E.R. v3.0 — Job Results List
// N.O.R.M.A. pattern: inline CSS-in-JS + companion .css file

import React from 'react';
import THEME from '../../utils/theme';
import { useResponsive } from '../../hooks/useResponsive';
import Loading from '../common/Loading';
import JobCard from './JobCard';

const JobResultsList = ({ jobs, loading }) => {
  const { isMobile } = useResponsive();

  // -- Inline styles (N.O.R.M.A. pattern) --
  const styles = {
    container: {
      width: '100%',
    },
    resultHeader: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: THEME.spacing.lg,
    },
    resultCount: {
      fontFamily: THEME.fonts.mono,
      fontSize: THEME.fontSizes.sm,
      color: THEME.colors.textMuted,
      letterSpacing: '0.5px',
    },
    resultCountNumber: {
      color: THEME.colors.cyan,
      fontWeight: 700,
    },
    grid: {
      display: 'grid',
      gridTemplateColumns: isMobile ? '1fr' : 'repeat(2, 1fr)',
      gap: THEME.spacing.lg,
    },
    emptyState: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '240px',
      background: THEME.colors.bgCard,
      borderRadius: THEME.borderRadius.lg,
      border: `1px dashed ${THEME.colors.border}`,
      padding: THEME.spacing.xxxl,
      textAlign: 'center',
    },
    emptyIcon: {
      fontSize: '2.5rem',
      color: THEME.colors.textMuted,
      fontFamily: THEME.fonts.mono,
      marginBottom: THEME.spacing.lg,
      opacity: 0.5,
    },
    emptyText: {
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.lg,
      color: THEME.colors.textMuted,
      margin: 0,
      lineHeight: 1.6,
    },
    emptySubtext: {
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.sm,
      color: THEME.colors.textMuted,
      marginTop: THEME.spacing.sm,
      opacity: 0.7,
    },
  };

  // Loading state
  if (loading) {
    return <Loading message="Searching for jobs..." />;
  }

  // No search performed yet (empty array, not loading)
  if (!jobs || jobs.length === 0) {
    return null;
  }

  return (
    <div style={styles.container} className="job-results-list">
      {/* Result count header */}
      <div style={styles.resultHeader}>
        <span style={styles.resultCount}>
          Found{' '}
          <span style={styles.resultCountNumber}>{jobs.length}</span>{' '}
          result{jobs.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Job cards grid */}
      <div style={styles.grid} className="job-results-list__grid">
        {jobs.map((job, index) => (
          <JobCard key={job.url || index} job={job} />
        ))}
      </div>
    </div>
  );
};

export default JobResultsList;
