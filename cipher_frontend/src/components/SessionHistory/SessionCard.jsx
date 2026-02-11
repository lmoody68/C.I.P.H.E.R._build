/**
 * SessionCard.jsx
 * Agent C5 — C.I.P.H.E.R. v3.0 Session Card Component
 * Compact expandable card for a single session entry.
 * N.O.R.M.A. pattern: inline CSS-in-JS.
 */

import React, { useState } from 'react';
import THEME from '../../utils/theme';
import { useResponsive } from '../../hooks/useResponsive';
import { formatRelativeTime } from '../../utils/formatters';
import Card from '../common/Card';
import Badge from '../common/Badge';

/* ------------------------------------------------------------------ */
/*  Type-to-color mapping                                             */
/* ------------------------------------------------------------------ */
const TYPE_COLORS = {
  interview: '#00d4ff',   // cyan
  resume: '#00ff88',      // green
  resolution: '#ff9900',  // orange
  'job-search': '#b266ff', // purple
  ojt: '#3399ff',         // blue
};

const TYPE_LABELS = {
  interview: 'Interview',
  resume: 'Resume',
  resolution: 'Resolution',
  'job-search': 'Job Search',
  ojt: 'OJT',
};

/* ------------------------------------------------------------------ */
/*  Status-to-color mapping                                           */
/* ------------------------------------------------------------------ */
const STATUS_COLORS = {
  completed: '#00ff88',
  'in-progress': '#00d4ff',
  error: '#ff4444',
  pending: '#ff9900',
};

