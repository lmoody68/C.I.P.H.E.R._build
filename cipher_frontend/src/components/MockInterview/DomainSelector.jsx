// C.I.P.H.E.R. v3.0 — DomainSelector Component
// N.O.R.M.A. Pattern: inline CSS-in-JS + companion .css for animations
// Agent C3 — Mock Interview Module

import React, { useState, useCallback } from 'react';
import THEME from '../../utils/theme';
import { useResponsive } from '../../hooks/useResponsive';
import { INTERVIEW_DOMAINS } from '../../utils/constants';
import { showToast } from '../common/Toast';
import Button from '../common/Button';
import Card from '../common/Card';

const DIFFICULTIES = [
  { id: 'easy', label: 'Easy', color: THEME.colors.success },
  { id: 'medium', label: 'Medium', color: THEME.colors.warning },
  { id: 'hard', label: 'Hard', color: THEME.colors.error },
];

const QUESTION_COUNTS = [3, 5, 10];

// Domain icon mapping for visual variety
const DOMAIN_ICONS = {
  'Software Engineering': '</>',
  'DevOps Engineering': 'CI',
  'Cloud Architecture': 'CL',
  'Cybersecurity': 'SC',
  'Data Engineering': 'DE',
  'Network Engineering': 'NE',
  'Help Desk / IT Support': 'HD',
  'System Administration': 'SA',
  'Project Management': 'PM',
};

