// C.I.P.H.E.R. v3.0 — Ticket Detail Component
// N.O.R.M.A. pattern: inline CSS-in-JS + companion .css file

import React, { useState, useCallback } from 'react';
import THEME from '../../utils/theme';
import { useResponsive } from '../../hooks/useResponsive';
import { URGENCY_LEVELS } from '../../utils/constants';
import Button from '../common/Button';
import './HelpDesk.css';

/**
 * Maps a priority string to the matching URGENCY_LEVELS entry.
 */
const getUrgencyLevel = (priority) => {
  if (!priority) return URGENCY_LEVELS[0];
  const normalized = priority.toLowerCase();
  return URGENCY_LEVELS.find(u => u.id === normalized) || URGENCY_LEVELS[0];
};

const TicketDetail = ({ ticket, onSubmitResponse, loading = false }) => {
  const { isMobile } = useResponsive();
  const [response, setResponse] = useState('');

  const urgency = getUrgencyLevel(ticket?.priority);

  const handleSubmit = useCallback(() => {
    if (!response.trim()) return;
    onSubmitResponse && onSubmitResponse(response.trim());
  }, [response, onSubmitResponse]);

  const handleKeyDown = useCallback((e) => {
    // Ctrl/Cmd + Enter to submit
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      handleSubmit();
    }
  }, [handleSubmit]);

  // -- Inline styles --
  const styles = {
    container: {
      background: THEME.colors.bgSecondary,
      borderRadius: THEME.borderRadius.lg,
      border: `1px solid ${THEME.colors.border}`,
      overflow: 'hidden',
    },
    header: {
      padding: `${THEME.spacing.xl} ${THEME.spacing.xxl}`,
      borderBottom: `1px solid ${THEME.colors.border}`,
      background: THEME.colors.bgTertiary,
    },
    headerTop: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: THEME.spacing.md,
      flexWrap: 'wrap',
      marginBottom: THEME.spacing.md,
    },
    ticketIdLabel: {
      fontFamily: THEME.fonts.mono,
      fontSize: THEME.fontSizes.xs,
      color: THEME.colors.textMuted,
      letterSpacing: '1px',
    },
    priorityBadge: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: THEME.spacing.xs,
      padding: `${THEME.spacing.xs} ${THEME.spacing.md}`,
      borderRadius: THEME.borderRadius.pill,
      fontFamily: THEME.fonts.mono,
      fontSize: THEME.fontSizes.xs,
      fontWeight: 700,
      textTransform: 'uppercase',
      letterSpacing: '1px',
    },
    priorityDot: {
      width: '6px',
      height: '6px',
      borderRadius: THEME.borderRadius.round,
    },
    title: {
      fontFamily: THEME.fonts.heading,
      fontSize: isMobile ? THEME.fontSizes.lg : THEME.fontSizes.xxl,
      color: THEME.colors.textWhite,
      margin: 0,
      letterSpacing: '0.5px',
    },
    categoryChip: {
      display: 'inline-block',
      fontFamily: THEME.fonts.mono,
      fontSize: THEME.fontSizes.xs,
      color: THEME.colors.cyan,
      background: `${THEME.colors.cyan}15`,
      border: `1px solid ${THEME.colors.cyan}30`,
      padding: `2px ${THEME.spacing.md}`,
      borderRadius: THEME.borderRadius.pill,
      marginTop: THEME.spacing.sm,
    },
    body: {
      padding: THEME.spacing.xxl,
    },
    section: {
      marginBottom: THEME.spacing.xxl,
    },
    sectionLabel: {
      fontFamily: THEME.fonts.heading,
      fontSize: THEME.fontSizes.xs,
      color: THEME.colors.cyan,
      letterSpacing: '1.5px',
      textTransform: 'uppercase',
      marginBottom: THEME.spacing.md,
      paddingBottom: THEME.spacing.xs,
      borderBottom: `1px solid ${THEME.colors.border}`,
    },
    description: {
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.base,
      color: THEME.colors.textPrimary,
      lineHeight: 1.7,
      whiteSpace: 'pre-wrap',
      background: THEME.colors.bgPrimary,
      padding: THEME.spacing.lg,
      borderRadius: THEME.borderRadius.md,
      border: `1px solid ${THEME.colors.border}`,
    },
    infoGrid: {
      display: 'grid',
      gridTemplateColumns: isMobile ? '1fr' : 'repeat(2, 1fr)',
      gap: THEME.spacing.md,
    },
    infoItem: {
      display: 'flex',
      flexDirection: 'column',
      gap: THEME.spacing.xs,
      padding: THEME.spacing.md,
      background: THEME.colors.bgPrimary,
      borderRadius: THEME.borderRadius.md,
      border: `1px solid ${THEME.colors.border}`,
    },
    infoLabel: {
      fontFamily: THEME.fonts.mono,
      fontSize: THEME.fontSizes.xs,
      color: THEME.colors.textMuted,
      textTransform: 'uppercase',
      letterSpacing: '1px',
    },
    infoValue: {
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.sm,
      color: THEME.colors.textPrimary,
      fontWeight: 600,
    },
    systemInfo: {
      fontFamily: THEME.fonts.mono,
      fontSize: THEME.fontSizes.sm,
      color: THEME.colors.textSecondary,
      background: THEME.colors.bgPrimary,
      padding: THEME.spacing.lg,
      borderRadius: THEME.borderRadius.md,
      border: `1px solid ${THEME.colors.border}`,
      lineHeight: 1.8,
      whiteSpace: 'pre-wrap',
    },
    responseSection: {
      borderTop: `1px solid ${THEME.colors.border}`,
      padding: THEME.spacing.xxl,
      background: THEME.colors.bgTertiary,
    },
    textarea: {
      width: '100%',
      minHeight: '180px',
      padding: THEME.spacing.lg,
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.base,
      color: THEME.colors.textPrimary,
      background: THEME.colors.bgInput,
      border: `1px solid ${THEME.colors.border}`,
      borderRadius: THEME.borderRadius.md,
      resize: 'vertical',
      outline: 'none',
      transition: THEME.transitions.fast,
      lineHeight: 1.6,
      boxSizing: 'border-box',
    },
    textareaHint: {
      fontFamily: THEME.fonts.mono,
      fontSize: THEME.fontSizes.xs,
      color: THEME.colors.textMuted,
      marginTop: THEME.spacing.sm,
      display: 'flex',
      justifyContent: 'space-between',
    },
    submitRow: {
      display: 'flex',
      justifyContent: 'flex-end',
      marginTop: THEME.spacing.lg,
    },
    submitBtn: {
      padding: '12px 32px',
      fontFamily: THEME.fonts.heading,
      fontSize: THEME.fontSizes.base,
      letterSpacing: '1px',
    },
    emptyState: {
      padding: THEME.spacing.xxxl,
      textAlign: 'center',
      fontFamily: THEME.fonts.body,
      color: THEME.colors.textMuted,
      fontSize: THEME.fontSizes.base,
    },
  };

  // No ticket provided
  if (!ticket) {
    return (
      <div style={styles.container} className="ticket-detail">
        <div style={styles.emptyState}>No ticket selected.</div>
      </div>
    );
  }

  return (
    <div style={styles.container} className="ticket-detail">
      {/* Ticket Header */}
      <div style={styles.header} className="ticket-detail__header">
        <div style={styles.headerTop}>
          <span style={styles.ticketIdLabel}>
            TICKET #{ticket.ticket_id || '---'}
          </span>
          <span
            style={{
              ...styles.priorityBadge,
              color: urgency.color,
              background: `${urgency.color}15`,
              border: `1px solid ${urgency.color}40`,
            }}
            className="ticket-detail__priority-badge"
          >
            <span style={{ ...styles.priorityDot, background: urgency.color }} />
            {urgency.label} Priority
          </span>
        </div>
        <h2 style={styles.title}>{ticket.title || 'Untitled Ticket'}</h2>
        {ticket.category && (
          <span style={styles.categoryChip}>{ticket.category}</span>
        )}
      </div>

      {/* Ticket Body */}
      <div style={styles.body} className="ticket-detail__body">
        {/* Description */}
        <div style={styles.section}>
          <div style={styles.sectionLabel}>Description</div>
          <div style={styles.description} className="ticket-detail__description">
            {ticket.description || 'No description provided.'}
          </div>
        </div>

        {/* User Info */}
        {ticket.user_info && (
          <div style={styles.section}>
            <div style={styles.sectionLabel}>Reported By</div>
            <div style={styles.infoGrid} className="ticket-detail__user-info">
              {ticket.user_info.name && (
                <div style={styles.infoItem}>
                  <span style={styles.infoLabel}>Name</span>
                  <span style={styles.infoValue}>{ticket.user_info.name}</span>
                </div>
              )}
              {ticket.user_info.department && (
                <div style={styles.infoItem}>
                  <span style={styles.infoLabel}>Department</span>
                  <span style={styles.infoValue}>{ticket.user_info.department}</span>
                </div>
              )}
              {ticket.user_info.contact && (
                <div style={styles.infoItem}>
                  <span style={styles.infoLabel}>Contact</span>
                  <span style={styles.infoValue}>{ticket.user_info.contact}</span>
                </div>
              )}
              {ticket.user_info.location && (
                <div style={styles.infoItem}>
                  <span style={styles.infoLabel}>Location</span>
                  <span style={styles.infoValue}>{ticket.user_info.location}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* System Info / Expected Resolution */}
        {ticket.expected_resolution && (
          <div style={styles.section}>
            <div style={styles.sectionLabel}>System Context</div>
            <div style={styles.systemInfo} className="ticket-detail__system-info">
              {typeof ticket.expected_resolution === 'string'
                ? ticket.expected_resolution
                : JSON.stringify(ticket.expected_resolution, null, 2)}
            </div>
          </div>
        )}
      </div>

      {/* Response Section */}
      <div style={styles.responseSection} className="ticket-detail__response">
        <div style={styles.sectionLabel}>Your Resolution Response</div>
        <textarea
          style={styles.textarea}
          className="ticket-detail__textarea"
          value={response}
          onChange={(e) => setResponse(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Write your resolution response here. Include greeting, troubleshooting steps, solution, and follow-up..."
          disabled={loading}
        />
        <div style={styles.textareaHint}>
          <span>Ctrl+Enter to submit</span>
          <span>{response.length} characters</span>
        </div>
        <div style={styles.submitRow}>
          <Button
            variant="primary"
            onClick={handleSubmit}
            disabled={!response.trim() || loading}
            loading={loading}
            style={styles.submitBtn}
          >
            Submit Response
          </Button>
        </div>
      </div>
    </div>
  );
};

export default TicketDetail;
