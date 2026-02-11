/**
 * DissentingViews.jsx
 * ===================
 * C.I.P.H.E.R. v3.0 — Multi-LLM Consensus Explorer
 * Agent H2 Build
 *
 * Renders responses that disagreed with the consensus.
 * Warning-styled cards with divergence score and key differences.
 *
 * Props:
 *   dissents — [{
 *     provider: string,
 *     model: string,
 *     text: string,
 *     divergenceScore: number (0-100),
 *     keyDifferences: string[],
 *     confidence?: number,
 *     reasoning?: string
 *   }]
 */

import React, { useState } from 'react';
import THEME from '../../utils/theme';
import { useResponsive } from '../../hooks/useResponsive';
import './ConsensusExplorer.css';

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

const divergenceColor = (score) => {
  if (score >= 70) return '#ff5252';
  if (score >= 40) return '#ffca28';
  return '#ffa726';
};

/* ------------------------------------------------------------------ */
/*  Inline styles                                                      */
/* ------------------------------------------------------------------ */

const sx = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },

  heading: {
    fontFamily: "'Orbitron', sans-serif",
    fontSize: '0.75rem',
    fontWeight: 600,
    letterSpacing: '0.12em',
    textTransform: 'uppercase',
    color: '#ff5252',
    margin: 0,
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },

  warningIcon: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '20px',
    height: '20px',
    borderRadius: '50%',
    background: '#ff525218',
    border: '1px solid #ff525240',
    fontFamily: "'Share Tech Mono', monospace",
    fontSize: '0.7rem',
    color: '#ff5252',
    fontWeight: 700,
  },

  countBadge: {
    fontFamily: "'Share Tech Mono', monospace",
    fontSize: '0.68rem',
    padding: '0.12rem 0.5rem',
    borderRadius: '10px',
    color: '#ff5252cc',
    background: '#ff525210',
    border: '1px solid #ff525225',
  },

  card: (divergence) => {
    const color = divergenceColor(divergence ?? 50);
    return {
      background: THEME?.colors?.surface ?? '#12121a',
      border: `1px solid ${color}30`,
      borderLeft: `3px solid ${color}`,
      borderRadius: '10px',
      padding: '1rem 1.15rem',
      display: 'flex',
      flexDirection: 'column',
      gap: '0.6rem',
      transition: 'border-color 0.3s ease, box-shadow 0.3s ease',
    };
  },

  cardHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '0.4rem',
  },

  providerName: {
    fontFamily: "'Orbitron', sans-serif",
    fontSize: '0.78rem',
    fontWeight: 600,
    color: THEME?.colors?.text ?? '#e0e0e0',
  },

  divergenceBadge: (score) => {
    const color = divergenceColor(score ?? 50);
    return {
      fontFamily: "'Share Tech Mono', monospace",
      fontSize: '0.68rem',
      fontWeight: 700,
      padding: '0.15rem 0.55rem',
      borderRadius: '10px',
      color,
      background: `${color}15`,
      border: `1px solid ${color}35`,
    };
  },

  responseText: {
    fontFamily: "'Rajdhani', sans-serif",
    fontSize: '0.88rem',
    lineHeight: 1.6,
    color: (THEME?.colors?.text ?? '#e0e0e0') + 'cc',
    margin: 0,
    whiteSpace: 'pre-wrap',
  },

  reasoning: {
    fontFamily: "'Share Tech Mono', monospace",
    fontSize: '0.78rem',
    lineHeight: 1.5,
    color: (THEME?.colors?.text ?? '#e0e0e0') + '99',
    margin: 0,
    padding: '0.65rem',
    background: `${THEME?.colors?.background ?? '#0a0a0f'}80`,
    borderRadius: '6px',
    borderLeft: `2px solid ${THEME?.colors?.accent ?? '#00d4ff'}30`,
  },

  differencesTitle: {
    fontFamily: "'Orbitron', sans-serif",
    fontSize: '0.62rem',
    fontWeight: 600,
    letterSpacing: '0.1em',
    textTransform: 'uppercase',
    color: (THEME?.colors?.text ?? '#e0e0e0') + '70',
    margin: '0.25rem 0 0 0',
  },

  differencesList: {
    listStyle: 'none',
    margin: 0,
    padding: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: '0.35rem',
  },

  differenceItem: (divergence) => {
    const color = divergenceColor(divergence ?? 50);
    return {
      fontFamily: "'Rajdhani', sans-serif",
      fontSize: '0.82rem',
      lineHeight: 1.45,
      color: (THEME?.colors?.text ?? '#e0e0e0') + 'bb',
      padding: '0.35rem 0.65rem',
      borderRadius: '6px',
      background: `${color}08`,
      borderLeft: `2px solid ${color}40`,
    };
  },

  expandBtn: {
    fontFamily: "'Share Tech Mono', monospace",
    fontSize: '0.7rem',
    color: THEME?.colors?.accent ?? '#00d4ff',
    background: 'transparent',
    border: 'none',
    cursor: 'pointer',
    padding: '0.2rem 0',
    alignSelf: 'flex-start',
  },

  emptyState: {
    fontFamily: "'Share Tech Mono', monospace",
    fontSize: '0.82rem',
    color: (THEME?.colors?.text ?? '#e0e0e0') + '50',
    textAlign: 'center',
    padding: '1.5rem 1rem',
  },
};

/* ------------------------------------------------------------------ */
/*  Sub-component: single dissent card                                 */
/* ------------------------------------------------------------------ */

const DissentCard = ({ dissent }) => {
  const [expanded, setExpanded] = useState(false);

  const {
    provider = 'Unknown',
    model,
    text = '',
    divergenceScore = 0,
    keyDifferences = [],
    confidence,
    reasoning,
  } = dissent || {};

  const displayName = model || provider;
  const isTruncated = text.length > 220;
  const displayText =
    expanded || !isTruncated ? text : text.slice(0, 220) + '...';

  return (
    <div
      className="dissent-card response-card-transition"
      style={sx.card(divergenceScore)}
    >
      <div style={sx.cardHeader}>
        <span style={sx.providerName}>{displayName}</span>
        <span style={sx.divergenceBadge(divergenceScore)}>
          {divergenceScore}% divergence
        </span>
      </div>

      <p style={sx.responseText}>{displayText}</p>

      {isTruncated && (
        <button
          type="button"
          style={sx.expandBtn}
          onClick={() => setExpanded((prev) => !prev)}
        >
          {expanded ? '[collapse]' : '[read more]'}
        </button>
      )}

      {reasoning && <p style={sx.reasoning}>{reasoning}</p>}

      {keyDifferences.length > 0 && (
        <>
          <p style={sx.differencesTitle}>Key Differences</p>
          <ul style={sx.differencesList}>
            {keyDifferences.map((diff, idx) => (
              <li
                key={idx}
                style={sx.differenceItem(divergenceScore)}
                className="difference-highlight"
              >
                {diff}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */

const DissentingViews = ({ dissents = [] }) => {
  const { isMobile } = useResponsive();

  if (dissents.length === 0) return null;

  return (
    <div className="dissenting-views-section" style={sx.container}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <span style={sx.warningIcon}>!</span>
        <h3 style={sx.heading}>Dissenting Views</h3>
        <span style={sx.countBadge}>{dissents.length}</span>
      </div>

      {dissents.map((dissent, idx) => (
        <DissentCard
          key={dissent.provider ?? dissent.model ?? idx}
          dissent={dissent}
        />
      ))}
    </div>
  );
};

export default DissentingViews;
