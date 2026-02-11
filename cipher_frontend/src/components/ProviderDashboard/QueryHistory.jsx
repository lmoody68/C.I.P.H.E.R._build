/**
 * QueryHistory.jsx
 * ================
 * C.I.P.H.E.R. v3.0 -- Provider Dashboard
 * Agent H5 Build
 *
 * Scrollable list of recent queries from useMultiLLM().queryHistory.
 * Each entry shows: query text (truncated), providers used, response time,
 * cost, timestamp. Click to expand full details.
 */

import React, { useState, useCallback } from 'react';
import THEME from '../../utils/theme';
import { useMultiLLM } from '../../contexts/MultiLLMContext';
import { useResponsive } from '../../hooks/useResponsive';
import { formatCost, formatLatency } from '../../utils/formatters';
import { formatRelativeTime } from '../../utils/formatters';
import './Dashboard.css';

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const TRUNCATE_LENGTH = 90;

/* ------------------------------------------------------------------ */
/*  Inline styles                                                      */
/* ------------------------------------------------------------------ */

const sx = {
  wrapper: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },

  headerBar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '0.25rem',
  },

  count: {
    fontFamily: THEME.fonts.mono,
    fontSize: THEME.fontSizes.xs,
    color: THEME.colors.textMuted,
  },

  emptyState: {
    textAlign: 'center',
    padding: '2rem 1rem',
    fontFamily: THEME.fonts.body,
    fontSize: THEME.fontSizes.sm,
    color: THEME.colors.textMuted,
    lineHeight: 1.6,
  },

  emptyIcon: {
    fontSize: '1.6rem',
    display: 'block',
    marginBottom: '0.5rem',
    opacity: 0.4,
  },

  entryHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '0.5rem',
  },

  queryText: {
    fontFamily: THEME.fonts.body,
    fontSize: '0.85rem',
    color: THEME.colors.textPrimary,
    lineHeight: 1.45,
    flex: 1,
    minWidth: 0,
    wordBreak: 'break-word',
  },

  timestamp: {
    fontFamily: THEME.fonts.mono,
    fontSize: '0.6rem',
    color: THEME.colors.textMuted,
    whiteSpace: 'nowrap',
    flexShrink: 0,
  },

  metaRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    flexWrap: 'wrap',
    marginTop: '0.4rem',
  },

  metaStat: {
    fontFamily: THEME.fonts.mono,
    fontSize: '0.62rem',
    color: THEME.colors.textMuted,
    display: 'flex',
    alignItems: 'center',
    gap: '0.2rem',
  },

  metaValue: {
    color: THEME.colors.textSecondary,
    fontWeight: 600,
  },

  chipsRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '3px',
    marginTop: '0.3rem',
  },

  /* Expanded detail section */
  detailSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.6rem',
  },

  detailLabel: {
    fontFamily: THEME.fonts.mono,
    fontSize: '0.6rem',
    color: THEME.colors.cyan,
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
  },

  fullQuery: {
    fontFamily: THEME.fonts.body,
    fontSize: '0.82rem',
    color: THEME.colors.textPrimary,
    lineHeight: 1.6,
    background: THEME.colors.bgPrimary,
    borderRadius: THEME.borderRadius.sm,
    padding: '0.6rem 0.75rem',
    border: `1px solid ${THEME.colors.border}`,
    margin: 0,
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word',
  },

  responsePreview: {
    fontFamily: THEME.fonts.mono,
    fontSize: '0.7rem',
    color: THEME.colors.textSecondary,
    lineHeight: 1.55,
    background: THEME.colors.bgPrimary,
    borderRadius: THEME.borderRadius.sm,
    padding: '0.6rem 0.75rem',
    border: `1px solid ${THEME.colors.border}`,
    maxHeight: '150px',
    overflowY: 'auto',
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word',
  },

  detailStats: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
    gap: '0.5rem',
  },

  detailStatBox: {
    background: THEME.colors.bgPrimary,
    borderRadius: THEME.borderRadius.sm,
    padding: '0.5rem 0.6rem',
    border: `1px solid ${THEME.colors.border}`,
  },

  detailStatLabel: {
    fontFamily: THEME.fonts.mono,
    fontSize: '0.55rem',
    color: THEME.colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    marginBottom: '0.15rem',
  },

  detailStatValue: {
    fontFamily: THEME.fonts.heading,
    fontSize: '0.95rem',
    fontWeight: 700,
    color: THEME.colors.cyan,
  },

  expandHint: {
    fontFamily: THEME.fonts.mono,
    fontSize: '0.58rem',
    color: THEME.colors.cyan + '88',
    marginTop: '0.15rem',
  },
};

/* ------------------------------------------------------------------ */
/*  Truncation helper                                                  */
/* ------------------------------------------------------------------ */

const truncate = (text, max = TRUNCATE_LENGTH) => {
  if (!text) return '';
  if (text.length <= max) return text;
  return text.slice(0, max) + '...';
};

