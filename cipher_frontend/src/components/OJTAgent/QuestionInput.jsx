// C.I.P.H.E.R. v3.0 — OJT Question Input Component
// N.O.R.M.A. Pattern: inline CSS-in-JS + companion .css for animations
// Agent H1 — OJT AI Agent Module

import React, { useState, useRef } from 'react';
import THEME from '../../utils/theme';
import { useResponsive } from '../../hooks/useResponsive';
import Button from '../common/Button';

const IT_DOMAINS_FALLBACK = [
  'Networking', 'Cybersecurity', 'Cloud Computing', 'DevOps',
  'Database Administration', 'System Administration', 'Web Development',
  'Data Science', 'IT Support', 'Software Engineering',
];

const LEVELS = ['Beginner', 'Intermediate', 'Expert'];

const QuestionInput = ({
  onSubmit,
  loading = false,
  domains = [],
  selectedDomain = '',
  onDomainChange,
  level = 'Beginner',
  onLevelChange,
  placeholder = 'Ask any IT question...',
  submitLabel = 'Ask Agent',
}) => {
  const [question, setQuestion] = useState('');
  const textareaRef = useRef(null);
  const { isMobile } = useResponsive();

  const domainList = domains.length > 0 ? domains : IT_DOMAINS_FALLBACK;

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = question.trim();
    if (!trimmed || loading) return;
    onSubmit(trimmed);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  // ---- Inline Styles ----

  const wrapperStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
  };

  const controlsRowStyle = {
    display: 'flex',
    gap: '10px',
    flexWrap: 'wrap',
    alignItems: 'center',
  };

  const selectStyle = {
    flex: isMobile ? '1 1 100%' : '0 1 220px',
    padding: '10px 14px',
    background: THEME.colors.bgInput,
    border: `1px solid ${THEME.colors.border}`,
    borderRadius: THEME.borderRadius.md,
    color: THEME.colors.textPrimary,
    fontFamily: THEME.fonts.body,
    fontSize: '0.9rem',
    outline: 'none',
    cursor: 'pointer',
    transition: `border-color ${THEME.transitions.fast}`,
  };

  const levelToggleStyle = {
    display: 'flex',
    gap: '2px',
    background: THEME.colors.bgSecondary,
    borderRadius: THEME.borderRadius.pill,
    padding: '2px',
    border: `1px solid ${THEME.colors.border}`,
  };

  const levelBtnStyle = (isActive) => ({
    padding: '6px 14px',
    borderRadius: THEME.borderRadius.pill,
    fontFamily: THEME.fonts.mono,
    fontSize: '0.72rem',
    fontWeight: 600,
    letterSpacing: '0.5px',
    textTransform: 'uppercase',
    background: isActive ? THEME.colors.cyanGlow : 'transparent',
    color: isActive ? THEME.colors.cyan : THEME.colors.textMuted,
    border: 'none',
    cursor: 'pointer',
    transition: `all ${THEME.transitions.fast}`,
  });

  const textareaStyle = {
    width: '100%',
    minHeight: isMobile ? '80px' : '100px',
    maxHeight: '200px',
    padding: '14px 16px',
    background: THEME.colors.bgInput,
    border: `1px solid ${THEME.colors.border}`,
    borderRadius: THEME.borderRadius.md,
    color: THEME.colors.textPrimary,
    fontFamily: THEME.fonts.body,
    fontSize: '1rem',
    lineHeight: 1.6,
    outline: 'none',
    resize: 'vertical',
    boxSizing: 'border-box',
    transition: `border-color ${THEME.transitions.fast}`,
  };

  const footerStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '12px',
  };

  const charCountStyle = {
    fontFamily: THEME.fonts.mono,
    fontSize: '0.72rem',
    color: question.length > 4000 ? THEME.colors.error : THEME.colors.textMuted,
  };

  return (
    <form onSubmit={handleSubmit} style={wrapperStyle} className="ojt-question-input">
      {/* ---- Controls Row: Domain + Level ---- */}
      <div style={controlsRowStyle}>
        <select
          className="ojt-select"
          value={typeof selectedDomain === 'string' ? selectedDomain : selectedDomain?.name || ''}
          onChange={(e) => onDomainChange && onDomainChange(e.target.value)}
          style={selectStyle}
        >
          <option value="" disabled>Select Domain</option>
          {domainList.map((domain, idx) => {
            const val = typeof domain === 'string' ? domain : domain.id || domain.name;
            const label = typeof domain === 'string' ? domain : domain.name;
            return <option key={idx} value={val}>{label}</option>;
          })}
        </select>

        <div style={levelToggleStyle}>
          {LEVELS.map((lvl) => (
            <button
              key={lvl}
              type="button"
              style={levelBtnStyle(level === lvl)}
              onClick={() => onLevelChange && onLevelChange(lvl)}
            >{lvl}</button>
          ))}
        </div>
      </div>

      {/* ---- Textarea ---- */}
      <textarea
        ref={textareaRef}
        className="ojt-textarea"
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        style={textareaStyle}
        maxLength={5000}
        disabled={loading}
      />

      {/* ---- Footer: Char Count + Submit ---- */}
      <div style={footerStyle}>
        <span style={charCountStyle}>{question.length}/5000</span>
        <Button
          onClick={handleSubmit}
          disabled={!question.trim() || loading}
          loading={loading}
          style={{
            padding: '10px 28px',
            fontSize: '0.95rem',
            fontWeight: 700,
            letterSpacing: '1px',
          }}
        >
          {submitLabel}
        </Button>
      </div>
    </form>
  );
};

export default QuestionInput;
