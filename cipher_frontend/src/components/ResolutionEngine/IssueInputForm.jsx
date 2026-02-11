// C.I.P.H.E.R. v3.0 — Issue Input Form
// N.O.R.M.A. pattern: inline CSS-in-JS + companion .css

import React, { useState, useCallback } from 'react';
import THEME from '../../utils/theme';
import { useResponsive } from '../../hooks/useResponsive';
import { ISSUE_TYPES, URGENCY_LEVELS } from '../../utils/constants';
import { showToast } from '../common/Toast';
import Button from '../common/Button';

const MIN_ISSUE_LENGTH = 20;

const IssueInputForm = ({ onSubmit, loading }) => {
  const { isMobile } = useResponsive();

  const [issueText, setIssueText] = useState('');
  const [issueType, setIssueType] = useState(ISSUE_TYPES[0].id);
  const [urgency, setUrgency] = useState('medium');
  const [context, setContext] = useState('');
  const [validationError, setValidationError] = useState('');

  const validate = useCallback(() => {
    if (!issueText.trim()) {
      setValidationError('Issue description is required.');
      return false;
    }
    if (issueText.trim().length < MIN_ISSUE_LENGTH) {
      setValidationError(`Issue description must be at least ${MIN_ISSUE_LENGTH} characters.`);
      return false;
    }
    setValidationError('');
    return true;
  }, [issueText]);

  const handleSubmit = useCallback((e) => {
    e.preventDefault();
    if (!validate()) {
      showToast('Please fix validation errors before submitting.', 'warning');
      return;
    }
    onSubmit({
      issueText: issueText.trim(),
      issueType,
      urgency,
      context: context.trim(),
    });
  }, [issueText, issueType, urgency, context, validate, onSubmit]);

  const charCount = issueText.trim().length;
  const isValid = charCount >= MIN_ISSUE_LENGTH;

  // -- Inline styles (N.O.R.M.A. pattern) --
  const styles = {
    form: {
      background: THEME.colors.bgCard,
      borderRadius: THEME.borderRadius.lg,
      border: `1px solid ${THEME.colors.border}`,
      padding: isMobile ? THEME.spacing.lg : THEME.spacing.xxl,
    },
    formTitle: {
      fontFamily: THEME.fonts.heading,
      fontSize: THEME.fontSizes.xl,
      color: THEME.colors.textWhite,
      marginTop: 0,
      marginBottom: THEME.spacing.xl,
      letterSpacing: '1px',
    },
    formTitleAccent: {
      color: THEME.colors.cyan,
    },
    fieldGroup: {
      marginBottom: THEME.spacing.xl,
    },
    label: {
      display: 'block',
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.sm,
      color: THEME.colors.textSecondary,
      marginBottom: THEME.spacing.sm,
      letterSpacing: '0.5px',
      textTransform: 'uppercase',
    },
    textarea: {
      width: '100%',
      minHeight: '140px',
      background: THEME.colors.bgInput,
      border: `1px solid ${THEME.colors.border}`,
      borderRadius: THEME.borderRadius.md,
      padding: THEME.spacing.md,
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.base,
      color: THEME.colors.textPrimary,
      resize: 'vertical',
      outline: 'none',
      transition: `border-color ${THEME.transitions.normal}, box-shadow ${THEME.transitions.normal}`,
      boxSizing: 'border-box',
    },
    contextTextarea: {
      width: '100%',
      minHeight: '80px',
      background: THEME.colors.bgInput,
      border: `1px solid ${THEME.colors.border}`,
      borderRadius: THEME.borderRadius.md,
      padding: THEME.spacing.md,
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.sm,
      color: THEME.colors.textPrimary,
      resize: 'vertical',
      outline: 'none',
      transition: `border-color ${THEME.transitions.normal}, box-shadow ${THEME.transitions.normal}`,
      boxSizing: 'border-box',
    },
    charCount: {
      fontFamily: THEME.fonts.mono,
      fontSize: THEME.fontSizes.xs,
      color: isValid ? THEME.colors.success : THEME.colors.textMuted,
      marginTop: THEME.spacing.xs,
      textAlign: 'right',
    },
    select: {
      width: '100%',
      background: THEME.colors.bgInput,
      border: `1px solid ${THEME.colors.border}`,
      borderRadius: THEME.borderRadius.md,
      padding: `${THEME.spacing.md} ${THEME.spacing.lg}`,
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.base,
      color: THEME.colors.textPrimary,
      outline: 'none',
      cursor: 'pointer',
      appearance: 'none',
      backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%2300d4ff' d='M6 8L1 3h10z'/%3E%3C/svg%3E")`,
      backgroundRepeat: 'no-repeat',
      backgroundPosition: 'right 12px center',
      transition: `border-color ${THEME.transitions.normal}, box-shadow ${THEME.transitions.normal}`,
      boxSizing: 'border-box',
    },
    urgencyRow: {
      display: 'flex',
      gap: THEME.spacing.sm,
      flexWrap: 'wrap',
    },
    validationError: {
      fontFamily: THEME.fonts.mono,
      fontSize: THEME.fontSizes.xs,
      color: THEME.colors.error,
      marginTop: THEME.spacing.xs,
    },
    submitWrapper: {
      marginTop: THEME.spacing.xxl,
    },
    submitButton: {
      width: '100%',
      padding: `${THEME.spacing.md} ${THEME.spacing.xxl}`,
      background: loading ? THEME.colors.bgTertiary : `linear-gradient(135deg, ${THEME.colors.cyan}, ${THEME.colors.cyanDark})`,
      border: 'none',
      borderRadius: THEME.borderRadius.md,
      fontFamily: THEME.fonts.heading,
      fontSize: THEME.fontSizes.base,
      color: loading ? THEME.colors.textMuted : THEME.colors.bgPrimary,
      cursor: loading ? 'not-allowed' : 'pointer',
      letterSpacing: '1.5px',
      textTransform: 'uppercase',
      transition: `all ${THEME.transitions.normal}`,
      boxShadow: loading ? 'none' : THEME.shadows.glow,
      fontWeight: 700,
    },
  };

  const getUrgencyPillStyle = (level) => {
    const isSelected = urgency === level.id;
    return {
      padding: `${THEME.spacing.sm} ${THEME.spacing.lg}`,
      background: isSelected ? level.color : 'transparent',
      border: `1px solid ${level.color}`,
      borderRadius: THEME.borderRadius.pill,
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.sm,
      color: isSelected ? THEME.colors.bgPrimary : level.color,
      cursor: loading ? 'not-allowed' : 'pointer',
      transition: `all ${THEME.transitions.normal}`,
      fontWeight: isSelected ? 700 : 500,
      outline: 'none',
      letterSpacing: '0.5px',
    };
  };

  return (
    <form style={styles.form} onSubmit={handleSubmit} className="issue-input-form">
      <h2 style={styles.formTitle}>
        <span style={styles.formTitleAccent}>Describe</span> Your Issue
      </h2>

      {/* Issue Description */}
      <div style={styles.fieldGroup}>
        <label style={styles.label} htmlFor="issue-text">
          Issue Description *
        </label>
        <textarea
          id="issue-text"
          style={styles.textarea}
          className="issue-input-form__textarea"
          placeholder="Describe the issue you are experiencing in detail. Include error messages, symptoms, and any steps to reproduce the problem..."
          value={issueText}
          onChange={(e) => {
            setIssueText(e.target.value);
            if (validationError) setValidationError('');
          }}
          disabled={loading}
          aria-describedby="issue-text-count"
        />
        <div style={styles.charCount} id="issue-text-count">
          {charCount}/{MIN_ISSUE_LENGTH} min characters
        </div>
        {validationError && (
          <div style={styles.validationError}>{validationError}</div>
        )}
      </div>

      {/* Issue Type Dropdown */}
      <div style={styles.fieldGroup}>
        <label style={styles.label} htmlFor="issue-type">
          Issue Type
        </label>
        <select
          id="issue-type"
          style={styles.select}
          className="issue-input-form__select"
          value={issueType}
          onChange={(e) => setIssueType(e.target.value)}
          disabled={loading}
        >
          {ISSUE_TYPES.map((type) => (
            <option key={type.id} value={type.id}>
              {type.label}
            </option>
          ))}
        </select>
      </div>

      {/* Urgency Level Pills */}
      <div style={styles.fieldGroup}>
        <label style={styles.label}>Urgency Level</label>
        <div style={styles.urgencyRow}>
          {URGENCY_LEVELS.map((level) => (
            <button
              key={level.id}
              type="button"
              style={getUrgencyPillStyle(level)}
              className="issue-input-form__urgency-pill"
              onClick={() => setUrgency(level.id)}
              disabled={loading}
              aria-pressed={urgency === level.id}
            >
              {level.label}
            </button>
          ))}
        </div>
      </div>

      {/* Optional Context */}
      <div style={styles.fieldGroup}>
        <label style={styles.label} htmlFor="issue-context">
          Additional Context (optional)
        </label>
        <textarea
          id="issue-context"
          style={styles.contextTextarea}
          className="issue-input-form__textarea"
          placeholder="Environment details, recent changes, affected systems..."
          value={context}
          onChange={(e) => setContext(e.target.value)}
          disabled={loading}
        />
      </div>

      {/* Submit */}
      <div style={styles.submitWrapper}>
        <button
          type="submit"
          style={styles.submitButton}
          className="issue-input-form__submit"
          disabled={loading}
        >
          {loading ? 'Analyzing...' : 'Analyze Issue'}
        </button>
      </div>
    </form>
  );
};

export default IssueInputForm;
