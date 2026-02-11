/**
 * ConsensusResults.jsx
 * ====================
 * C.I.P.H.E.R. v3.0 — Multi-LLM Consensus Explorer
 * Agent H2 Build
 *
 * Renders the consensus output: prominent consensus text card,
 * agreement score badge, supporting provider list, and source citations.
 *
 * Props:
 *   results — {
 *     text: string,
 *     agreementScore: number (0-100),
 *     supportingProviders: string[],
 *     sources: { title, url, snippet }[],
 *     summary?: string,
 *     confidence?: number
 *   }
 */

import React from 'react';
import THEME from '../../utils/theme';
import { useResponsive } from '../../hooks/useResponsive';
import SourceCitation from '../common/SourceCitation';
import './ConsensusExplorer.css';

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

const scoreColor = (score) => {
  if (score >= 80) return '#00e676';
  if (score >= 50) return '#ffca28';
  return '#ff5252';
};

/* ------------------------------------------------------------------ */
/*  Inline styles                                                      */
/* ------------------------------------------------------------------ */

const sx = {
  wrapper: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },

  card: {
    position: 'relative',
    background: `linear-gradient(135deg, ${THEME?.colors?.surface ?? '#12121a'}, ${THEME?.colors?.surface ?? '#12121a'}ee)`,
    border: `1px solid ${THEME?.colors?.accent ?? '#00d4ff'}30`,
    borderRadius: '14px',
    padding: '1.5rem',
    overflow: 'hidden',
  },

  glowBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '3px',
    background: `linear-gradient(90deg, transparent, ${THEME?.colors?.accent ?? '#00d4ff'}, transparent)`,
    borderRadius: '14px 14px 0 0',
  },

  heading: {
    fontFamily: "'Orbitron', sans-serif",
    fontSize: '0.75rem',
    fontWeight: 600,
    letterSpacing: '0.14em',
    textTransform: 'uppercase',
    color: THEME?.colors?.accent ?? '#00d4ff',
    margin: '0 0 0.75rem 0',
    display: 'flex',
    alignItems: 'center',
    gap: '0.6rem',
  },

  scoreBadge: (score) => ({
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.3rem',
    padding: '0.2rem 0.6rem',
    borderRadius: '12px',
    fontSize: '0.72rem',
    fontFamily: "'Share Tech Mono', monospace",
    fontWeight: 700,
    color: scoreColor(score),
    background: `${scoreColor(score)}18`,
    border: `1px solid ${scoreColor(score)}40`,
  }),

  consensusText: {
    fontFamily: "'Rajdhani', sans-serif",
    fontSize: '1rem',
    lineHeight: 1.7,
    color: THEME?.colors?.text ?? '#e0e0e0',
    margin: 0,
    whiteSpace: 'pre-wrap',
  },

  summary: {
    fontFamily: "'Share Tech Mono', monospace",
    fontSize: '0.82rem',
    lineHeight: 1.55,
    color: (THEME?.colors?.text ?? '#e0e0e0') + 'bb',
    margin: '0.75rem 0 0 0',
    padding: '0.75rem',
    background: `${THEME?.colors?.accent ?? '#00d4ff'}08`,
    borderRadius: '8px',
    borderLeft: `3px solid ${THEME?.colors?.accent ?? '#00d4ff'}40`,
  },

  providersRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '0.4rem',
    marginTop: '1rem',
  },

  providerTag: {
    padding: '0.2rem 0.6rem',
    borderRadius: '14px',
    fontSize: '0.7rem',
    fontFamily: "'Share Tech Mono', monospace",
    color: THEME?.colors?.accent ?? '#00d4ff',
    background: `${THEME?.colors?.accent ?? '#00d4ff'}12`,
    border: `1px solid ${THEME?.colors?.accent ?? '#00d4ff'}28`,
  },

  sectionTitle: {
    fontFamily: "'Orbitron', sans-serif",
    fontSize: '0.68rem',
    fontWeight: 600,
    letterSpacing: '0.1em',
    textTransform: 'uppercase',
    color: (THEME?.colors?.text ?? '#e0e0e0') + '80',
    margin: '1rem 0 0.5rem 0',
  },

  sourcesArea: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
    marginTop: '0.25rem',
  },

  confidenceBar: (confidence) => ({
    height: '4px',
    borderRadius: '2px',
    marginTop: '1rem',
    background: `${THEME?.colors?.text ?? '#e0e0e0'}15`,
    position: 'relative',
    overflow: 'hidden',
  }),

  confidenceFill: (confidence) => ({
    position: 'absolute',
    top: 0,
    left: 0,
    height: '100%',
    width: `${Math.min(Math.max(confidence, 0), 100)}%`,
    borderRadius: '2px',
    background: `linear-gradient(90deg, ${THEME?.colors?.accent ?? '#00d4ff'}, ${scoreColor(confidence)})`,
    transition: 'width 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
  }),

  confidenceLabel: {
    fontFamily: "'Share Tech Mono', monospace",
    fontSize: '0.68rem',
    color: (THEME?.colors?.text ?? '#e0e0e0') + '70',
    marginTop: '0.25rem',
    textAlign: 'right',
  },
};

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

const ConsensusResults = ({ results }) => {
  const { isMobile } = useResponsive();

  if (!results) return null;

  const {
    text,
    agreementScore = 0,
    supportingProviders = [],
    sources = [],
    summary,
    confidence,
  } = results;

  return (
    <div className="consensus-results-wrapper" style={sx.wrapper}>
      {/* Main consensus card */}
      <div className="consensus-card consensus-highlight" style={sx.card}>
        <div style={sx.glowBar} className="consensus-glow-bar" />

        <div style={sx.heading}>
          <span>Consensus Output</span>
          <span style={sx.scoreBadge(agreementScore)}>
            {agreementScore}% agreement
          </span>
        </div>

        <p style={sx.consensusText}>{text}</p>

        {summary && <p style={sx.summary}>{summary}</p>}

        {/* Confidence bar */}
        {confidence != null && (
          <>
            <div style={sx.confidenceBar(confidence)}>
              <div
                className="confidence-fill-anim"
                style={sx.confidenceFill(confidence)}
              />
            </div>
            <p style={sx.confidenceLabel}>
              Confidence: {confidence.toFixed(1)}%
            </p>
          </>
        )}

        {/* Supporting providers */}
        {supportingProviders.length > 0 && (
          <>
            <p style={sx.sectionTitle}>Supporting Providers</p>
            <div style={sx.providersRow}>
              {supportingProviders.map((name, idx) => (
                <span
                  key={`${name}-${idx}`}
                  className="provider-chip"
                  style={sx.providerTag}
                >
                  {name}
                </span>
              ))}
            </div>
          </>
        )}

        {/* Source citations */}
        {sources.length > 0 && (
          <>
            <p style={sx.sectionTitle}>Sources</p>
            <div style={sx.sourcesArea}>
              {sources.map((source, idx) => (
                <SourceCitation key={idx} source={source} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ConsensusResults;
