/**
 * IndividualResponses.jsx
 * =======================
 * C.I.P.H.E.R. v3.0 — Multi-LLM Consensus Explorer
 * Agent H2 Build
 *
 * Expandable card list for each model's individual response.
 * Shows model name, response text, tokens, latency, confidence.
 *
 * Props:
 *   responses — [{
 *     provider: string,
 *     model: string,
 *     text: string,
 *     tokens: number,
 *     latency: number (ms),
 *     confidence: number (0-100),
 *     tier?: string,
 *     cost?: number
 *   }]
 */

import React, { useState } from 'react';
import THEME from '../../utils/theme';
import { useResponsive } from '../../hooks/useResponsive';
import ModelCard from './ModelCard';
import './ConsensusExplorer.css';

/* ------------------------------------------------------------------ */
/*  Inline styles                                                      */
/* ------------------------------------------------------------------ */

const sx = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },

  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '0.5rem',
  },

  heading: {
    fontFamily: "'Orbitron', sans-serif",
    fontSize: '0.75rem',
    fontWeight: 600,
    letterSpacing: '0.12em',
    textTransform: 'uppercase',
    color: THEME?.colors?.accent ?? '#00d4ff',
    margin: 0,
  },

  countBadge: {
    fontFamily: "'Share Tech Mono', monospace",
    fontSize: '0.7rem',
    padding: '0.15rem 0.55rem',
    borderRadius: '10px',
    color: (THEME?.colors?.text ?? '#e0e0e0') + '90',
    background: `${THEME?.colors?.accent ?? '#00d4ff'}12`,
    border: `1px solid ${THEME?.colors?.accent ?? '#00d4ff'}20`,
  },

  toggleBtn: {
    fontFamily: "'Share Tech Mono', monospace",
    fontSize: '0.72rem',
    color: THEME?.colors?.accent ?? '#00d4ff',
    background: 'transparent',
    border: `1px solid ${THEME?.colors?.accent ?? '#00d4ff'}30`,
    borderRadius: '6px',
    padding: '0.3rem 0.65rem',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },

  cardList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.65rem',
  },

  emptyState: {
    fontFamily: "'Share Tech Mono', monospace",
    fontSize: '0.82rem',
    color: (THEME?.colors?.text ?? '#e0e0e0') + '50',
    textAlign: 'center',
    padding: '2rem 1rem',
  },
};

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

const IndividualResponses = ({ responses = [] }) => {
  const { isMobile } = useResponsive();

  const [allExpanded, setAllExpanded] = useState(false);

  if (responses.length === 0) {
    return (
      <div style={sx.container}>
        <p style={sx.emptyState}>No individual responses available.</p>
      </div>
    );
  }

  return (
    <div
      className="individual-responses-section"
      style={sx.container}
    >
      <div style={sx.header}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <h3 style={sx.heading}>Individual Responses</h3>
          <span style={sx.countBadge}>{responses.length}</span>
        </div>
        <button
          type="button"
          style={sx.toggleBtn}
          onClick={() => setAllExpanded((prev) => !prev)}
        >
          {allExpanded ? 'Collapse All' : 'Expand All'}
        </button>
      </div>

      <div style={sx.cardList}>
        {responses.map((response, idx) => (
          <ModelCard
            key={response.provider ?? response.model ?? idx}
            response={response}
            forceExpanded={allExpanded}
          />
        ))}
      </div>
    </div>
  );
};

export default IndividualResponses;
