// C.I.P.H.E.R. v3.0 — Job Search Form
// N.O.R.M.A. pattern: inline CSS-in-JS + companion .css file

import React, { useState, useEffect, useCallback } from 'react';
import THEME from '../../utils/theme';
import { useResponsive } from '../../hooks/useResponsive';
import { validateJobSearch } from '../../utils/validation';
import { showToast } from '../common/Toast';
import Button from '../common/Button';

const RECENT_SEARCHES_KEY = 'cipher_job_recent_searches';
const MAX_RECENT_SEARCHES = 5;

const getRecentSearches = () => {
  try {
    const stored = localStorage.getItem(RECENT_SEARCHES_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

const saveRecentSearch = (search) => {
  try {
    const existing = getRecentSearches();
    const filtered = existing.filter(
      (s) => s.title !== search.title || s.location !== search.location
    );
    const updated = [search, ...filtered].slice(0, MAX_RECENT_SEARCHES);
    localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return [];
  }
};

const JobSearchForm = ({ onSearch, loading }) => {
  const { isMobile } = useResponsive();

  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [remote, setRemote] = useState(false);
  const [recentSearches, setRecentSearches] = useState([]);

  // Load recent searches on mount
  useEffect(() => {
    setRecentSearches(getRecentSearches());
  }, []);

  const handleSubmit = useCallback(
    (e) => {
      e.preventDefault();

      const validation = validateJobSearch(title);
      if (!validation.valid) {
        showToast(validation.error, 'warning');
        return;
      }

      const searchParams = {
        title: title.trim(),
        location: location.trim(),
        remote,
      };

      // Save to recent searches
      const updated = saveRecentSearch({
        title: searchParams.title,
        location: searchParams.location,
        remote: searchParams.remote,
      });
      setRecentSearches(updated);

      onSearch(searchParams);
    },
    [title, location, remote, onSearch]
  );

  const handleRecentClick = useCallback(
    (search) => {
      setTitle(search.title);
      setLocation(search.location || '');
      setRemote(search.remote || false);

      onSearch({
        title: search.title,
        location: search.location || '',
        remote: search.remote || false,
      });
    },
    [onSearch]
  );

  // -- Inline styles (N.O.R.M.A. pattern) --
  const styles = {
    form: {
      background: THEME.colors.bgCard,
      borderRadius: THEME.borderRadius.lg,
      border: `1px solid ${THEME.colors.border}`,
      padding: isMobile ? THEME.spacing.lg : THEME.spacing.xxl,
      marginBottom: THEME.spacing.xxl,
    },
    formTitle: {
      fontFamily: THEME.fonts.heading,
      fontSize: THEME.fontSizes.lg,
      color: THEME.colors.cyan,
      margin: `0 0 ${THEME.spacing.lg} 0`,
      letterSpacing: '1px',
    },
    fieldRow: {
      display: isMobile ? 'block' : 'flex',
      gap: THEME.spacing.lg,
      marginBottom: THEME.spacing.lg,
    },
    fieldGroup: {
      flex: 1,
      marginBottom: isMobile ? THEME.spacing.md : 0,
    },
    label: {
      display: 'block',
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.sm,
      color: THEME.colors.textSecondary,
      marginBottom: THEME.spacing.xs,
      fontWeight: 600,
    },
    input: {
      width: '100%',
      padding: `${THEME.spacing.md} ${THEME.spacing.lg}`,
      background: THEME.colors.bgInput,
      border: `1px solid ${THEME.colors.border}`,
      borderRadius: THEME.borderRadius.md,
      color: THEME.colors.textPrimary,
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.base,
      outline: 'none',
      transition: `border-color ${THEME.transitions.fast}`,
      boxSizing: 'border-box',
    },
    toggleRow: {
      display: 'flex',
      alignItems: 'center',
      gap: THEME.spacing.md,
      marginBottom: THEME.spacing.lg,
    },
    toggleSwitch: {
      position: 'relative',
      width: '44px',
      height: '24px',
      cursor: 'pointer',
    },
    toggleTrack: (isActive) => ({
      width: '44px',
      height: '24px',
      borderRadius: '12px',
      background: isActive ? THEME.colors.cyan : THEME.colors.border,
      transition: `background ${THEME.transitions.fast}`,
      display: 'flex',
      alignItems: 'center',
      padding: '2px',
      cursor: 'pointer',
      border: 'none',
    }),
    toggleKnob: (isActive) => ({
      width: '20px',
      height: '20px',
      borderRadius: '50%',
      background: isActive ? THEME.colors.bgPrimary : THEME.colors.textMuted,
      transition: `transform ${THEME.transitions.fast}`,
      transform: isActive ? 'translateX(20px)' : 'translateX(0)',
    }),
    toggleLabel: {
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.sm,
      color: THEME.colors.textSecondary,
      fontWeight: 600,
    },
    actions: {
      display: 'flex',
      alignItems: 'center',
      gap: THEME.spacing.lg,
    },
    recentSection: {
      marginTop: THEME.spacing.lg,
      paddingTop: THEME.spacing.lg,
      borderTop: `1px solid ${THEME.colors.border}`,
    },
    recentTitle: {
      fontFamily: THEME.fonts.mono,
      fontSize: THEME.fontSizes.xs,
      color: THEME.colors.textMuted,
      textTransform: 'uppercase',
      letterSpacing: '1px',
      marginBottom: THEME.spacing.sm,
    },
    recentList: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: THEME.spacing.sm,
    },
    recentChip: {
      padding: `${THEME.spacing.xs} ${THEME.spacing.md}`,
      background: 'rgba(0, 212, 255, 0.08)',
      border: `1px solid ${THEME.colors.border}`,
      borderRadius: THEME.borderRadius.pill,
      color: THEME.colors.textSecondary,
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.xs,
      cursor: 'pointer',
      transition: `all ${THEME.transitions.fast}`,
    },
  };

  return (
    <form
      style={styles.form}
      className="job-search-form"
      onSubmit={handleSubmit}
    >
      <h3 style={styles.formTitle}>Search Jobs</h3>

      <div style={styles.fieldRow} className="job-search-form__row">
        <div style={styles.fieldGroup}>
          <label style={styles.label}>Job Title *</label>
          <input
            style={styles.input}
            type="text"
            placeholder="e.g. Software Engineer, DevOps, Data Analyst"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={loading}
            className="job-search-form__input"
          />
        </div>
        <div style={styles.fieldGroup}>
          <label style={styles.label}>Location</label>
          <input
            style={styles.input}
            type="text"
            placeholder="e.g. New York, San Francisco"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            disabled={loading || remote}
            className="job-search-form__input"
          />
        </div>
      </div>

      <div style={styles.toggleRow}>
        <button
          type="button"
          style={styles.toggleTrack(remote)}
          onClick={() => setRemote(!remote)}
          className="job-search-form__toggle"
          aria-label="Toggle remote only"
        >
          <div style={styles.toggleKnob(remote)} />
        </button>
        <span style={styles.toggleLabel}>Remote Only</span>
      </div>

      <div style={styles.actions}>
        <Button
          onClick={() => {}}
          loading={loading}
          disabled={loading}
          style={{ minWidth: '140px' }}
        >
          Search Jobs
        </Button>
      </div>

      {/* Recent Searches */}
      {recentSearches.length > 0 && (
        <div style={styles.recentSection} className="job-search-form__recent">
          <div style={styles.recentTitle}>Recent Searches</div>
          <div style={styles.recentList}>
            {recentSearches.map((search, idx) => (
              <button
                key={idx}
                type="button"
                style={styles.recentChip}
                className="job-search-form__recent-chip"
                onClick={() => handleRecentClick(search)}
                disabled={loading}
              >
                {search.title}
                {search.location ? ` - ${search.location}` : ''}
                {search.remote ? ' (Remote)' : ''}
              </button>
            ))}
          </div>
        </div>
      )}
    </form>
  );
};

export default JobSearchForm;
