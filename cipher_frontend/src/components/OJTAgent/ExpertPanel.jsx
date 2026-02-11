// C.I.P.H.E.R. v3.0 — Expert Panel Component
// N.O.R.M.A. Pattern: inline CSS-in-JS + companion .css for animations
// Agent H1 — OJT AI Agent Module

import React from 'react';
import THEME from '../../utils/theme';
import { useResponsive } from '../../hooks/useResponsive';
import ConfidenceBar from '../common/ConfidenceBar';
import SourceCitation from '../common/SourceCitation';
import Badge from '../common/Badge';

// Simulated expert model info when not provided by API
const DEFAULT_MODELS = [
  { name: 'GPT-4o', provider: 'OpenAI', icon: '\u{1F916}' },
  { name: 'Claude Opus', provider: 'Anthropic', icon: '\u{1F9E0}' },
  { name: 'Gemini Pro', provider: 'Google', icon: '\u2728' },
];

const ExpertPanel = ({ confidence = 0, sources = [], models = null, agreement = null }) => {
  const { isMobile } = useResponsive();

  const expertModels = models || DEFAULT_MODELS;
  const agreementLevel = agreement ?? (confidence >= 85 ? 'High' : confidence >= 60 ? 'Moderate' : 'Low');

  // ---- Inline Styles ----

  const containerStyle = {
    marginTop: '20px',
    padding: isMobile ? '14px' : '20px',
    background: THEME.colors.bgTertiary,
    borderRadius: THEME.borderRadius.lg,
    border: `1px solid ${THEME.colors.border}`,
  };

  const headerStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px',
    flexWrap: 'wrap',
    gap: '8px',
  };

  const titleStyle = {
    fontFamily: THEME.fonts.heading,
    fontSize: '0.85rem',
    color: THEME.colors.cyan,
    margin: 0,
    letterSpacing: '1.5px',
    textTransform: 'uppercase',
  };

  const agreementBadgeVariant = agreementLevel === 'High'
    ? 'success'
    : agreementLevel === 'Moderate'
      ? 'warning'
      : 'error';

  const modelsGridStyle = {
    display: 'grid',
    gridTemplateColumns: isMobile ? '1fr' : `repeat(${Math.min(expertModels.length, 3)}, 1fr)`,
    gap: '10px',
    marginBottom: '16px',
  };

  const modelCardStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '10px 14px',
    background: THEME.colors.bgCard,
    borderRadius: THEME.borderRadius.md,
    border: `1px solid ${THEME.colors.border}`,
  };

  const modelIconStyle = {
    fontSize: '1.2rem',
    lineHeight: 1,
  };

  const modelNameStyle = {
    fontFamily: THEME.fonts.heading,
    fontSize: '0.8rem',
    color: THEME.colors.textPrimary,
    fontWeight: 600,
    letterSpacing: '0.5px',
  };

  const modelProviderStyle = {
    fontFamily: THEME.fonts.mono,
    fontSize: '0.65rem',
    color: THEME.colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  };

  const modelStatusDot = {
    width: '8px',
    height: '8px',
    borderRadius: THEME.borderRadius.round,
    background: THEME.colors.success,
    marginLeft: 'auto',
    boxShadow: `0 0 6px ${THEME.colors.success}`,
  };

  const confidenceContainerStyle = {
    marginBottom: sources.length > 0 ? '16px' : 0,
  };

  const sourcesHeaderStyle = {
    fontFamily: THEME.fonts.heading,
    fontSize: '0.8rem',
    color: THEME.colors.textSecondary,
    margin: '0 0 8px 0',
    letterSpacing: '1px',
    textTransform: 'uppercase',
  };

  return (
    <div className="ojt-expert-panel" style={containerStyle}>
      {/* ---- Header ---- */}
      <div style={headerStyle}>
        <h4 style={titleStyle}>// Expert Panel</h4>
        <Badge variant={agreementBadgeVariant} style={{ fontSize: '0.72rem', letterSpacing: '0.5px' }}>
          {agreementLevel} Agreement
        </Badge>
      </div>

      {/* ---- Model Cards ---- */}
      <div className="ojt-expert-models" style={modelsGridStyle}>
        {expertModels.map((model, idx) => (
          <div key={idx} style={modelCardStyle} className="ojt-model-card">
            <span style={modelIconStyle}>{model.icon || '\u{1F916}'}</span>
            <div>
              <div style={modelNameStyle}>{model.name}</div>
              <div style={modelProviderStyle}>{model.provider}</div>
            </div>
            <div style={modelStatusDot} />
          </div>
        ))}
      </div>

      {/* ---- Confidence Bar ---- */}
      <div style={confidenceContainerStyle}>
        <ConfidenceBar
          value={typeof confidence === 'number' ? confidence : 0}
          label="Overall Confidence"
        />
      </div>

      {/* ---- Per-Model Confidence (if available) ---- */}
      {expertModels.some(m => m.confidence != null) && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: sources.length > 0 ? '16px' : 0 }}>
          {expertModels.filter(m => m.confidence != null).map((model, idx) => (
            <ConfidenceBar
              key={idx}
              value={model.confidence}
              label={model.name}
            />
          ))}
        </div>
      )}

      {/* ---- Sources ---- */}
      {sources.length > 0 && (
        <div className="ojt-expert-sources">
          <h5 style={sourcesHeaderStyle}>Sources</h5>
          {sources.map((source, idx) => {
            if (typeof source === 'string') {
              return (
                <SourceCitation
                  key={idx}
                  source={{ title: source, type: 'web' }}
                  index={idx + 1}
                />
              );
            }
            return (
              <SourceCitation
                key={idx}
                source={source}
                index={idx + 1}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ExpertPanel;
