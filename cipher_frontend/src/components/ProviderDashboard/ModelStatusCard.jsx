/**
 * ModelStatusCard.jsx
 * ===================
 * C.I.P.H.E.R. v3.0 -- Provider Dashboard
 * Agent H5 Build
 *
 * Card for each LLM provider showing: name, status dot (green/red/gray),
 * tier badge, models list, cost per 1M tokens, latency indicator,
 * toggle switch. Grouped by tier in the parent grid.
 *
 * Props:
 *   provider  -- { id, name, tier, status, costPer1M, models?, latency? }
 *   isSelected -- boolean
 *   onToggle   -- () => void
 *   animDelay  -- number (stagger index for entrance animation)
 */

import React, { useState } from 'react';
import THEME from '../../utils/theme';
import { formatCost, formatLatency } from '../../utils/formatters';
import './Dashboard.css';

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const TIER_META = {
  free:        { label: 'FREE',        color: '#00ff88' },
  cheap:       { label: 'BUDGET',      color: '#66e5ff' },
  premium:     { label: 'PREMIUM',     color: '#ffca28' },
  specialized: { label: 'SPECIALIZED', color: '#bf7fff' },
};

const STATUS_CLASS = {
  online:  'pd-dot-online',
  active:  'pd-dot-online',
  offline: 'pd-dot-offline',
  error:   'pd-dot-offline',
  unknown: 'pd-dot-unknown',
};

/* ------------------------------------------------------------------ */
/*  Inline styles                                                      */
/* ------------------------------------------------------------------ */

const sx = {
  card: (isSelected) => ({
    background: isSelected ? '#111827' : THEME.colors.bgCard,
    border: `1px solid ${isSelected ? THEME.colors.cyan + '33' : THEME.colors.border}`,
    borderRadius: THEME.borderRadius.md,
    padding: '0.85rem 1rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.6rem',
    position: 'relative',
    overflow: 'hidden',
  }),

  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '0.5rem',
  },

  nameRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    minWidth: 0,
    flex: 1,
  },

  name: {
    fontFamily: THEME.fonts.heading,
    fontSize: '0.78rem',
    fontWeight: 600,
    color: THEME.colors.textPrimary,
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },

  tierBadge: (tier) => {
    const meta = TIER_META[tier] || TIER_META.free;
    return {
      fontFamily: THEME.fonts.mono,
      fontSize: '0.58rem',
      fontWeight: 700,
      textTransform: 'uppercase',
      letterSpacing: '0.08em',
      padding: '0.1rem 0.4rem',
      borderRadius: '6px',
      color: meta.color,
      background: meta.color + '15',
      border: `1px solid ${meta.color}30`,
      whiteSpace: 'nowrap',
    };
  },

  body: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.45rem',
  },

  modelsList: {
    fontFamily: THEME.fonts.mono,
    fontSize: '0.68rem',
    color: THEME.colors.textSecondary,
    lineHeight: 1.5,
    margin: 0,
  },

  statsRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    flexWrap: 'wrap',
  },

  stat: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.3rem',
    fontFamily: THEME.fonts.mono,
    fontSize: '0.66rem',
    color: THEME.colors.textMuted,
  },

  statValue: {
    color: THEME.colors.textPrimary,
    fontWeight: 600,
  },

  footer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: '0.5rem',
    borderTop: `1px solid ${THEME.colors.border}`,
  },

  statusLabel: (status) => ({
    fontFamily: THEME.fonts.mono,
    fontSize: '0.62rem',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    color: status === 'online' || status === 'active'
      ? THEME.colors.success
      : status === 'offline' || status === 'error'
        ? THEME.colors.error
        : THEME.colors.textMuted,
  }),
};

/* ------------------------------------------------------------------ */
/*  Latency visual indicator                                           */
/* ------------------------------------------------------------------ */

const LatencyIndicator = ({ latency }) => {
  // 0-300ms = great (4 bars), 300-800ms = ok (3), 800-1500ms = slow (2), 1500+ = bad (1)
  let activeBars = 1;
  if (latency == null) activeBars = 0;
  else if (latency <= 300) activeBars = 4;
  else if (latency <= 800) activeBars = 3;
  else if (latency <= 1500) activeBars = 2;

  const barColor = activeBars >= 4 ? THEME.colors.success
    : activeBars >= 3 ? THEME.colors.cyan
    : activeBars >= 2 ? THEME.colors.warning
    : THEME.colors.error;

  const heights = [4, 7, 10, 14];

  return (
    <div className="pd-latency-indicator" title={latency != null ? formatLatency(latency) : 'No data'}>
      {heights.map((h, i) => (
        <div
          key={i}
          className="pd-latency-bar"
          style={{
            height: `${h}px`,
            background: i < activeBars ? barColor : THEME.colors.border,
          }}
        />
      ))}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

const ModelStatusCard = ({ provider, isSelected = false, onToggle, animDelay = 0 }) => {
  const [hovered, setHovered] = useState(false);

  const {
    id,
    name = 'Unknown Provider',
    tier = 'free',
    status = 'unknown',
    costPer1M = 0,
    models = [],
    latency = null,
  } = provider || {};

  const statusClass = STATUS_CLASS[status] || STATUS_CLASS.unknown;
  const cardActiveClass = isSelected ? 'pd-card-active' : 'pd-card-inactive';

  return (
    <div
      className={`pd-status-card pd-status-card-enter ${cardActiveClass}`}
      style={{
        ...sx.card(isSelected),
        animationDelay: `${animDelay * 0.06}s`,
        ...(hovered ? {
          borderColor: THEME.colors.cyan + '44',
          boxShadow: THEME.shadows.cardHover,
        } : {}),
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Header: Name + Status dot + Tier badge */}
      <div style={sx.header}>
        <div style={sx.nameRow}>
          <span className={`pd-status-dot ${statusClass}`} />
          <span style={sx.name}>{name}</span>
        </div>
        <span style={sx.tierBadge(tier)}>
          {(TIER_META[tier] || TIER_META.free).label}
        </span>
      </div>

      {/* Body: models list + stats */}
      <div style={sx.body}>
        {models.length > 0 && (
          <p style={sx.modelsList}>
            {models.join(', ')}
          </p>
        )}

        <div style={sx.statsRow}>
          <div style={sx.stat}>
            COST/1M:
            <span style={sx.statValue}>
              {costPer1M === 0 ? 'FREE' : formatCost(costPer1M)}
            </span>
          </div>

          {latency != null && (
            <div style={sx.stat}>
              LATENCY:
              <span style={sx.statValue}>{formatLatency(latency)}</span>
              <LatencyIndicator latency={latency} />
            </div>
          )}
        </div>
      </div>

      {/* Footer: status label + toggle */}
      <div style={sx.footer}>
        <span style={sx.statusLabel(status)}>
          {status}
        </span>

        <div
          className={`pd-toggle-track ${isSelected ? 'pd-toggle-on' : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            if (onToggle) onToggle(id);
          }}
          role="switch"
          aria-checked={isSelected}
          aria-label={`Toggle ${name}`}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              if (onToggle) onToggle(id);
            }
          }}
        >
          <div className="pd-toggle-thumb" />
        </div>
      </div>
    </div>
  );
};

export default ModelStatusCard;
