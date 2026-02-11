// C.I.P.H.E.R. v3.0 — Help Desk Simulator (Main Container)
// N.O.R.M.A. pattern: inline CSS-in-JS + companion .css file

import React, { useState, useCallback } from 'react';
import THEME from '../../utils/theme';
import { useApp } from '../../contexts/AppContext';
import { useSession } from '../../contexts/SessionContext';
import { useResponsive } from '../../hooks/useResponsive';
import { URGENCY_LEVELS } from '../../utils/constants';
import Loading from '../common/Loading';
import Card from '../common/Card';
import Button from '../common/Button';
import ProgressBar from '../common/ProgressBar';
import TicketQueue from './TicketQueue';
import TicketDetail from './TicketDetail';
import DocumentationWriter from './DocumentationWriter';
import './HelpDesk.css';

const PHASES = {
  SETUP: 'SETUP',
  ACTIVE: 'ACTIVE',
  EVALUATED: 'EVALUATED',
  DOCUMENTATION: 'DOCUMENTATION',
};

const DOMAINS = [
  'Hardware Support',
  'Software Installation',
  'Network Connectivity',
  'Account & Access',
  'Email & Communication',
  'Printer & Peripherals',
  'Security Incidents',
  'VPN & Remote Access',
];

const DIFFICULTIES = [
  { id: 'beginner', label: 'Tier 1 — Basic', description: 'Password resets, simple how-tos' },
  { id: 'intermediate', label: 'Tier 2 — Intermediate', description: 'Software config, network issues' },
  { id: 'advanced', label: 'Tier 3 — Advanced', description: 'Escalations, system failures' },
];

