// C.I.P.H.E.R. v3.0 -- Resume Lab Module (Main Container)
// N.O.R.M.A. Pattern: inline CSS-in-JS + companion .css

import React, { useState, useCallback } from 'react';
import THEME from '../../utils/theme';
import { useApp } from '../../contexts/AppContext';
import { useSession } from '../../contexts/SessionContext';
import { useResponsive } from '../../hooks/useResponsive';
import { analyzeResume } from '../../services/api';
import { handleError } from '../../utils/errorHandler';
import { showToast } from '../common/Toast';
import { validateResumeText } from '../../utils/validation';
import Loading from '../common/Loading';
import ResumeInput from './ResumeInput';
import ResumeResults from './ResumeResults';
import BulletRewriter from './BulletRewriter';
import JobDescriptionInput from './JobDescriptionInput';
import ResumeWriter from './ResumeWriter';
import './ResumeLab.css';

const SUB_TABS = [
  { key: 'analyze', label: 'Analyze Resume', icon: '[S]' },
  { key: 'rewriter', label: 'Bullet Rewriter', icon: '[W]' },
  { key: 'writer', label: 'AI Resume Writer', icon: '[AI]' },
];

const ResumeLab = () => {
  const { setGlobalLoading } = useApp();
  const { addSession } = useSession();
  const { isMobile } = useResponsive();

  const [activeSubTab, setActiveSubTab] = useState('analyze');
  const [resumeText, setResumeText] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleAnalyze = useCallback(async (text, role) => {
    const validation = validateResumeText(text);
    if (!validation.valid) {
      showToast(validation.error, 'warning');
      return;
    }

    if (!role || role.trim().length < 2) {
      showToast('Please enter a target role (min 2 characters).', 'warning');
      return;
    }

    setLoading(true);
    setGlobalLoading(true);

    try {
      const data = await analyzeResume(text.trim(), role.trim());
      setResults(data);
      setResumeText(text);
      setTargetRole(role);

      // Save to session history
      addSession({
        type: 'resume_analysis',
        module: 'ResumeLab',
        targetRole: role.trim(),
        roleFitScore: data.role_fit_score,
        skillsCount: data.skills_found?.length || 0,
        suggestionsCount: data.suggestions?.length || 0,
        summary: `Resume analyzed for "${role.trim()}" - ${data.role_fit_score}% fit`,
      });

      showToast('Resume analysis complete!', 'success');
    } catch (error) {
      handleError(error, 'ResumeLab.analyzeResume');
      setResults(null);
    } finally {
      setLoading(false);
      setGlobalLoading(false);
    }
  }, [setGlobalLoading, addSession]);

  const handleReanalyze = useCallback(() => {
    if (resumeText && targetRole) {
      handleAnalyze(resumeText, targetRole);
    }
  }, [resumeText, targetRole, handleAnalyze]);

  // -- Inline Styles (N.O.R.M.A. pattern) --
  const styles = {
    container: {
      width: '100%',
      minHeight: '100%',
      fontFamily: THEME.fonts.body,
      color: THEME.colors.textPrimary,
    },
    header: {
      marginBottom: THEME.spacing.xxl,
    },
    title: {
      fontFamily: THEME.fonts.heading,
      fontSize: isMobile ? THEME.fontSizes.xxl : THEME.fontSizes.title,
      fontWeight: 900,
      color: THEME.colors.cyan,
      margin: 0,
      letterSpacing: '2px',
    },
    subtitle: {
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.lg,
      color: THEME.colors.textSecondary,
      margin: `${THEME.spacing.sm} 0 0 0`,
    },
    tabBar: {
      display: 'flex',
      gap: THEME.spacing.sm,
      marginBottom: THEME.spacing.xxl,
      borderBottom: `1px solid ${THEME.colors.border}`,
      paddingBottom: THEME.spacing.sm,
      flexWrap: 'wrap',
    },
    content: {
      animation: 'resumeLabFadeIn 0.4s ease-out',
    },
  };

  const getTabStyle = (key) => ({
    padding: `${THEME.spacing.md} ${THEME.spacing.xl}`,
    fontFamily: THEME.fonts.heading,
    fontSize: THEME.fontSizes.sm,
    fontWeight: 700,
    letterSpacing: '1px',
    textTransform: 'uppercase',
    background: activeSubTab === key
      ? `linear-gradient(135deg, ${THEME.colors.cyanGlow}, transparent)`
      : 'transparent',
    color: activeSubTab === key ? THEME.colors.cyan : THEME.colors.textMuted,
    border: activeSubTab === key
      ? `1px solid ${THEME.colors.cyan}`
      : `1px solid ${THEME.colors.border}`,
    borderBottom: activeSubTab === key
      ? `2px solid ${THEME.colors.cyan}`
      : '2px solid transparent',
    borderRadius: `${THEME.borderRadius.md} ${THEME.borderRadius.md} 0 0`,
    cursor: 'pointer',
    transition: `all ${THEME.transitions.fast}`,
  });

  return (
    <div style={styles.container} className="resume-lab">
      <div style={styles.header}>
        <h1 style={styles.title}>Resume Lab</h1>
        <p style={styles.subtitle}>
          AI-powered resume analysis, bullet optimization, and resume writing
        </p>
      </div>

      {/* Sub-Tab Navigation */}
      <div style={styles.tabBar} className="resume-lab__tab-bar">
        {SUB_TABS.map((tab) => (
          <button
            key={tab.key}
            style={getTabStyle(tab.key)}
            className="resume-lab__tab"
            onClick={() => setActiveSubTab(tab.key)}
          >
            <span style={{ marginRight: THEME.spacing.sm }}>{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div style={styles.content}>
        {activeSubTab === 'analyze' && (
          <div className="resume-lab__analyze-panel">
            {loading ? (
              <Loading size={48} message="Analyzing your resume..." />
            ) : results ? (
              <ResumeResults
                results={results}
                onReanalyze={handleReanalyze}
              />
            ) : (
              <>
                <ResumeInput
                  onAnalyze={handleAnalyze}
                  loading={loading}
                />
                <JobDescriptionInput
                  jobDescription={jobDescription}
                  setJobDescription={setJobDescription}
                />
              </>
            )}
          </div>
        )}

        {activeSubTab === 'rewriter' && (
          <div className="resume-lab__rewriter-panel">
            <BulletRewriter />
          </div>
        )}

        {activeSubTab === 'writer' && (
          <div className="resume-lab__writer-panel">
            <ResumeWriter />
          </div>
        )}
      </div>
    </div>
  );
};

export default ResumeLab;