const DomainSelector = ({ onStart, loading }) => {
  const { isMobile, isTablet } = useResponsive();

  const [selectedDomain, setSelectedDomain] = useState(null);
  const [selectedDifficulty, setSelectedDifficulty] = useState('medium');
  const [numQuestions, setNumQuestions] = useState(5);

  const handleStartClick = useCallback(() => {
    if (!selectedDomain) {
      showToast('Please select a domain to begin.', 'warning');
      return;
    }
    onStart({
      domain: selectedDomain,
      difficulty: selectedDifficulty,
      num_questions: numQuestions,
    });
  }, [selectedDomain, selectedDifficulty, numQuestions, onStart]);

  // ---- Inline Styles (N.O.R.M.A.) ----

  const sectionStyle = {
    marginBottom: isMobile ? '24px' : '32px',
  };

  const sectionLabelStyle = {
    fontFamily: THEME.fonts.heading,
    fontSize: isMobile ? '0.85rem' : '0.95rem',
    fontWeight: 700,
    color: THEME.colors.textPrimary,
    letterSpacing: '1px',
    textTransform: 'uppercase',
    marginBottom: '16px',
    paddingBottom: '8px',
    borderBottom: `1px solid ${THEME.colors.border}`,
  };

  const domainGridStyle = {
    display: 'grid',
    gridTemplateColumns: isMobile
      ? 'repeat(2, 1fr)'
      : isTablet
        ? 'repeat(2, 1fr)'
        : 'repeat(3, 1fr)',
    gap: isMobile ? '10px' : '14px',
  };

  const domainCardStyle = (isSelected) => ({
    position: 'relative',
    padding: isMobile ? '14px 12px' : '18px 16px',
    background: isSelected
      ? 'linear-gradient(135deg, rgba(0, 212, 255, 0.12) 0%, rgba(0, 212, 255, 0.04) 100%)'
      : THEME.colors.bgCard,
    border: `1px solid ${isSelected ? THEME.colors.cyan : THEME.colors.border}`,
    borderRadius: THEME.borderRadius.lg,
    cursor: 'pointer',
    transition: `all ${THEME.transitions.normal}`,
    boxShadow: isSelected
      ? `0 0 20px rgba(0, 212, 255, 0.2), inset 0 0 20px rgba(0, 212, 255, 0.05)`
      : THEME.shadows.card,
    textAlign: 'center',
    userSelect: 'none',
  });

  const domainIconStyle = (isSelected) => ({
    fontFamily: THEME.fonts.mono,
    fontSize: isMobile ? '1.1rem' : '1.3rem',
    fontWeight: 700,
    color: isSelected ? THEME.colors.cyan : THEME.colors.textMuted,
    marginBottom: '8px',
    letterSpacing: '1px',
    transition: `color ${THEME.transitions.normal}`,
  });

  const domainNameStyle = (isSelected) => ({
    fontFamily: THEME.fonts.body,
    fontSize: isMobile ? '0.8rem' : '0.9rem',
    fontWeight: 600,
    color: isSelected ? THEME.colors.textWhite : THEME.colors.textSecondary,
    lineHeight: 1.3,
    transition: `color ${THEME.transitions.normal}`,
  });

  const optionRowStyle = {
    display: 'flex',
    flexWrap: 'wrap',
    gap: isMobile ? '8px' : '12px',
    alignItems: 'center',
  };

  const optionButtonStyle = (isActive, accentColor) => ({
    padding: isMobile ? '8px 16px' : '10px 24px',
    borderRadius: THEME.borderRadius.md,
    fontFamily: THEME.fonts.body,
    fontSize: isMobile ? '0.85rem' : '0.95rem',
    fontWeight: 600,
    cursor: 'pointer',
    transition: `all ${THEME.transitions.fast}`,
    border: `1px solid ${isActive ? (accentColor || THEME.colors.cyan) : THEME.colors.border}`,
    background: isActive
      ? `${accentColor || THEME.colors.cyan}22`
      : 'transparent',
    color: isActive
      ? (accentColor || THEME.colors.cyan)
      : THEME.colors.textSecondary,
    boxShadow: isActive
      ? `0 0 12px ${accentColor || THEME.colors.cyan}33`
      : 'none',
  });

  const startButtonContainerStyle = {
    display: 'flex',
    justifyContent: 'center',
    marginTop: isMobile ? '24px' : '36px',
  };

  const startButtonStyle = {
    padding: isMobile ? '12px 32px' : '14px 48px',
    fontSize: isMobile ? '1rem' : '1.1rem',
    fontWeight: 700,
    letterSpacing: '2px',
    textTransform: 'uppercase',
    borderRadius: THEME.borderRadius.md,
    boxShadow: selectedDomain
      ? THEME.shadows.glowStrong
      : 'none',
  };

  const summaryStyle = {
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: '12px',
    marginTop: '20px',
    padding: '16px',
    background: THEME.colors.bgSecondary,
    borderRadius: THEME.borderRadius.lg,
    border: `1px solid ${THEME.colors.border}`,
  };

  const summaryItemStyle = {
    fontFamily: THEME.fonts.mono,
    fontSize: '0.8rem',
    color: THEME.colors.textSecondary,
    letterSpacing: '0.5px',
  };

  const summaryValueStyle = {
    color: THEME.colors.cyan,
    fontWeight: 700,
  };

  return (
    <div className="domain-selector-wrapper">
      {/* ---- Domain Grid ---- */}
      <div style={sectionStyle}>
        <div style={sectionLabelStyle}>
          <span style={{ color: THEME.colors.cyan }}>01</span> Select Domain
        </div>
        <div className="domain-selector-grid" style={domainGridStyle}>
          {INTERVIEW_DOMAINS.map((domain) => {
            const isSelected = selectedDomain === domain;
            return (
              <div
                key={domain}
                className={`domain-card ${isSelected ? 'domain-card--selected' : ''}`}
                style={domainCardStyle(isSelected)}
                onClick={() => setSelectedDomain(domain)}
                role="button"
                tabIndex={0}
                aria-pressed={isSelected}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedDomain(domain);
                  }
                }}
              >
                <div style={domainIconStyle(isSelected)}>
                  [{DOMAIN_ICONS[domain] || '??'}]
                </div>
                <div style={domainNameStyle(isSelected)}>{domain}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ---- Difficulty Selector ---- */}
      <div style={sectionStyle}>
        <div style={sectionLabelStyle}>
          <span style={{ color: THEME.colors.cyan }}>02</span> Difficulty Level
        </div>
        <div style={optionRowStyle}>
          {DIFFICULTIES.map((diff) => (
            <button
              key={diff.id}
              style={optionButtonStyle(selectedDifficulty === diff.id, diff.color)}
              onClick={() => setSelectedDifficulty(diff.id)}
            >
              {diff.label}
            </button>
          ))}
        </div>
      </div>

      {/* ---- Question Count ---- */}
      <div style={sectionStyle}>
        <div style={sectionLabelStyle}>
          <span style={{ color: THEME.colors.cyan }}>03</span> Number of Questions
        </div>
        <div style={optionRowStyle}>
          {QUESTION_COUNTS.map((count) => (
            <button
              key={count}
              style={optionButtonStyle(numQuestions === count)}
              onClick={() => setNumQuestions(count)}
            >
              {count} Questions
            </button>
          ))}
        </div>
      </div>

      {/* ---- Configuration Summary ---- */}
      {selectedDomain && (
        <div className="domain-selector-summary" style={summaryStyle}>
          <span style={summaryItemStyle}>
            Domain: <span style={summaryValueStyle}>{selectedDomain}</span>
          </span>
          <span style={{ color: THEME.colors.border }}>|</span>
          <span style={summaryItemStyle}>
            Difficulty: <span style={summaryValueStyle}>{selectedDifficulty}</span>
          </span>
          <span style={{ color: THEME.colors.border }}>|</span>
          <span style={summaryItemStyle}>
            Questions: <span style={summaryValueStyle}>{numQuestions}</span>
          </span>
        </div>
      )}

      {/* ---- Start Button ---- */}
      <div style={startButtonContainerStyle}>
        <Button
          variant="primary"
          onClick={handleStartClick}
          disabled={!selectedDomain || loading}
          loading={loading}
          style={startButtonStyle}
        >
          Start Interview
        </Button>
      </div>
    </div>
  );
};

export default DomainSelector;
