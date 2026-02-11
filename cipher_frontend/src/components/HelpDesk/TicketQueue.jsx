// C.I.P.H.E.R. v3.0 — Ticket Queue Component
// N.O.R.M.A. pattern: inline CSS-in-JS + companion .css file

import React, { useMemo } from 'react';
import THEME from '../../utils/theme';
import { useResponsive } from '../../hooks/useResponsive';
import { URGENCY_LEVELS } from '../../utils/constants';
import './HelpDesk.css';

/**
 * Maps a priority string to the matching URGENCY_LEVELS entry.
 * Falls back to the first (low) level if no match is found.
 */
const getUrgencyLevel = (priority) => {
  if (!priority) return URGENCY_LEVELS[0];
  const normalized = priority.toLowerCase();
  return URGENCY_LEVELS.find(u => u.id === normalized) || URGENCY_LEVELS[0];
};

/**
 * Formats an ISO timestamp into a short relative-time label.
 */
const formatTimeAgo = (isoString) => {
  if (!isoString) return '';
  try {
    const diff = Date.now() - new Date(isoString).getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return 'just now';
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  } catch {
    return '';
  }
};

const TicketQueue = ({ tickets = [], onSelect, selectedId }) => {
  const { isMobile } = useResponsive();

  // Stable sorted list — newest first
  const sortedTickets = useMemo(() => {
    return [...tickets].sort((a, b) => {
      const dateA = a.created_at ? new Date(a.created_at).getTime() : 0;
      const dateB = b.created_at ? new Date(b.created_at).getTime() : 0;
      return dateB - dateA;
    });
  }, [tickets]);

  // -- Inline styles --
  const styles = {
    container: {
      background: THEME.colors.bgSecondary,
      borderRadius: THEME.borderRadius.lg,
      border: `1px solid ${THEME.colors.border}`,
      overflow: 'hidden',
    },
    header: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: `${THEME.spacing.lg} ${THEME.spacing.xl}`,
      borderBottom: `1px solid ${THEME.colors.border}`,
      background: THEME.colors.bgTertiary,
    },
    headerTitle: {
      fontFamily: THEME.fonts.heading,
      fontSize: THEME.fontSizes.sm,
      color: THEME.colors.cyan,
      letterSpacing: '1.5px',
      textTransform: 'uppercase',
      margin: 0,
    },
    headerCount: {
      fontFamily: THEME.fonts.mono,
      fontSize: THEME.fontSizes.xs,
      color: THEME.colors.textMuted,
      background: THEME.colors.bgCard,
      padding: `2px ${THEME.spacing.sm}`,
      borderRadius: THEME.borderRadius.pill,
    },
    list: {
      listStyle: 'none',
      margin: 0,
      padding: 0,
      maxHeight: isMobile ? '240px' : '520px',
      overflowY: 'auto',
    },
    ticketItem: {
      display: 'flex',
      alignItems: 'flex-start',
      gap: THEME.spacing.md,
      padding: `${THEME.spacing.lg} ${THEME.spacing.xl}`,
      borderBottom: `1px solid ${THEME.colors.border}`,
      cursor: 'pointer',
      transition: THEME.transitions.fast,
    },
    ticketItemSelected: {
      background: THEME.colors.bgCardHover,
      borderLeft: `3px solid ${THEME.colors.cyan}`,
    },
    ticketItemDefault: {
      background: 'transparent',
      borderLeft: '3px solid transparent',
    },
    priorityBadge: {
      flexShrink: 0,
      width: '8px',
      height: '8px',
      borderRadius: THEME.borderRadius.round,
      marginTop: '7px',
    },
    ticketInfo: {
      flex: 1,
      minWidth: 0,
    },
    ticketTitle: {
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.sm,
      color: THEME.colors.textPrimary,
      margin: 0,
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      fontWeight: 600,
    },
    ticketMeta: {
      display: 'flex',
      alignItems: 'center',
      gap: THEME.spacing.sm,
      marginTop: THEME.spacing.xs,
      flexWrap: 'wrap',
    },
    categoryTag: {
      fontFamily: THEME.fonts.mono,
      fontSize: THEME.fontSizes.xs,
      color: THEME.colors.textSecondary,
      background: THEME.colors.bgCard,
      padding: `1px ${THEME.spacing.sm}`,
      borderRadius: THEME.borderRadius.sm,
    },
    timeLabel: {
      fontFamily: THEME.fonts.mono,
      fontSize: THEME.fontSizes.xs,
      color: THEME.colors.textMuted,
    },
    priorityLabel: {
      fontFamily: THEME.fonts.mono,
      fontSize: '0.65rem',
      fontWeight: 700,
      textTransform: 'uppercase',
      letterSpacing: '0.5px',
      padding: `1px ${THEME.spacing.sm}`,
      borderRadius: THEME.borderRadius.pill,
    },
    emptyState: {
      padding: THEME.spacing.xxxl,
      textAlign: 'center',
    },
    emptyIcon: {
      fontFamily: THEME.fonts.mono,
      fontSize: '2rem',
      color: THEME.colors.textMuted,
      marginBottom: THEME.spacing.md,
      opacity: 0.5,
    },
    emptyText: {
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.sm,
      color: THEME.colors.textMuted,
      margin: 0,
    },
  };

  // Empty state
  if (!sortedTickets.length) {
    return (
      <div style={styles.container} className="ticket-queue">
        <div style={styles.header}>
          <h3 style={styles.headerTitle}>Ticket Queue</h3>
          <span style={styles.headerCount}>0</span>
        </div>
        <div style={styles.emptyState} className="ticket-queue__empty">
          <div style={styles.emptyIcon}>[  ]</div>
          <p style={styles.emptyText}>No tickets in queue yet.</p>
          <p style={{ ...styles.emptyText, marginTop: THEME.spacing.xs }}>
            Generate a ticket to get started.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container} className="ticket-queue">
      {/* Header */}
      <div style={styles.header}>
        <h3 style={styles.headerTitle}>Ticket Queue</h3>
        <span style={styles.headerCount}>{sortedTickets.length}</span>
      </div>

      {/* Ticket List */}
      <ul style={styles.list} className="ticket-queue__list">
        {sortedTickets.map((t) => {
          const urgency = getUrgencyLevel(t.priority);
          const isSelected = t.ticket_id === selectedId;

          return (
            <li
              key={t.ticket_id}
              style={{
                ...styles.ticketItem,
                ...(isSelected ? styles.ticketItemSelected : styles.ticketItemDefault),
              }}
              className={`ticket-queue__item ${isSelected ? 'ticket-queue__item--selected' : ''}`}
              onClick={() => onSelect && onSelect(t.ticket_id)}
            >
              {/* Priority Dot */}
              <div
                style={{
                  ...styles.priorityBadge,
                  background: urgency.color,
                  boxShadow: `0 0 6px ${urgency.color}40`,
                }}
              />

              {/* Ticket Info */}
              <div style={styles.ticketInfo}>
                <p style={styles.ticketTitle}>{t.title || 'Untitled Ticket'}</p>
                <div style={styles.ticketMeta}>
                  {/* Priority Label */}
                  <span
                    style={{
                      ...styles.priorityLabel,
                      color: urgency.color,
                      background: `${urgency.color}18`,
                      border: `1px solid ${urgency.color}30`,
                    }}
                    className="ticket-queue__priority-badge"
                  >
                    {urgency.label}
                  </span>

                  {/* Category */}
                  {t.category && (
                    <span style={styles.categoryTag}>{t.category}</span>
                  )}

                  {/* Time */}
                  <span style={styles.timeLabel}>
                    {formatTimeAgo(t.created_at)}
                  </span>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default TicketQueue;
