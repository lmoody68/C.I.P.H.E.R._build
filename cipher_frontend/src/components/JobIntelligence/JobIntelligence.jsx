// C.I.P.H.E.R. v3.0 — Job Intelligence (Main Container)
// N.O.R.M.A. pattern: inline CSS-in-JS + companion .css file

import React, { useState, useCallback } from 'react';
import THEME from '../../utils/theme';
import { useApp } from '../../contexts/AppContext';
import { useResponsive } from '../../hooks/useResponsive';
import { searchJobs, analyzeSkillsGap } from '../../services/api';
import { handleError } from '../../utils/errorHandler';
import { showToast } from '../common/Toast';
import { validateJobSearch } from '../../utils/validation';
import Loading from '../common/Loading';
import Badge from '../common/Badge';
import Button from '../common/Button';
import ProgressBar from '../common/ProgressBar';
import JobSearchForm from './JobSearchForm';
import JobResultsList from './JobResultsList';
import SkillsGapAnalysis from './SkillsGapAnalysis';
import './JobIntelligence.css';

const SUB_TABS = [
  { key: 'search', label: 'Job Search' },
  { key: 'skills', label: 'Skills Gap Analysis' },
];

const JobIntelligence = () => {
  const { darkMode } = useApp();
  const { isMobile, isTablet } = useResponsive();

  // -- State --
  const [activeSubTab, setActiveSubTab] = useState('search');
  const [jobs, setJobs] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [skillsData, setSkillsData] = useState(null);
  const [skillsLoading, setSkillsLoading] = useState(false);

  // -- Skills gap form state --
  const [currentSkills, setCurrentSkills] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('mid');

  // -- Job Search Handler --
  const handleJobSearch = useCallback(async ({ title, location, remote }) => {
    setSearchLoading(true);
    setJobs([]);

    try {
      const locationParam = remote ? 'Remote' : (location || 'Remote');
      const response = await searchJobs(title, locationParam);
      const resultJobs = response?.jobs || [];
      setJobs(resultJobs);

      if (resultJobs.length === 0) {
        showToast('No jobs found matching your criteria.', 'info');
      } else {
        showToast(`Found ${resultJobs.length} job(s) matching "${title}"`, 'success');
      }
    } catch (err) {
      handleError(err, 'JobIntelligence.handleJobSearch');
      setJobs([]);
    } finally {
      setSearchLoading(false);
    }
  }, []);

  // -- Skills Gap Analysis Handler --
  const handleSkillsGapAnalysis = useCallback(async (e) => {
    e.preventDefault();

    const skillsArray = currentSkills
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (skillsArray.length === 0) {
      showToast('Please enter at least one current skill.', 'warning');
      return;
    }
    if (!targetRole.trim()) {
      showToast('Please enter a target role.', 'warning');
      return;
    }

    setSkillsLoading(true);
    setSkillsData(null);

    try {
      const response = await analyzeSkillsGap(
        skillsArray.join(', '),
        targetRole
      );
      setSkillsData(response);
      showToast('Skills gap analysis complete!', 'success');
    } catch (err) {
      handleError(err, 'JobIntelligence.handleSkillsGapAnalysis');
      setSkillsData(null);
    } finally {
      setSkillsLoading(false);
    }
  }, [currentSkills, targetRole, experienceLevel]);

  // -- Inline styles (N.O.R.M.A. pattern) --
  const styles = {
    container: {
      minHeight: '100vh',
      background: THEME.colors.bgPrimary,
      padding: isMobile ? THEME.spacing.lg : THEME.spacing.xxxl,
      fontFamily: THEME.fonts.body,
      color: THEME.colors.textPrimary,
    },
    header: {
      marginBottom: THEME.spacing.xxl,
      textAlign: 'center',
    },
    title: {
      fontFamily: THEME.fonts.heading,
      fontSize: isMobile ? THEME.fontSizes.xxl : THEME.fontSizes.title,
      color: THEME.colors.textWhite,
      margin: 0,
      letterSpacing: '2px',
    },
    titleAccent: {
      color: THEME.colors.cyan,
    },
    subtitle: {
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.lg,
      color: THEME.colors.textSecondary,
      marginTop: THEME.spacing.sm,
    },
    subTabBar: {
      display: 'flex',
      gap: THEME.spacing.sm,
      marginBottom: THEME.spacing.xxl,
      borderBottom: `1px solid ${THEME.colors.border}`,
      paddingBottom: 0,
    },
    subTab: (isActive) => ({
      padding: `${THEME.spacing.md} ${THEME.spacing.xl}`,
      fontFamily: THEME.fonts.heading,
      fontSize: THEME.fontSizes.sm,
      fontWeight: 700,
      letterSpacing: '1px',
      textTransform: 'uppercase',
      color: isActive ? THEME.colors.cyan : THEME.colors.textMuted,
      background: 'transparent',
      border: 'none',
      borderBottom: isActive
        ? `2px solid ${THEME.colors.cyan}`
        : '2px solid transparent',
      cursor: 'pointer',
      transition: `all ${THEME.transitions.fast}`,
      marginBottom: '-1px',
    }),
    contentArea: {
      minHeight: '400px',
    },
    skillsForm: {
      background: THEME.colors.bgCard,
      borderRadius: THEME.borderRadius.lg,
      border: `1px solid ${THEME.colors.border}`,
      padding: isMobile ? THEME.spacing.lg : THEME.spacing.xxl,
      marginBottom: THEME.spacing.xxl,
    },
    skillsFormTitle: {
      fontFamily: THEME.fonts.heading,
      fontSize: THEME.fontSizes.lg,
      color: THEME.colors.cyan,
      margin: `0 0 ${THEME.spacing.lg} 0`,
      letterSpacing: '1px',
    },
    formGroup: {
      marginBottom: THEME.spacing.lg,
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
    select: {
      width: '100%',
      padding: `${THEME.spacing.md} ${THEME.spacing.lg}`,
      background: THEME.colors.bgInput,
      border: `1px solid ${THEME.colors.border}`,
      borderRadius: THEME.borderRadius.md,
      color: THEME.colors.textPrimary,
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.base,
      outline: 'none',
      cursor: 'pointer',
      boxSizing: 'border-box',
    },
    skillsFormRow: {
      display: isMobile ? 'block' : 'flex',
      gap: THEME.spacing.lg,
    },
    skillsFormCol: {
      flex: 1,
      marginBottom: isMobile ? THEME.spacing.lg : 0,
    },
    placeholder: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '280px',
      background: THEME.colors.bgCard,
      borderRadius: THEME.borderRadius.lg,
      border: `1px dashed ${THEME.colors.border}`,
      padding: THEME.spacing.xxxl,
      textAlign: 'center',
    },
    placeholderIcon: {
      fontSize: '3rem',
      color: THEME.colors.cyan,
      fontFamily: THEME.fonts.mono,
      marginBottom: THEME.spacing.lg,
      opacity: 0.6,
    },
    placeholderText: {
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.lg,
      color: THEME.colors.textMuted,
      maxWidth: '360px',
      lineHeight: 1.6,
    },
  };

  return (
    <div style={styles.container} className="job-intelligence">
      {/* Header */}
      <div style={styles.header}>
        <h1 style={styles.title}>
          <span style={styles.titleAccent}>Job</span> Intelligence
        </h1>
        <p style={styles.subtitle}>
          AI-powered job search and skills gap analysis
        </p>
      </div>

      {/* Sub-tab bar */}
      <div style={styles.subTabBar} className="job-intelligence__subtabs">
        {SUB_TABS.map((tab) => (
          <button
            key={tab.key}
            style={styles.subTab(activeSubTab === tab.key)}
            className={`job-intelligence__subtab ${activeSubTab === tab.key ? 'job-intelligence__subtab--active' : ''}`}
            onClick={() => setActiveSubTab(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content area */}
      <div style={styles.contentArea}>
        {/* ====== Job Search Tab ====== */}
        {activeSubTab === 'search' && (
          <div className="job-intelligence__search-panel">
            <JobSearchForm onSearch={handleJobSearch} loading={searchLoading} />
            <JobResultsList jobs={jobs} loading={searchLoading} />
          </div>
        )}

        {/* ====== Skills Gap Analysis Tab ====== */}
        {activeSubTab === 'skills' && (
          <div className="job-intelligence__skills-panel">
            {/* Skills Gap Input Form */}
            <form
              style={styles.skillsForm}
              className="job-intelligence__skills-form"
              onSubmit={handleSkillsGapAnalysis}
            >
              <h3 style={styles.skillsFormTitle}>Analyze Your Skills Gap</h3>

              <div style={styles.formGroup}>
                <label style={styles.label}>Current Skills (comma-separated)</label>
                <input
                  style={styles.input}
                  type="text"
                  placeholder="e.g. JavaScript, React, Node.js, SQL"
                  value={currentSkills}
                  onChange={(e) => setCurrentSkills(e.target.value)}
                  className="job-intelligence__input"
                />
              </div>

              <div style={styles.skillsFormRow}>
                <div style={styles.skillsFormCol}>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>Target Role</label>
                    <input
                      style={styles.input}
                      type="text"
                      placeholder="e.g. Senior Full-Stack Developer"
                      value={targetRole}
                      onChange={(e) => setTargetRole(e.target.value)}
                      className="job-intelligence__input"
                    />
                  </div>
                </div>
                <div style={styles.skillsFormCol}>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>Experience Level</label>
                    <select
                      style={styles.select}
                      value={experienceLevel}
                      onChange={(e) => setExperienceLevel(e.target.value)}
                      className="job-intelligence__select"
                    >
                      <option value="junior">Junior (0-2 years)</option>
                      <option value="mid">Mid-Level (2-5 years)</option>
                      <option value="senior">Senior (5-10 years)</option>
                      <option value="lead">Lead / Staff (10+ years)</option>
                    </select>
                  </div>
                </div>
              </div>

              <Button
                onClick={() => {}}
                loading={skillsLoading}
                disabled={skillsLoading}
                style={{ width: isMobile ? '100%' : 'auto' }}
              >
                Analyze Skills Gap
              </Button>
            </form>

            {/* Skills Gap Results */}
            {skillsLoading && (
              <Loading message="Analyzing your skills gap..." />
            )}

            {!skillsLoading && skillsData && (
              <SkillsGapAnalysis data={skillsData} />
            )}

            {!skillsLoading && !skillsData && (
              <div style={styles.placeholder} className="job-intelligence__placeholder">
                <div style={styles.placeholderIcon}>[GAP]</div>
                <p style={styles.placeholderText}>
                  Enter your current skills and target role to discover your skills gap
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default JobIntelligence;
