// C.I.P.H.E.R. v3.0 — Concept Explanation Component
// N.O.R.M.A. Pattern: inline CSS-in-JS + companion .css for animations
// Agent H1 — OJT AI Agent Module

import React, { useState } from 'react';
import THEME from '../../utils/theme';
import { useResponsive } from '../../hooks/useResponsive';
import Card from '../common/Card';
import Badge from '../common/Badge';

const EXPLANATION_LEVELS = [
  { key: 'eli5', label: 'ELI5', icon: '\u{1F476}' },
  { key: 'technical', label: 'Technical', icon: '\u2699' },
  { key: 'expert', label: 'Expert', icon: '\u{1F9E0}' },
];

const ConceptExplanation = ({ data }) => {
  const [activeLevel, setActiveLevel] = useState('technical');
  const [expandedAnalogy, setExpandedAnalogy] = useState(null);
  const { isMobile, isTablet } = useResponsive();

  if (!data) return null;

  const { explanation, analogies = [], examples = [], key_terms = [], deeper_topics = [] } = data;

  // ---- Inline Styles ----

  const containerStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
    marginTop: '20px',
  };

  const levelToggleBarStyle = {
    display: 'flex',
    gap: '4px',
    background: THEME.colors.bgSecondary,
    borderRadius: THEME.borderRadius.pill,
    padding: '3px',
    border: `1px solid ${THEME.colors.border}`,
    alignSelf: 'flex-start',
  };

  const levelBtnStyle = (isActive) => ({
    padding: '6px 16px',
    borderRadius: THEME.borderRadius.pill,
    fontFamily: THEME.fonts.mono,
    fontSize: '0.75rem',
    fontWeight: 600,
    background: isActive ? THEME.colors.cyanGlow : 'transparent',
    color: isActive ? THEME.colors.cyan : THEME.colors.textMuted,
    border: 'none',
    cursor: 'pointer',
    transition: `all ${THEME.transitions.fast}`,
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
  });

  const explanationBoxStyle = {
    background: THEME.colors.bgCard,
    borderRadius: THEME.borderRadius.lg,
    padding: isMobile ? '16px' : '24px',
    border: `1px solid ${THEME.colors.border}`,
    borderLeft: `3px solid ${THEME.colors.cyan}`,
  };

  const explanationTextStyle = {
    fontFamily: THEME.fonts.body,
    fontSize: '1rem',
    color: THEME.colors.textPrimary,
    lineHeight: 1.75,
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

  const analogyCardStyle = (isExpanded) => ({
    background: isExpanded ? THEME.colors.bgCardHover : THEME.colors.bgTertiary,
    borderRadius: THEME.borderRadius.md,
    padding: '14px 16px',
    border: `1px solid ${isExpanded ? THEME.colors.cyan : THEME.colors.border}`,
    cursor: 'pointer',
    transition: `all ${THEME.transitions.normal}`,
  });

  const examplesGridStyle = {
    display: 'grid',
    gridTemplateColumns: isMobile ? '1fr' : isTablet ? 'repeat(2, 1fr)' : 'repeat(2, 1fr)',
    gap: '12px',
  };

  const exampleCardStyle = {
    background: THEME.colors.bgTertiary,
    borderRadius: THEME.borderRadius.md,
    padding: '16px',
    border: `1px solid ${THEME.colors.border}`,
  };

  const exampleTitleStyle = {
    fontFamily: THEME.fonts.heading,
    fontSize: '0.8rem',
    color: THEME.colors.cyanLight,
    margin: '0 0 8px 0',
    letterSpacing: '0.5px',
  };

  const exampleTextStyle = {
    fontFamily: THEME.fonts.body,
    fontSize: '0.9rem',
    color: THEME.colors.textSecondary,
    lineHeight: 1.6,
    margin: 0,
  };

  const keyTermsContainerStyle = {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
  };

  const deeperTopicStyle = {
    display: 'inline-block',
    padding: '6px 14px',
    borderRadius: THEME.borderRadius.md,
    fontFamily: THEME.fonts.mono,
    fontSize: '0.8rem',
    fontWeight: 500,
    background: THEME.colors.bgTertiary,
    color: THEME.colors.textPrimary,
    border: `1px solid ${THEME.colors.border}`,
    cursor: 'pointer',
    transition: `all ${THEME.transitions.fast}`,
  };

  // Resolve explanation text based on active level
  const getExplanationText = () => {
    if (typeof explanation === 'string') return explanation;
    if (typeof explanation === 'object' && explanation !== null) {
      return explanation[activeLevel] || explanation.technical || JSON.stringify(explanation);
    }
    return 'No explanation available.';
  };

  return (
    <div className="ojt-concept-explanation" style={containerStyle}>
      {/* ---- Level Toggle ---- */}
      <div style={levelToggleBarStyle}>
        {EXPLANATION_LEVELS.map((lvl) => (
          <button
            key={lvl.key}
            style={levelBtnStyle(activeLevel === lvl.key)}
            onClick={() => setActiveLevel(lvl.key)}
          >
            <span>{lvl.icon}</span>
            {lvl.label}
          </button>
        ))}
      </div>

      {/* ---- Main Explanation ---- */}
      <div className="ojt-explanation-box" style={explanationBoxStyle}>
        <p style={explanationTextStyle}>{getExplanationText()}</p>
      </div>

      {/* ---- Analogies Section ---- */}
      {analogies.length > 0 && (
        <div className="ojt-analogies-section">
          <h3 style={sectionTitleStyle}>// Analogies</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {analogies.map((analogy, idx) => {
              const isExpanded = expandedAnalogy === idx;
              const text = typeof analogy === 'string' ? analogy : analogy.text || analogy.title || '';
              const detail = typeof analogy === 'object' ? analogy.detail || analogy.description : null;
              return (
                <div
                  key={idx}
                  className="ojt-analogy-card"
                  style={analogyCardStyle(isExpanded)}
                  onClick={() => setExpandedAnalogy(isExpanded ? null : idx)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{
                      fontFamily: THEME.fonts.body,
                      fontSize: '0.95rem',
                      color: THEME.colors.textPrimary,
                      fontWeight: 500,
                    }}>{text}</span>
                    <span style={{
                      fontFamily: THEME.fonts.mono,
                      fontSize: '0.7rem',
                      color: THEME.colors.textMuted,
                      transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: `transform ${THEME.transitions.fast}`,
                    }}>{'\u25BC'}</span>
                  </div>
                  {isExpanded && detail && (
                    <p style={{
                      fontFamily: THEME.fonts.body,
                      fontSize: '0.85rem',
                      color: THEME.colors.textSecondary,
                      lineHeight: 1.6,
                      margin: '10px 0 0 0',
                      paddingTop: '10px',
                      borderTop: `1px solid ${THEME.colors.border}`,
                    }}>{detail}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ---- Examples Cards ---- */}
      {examples.length > 0 && (
        <div className="ojt-examples-section">
          <h3 style={sectionTitleStyle}>// Examples</h3>
          <div style={examplesGridStyle}>
            {examples.map((example, idx) => {
              const title = typeof example === 'string' ? `Example ${idx + 1}` : example.title || `Example ${idx + 1}`;
              const text = typeof example === 'string' ? example : example.description || example.text || example.code || '';
              return (
                <Card key={idx} style={exampleCardStyle}>
                  <h4 style={exampleTitleStyle}>{title}</h4>
                  <p style={exampleTextStyle}>{text}</p>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* ---- Key Terms as Badges ---- */}
      {key_terms.length > 0 && (
        <div className="ojt-keyterms-section">
          <h3 style={sectionTitleStyle}>// Key Terms</h3>
          <div style={keyTermsContainerStyle}>
            {key_terms.map((term, idx) => {
              const label = typeof term === 'string' ? term : term.term || term.name || '';
              const variant = idx % 3 === 0 ? 'info' : idx % 3 === 1 ? 'success' : 'warning';
              return (
                <Badge key={idx} variant={variant} style={{ fontSize: '0.8rem', padding: '4px 12px' }}>
                  {label}
                </Badge>
              );
            })}
          </div>
        </div>
      )}

      {/* ---- Deeper Topics ---- */}
      {deeper_topics.length > 0 && (
        <div className="ojt-deeper-topics-section">
          <h3 style={sectionTitleStyle}>// Go Deeper</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {deeper_topics.map((topic, idx) => {
              const label = typeof topic === 'string' ? topic : topic.name || topic.title || '';
              return (
                <span
                  key={idx}
                  className="ojt-deeper-topic"
                  style={deeperTopicStyle}
                >{'\u2192'} {label}</span>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default ConceptExplanation;