/* ------------------------------------------------------------------ */
/*  Single Query Entry                                                 */
/* ------------------------------------------------------------------ */

const QueryEntry = ({ entry, isExpanded, onToggle }) => {
  const {
    query = '',
    text = '',
    providers: usedProviders = [],
    providerIds = [],
    latency = null,
    responseTime = null,
    cost = 0,
    totalCost = 0,
    timestamp,
    response = '',
    tokens = null,
  } = entry || {};

  const queryText = query || text || '';
  const providerList = usedProviders.length > 0 ? usedProviders : providerIds;
  const displayLatency = latency || responseTime;
  const displayCost = cost || totalCost || 0;

  return (
    <div
      className={`pd-query-entry ${isExpanded ? 'pd-query-expanded' : ''}`}
      onClick={onToggle}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onToggle();
        }
      }}
      aria-expanded={isExpanded}
    >
      {/* Collapsed view */}
      <div style={sx.entryHeader}>
        <span style={sx.queryText}>
          {isExpanded ? queryText : truncate(queryText)}
        </span>
        <span style={sx.timestamp}>
          {timestamp ? formatRelativeTime(timestamp) : ''}
        </span>
      </div>

      {/* Provider chips */}
      {providerList.length > 0 && (
        <div style={sx.chipsRow}>
          {providerList.map((pid, i) => (
            <span key={i} className="pd-provider-chip">
              {typeof pid === 'string' ? pid : pid.name || pid.id || 'unknown'}
            </span>
          ))}
        </div>
      )}

      {/* Meta stats row */}
      <div style={sx.metaRow}>
        {displayLatency != null && (
          <span style={sx.metaStat}>
            TIME: <span style={sx.metaValue}>{formatLatency(displayLatency)}</span>
          </span>
        )}
        {displayCost > 0 && (
          <span style={sx.metaStat}>
            COST: <span style={sx.metaValue}>{formatCost(displayCost)}</span>
          </span>
        )}
        {tokens != null && (
          <span style={sx.metaStat}>
            TOKENS: <span style={sx.metaValue}>{tokens.toLocaleString()}</span>
          </span>
        )}
        {!isExpanded && queryText.length > TRUNCATE_LENGTH && (
          <span style={sx.expandHint}>[click to expand]</span>
        )}
      </div>

      {/* Expanded detail section */}
      <div className="pd-query-entry-details">
        {isExpanded && (
          <div style={sx.detailSection}>
            {/* Full query */}
            <div>
              <div style={sx.detailLabel}>Full Query</div>
              <div style={sx.fullQuery}>{queryText}</div>
            </div>

            {/* Response preview */}
            {response && (
              <div>
                <div style={sx.detailLabel}>Response Preview</div>
                <div style={sx.responsePreview}>{response}</div>
              </div>
            )}

            {/* Detailed stats */}
            <div style={sx.detailStats}>
              {displayLatency != null && (
                <div style={sx.detailStatBox}>
                  <div style={sx.detailStatLabel}>Response Time</div>
                  <div style={sx.detailStatValue}>{formatLatency(displayLatency)}</div>
                </div>
              )}
              {displayCost > 0 && (
                <div style={sx.detailStatBox}>
                  <div style={sx.detailStatLabel}>Cost</div>
                  <div style={sx.detailStatValue}>{formatCost(displayCost)}</div>
                </div>
              )}
              {tokens != null && (
                <div style={sx.detailStatBox}>
                  <div style={sx.detailStatLabel}>Tokens</div>
                  <div style={sx.detailStatValue}>{tokens.toLocaleString()}</div>
                </div>
              )}
              {providerList.length > 0 && (
                <div style={sx.detailStatBox}>
                  <div style={sx.detailStatLabel}>Providers Used</div>
                  <div style={sx.detailStatValue}>{providerList.length}</div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

const QueryHistory = () => {
  const { queryHistory } = useMultiLLM();
  const { isMobile } = useResponsive();
  const [expandedId, setExpandedId] = useState(null);

  const handleToggle = useCallback((index) => {
    setExpandedId(prev => prev === index ? null : index);
  }, []);

  const entries = queryHistory || [];

  return (
    <div style={sx.wrapper}>
      <div style={sx.headerBar}>
        <span style={sx.count}>
          {entries.length} {entries.length === 1 ? 'query' : 'queries'} recorded
        </span>
      </div>

      <div className="pd-query-history-list">
        {entries.length === 0 ? (
          <div style={sx.emptyState}>
            <span style={sx.emptyIcon}>&#9656;</span>
            No queries yet. Submit a query through the Consensus Explorer
            to see history here.
          </div>
        ) : (
          entries.map((entry, i) => (
            <QueryEntry
              key={entry.id || entry.timestamp || i}
              entry={entry}
              isExpanded={expandedId === i}
              onToggle={() => handleToggle(i)}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default QueryHistory;
