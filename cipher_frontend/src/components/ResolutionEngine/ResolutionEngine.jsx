// C.I.P.H.E.R. v3.0 — Resolution Engine (Main Container)
// N.O.R.M.A. pattern: inline CSS-in-JS + companion .css file

import React, { useState, useCallback } from 'react';
import THEME from '../../utils/theme';
import { useApp } from '../../contexts/AppContext';
import { useSession } from '../../contexts/SessionContext';
import { useResponsive } from '../../hooks/useResponsive';
import { analyzeIssue } from '../../services/api';
import { handleError } from '../../utils/errorHandler';
import { showToast } from '../common/Toast';
import Loading from '../common/Loading';
import IssueInputForm from './IssueInputForm';
import ResolutionResults from './ResolutionResults';
import './ResolutionEngine.css';

const ResolutionEngine = () => {
  const { darkMode } = useApp();
  const { addSession } = useSession();
  const { isMobile, isTablet } = useResponsive();

  const [issueText, setIssueText] = useState('');
  const [issueType, setIssueType] = useState('technical');
  const [urgency, setUrgency] = useState('medium');
  const [context, setContext] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = useCallback(async (formData) => {
    setLoading(true);
    setError(null);
    setResults(null);

    try {
      const response = await analyzeIssue(formData.issueType, formData.issueText);

      setResults(response);
      setIssueText(formData.issueText);
      setIssueType(formData.issueType);
      setUrgency(formData.urgency);
      setContext(formData.context);

      addSession({
        type: 'resolution',
        title: `Issue Resolution: ${formData.issueType}`,
        summary: formData.issueText.substring(0, 120),
        data: {
          issueText: formData.issueText,
          issueType: formData.issueType,
          urgency: formData.urgency,
          context: formData.context,
          results: response,
        },
      });

      showToast('Resolution analysis complete!', 'success');
    } catch (err) {
      setError(err.message || 'Failed to analyze issue.');
      handleError(err, 'ResolutionEngine.handleSubmit');
    } finally {
      setLoading(false);
    }
  }, [addSession]);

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
    panelLayout: {
      display: isMobile ? 'block' : 'flex',
      gap: THEME.spacing.xxl,
      alignItems: 'flex-start',
    },
    leftPanel: {
      flex: isMobile ? 'unset' : '0 0 420px',
      width: isMobile ? '100%' : '420px',
      marginBottom: isMobile ? THEME.spacing.xxl : 0,
    },
    rightPanel: {
      flex: 1,
      minWidth: 0,
    },
    placeholder: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '320px',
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
    errorBanner: {
      background: 'rgba(255, 68, 68, 0.1)',
      border: `1px solid ${THEME.colors.error}`,
      borderRadius: THEME.borderRadius.md,
      padding: THEME.spacing.lg,
      marginBottom: THEME.spacing.lg,
      color: THEME.colors.error,
      fontFamily: THEME.fonts.mono,
      fontSize: THEME.fontSizes.sm,
    },
    loadingWrapper: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '320px',
      background: THEME.colors.bgCard,
      borderRadius: THEME.borderRadius.lg,
      border: `1px solid ${THEME.colors.border}`,
      padding: THEME.spacing.xxxl,
    },
    loadingText: {
      marginTop: THEME.spacing.lg,
      fontFamily: THEME.fonts.mono,
      fontSize: THEME.fontSizes.sm,
      color: THEME.colors.cyan,
      letterSpacing: '1px',
    },
  };

  return (
    <div style={styles.container} className="resolution-engine">
      {/* Header */}
      <div style={styles.header}>
        <h1 style={styles.title}>
          <span style={styles.titleAccent}>Resolution</span> Engine
        </h1>
        <p style={styles.subtitle}>
          AI-powered issue analysis and step-by-step resolution paths
        </p>
      </div>

      {/* Two-Panel Layout */}
      <div style={styles.panelLayout} className="resolution-engine__panels">
        {/* Left Panel: Input Form */}
        <div style={styles.leftPanel}>
          <IssueInputForm onSubmit={handleSubmit} loading={loading} />
        </div>

        {/* Right Panel: Results Area */}
        <div style={styles.rightPanel}>
          {error && (
            <div style={styles.errorBanner} className="resolution-engine__error">
              [ERROR] {error}
            </div>
          )}

          {loading && (
            <div style={styles.loadingWrapper} className="resolution-engine__loading">
              <Loading />
              <p style={styles.loadingText}>Analyzing issue and generating resolution path...</p>
            </div>
          )}

          {!loading && !results && !error && (
            <div style={styles.placeholder} className="resolution-engine__placeholder">
              <div style={styles.placeholderIcon}>[?]</div>
              <p style={styles.placeholderText}>
                Submit an issue to get AI-powered resolution steps
              </p>
            </div>
          )}

          {!loading && results && (
            <ResolutionResults results={results} />
          )}
        </div>
      </div>
    </div>
  );
};

export default ResolutionEngine;
