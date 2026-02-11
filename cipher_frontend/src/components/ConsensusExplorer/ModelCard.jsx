/**
 * ModelCard.jsx
 * =============
 * C.I.P.H.E.R. v3.0 — Multi-LLM Consensus Explorer
 * Agent H2 Build
 *
 * Single model response card. Model name badge, tier indicator,
 * truncated response with expand, cost/latency footer.
 *
 * Props:
 *   response — {
 *     provider: string,
 *     model: string,
 *     text: string,
 *     tokens: number,
 *     latency: number (ms),
 *     confidence: number (0-100),
 *     tier?: string,
 *     cost?: number
 *   }
 *   forceExpanded — boolean (optional, from parent toggle)
 */

import React, { useState, useEffect, useMemo } from 'react';
import THEME from '../../utils/theme';
import { useResponsive } from '../../hooks/useResponsive';
import './ConsensusExplorer.css';

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const TRUNCATE_LENGTH = 280;

const TIER_COLORS = {
  premium: '#ffca28',
  standard: THEME?.colors?.accent ?? '#00d4ff',
  economy: '#00e676',
  free: '#e0e0e0',
};

/* ------------------------------------------------------------------ */
/*  Inline styles                                                      */
/* ------------------------------------------------------------------ */

const sx = {
  card: (expanded) => ({
    background: THEME?.colors?.surface ?? '#12121a',
    border: `1px solid ${THEME?.colors?.accent ?? '#00d4ff'}18`,
    borderRadius: '10px',
    overflow: 'hidden',
    transition: 'border-color 0.25s ease, box-shadow 0.25s ease',
  }),

  cardHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0.75rem 1rem',
    cursor: 'pointer',
    userSelect: 'none',
    gap: '0.5rem',
  },

  modelInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    flexWrap: 'wrap',
    minWidth: 0,
  },

  modelName: {
    fontFamily: "'Orbitron', sans-serif",
    fontSize: '0.78rem',
    fontWeight: 600,
    color: THEME?.colors?.text ?? '#e0e0e0',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },

  tierBadge: (tier) => {
    const color = TIER_COLORS[tier?.toLowerCase()] ?? TIER_COLORS.standard;
    return {
      fontFamily: "'Share Tech Mono', monospace",
      fontSize: '0.6rem',
      fontWeight: 700,
      textTransform: 'uppercase',
      letterSpacing: '0.08em',
      padding: '0.12rem 0.45rem',
      borderRadius: '8px',
      color,
      background: `${color}15`,
      border: `1px solid ${color}35`,
    };
  },

  confidencePill: (confidence) => {
    const color =
      confidence >= 80 ? '#00e676' : confidence >= 50 ? '#ffca28' : '#ff5252';
    return {
      fontFamily: "'Share Tech Mono', monospace",
      fontSize: '0.65rem',
      padding: '0.1rem 0.4rem',
      borderRadius: '8px',
      color,
      background: `${color}12`,
    };
  },

  expandIcon: (expanded) => ({
    fontFamily: "'Share Tech Mono', monospace",
    fontSize: '0.85rem',
    color: THEME?.colors?.accent ?? '#00d4ff',
    transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
    transition: 'transform 0.3s ease',
    flexShrink: 0,
  }),

  body: (expanded) => ({
    maxHeight: expanded ? '2000px' : '0',
    opacity: expanded ? 1 : 0,
    overflow: 'hidden',
    transition: 'max-height 0.45s cubic-bezier(0.25, 0.46, 0.45, 0.94), opacity 0.3s ease',
    padding: expanded ? '0 1rem 0.75rem 1rem' : '0 1rem',
  }),

  responseText: {
    fontFamily: "'Rajdhani', sans-serif",
    fontSize: '0.9rem',
    lineHeight: 1.65,
    color: (THEME?.colors?.text ?? '#e0e0e0') + 'dd',
    margin: 0,
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word',
  },

  readMoreBtn: {
    fontFamily: "'Share Tech Mono', monospace",
    fontSize: '0.72rem',
    color: THEME?.colors?.accent ?? '#00d4ff',
    background: 'transparent',
    border: 'none',
    cursor: 'pointer',
    padding: '0.25rem 0',
    marginTop: '0.25rem',
    display: 'inline-block',
  },

  footer: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '0.75rem',
    marginTop: '0.75rem',
    padding: '0.6rem 0 0 0',
    borderTop: `1px solid ${THEME?.colors?.text ?? '#e0e0e0'}10`,
  },

  footerStat: {
    fontFamily: "'Share Tech Mono', monospace",
    fontSize: '0.68rem',
    color: (THEME?.colors?.text ?? '#e0e0e0') + '70',
    display: 'flex',
    alignItems: 'center',
    gap: '0.25rem',
  },

  footerValue: {
    color: THEME?.colors?.text ?? '#e0e0e0',
    fontWeight: 600,
  },
};

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

const ModelCard = ({ response, forceExpanded = false }) => {
  const { isMobile } = useResponsive();

  const [expanded, setExpanded] = useState(false);
  const [textExpanded, setTextExpanded] = useState(false);

  /* Sync with parent expand/collapse toggle */
  useEffect(() => {
    setExpanded(forceExpanded);
  }, [forceExpanded]);

  const {
    provider = 'Unknown',
    model = '',
    text = '',
    tokens,
    latency,
    confidence,
    tier,
    cost,
  } = response || {};

  const displayName = model || provider;
  const isTruncated = text.length > TRUNCATE_LENGTH;

  const displayText = useMemo(() => {
    if (textExpanded || !isTruncated) return text;
    return text.slice(0, TRUNCATE_LENGTH) + '...';
  }, [text, textExpanded, isTruncated]);

  return (
    <div className="model-card response-card-transition" style={sx.card(expanded)}>
      {/* Header — clickable to expand */}
      <div
        style={sx.cardHeader}
        onClick={() => setExpanded((prev) => !prev)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setExpanded((prev) => !prev);
          }
        }}
        aria-expanded={expanded}
      >
        <div style={sx.modelInfo}>
          <span style={sx.modelName}>{displayName}</span>
          {tier && <span style={sx.tierBadge(tier)}>{tier}</span>}
          {confidence != null && (
            <span style={sx.confidencePill(confidence)}>
              {confidence}%
            </span>
          )}
        </div>
        <span style={sx.expandIcon(expanded)} aria-hidden="true">
          &#9660;
        </span>
      </div>

      {/* Body — animated expand */}
      <div style={sx.body(expanded)}>
        <p style={sx.responseText}>{displayText}</p>

        {isTruncated && (
          <button
            type="button"
            style={sx.readMoreBtn}
            onClick={(e) => {
              e.stopPropagation();
              setTextExpanded((prev) => !prev);
            }}
          >
            {textExpanded ? '[collapse]' : '[read more]'}
          </button>
        )}

        {/* Footer stats */}
        <div style={sx.footer}>
          {tokens != null && (
            <span style={sx.footerStat}>
              TOKENS: <span style={sx.footerValue}>{tokens.toLocaleString()}</span>
            </span>
          )}
          {latency != null && (
            <span style={sx.footerStat}>
              LATENCY: <span style={sx.footerValue}>{latency}ms</span>
            </span>
          )}
          {cost != null && (
            <span style={sx.footerStat}>
              COST: <span style={sx.footerValue}>${cost.toFixed(4)}</span>
            </span>
          )}
          {confidence != null && (
            <span style={sx.footerStat}>
              CONFIDENCE: <span style={sx.footerValue}>{confidence}%</span>
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default ModelCard;
