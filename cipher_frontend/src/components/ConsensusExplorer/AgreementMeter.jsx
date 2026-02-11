/**
 * AgreementMeter.jsx
 * ==================
 * C.I.P.H.E.R. v3.0 — Multi-LLM Consensus Explorer
 * Agent H2 Build
 *
 * Circular + bar visualization of agreement percentage.
 * Color-coded: green >80%, yellow 50-80%, red <50%.
 * Shows participating provider count.
 *
 * Props:
 *   score     — number (0-100)
 *   providers — string[]
 */

import React, { useMemo } from 'react';
import THEME from '../../utils/theme';
import { useResponsive } from '../../hooks/useResponsive';
import './ConsensusExplorer.css';

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

const meterColor = (score) => {
  if (score >= 80) return '#00e676';
  if (score >= 50) return '#ffca28';
  return '#ff5252';
};

const meterLabel = (score) => {
  if (score >= 90) return 'Strong Consensus';
  if (score >= 80) return 'Good Agreement';
  if (score >= 50) return 'Partial Agreement';
  if (score >= 25) return 'Low Agreement';
  return 'No Consensus';
};

/* ------------------------------------------------------------------ */
/*  SVG circular gauge constants                                       */
/* ------------------------------------------------------------------ */

const RADIUS = 62;
const STROKE = 8;
const SIZE = 160;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const CENTER = SIZE / 2;

/* ------------------------------------------------------------------ */
/*  Inline styles                                                      */
/* ------------------------------------------------------------------ */

const sx = {
  container: {
    background: THEME?.colors?.surface ?? '#12121a',
    border: `1px solid ${THEME?.colors?.accent ?? '#00d4ff'}22`,
    borderRadius: '14px',
    padding: '1.5rem',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '1rem',
  },

  heading: {
    fontFamily: "'Orbitron', sans-serif",
    fontSize: '0.7rem',
    fontWeight: 600,
    letterSpacing: '0.12em',
    textTransform: 'uppercase',
    color: THEME?.colors?.accent ?? '#00d4ff',
    margin: 0,
    alignSelf: 'flex-start',
  },

  svgWrap: {
    position: 'relative',
    width: SIZE,
    height: SIZE,
  },

  centerLabel: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '2px',
  },

  scoreNumber: (color) => ({
    fontFamily: "'Orbitron', sans-serif",
    fontSize: '1.6rem',
    fontWeight: 700,
    color,
    lineHeight: 1,
  }),

  scorePercent: (color) => ({
    fontFamily: "'Share Tech Mono', monospace",
    fontSize: '0.65rem',
    color: color + 'aa',
    textTransform: 'uppercase',
  }),

  statusLabel: (color) => ({
    fontFamily: "'Rajdhani', sans-serif",
    fontSize: '0.88rem',
    fontWeight: 600,
    color,
    textAlign: 'center',
    margin: 0,
  }),

  barTrack: {
    width: '100%',
    height: '6px',
    borderRadius: '3px',
    background: `${THEME?.colors?.text ?? '#e0e0e0'}12`,
    overflow: 'hidden',
  },

  barFill: (score) => ({
    height: '100%',
    width: `${Math.min(Math.max(score, 0), 100)}%`,
    borderRadius: '3px',
    background: `linear-gradient(90deg, ${meterColor(score)}cc, ${meterColor(score)})`,
    transition: 'width 1s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
  }),

  providerCount: {
    fontFamily: "'Share Tech Mono', monospace",
    fontSize: '0.75rem',
    color: (THEME?.colors?.text ?? '#e0e0e0') + '80',
    margin: 0,
    textAlign: 'center',
  },

  providerList: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '0.35rem',
    justifyContent: 'center',
  },

  providerDot: (color) => ({
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    background: color,
    boxShadow: `0 0 6px ${color}66`,
  }),

  providerName: {
    padding: '0.15rem 0.5rem',
    borderRadius: '10px',
    fontSize: '0.65rem',
    fontFamily: "'Share Tech Mono', monospace",
    color: THEME?.colors?.accent ?? '#00d4ff',
    background: `${THEME?.colors?.accent ?? '#00d4ff'}0e`,
    border: `1px solid ${THEME?.colors?.accent ?? '#00d4ff'}20`,
  },
};

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

const AgreementMeter = ({ score = 0, providers = [] }) => {
  const { isMobile } = useResponsive();

  const clampedScore = Math.min(Math.max(score, 0), 100);
  const color = meterColor(clampedScore);
  const label = meterLabel(clampedScore);

  const dashOffset = useMemo(
    () => CIRCUMFERENCE - (clampedScore / 100) * CIRCUMFERENCE,
    [clampedScore]
  );

  return (
    <div className="agreement-meter" style={sx.container}>
      <p style={sx.heading}>Agreement Meter</p>

      {/* Circular gauge */}
      <div style={sx.svgWrap}>
        <svg
          width={SIZE}
          height={SIZE}
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          className="agreement-ring"
        >
          {/* Background ring */}
          <circle
            cx={CENTER}
            cy={CENTER}
            r={RADIUS}
            fill="none"
            stroke={`${THEME?.colors?.text ?? '#e0e0e0'}12`}
            strokeWidth={STROKE}
          />
          {/* Animated score ring */}
          <circle
            cx={CENTER}
            cy={CENTER}
            r={RADIUS}
            fill="none"
            stroke={color}
            strokeWidth={STROKE}
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={dashOffset}
            transform={`rotate(-90 ${CENTER} ${CENTER})`}
            className="agreement-ring-progress"
            style={{
              filter: `drop-shadow(0 0 6px ${color}55)`,
              transition:
                'stroke-dashoffset 1.2s cubic-bezier(0.25, 0.46, 0.45, 0.94), stroke 0.4s ease',
            }}
          />
          {/* Glow pulse circle */}
          <circle
            cx={CENTER}
            cy={CENTER}
            r={RADIUS - 14}
            fill="none"
            stroke={color}
            strokeWidth="1"
            opacity="0.15"
            className="agreement-pulse"
          />
        </svg>

        {/* Center text */}
        <div style={sx.centerLabel}>
          <span style={sx.scoreNumber(color)}>{Math.round(clampedScore)}</span>
          <span style={sx.scorePercent(color)}>percent</span>
        </div>
      </div>

      {/* Status label */}
      <p style={sx.statusLabel(color)}>{label}</p>

      {/* Bar visualization */}
      <div style={sx.barTrack}>
        <div
          className="agreement-bar-fill"
          style={sx.barFill(clampedScore)}
        />
      </div>

      {/* Provider count */}
      <p style={sx.providerCount}>
        {providers.length} provider{providers.length !== 1 ? 's' : ''}{' '}
        participating
      </p>

      {/* Provider chips */}
      {providers.length > 0 && (
        <div style={sx.providerList}>
          {providers.map((name, idx) => (
            <span key={`${name}-${idx}`} style={sx.providerName}>
              {name}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

export default AgreementMeter;