const HelpDeskSimulator = () => {
  const { darkMode } = useApp();
  const { addSession } = useSession();
  const { isMobile, isTablet } = useResponsive();

  // Core state
  const [phase, setPhase] = useState(PHASES.SETUP);
  const [domain, setDomain] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [ticketId, setTicketId] = useState(null);
  const [ticket, setTicket] = useState(null);
  const [evaluation, setEvaluation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Queue state — holds all generated tickets for this session
  const [ticketQueue, setTicketQueue] = useState([]);
  const [selectedTicketId, setSelectedTicketId] = useState(null);

  // Generate a new ticket via API
  const handleGenerateTicket = useCallback(async () => {
    if (!domain || !difficulty) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/ojt/simulate-ticket', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ domain, difficulty }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || `Server error: ${res.status}`);
      }

      const data = await res.json();

      const newTicket = {
        ...data,
        ticket_id: data.ticket_id,
        created_at: new Date().toISOString(),
        domain,
        difficulty,
      };

      setTicket(newTicket);
      setTicketId(data.ticket_id);
      setTicketQueue(prev => [newTicket, ...prev]);
      setSelectedTicketId(data.ticket_id);
      setEvaluation(null);
      setPhase(PHASES.ACTIVE);
    } catch (err) {
      setError(err.message || 'Failed to generate ticket.');
    } finally {
      setLoading(false);
    }
  }, [domain, difficulty]);

  // Submit response for evaluation
  const handleSubmitResponse = useCallback(async (response) => {
    if (!ticketId) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/ojt/evaluate-ticket', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticket_id: ticketId, response }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || `Server error: ${res.status}`);
      }

      const evalData = await res.json();
      setEvaluation(evalData);
      setPhase(PHASES.EVALUATED);

      // Save completed ticket to session history
      addSession({
        type: 'help-desk',
        title: `Help Desk: ${ticket?.title || domain}`,
        summary: `${domain} (${difficulty}) — Score: ${evalData.score}/100`,
        data: {
          ticket,
          response,
          evaluation: evalData,
          domain,
          difficulty,
        },
      });
    } catch (err) {
      setError(err.message || 'Failed to evaluate response.');
    } finally {
      setLoading(false);
    }
  }, [ticketId, ticket, domain, difficulty, addSession]);

  // Select a ticket from the queue
  const handleSelectTicket = useCallback((id) => {
    const found = ticketQueue.find(t => t.ticket_id === id);
    if (found) {
      setTicket(found);
      setTicketId(found.ticket_id);
      setSelectedTicketId(id);
    }
  }, [ticketQueue]);

  // Start a new round
  const handleNewTicket = useCallback(() => {
    setPhase(PHASES.SETUP);
    setTicket(null);
    setTicketId(null);
    setEvaluation(null);
    setError(null);
    setSelectedTicketId(null);
  }, []);

  // Move to documentation writing mode
  const handleWriteDocumentation = useCallback(() => {
    setPhase(PHASES.DOCUMENTATION);
  }, []);

  // Return from documentation to evaluated view
  const handleDocumentationBack = useCallback(() => {
    setPhase(PHASES.EVALUATED);
  }, []);

  // Derive score color
  const getScoreColor = (score) => {
    if (score >= 80) return THEME.colors.success;
    if (score >= 60) return THEME.colors.warning;
    return THEME.colors.error;
  };

  // -- Inline styles (N.O.R.M.A. pattern) --
  const styles = {
    container: {
      minHeight: '100vh',
      background: THEME.colors.bgPrimary,
      padding: isMobile ? THEME.spacing.lg : THEME.spacing.xxxl,
      fontFamily: THEME.fonts.body,
      color: THEME.colors.textPrimary,
    },
    header: {
      marginBottom: THEME.spacing.xxl,
      textAlign: 'center',
    },
    title: {
      fontFamily: THEME.fonts.heading,
      fontSize: isMobile ? THEME.fontSizes.xxl : THEME.fontSizes.title,
      color: THEME.colors.textWhite,
      margin: 0,
      letterSpacing: '2px',
    },
    titleAccent: {
      color: THEME.colors.cyan,
    },
    subtitle: {
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.lg,
      color: THEME.colors.textSecondary,
      marginTop: THEME.spacing.sm,
    },
    setupContainer: {
      maxWidth: '700px',
      margin: '0 auto',
    },
    sectionLabel: {
      fontFamily: THEME.fonts.heading,
      fontSize: THEME.fontSizes.sm,
      color: THEME.colors.cyan,
      letterSpacing: '1.5px',
      textTransform: 'uppercase',
      marginBottom: THEME.spacing.md,
    },
    domainGrid: {
      display: 'grid',
      gridTemplateColumns: isMobile ? '1fr' : 'repeat(2, 1fr)',
      gap: THEME.spacing.md,
      marginBottom: THEME.spacing.xxl,
    },
    domainCard: {
      padding: THEME.spacing.lg,
      background: THEME.colors.bgCard,
      border: `1px solid ${THEME.colors.border}`,
      borderRadius: THEME.borderRadius.md,
      cursor: 'pointer',
      transition: THEME.transitions.fast,
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.base,
      color: THEME.colors.textPrimary,
      textAlign: 'center',
    },
    domainCardSelected: {
      borderColor: THEME.colors.cyan,
      background: THEME.colors.bgCardHover,
      boxShadow: THEME.shadows.cardHover,
      color: THEME.colors.cyan,
    },
    difficultyList: {
      display: 'flex',
      flexDirection: 'column',
      gap: THEME.spacing.md,
      marginBottom: THEME.spacing.xxl,
    },
    difficultyCard: {
      padding: THEME.spacing.lg,
      background: THEME.colors.bgCard,
      border: `1px solid ${THEME.colors.border}`,
      borderRadius: THEME.borderRadius.md,
      cursor: 'pointer',
      transition: THEME.transitions.fast,
    },
    difficultyCardSelected: {
      borderColor: THEME.colors.cyan,
      background: THEME.colors.bgCardHover,
      boxShadow: THEME.shadows.cardHover,
    },
    difficultyLabel: {
      fontFamily: THEME.fonts.heading,
      fontSize: THEME.fontSizes.base,
      color: THEME.colors.textWhite,
      marginBottom: THEME.spacing.xs,
    },
    difficultyDesc: {
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.sm,
      color: THEME.colors.textSecondary,
      margin: 0,
    },
    generateBtn: {
      width: '100%',
      padding: '14px 24px',
      fontSize: THEME.fontSizes.lg,
      fontFamily: THEME.fonts.heading,
      letterSpacing: '1px',
    },
    activeLayout: {
      display: isMobile ? 'block' : 'flex',
      gap: THEME.spacing.xxl,
      alignItems: 'flex-start',
    },
    queuePanel: {
      flex: isMobile ? 'unset' : '0 0 320px',
      width: isMobile ? '100%' : '320px',
      marginBottom: isMobile ? THEME.spacing.xxl : 0,
    },
    detailPanel: {
      flex: 1,
      minWidth: 0,
    },
    evaluationContainer: {
      maxWidth: '800px',
      margin: '0 auto',
    },
    scoreHeader: {
      textAlign: 'center',
      padding: THEME.spacing.xxxl,
      background: THEME.colors.bgCard,
      borderRadius: THEME.borderRadius.lg,
      border: `1px solid ${THEME.colors.border}`,
      marginBottom: THEME.spacing.xxl,
    },
    scoreValue: {
      fontFamily: THEME.fonts.heading,
      fontSize: '4rem',
      margin: 0,
      letterSpacing: '2px',
    },
    scoreLabel: {
      fontFamily: THEME.fonts.mono,
      fontSize: THEME.fontSizes.sm,
      color: THEME.colors.textSecondary,
      textTransform: 'uppercase',
      letterSpacing: '2px',
      marginTop: THEME.spacing.sm,
    },
    feedbackSection: {
      background: THEME.colors.bgCard,
      borderRadius: THEME.borderRadius.lg,
      border: `1px solid ${THEME.colors.border}`,
      padding: THEME.spacing.xxl,
      marginBottom: THEME.spacing.xxl,
    },
    feedbackTitle: {
      fontFamily: THEME.fonts.heading,
      fontSize: THEME.fontSizes.lg,
      color: THEME.colors.cyan,
      marginBottom: THEME.spacing.lg,
      letterSpacing: '1px',
    },
    feedbackText: {
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.base,
      color: THEME.colors.textPrimary,
      lineHeight: 1.7,
      whiteSpace: 'pre-wrap',
    },
    stepsList: {
      listStyle: 'none',
      padding: 0,
      margin: 0,
    },
    stepItem: {
      padding: `${THEME.spacing.sm} ${THEME.spacing.md}`,
      marginBottom: THEME.spacing.sm,
      borderRadius: THEME.borderRadius.sm,
      fontFamily: THEME.fonts.mono,
      fontSize: THEME.fontSizes.sm,
      display: 'flex',
      alignItems: 'center',
      gap: THEME.spacing.sm,
    },
    correctStep: {
      background: 'rgba(0, 255, 136, 0.08)',
      color: THEME.colors.success,
      border: `1px solid rgba(0, 255, 136, 0.2)`,
    },
    missedStep: {
      background: 'rgba(255, 68, 68, 0.08)',
      color: THEME.colors.error,
      border: `1px solid rgba(255, 68, 68, 0.2)`,
    },
    stepsColumns: {
      display: isMobile ? 'block' : 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: THEME.spacing.xxl,
    },
    actionsRow: {
      display: 'flex',
      gap: THEME.spacing.lg,
      justifyContent: 'center',
      flexWrap: 'wrap',
    },
    errorBanner: {
      background: 'rgba(255, 68, 68, 0.1)',
      border: `1px solid ${THEME.colors.error}`,
      borderRadius: THEME.borderRadius.md,
      padding: THEME.spacing.lg,
      marginBottom: THEME.spacing.lg,
      color: THEME.colors.error,
      fontFamily: THEME.fonts.mono,
      fontSize: THEME.fontSizes.sm,
    },
  };

  // ==========================================
  // RENDER: SETUP PHASE
  // ==========================================
  const renderSetup = () => (
    <div style={styles.setupContainer} className="helpdesk-setup">
      {/* Domain Selection */}
      <div style={styles.sectionLabel}>Select Domain</div>
      <div style={styles.domainGrid} className="helpdesk-setup__domains">
        {DOMAINS.map((d) => (
          <div
            key={d}
            style={{
              ...styles.domainCard,
              ...(domain === d ? styles.domainCardSelected : {}),
            }}
            className="helpdesk-domain-card"
            onClick={() => setDomain(d)}
          >
            {d}
          </div>
        ))}
      </div>

      {/* Difficulty Selection */}
      <div style={styles.sectionLabel}>Select Difficulty</div>
      <div style={styles.difficultyList}>
        {DIFFICULTIES.map((d) => (
          <div
            key={d.id}
            style={{
              ...styles.difficultyCard,
              ...(difficulty === d.id ? styles.difficultyCardSelected : {}),
            }}
            className="helpdesk-difficulty-card"
            onClick={() => setDifficulty(d.id)}
          >
            <div style={{
              ...styles.difficultyLabel,
              color: difficulty === d.id ? THEME.colors.cyan : THEME.colors.textWhite,
            }}>
              {d.label}
            </div>
            <p style={styles.difficultyDesc}>{d.description}</p>
          </div>
        ))}
      </div>

      {/* Generate Button */}
      <Button
        variant="primary"
        onClick={handleGenerateTicket}
        disabled={!domain || !difficulty || loading}
        loading={loading}
        style={styles.generateBtn}
      >
        Generate Ticket
      </Button>
    </div>
  );

  // ==========================================
  // RENDER: ACTIVE PHASE
  // ==========================================
  const renderActive = () => (
    <div style={styles.activeLayout} className="helpdesk-active">
      {/* Queue Panel */}
      <div style={styles.queuePanel}>
        <TicketQueue
          tickets={ticketQueue}
          onSelect={handleSelectTicket}
          selectedId={selectedTicketId}
        />
        <div style={{ marginTop: THEME.spacing.lg }}>
          <Button
            variant="secondary"
            onClick={handleGenerateTicket}
            loading={loading}
            style={{ width: '100%' }}
          >
            + Generate Another
          </Button>
        </div>
      </div>

      {/* Detail Panel */}
      <div style={styles.detailPanel}>
        {ticket ? (
          <TicketDetail
            ticket={ticket}
            onSubmitResponse={handleSubmitResponse}
            loading={loading}
          />
        ) : (
          <Card>
            <p style={{ color: THEME.colors.textMuted, textAlign: 'center', padding: THEME.spacing.xxxl }}>
              Select a ticket from the queue to view details.
            </p>
          </Card>
        )}
      </div>
    </div>
  );

  // ==========================================
  // RENDER: EVALUATED PHASE
  // ==========================================
  const renderEvaluated = () => {
    if (!evaluation) return null;

    const scoreColor = getScoreColor(evaluation.score);

    return (
      <div style={styles.evaluationContainer} className="helpdesk-evaluation">
        {/* Score Display */}
        <div style={styles.scoreHeader} className="helpdesk-evaluation__score">
          <div style={{ ...styles.scoreValue, color: scoreColor }}>
            {evaluation.score}
          </div>
          <div style={styles.scoreLabel}>Resolution Score</div>
          <div style={{ marginTop: THEME.spacing.lg, maxWidth: '400px', margin: `${THEME.spacing.lg} auto 0` }}>
            <ProgressBar
              value={evaluation.score}
              max={100}
              color={scoreColor}
              height={10}
            />
          </div>
        </div>

        {/* Feedback */}
        {evaluation.feedback && (
          <div style={styles.feedbackSection}>
            <div style={styles.feedbackTitle}>Feedback</div>
            <div style={styles.feedbackText}>{evaluation.feedback}</div>
          </div>
        )}

        {/* Steps Breakdown */}
        <div style={styles.stepsColumns}>
          {/* Correct Steps */}
          {evaluation.correct_steps && evaluation.correct_steps.length > 0 && (
            <div style={styles.feedbackSection}>
              <div style={{ ...styles.feedbackTitle, color: THEME.colors.success }}>
                Correct Steps
              </div>
              <ul style={styles.stepsList}>
                {evaluation.correct_steps.map((step, i) => (
                  <li key={i} style={{ ...styles.stepItem, ...styles.correctStep }}>
                    <span>[+]</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Missed Steps */}
          {evaluation.missed_steps && evaluation.missed_steps.length > 0 && (
            <div style={styles.feedbackSection}>
              <div style={{ ...styles.feedbackTitle, color: THEME.colors.error }}>
                Missed Steps
              </div>
              <ul style={styles.stepsList}>
                {evaluation.missed_steps.map((step, i) => (
                  <li key={i} style={{ ...styles.stepItem, ...styles.missedStep }}>
                    <span>[!]</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Actions */}
        <div style={styles.actionsRow}>
          <Button variant="primary" onClick={handleNewTicket}>
            New Ticket
          </Button>
          <Button variant="secondary" onClick={handleWriteDocumentation}>
            Write Documentation
          </Button>
        </div>
      </div>
    );
  };

  // ==========================================
  // RENDER: DOCUMENTATION PHASE
  // ==========================================
  const renderDocumentation = () => (
    <DocumentationWriter
      ticket={ticket}
      evaluation={evaluation}
      onBack={handleDocumentationBack}
    />
  );

  // ==========================================
  // MAIN RENDER
  // ==========================================
  return (
    <div style={styles.container} className="helpdesk-simulator">
      {/* Header */}
      <div style={styles.header}>
        <h1 style={styles.title}>
          <span style={styles.titleAccent}>Help Desk</span> Simulator
        </h1>
        <p style={styles.subtitle}>
          Practice real-world IT support ticket resolution
        </p>
      </div>

      {/* Error Banner */}
      {error && (
        <div style={styles.errorBanner} className="helpdesk-error">
          [ERROR] {error}
        </div>
      )}

      {/* Phase-Based Content */}
      {loading && phase === PHASES.SETUP && (
        <div style={{ display: 'flex', justifyContent: 'center', padding: THEME.spacing.xxxl }}>
          <Loading message="Generating support ticket..." />
        </div>
      )}

      {phase === PHASES.SETUP && !loading && renderSetup()}
      {phase === PHASES.ACTIVE && renderActive()}
      {phase === PHASES.EVALUATED && renderEvaluated()}
      {phase === PHASES.DOCUMENTATION && renderDocumentation()}
    </div>
  );
};

export default HelpDeskSimulator;
