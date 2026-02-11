/**
 * SessionHistory.jsx
 * Agent C5 — C.I.P.H.E.R. v3.0 Session History Module
 * Displays all past sessions with search/filter, sort, and clear functionality.
 * N.O.R.M.A. pattern: inline CSS-in-JS + companion .css where needed.
 */

import React, { useState, useMemo, useCallback } from 'react';
import THEME from '../../utils/theme';
import { useApp } from '../../contexts/AppContext';
import { useSession } from '../../contexts/SessionContext';
import { useResponsive } from '../../hooks/useResponsive';
import { formatDate } from '../../utils/formatters';
import SessionCard from './SessionCard';
import Card from '../common/Card';
import Badge from '../common/Badge';
import Button from '../common/Button';
import Modal from '../common/Modal';

/* ------------------------------------------------------------------ */
/*  Type options used in the filter dropdown                           */
/* ------------------------------------------------------------------ */
const SESSION_TYPES = [
  { value: 'all', label: 'All Types' },
  { value: 'interview', label: 'Interview' },
  { value: 'resume', label: 'Resume' },
  { value: 'resolution', label: 'Resolution' },
  { value: 'job-search', label: 'Job Search' },
  { value: 'ojt', label: 'OJT' },
];

/* ================================================================== */
/*  SessionHistory Component                                          */
/* ================================================================== */
const SessionHistory = () => {
  const { sessions, clearSessions, sessionCount } = useSession();
  const { darkMode } = useApp();
  const { isMobile, isTablet } = useResponsive();

  /* ---- local state ---- */
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [showClearModal, setShowClearModal] = useState(false);

  /* ---- derived / filtered sessions ---- */
  const filteredSessions = useMemo(() => {
    if (!sessions || sessions.length === 0) return [];

    let result = [...sessions];

    // Filter by type
    if (typeFilter !== 'all') {
      result = result.filter((s) => s.type === typeFilter);
    }

    // Filter by search query (matches title, type, or data summary)
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter((s) => {
        const title = (s.data?.title || s.data?.summary || '').toLowerCase();
        const type = (s.type || '').toLowerCase();
        return title.includes(q) || type.includes(q);
      });
    }

    // Filter by date range
    if (dateFrom) {
      const from = new Date(dateFrom).getTime();
      result = result.filter((s) => new Date(s.timestamp).getTime() >= from);
    }
    if (dateTo) {
      const to = new Date(dateTo).getTime() + 86400000; // include full day
      result = result.filter((s) => new Date(s.timestamp).getTime() <= to);
    }

    // Sort most-recent first
    result.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    return result;
  }, [sessions, typeFilter, searchQuery, dateFrom, dateTo]);

  /* ---- handlers ---- */
  const handleClearAll = useCallback(() => {
    clearSessions();
    setShowClearModal(false);
  }, [clearSessions]);

  /* ================================================================ */
  /*  Inline styles (N.O.R.M.A. CSS-in-JS)                           */
  /* ================================================================ */
  const styles = {
    container: {
      padding: isMobile ? '16px' : '32px',
      maxWidth: '1200px',
      margin: '0 auto',
      fontFamily: "'Rajdhani', sans-serif",
      color: '#e0e0e0',
    },
    header: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      flexWrap: 'wrap',
      gap: '12px',
      marginBottom: '24px',
    },
    headerLeft: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
    },
    title: {
      fontFamily: "'Orbitron', sans-serif",
      fontSize: isMobile ? '1.4rem' : '1.8rem',
      color: '#00d4ff',
      margin: 0,
      letterSpacing: '1px',
    },
    filterBar: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: '12px',
      marginBottom: '24px',
      alignItems: 'center',
    },
    searchInput: {
      flex: isMobile ? '1 1 100%' : '1 1 220px',
      padding: '10px 14px',
      background: 'rgba(0, 212, 255, 0.06)',
      border: '1px solid rgba(0, 212, 255, 0.25)',
      borderRadius: '8px',
      color: '#e0e0e0',
      fontFamily: "'Rajdhani', sans-serif",
      fontSize: '0.95rem',
      outline: 'none',
      transition: 'border-color 0.2s ease',
    },
    select: {
      padding: '10px 14px',
      background: 'rgba(0, 212, 255, 0.06)',
      border: '1px solid rgba(0, 212, 255, 0.25)',
      borderRadius: '8px',
      color: '#e0e0e0',
      fontFamily: "'Rajdhani', sans-serif",
      fontSize: '0.95rem',
      outline: 'none',
      cursor: 'pointer',
      minWidth: '140px',
    },
    dateInput: {
      padding: '10px 14px',
      background: 'rgba(0, 212, 255, 0.06)',
      border: '1px solid rgba(0, 212, 255, 0.25)',
      borderRadius: '8px',
      color: '#e0e0e0',
      fontFamily: "'Rajdhani', sans-serif",
      fontSize: '0.9rem',
      outline: 'none',
    },
    sessionList: {
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
    },
    emptyState: {
      textAlign: 'center',
      padding: '64px 24px',
      color: 'rgba(224, 224, 224, 0.5)',
    },
    emptyIcon: {
      fontSize: '3rem',
      marginBottom: '16px',
      opacity: 0.4,
    },
    emptyText: {
      fontFamily: "'Rajdhani', sans-serif",
      fontSize: '1.1rem',
      lineHeight: 1.6,
      maxWidth: '420px',
      margin: '0 auto',
    },
    modalBody: {
      fontFamily: "'Rajdhani', sans-serif",
      fontSize: '1.05rem',
      color: '#e0e0e0',
      lineHeight: 1.6,
      padding: '8px 0',
    },
    modalActions: {
      display: 'flex',
      justifyContent: 'flex-end',
      gap: '12px',
      marginTop: '24px',
    },
  };

  /* ================================================================ */
  /*  Render                                                          */
  /* ================================================================ */
  return (
    <div style={styles.container}>
      {/* ---------- Header ---------- */}
      <div style={styles.header}>
        <div style={styles.headerLeft}>
          <h2 style={styles.title}>Session History</h2>
          <Badge variant="info">{sessionCount} session{sessionCount !== 1 ? 's' : ''}</Badge>
        </div>

        {sessionCount > 0 && (
          <Button
            variant="danger"
            size="small"
            onClick={() => setShowClearModal(true)}
          >
            Clear All History
          </Button>
        )}
      </div>

      {/* ---------- Filter Bar ---------- */}
      {sessionCount > 0 && (
        <div style={styles.filterBar}>
          <input
            type="text"
            placeholder="Search sessions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={styles.searchInput}
          />

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            style={styles.select}
          >
            {SESSION_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            style={styles.dateInput}
            title="From date"
          />

          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            style={styles.dateInput}
            title="To date"
          />
        </div>
      )}

      {/* ---------- Session List ---------- */}
      {filteredSessions.length > 0 ? (
        <div style={styles.sessionList}>
          {filteredSessions.map((session) => (
            <SessionCard key={session.id} session={session} />
          ))}
        </div>
      ) : (
        <Card>
          <div style={styles.emptyState}>
            <div style={styles.emptyIcon}>&#128204;</div>
            <p style={styles.emptyText}>
              {sessionCount === 0
                ? 'No sessions yet. Start using C.I.P.H.E.R. to build your history!'
                : 'No sessions match your current filters. Try adjusting your search criteria.'}
            </p>
          </div>
        </Card>
      )}

      {/* ---------- Clear Confirmation Modal ---------- */}
      {showClearModal && (
        <Modal
          title="Clear All Session History"
          onClose={() => setShowClearModal(false)}
        >
          <div style={styles.modalBody}>
            You are about to permanently delete <strong>{sessionCount}</strong> session
            {sessionCount !== 1 ? 's' : ''}. This action cannot be undone.
          </div>
          <div style={styles.modalActions}>
            <Button variant="secondary" onClick={() => setShowClearModal(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleClearAll}>
              Confirm Clear
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default SessionHistory;