/* ================================================================== */
/*  SessionCard Component                                             */
/* ================================================================== */
const SessionCard = ({ session }) => {
  const { id, type, timestamp, data, status } = session;
  const [expanded, setExpanded] = useState(false);
  const [hovered, setHovered] = useState(false);
  const { isMobile } = useResponsive();

  const typeColor = TYPE_COLORS[type] || '#00d4ff';
  const typeLabel = TYPE_LABELS[type] || type || 'Unknown';
  const statusColor = STATUS_COLORS[status] || '#e0e0e0';
  const title = data?.title || data?.summary || `${typeLabel} Session`;
  const summary = data?.summary || null;

  /* ================================================================ */
  /*  Inline styles                                                   */
  /* ================================================================ */
  const styles = {
    wrapper: {
      cursor: 'pointer',
      borderRadius: '10px',
      border: `1px solid ${hovered ? typeColor : 'rgba(0, 212, 255, 0.15)'}`,
      background: hovered
        ? 'rgba(0, 212, 255, 0.04)'
        : 'rgba(10, 10, 15, 0.6)',
      boxShadow: hovered
        ? `0 0 12px ${typeColor}33, inset 0 0 20px rgba(0, 212, 255, 0.03)`
        : '0 2px 8px rgba(0, 0, 0, 0.3)',
      transition: 'all 0.25s ease',
      overflow: 'hidden',
    },
    compactRow: {
      display: 'flex',
      alignItems: isMobile ? 'flex-start' : 'center',
      flexDirection: isMobile ? 'column' : 'row',
      gap: isMobile ? '8px' : '16px',
      padding: '16px 20px',
    },
    typeBadge: {
      display: 'inline-block',
      padding: '3px 10px',
      borderRadius: '4px',
      fontSize: '0.75rem',
      fontFamily: "'Share Tech Mono', monospace",
      fontWeight: 600,
      letterSpacing: '0.5px',
      textTransform: 'uppercase',
      color: '#0a0a0f',
      background: typeColor,
      whiteSpace: 'nowrap',
      flexShrink: 0,
    },
    titleText: {
      flex: 1,
      fontFamily: "'Rajdhani', sans-serif",
      fontSize: '1rem',
      fontWeight: 600,
      color: '#e0e0e0',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: expanded ? 'normal' : 'nowrap',
      margin: 0,
    },
    meta: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      flexShrink: 0,
    },
    timestamp: {
      fontFamily: "'Share Tech Mono', monospace",
      fontSize: '0.8rem',
      color: 'rgba(224, 224, 224, 0.5)',
      whiteSpace: 'nowrap',
    },
    statusDot: {
      display: 'inline-block',
      width: '8px',
      height: '8px',
      borderRadius: '50%',
      background: statusColor,
      boxShadow: `0 0 6px ${statusColor}88`,
      flexShrink: 0,
    },
    statusLabel: {
      fontFamily: "'Rajdhani', sans-serif",
      fontSize: '0.8rem',
      color: statusColor,
      textTransform: 'capitalize',
    },
    expandIcon: {
      fontFamily: "'Share Tech Mono', monospace",
      fontSize: '0.9rem',
      color: 'rgba(224, 224, 224, 0.4)',
      transition: 'transform 0.2s ease',
      transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
      flexShrink: 0,
    },
    expandedSection: {
      borderTop: '1px solid rgba(0, 212, 255, 0.1)',
      padding: '16px 20px',
      background: 'rgba(0, 0, 0, 0.2)',
      animation: 'fadeSlideIn 0.2s ease',
    },
    detailGrid: {
      display: 'grid',
      gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr',
      gap: '12px',
    },
    detailItem: {
      display: 'flex',
      flexDirection: 'column',
      gap: '2px',
    },
    detailLabel: {
      fontFamily: "'Share Tech Mono', monospace",
      fontSize: '0.72rem',
      color: 'rgba(0, 212, 255, 0.6)',
      textTransform: 'uppercase',
      letterSpacing: '0.8px',
    },
    detailValue: {
      fontFamily: "'Rajdhani', sans-serif",
      fontSize: '0.95rem',
      color: '#e0e0e0',
      wordBreak: 'break-word',
    },
    dataSummary: {
      marginTop: '12px',
      padding: '12px',
      background: 'rgba(0, 212, 255, 0.04)',
      borderRadius: '6px',
      border: '1px solid rgba(0, 212, 255, 0.1)',
    },
    dataSummaryTitle: {
      fontFamily: "'Share Tech Mono', monospace",
      fontSize: '0.72rem',
      color: 'rgba(0, 212, 255, 0.6)',
      textTransform: 'uppercase',
      letterSpacing: '0.8px',
      marginBottom: '6px',
    },
    dataSummaryContent: {
      fontFamily: "'Rajdhani', sans-serif",
      fontSize: '0.9rem',
      color: 'rgba(224, 224, 224, 0.8)',
      lineHeight: 1.5,
      whiteSpace: 'pre-wrap',
    },
  };

  /* ================================================================ */
  /*  Render                                                          */
  /* ================================================================ */
  return (
    <div
      style={styles.wrapper}
      onClick={() => setExpanded((prev) => !prev)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setExpanded((prev) => !prev);
        }
      }}
      aria-expanded={expanded}
      aria-label={`${typeLabel} session: ${title}`}
    >
      {/* ---- Compact Row ---- */}
      <div style={styles.compactRow}>
        <span style={styles.typeBadge}>{typeLabel}</span>

        <p style={styles.titleText}>{title}</p>

        <div style={styles.meta}>
          <span style={styles.timestamp}>
            {formatRelativeTime(timestamp)}
          </span>

          <span style={styles.statusDot} title={status} />
          <span style={styles.statusLabel}>{status}</span>

          <span style={styles.expandIcon}>&#9660;</span>
        </div>
      </div>

      {/* ---- Expanded Details ---- */}
      {expanded && (
        <div style={styles.expandedSection}>
          <div style={styles.detailGrid}>
            <div style={styles.detailItem}>
              <span style={styles.detailLabel}>Session ID</span>
              <span style={styles.detailValue}>{id}</span>
            </div>
            <div style={styles.detailItem}>
              <span style={styles.detailLabel}>Type</span>
              <span style={styles.detailValue}>{typeLabel}</span>
            </div>
            <div style={styles.detailItem}>
              <span style={styles.detailLabel}>Status</span>
              <span style={{ ...styles.detailValue, color: statusColor }}>
                {status}
              </span>
            </div>
            <div style={styles.detailItem}>
              <span style={styles.detailLabel}>Timestamp</span>
              <span style={styles.detailValue}>
                {new Date(timestamp).toLocaleString()}
              </span>
            </div>
          </div>

          {/* Full session data dump */}
          {data && (
            <div style={styles.dataSummary}>
              <div style={styles.dataSummaryTitle}>Session Data</div>
              <div style={styles.dataSummaryContent}>
                {typeof data === 'string'
                  ? data
                  : JSON.stringify(data, null, 2)}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SessionCard;
