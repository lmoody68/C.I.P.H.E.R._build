// C.I.P.H.E.R. v3.0 — Real World Scenario Component
// N.O.R.M.A. Pattern: inline CSS-in-JS + companion .css for animations
// Agent H1 — OJT AI Agent Module

import React, { useState } from 'react';
import THEME from '../../utils/theme';
import { useResponsive } from '../../hooks/useResponsive';
import Card from '../common/Card';

const RealWorldScenario = ({ scenario }) => {
  const [expandedSteps, setExpandedSteps] = useState({});
  const [hintsRevealed, setHintsRevealed] = useState(0);
  const { isMobile } = useResponsive();

  if (!scenario) return null;

  const { title, description, steps = [], hints = [] } = scenario;

  const toggleStep = (idx) => {
    setExpandedSteps((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const revealNextHint = () => {
    if (hintsRevealed < hints.length) {
      setHintsRevealed((prev) => prev + 1);
    }
  };

  // ---- Inline Styles ----

  const containerStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  };

  const scenarioHeaderStyle = {
    background: THEME.colors.bgCard,
    borderRadius: THEME.borderRadius.lg,
    padding: isMobile ? '16px' : '24px',
    border: `1px solid ${THEME.colors.border}`,
    borderLeft: `3px solid ${THEME.colors.warning}`,
  };

  const scenarioTitleStyle = {
    fontFamily: THEME.fonts.heading,
    fontSize: isMobile ? '1.1rem' : '1.3rem',
    color: THEME.colors.warning,
    margin: '0 0 12px 0',
    letterSpacing: '1px',
  };

  const scenarioDescStyle = {
    fontFamily: THEME.fonts.body,
    fontSize: '1rem',
    color: THEME.colors.textPrimary,
    lineHeight: 1.7,
    margin: 0,
    whiteSpace: 'pre-wrap',
  };

  const sectionTitleStyle = {
    fontFamily: THEME.fonts.heading,
    fontSize: '0.9rem',
    color: THEME.colors.cyan,
    margin: '0 0 12px 0',
    letterSpacing: '1.5px',
    textTransform: 'uppercase',
  };

  const stepCardStyle = (isExpanded) => ({
    background: isExpanded ? THEME.colors.bgCardHover : THEME.colors.bgTertiary,
    borderRadius: THEME.borderRadius.md,
    padding: '14px 16px',
    border: `1px solid ${isExpanded ? THEME.colors.cyan : THEME.colors.border}`,
    cursor: 'pointer',
    transition: `all ${THEME.transitions.normal}`,
  });

  const stepHeaderStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  };

  const stepNumberStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '28px',
    height: '28px',
    borderRadius: THEME.borderRadius.round,
    background: THEME.colors.cyanGlow,
    color: THEME.colors.cyan,
    fontFamily: THEME.fonts.mono,
    fontSize: '0.8rem',
    fontWeight: 700,
    flexShrink: 0,
  };

  const stepTitleStyle = {
    fontFamily: THEME.fonts.body,
    fontSize: '0.95rem',
    color: THEME.colors.textPrimary,
    fontWeight: 600,
    flex: 1,
  };

  const stepChevronStyle = (isExpanded) => ({
    fontFamily: THEME.fonts.mono,
    fontSize: '0.7rem',
    color: THEME.colors.textMuted,
    transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
    transition: `transform ${THEME.transitions.fast}`,
  });

  const stepDetailStyle = {
    fontFamily: THEME.fonts.body,
    fontSize: '0.9rem',
    color: THEME.colors.textSecondary,
    lineHeight: 1.65,
    margin: '12px 0 0 40px',
    paddingTop: '10px',
    borderTop: `1px solid ${THEME.colors.border}`,
    whiteSpace: 'pre-wrap',
  };

  const hintsSectionStyle = {
    background: THEME.colors.bgCard,
    borderRadius: THEME.borderRadius.lg,
    padding: isMobile ? '16px' : '20px',
    border: `1px solid ${THEME.colors.border}`,
  };

  const hintCardStyle = (idx) => ({
    background: THEME.colors.bgTertiary,
    borderRadius: THEME.borderRadius.md,
    padding: '12px 14px',
    marginBottom: idx < hintsRevealed - 1 ? '8px' : '0',
    border: `1px solid ${THEME.colors.border}`,
    borderLeft: `3px solid ${THEME.colors.info}`,
  });

  const hintTextStyle = {
    fontFamily: THEME.fonts.body,
    fontSize: '0.9rem',
    color: THEME.colors.textPrimary,
    lineHeight: 1.6,
    margin: 0,
  };

  const hintLabelStyle = {
    fontFamily: THEME.fonts.mono,
    fontSize: '0.7rem',
    color: THEME.colors.info,
    fontWeight: 600,
    letterSpacing: '1px',
    textTransform: 'uppercase',
    marginBottom: '4px',
  };

  const revealBtnStyle = {
    padding: '8px 20px',
    background: 'transparent',
    border: `1px solid ${THEME.colors.info}`,
    borderRadius: THEME.borderRadius.md,
    fontFamily: THEME.fonts.body,
    fontSize: '0.85rem',
    fontWeight: 600,
    color: THEME.colors.info,
    cursor: hintsRevealed >= hints.length ? 'not-allowed' : 'pointer',
    opacity: hintsRevealed >= hints.length ? 0.5 : 1,
    transition: `all ${THEME.transitions.fast}`,
    marginTop: hintsRevealed > 0 ? '10px' : '0',
  };

  return (
    <div className="ojt-scenario" style={containerStyle}>
      {/* ---- Scenario Header ---- */}
      <div className="ojt-scenario-header" style={scenarioHeaderStyle}>
        <h2 style={scenarioTitleStyle}>{title}</h2>
        <p style={scenarioDescStyle}>{description}</p>
      </div>

      {/* ---- Step-by-Step Walkthrough ---- */}
      {steps.length > 0 && (
        <div className="ojt-scenario-steps">
          <h3 style={sectionTitleStyle}>// Step-by-Step Walkthrough</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {steps.map((step, idx) => {
              const isExpanded = !!expandedSteps[idx];
              const stepTitle = typeof step === 'string' ? step : step.title || step.name || `Step ${idx + 1}`;
              const stepDetail = typeof step === 'object' ? step.detail || step.description || step.content : null;
              return (
                <div
                  key={idx}
                  className="ojt-scenario-step"
                  style={stepCardStyle(isExpanded)}
                  onClick={() => toggleStep(idx)}
                >
                  <div style={stepHeaderStyle}>
                    <span style={stepNumberStyle}>{idx + 1}</span>
                    <span style={stepTitleStyle}>{stepTitle}</span>
                    <span style={stepChevronStyle(isExpanded)}>{'\u25BC'}</span>
                  </div>
                  {isExpanded && stepDetail && (
                    <div className="ojt-step-detail" style={stepDetailStyle}>
                      {stepDetail}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ---- Hints (Progressive Reveal) ---- */}
      {hints.length > 0 && (
        <div className="ojt-scenario-hints" style={hintsSectionStyle}>
          <h3 style={sectionTitleStyle}>// Hints</h3>
          <p style={{
            fontFamily: THEME.fonts.body,
            fontSize: '0.8rem',
            color: THEME.colors.textMuted,
            margin: '0 0 12px 0',
          }}>
            {hintsRevealed} of {hints.length} hints revealed. Click to reveal the next hint.
          </p>

          {/* Revealed hints */}
          {hints.slice(0, hintsRevealed).map((hint, idx) => {
            const hintText = typeof hint === 'string' ? hint : hint.text || hint.content || '';
            return (
              <div key={idx} className="ojt-hint-card" style={hintCardStyle(idx)}>
                <div style={hintLabelStyle}>Hint {idx + 1}</div>
                <p style={hintTextStyle}>{hintText}</p>
              </div>
            );
          })}

          {/* Reveal Next Button */}
          <button
            className="ojt-reveal-hint-btn"
            style={revealBtnStyle}
            onClick={revealNextHint}
            disabled={hintsRevealed >= hints.length}
          >
            {hintsRevealed >= hints.length
              ? 'All Hints Revealed'
              : `Reveal Hint ${hintsRevealed + 1}`}
          </button>
        </div>
      )}
    </div>
  );
};

export default RealWorldScenario;
