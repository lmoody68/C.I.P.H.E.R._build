// C.I.P.H.E.R. v3.0 — Helpdesk Simulator Component
// N.O.R.M.A. Pattern: inline CSS-in-JS + companion .css for animations
// Agent H1 — OJT AI Agent Module

import React, { useState, useCallback } from 'react';
import THEME from '../../utils/theme';
import { useResponsive } from '../../hooks/useResponsive';
import { handleError } from '../../utils/errorHandler';
import { showToast } from '../common/Toast';
import Button from '../common/Button';
import Card from '../common/Card';
import Badge from '../common/Badge';
import Loading from '../common/Loading';
import ConfidenceBar from '../common/ConfidenceBar';

const DIFFICULTY_LEVELS = ['beginner', 'intermediate', 'expert'];

const PRIORITY_COLORS = {
  low: THEME.colors.success,
  medium: THEME.colors.info,
  high: THEME.colors.warning,
  critical: THEME.colors.error,
};

const HelpdeskSimulator = ({ domain, domains = [], onDomainChange }) => {
  const { isMobile, isTablet } = useResponsive();

  // State
  const [ticket, setTicket] = useState(null);
  const [response, setResponse] = useState('');
  const [evaluation, setEvaluation] = useState(null);
  const [difficulty, setDifficulty] = useState('intermediate');
  const [generateLoading, setGenerateLoading] = useState(false);
  const [evalLoading, setEvalLoading] = useState(false);

  // ---- Generate Ticket ----
  const handleGenerateTicket = useCallback(async () => {
    setGenerateLoading(true);
    setTicket(null);
    setEvaluation(null);
    setResponse('');
    try {
      const res = await fetch('/api/ojt/simulate-ticket', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ domain, difficulty }),
      });
      const data = await res.json();
      setTicket(data);
      showToast('Ticket generated! Write your response below.', 'info');
    } catch (error) {
      handleError(error, 'HelpdeskSimulator.generateTicket');
    } finally {
      setGenerateLoading(false);
    }
  }, [domain, difficulty]);

  // ---- Submit Response for Evaluation ----
  const handleSubmitResponse = useCallback(async () => {
    if (!response.trim() || !ticket) return;
    setEvalLoading(true);
    try {
      const res = await fetch('/api/ojt/evaluate-ticket', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticket_id: ticket.ticket_id, response: response.trim() }),
      });
      const data = await res.json();
      setEvaluation(data);
      showToast(`Evaluation complete! Score: ${data.score}`, data.score >= 70 ? 'success' : 'warning');
    } catch (error) {
      handleError(error, 'HelpdeskSimulator.evaluateTicket');
    } finally {
      setEvalLoading(false);
    }
  }, [ticket, response]);

  // ---- Reset ----
  const handleReset = useCallback(() => {
    setTicket(null);
    setResponse('');
    setEvaluation(null);
  }, []);

  // ---- Inline Styles ----

  const containerStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  };

  const setupRowStyle = {
    display: 'flex',
    gap: '10px',
    flexWrap: 'wrap',
    alignItems: 'center',
    marginBottom: '4px',
  };

  const selectStyle = {
    padding: '10px 14px',
    background: THEME.colors.bgInput,
    border: `1px solid ${THEME.colors.border}`,
    borderRadius: THEME.borderRadius.md,
    color: THEME.colors.textPrimary,
    fontFamily: THEME.fonts.body,
    fontSize: '0.9rem',
    outline: 'none',
    cursor: 'pointer',
  };

  const difficultyToggleStyle = {
    display: 'flex',
    gap: '2px',
    background: THEME.colors.bgSecondary,
    borderRadius: THEME.borderRadius.pill,
    padding: '2px',
    border: `1px solid ${THEME.colors.border}`,
  };

  const diffBtnStyle = (isActive) => ({
    padding: '6px 14px',
    borderRadius: THEME.borderRadius.pill,
    fontFamily: THEME.fonts.mono,
    fontSize: '0.72rem',
    fontWeight: 600,
    textTransform: 'uppercase',
    background: isActive ? THEME.colors.cyanGlow : 'transparent',
    color: isActive ? THEME.colors.cyan : THEME.colors.textMuted,
    border: 'none',
    cursor: 'pointer',
    transition: `all ${THEME.transitions.fast}`,
  });

  const ticketCardStyle = {
    background: THEME.colors.bgCard,
    borderRadius: THEME.borderRadius.lg,
    padding: isMobile ? '16px' : '24px',
    border: `1px solid ${THEME.colors.border}`,
  };

  const ticketHeaderStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    flexWrap: 'wrap',
    gap: '10px',
    marginBottom: '16px',
    paddingBottom: '14px',
    borderBottom: `1px solid ${THEME.colors.border}`,
  };

  const ticketTitleStyle = {
    fontFamily: THEME.fonts.heading,
    fontSize: isMobile ? '1rem' : '1.15rem',
    color: THEME.colors.textWhite,
    margin: 0,
    letterSpacing: '0.5px',
  };

  const ticketIdStyle = {
    fontFamily: THEME.fonts.mono,
    fontSize: '0.72rem',
    color: THEME.colors.textMuted,
    letterSpacing: '1px',
  };

  const ticketMetaStyle = {
    display: 'flex',
    gap: '12px',
    flexWrap: 'wrap',
    marginBottom: '16px',
  };

  const metaItemStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontFamily: THEME.fonts.body,
    fontSize: '0.8rem',
  };

  const metaLabelStyle = {
    color: THEME.colors.textMuted,
    fontFamily: THEME.fonts.mono,
    fontSize: '0.7rem',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  };

  const ticketBodyStyle = {
    fontFamily: THEME.fonts.body,
    fontSize: '0.95rem',
    color: THEME.colors.textPrimary,
    lineHeight: 1.7,
    whiteSpace: 'pre-wrap',
  };

  const userInfoStyle = {
    display: 'flex',
    gap: '8px',
    alignItems: 'center',
    padding: '10px 14px',
    background: THEME.colors.bgTertiary,
    borderRadius: THEME.borderRadius.md,
    marginTop: '14px',
    border: `1px solid ${THEME.colors.border}`,
  };

  const responseAreaStyle = {
    width: '100%',
    minHeight: isMobile ? '120px' : '160px',
    padding: '14px 16px',
    background: THEME.colors.bgInput,
    border: `1px solid ${THEME.colors.border}`,
    borderRadius: THEME.borderRadius.md,
    color: THEME.colors.textPrimary,
    fontFamily: THEME.fonts.body,
    fontSize: '1rem',
    lineHeight: 1.6,
    outline: 'none',
    resize: 'vertical',
    boxSizing: 'border-box',
    transition: `border-color ${THEME.transitions.fast}`,
  };

  const evalCardStyle = {
    background: THEME.colors.bgCard,
    borderRadius: THEME.borderRadius.lg,
    padding: isMobile ? '16px' : '24px',
    border: `1px solid ${THEME.colors.border}`,
  };

  const scoreDisplayStyle = {
    fontFamily: THEME.fonts.heading,
    fontSize: '2.5rem',
    fontWeight: 700,
    textAlign: 'center',
    margin: '0 0 12px 0',
  };

  const feedbackTextStyle = {
    fontFamily: THEME.fonts.body,
    fontSize: '0.95rem',
    color: THEME.colors.textPrimary,
    lineHeight: 1.7,
    whiteSpace: 'pre-wrap',
  };

  const stepsListStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    marginTop: '8px',
  };

  const stepItemStyle = (isCorrect) => ({
    display: 'flex',
    alignItems: 'flex-start',
    gap: '8px',
    padding: '8px 12px',
    background: isCorrect ? 'rgba(0, 255, 136, 0.06)' : 'rgba(255, 68, 68, 0.06)',
    borderRadius: THEME.borderRadius.md,
    border: `1px solid ${isCorrect ? 'rgba(0, 255, 136, 0.2)' : 'rgba(255, 68, 68, 0.2)'}`,
  });

  const stepIconStyle = (isCorrect) => ({
    fontFamily: THEME.fonts.mono,
    fontSize: '0.85rem',
    color: isCorrect ? THEME.colors.success : THEME.colors.error,
    fontWeight: 700,
    flexShrink: 0,
    marginTop: '2px',
  });

  const stepTextStyle = {
    fontFamily: THEME.fonts.body,
    fontSize: '0.9rem',
    color: THEME.colors.textPrimary,
    lineHeight: 1.5,
  };

  const sectionTitleStyle = {
    fontFamily: THEME.fonts.heading,
    fontSize: '0.85rem',
    color: THEME.colors.cyan,
    margin: '20px 0 10px 0',
    letterSpacing: '1.5px',
    textTransform: 'uppercase',
  };

  return (
    <div className="ojt-helpdesk-simulator" style={containerStyle}>
      {/* ---- Setup Row ---- */}
      <div style={setupRowStyle}>
        <select
          className="ojt-select"
          value={domain}
          onChange={(e) => onDomainChange && onDomainChange(e.target.value)}
          style={selectStyle}
        >
          {domains.map((d, idx) => {
            const val = typeof d === 'string' ? d : d.id || d.name;
            const label = typeof d === 'string' ? d : d.name;
            return <option key={idx} value={val}>{label}</option>;
          })}
        </select>

        <div style={difficultyToggleStyle}>
          {DIFFICULTY_LEVELS.map((lvl) => (
            <button
              key={lvl}
              style={diffBtnStyle(difficulty === lvl)}
              onClick={() => setDifficulty(lvl)}
            >{lvl}</button>
          ))}
        </div>

        <Button
          onClick={handleGenerateTicket}
          loading={generateLoading}
          disabled={generateLoading}
          style={{ marginLeft: 'auto' }}
        >
          Generate Ticket
        </Button>
      </div>

      {/* ---- Loading ---- */}
      {generateLoading && <Loading message="Generating helpdesk ticket..." />}

      {/* ---- Ticket Display ---- */}
      {ticket && !generateLoading && (
        <div className="ojt-ticket-display" style={ticketCardStyle}>
          <div style={ticketHeaderStyle}>
            <div>
              <h3 style={ticketTitleStyle}>{ticket.title}</h3>
              <span style={ticketIdStyle}>#{ticket.ticket_id}</span>
            </div>
            <Badge
              variant={ticket.priority === 'critical' || ticket.priority === 'high' ? 'error' : ticket.priority === 'medium' ? 'warning' : 'info'}
              style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '1px' }}
            >
              {ticket.priority}
            </Badge>
          </div>

          <div style={ticketMetaStyle}>
            {ticket.category && (
              <div style={metaItemStyle}>
                <span style={metaLabelStyle}>Category:</span>
                <span style={{ color: THEME.colors.textPrimary }}>{ticket.category}</span>
              </div>
            )}
            {ticket.priority && (
              <div style={metaItemStyle}>
                <span style={metaLabelStyle}>Priority:</span>
                <span style={{ color: PRIORITY_COLORS[ticket.priority] || THEME.colors.textPrimary }}>
                  {ticket.priority}
                </span>
              </div>
            )}
          </div>

          <p style={ticketBodyStyle}>{ticket.description}</p>

          {ticket.user_info && (
            <div style={userInfoStyle}>
              <span style={{
                fontFamily: THEME.fonts.mono,
                fontSize: '0.7rem',
                color: THEME.colors.textMuted,
                textTransform: 'uppercase',
              }}>Submitted by:</span>
              <span style={{
                fontFamily: THEME.fonts.body,
                fontSize: '0.85rem',
                color: THEME.colors.textPrimary,
              }}>
                {typeof ticket.user_info === 'string'
                  ? ticket.user_info
                  : ticket.user_info.name || ticket.user_info.email || JSON.stringify(ticket.user_info)}
              </span>
            </div>
          )}
        </div>
      )}

      {/* ---- Response Textarea ---- */}
      {ticket && !evaluation && !generateLoading && (
        <div className="ojt-ticket-response">
          <h3 style={{
            fontFamily: THEME.fonts.heading,
            fontSize: '0.9rem',
            color: THEME.colors.cyan,
            margin: '0 0 10px 0',
            letterSpacing: '1px',
          }}>// Your Response</h3>
          <textarea
            className="ojt-textarea"
            value={response}
            onChange={(e) => setResponse(e.target.value)}
            placeholder="Write your helpdesk response to this ticket. Include troubleshooting steps, solutions, and follow-up actions..."
            style={responseAreaStyle}
            disabled={evalLoading}
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
            <Button variant="ghost" onClick={handleReset}>
              Reset
            </Button>
            <Button
              onClick={handleSubmitResponse}
              loading={evalLoading}
              disabled={!response.trim() || evalLoading}
            >
              Submit for Evaluation
            </Button>
          </div>
        </div>
      )}

      {/* ---- Evaluation Loading ---- */}
      {evalLoading && <Loading message="Evaluating your response..." />}

      {/* ---- Evaluation Results ---- */}
      {evaluation && (
        <div className="ojt-ticket-evaluation" style={evalCardStyle}>
          <h3 style={{
            fontFamily: THEME.fonts.heading,
            fontSize: '1rem',
            color: THEME.colors.cyan,
            margin: '0 0 16px 0',
            letterSpacing: '1px',
          }}>// Evaluation Results</h3>

          {/* Score */}
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            marginBottom: '20px',
          }}>
            <p style={{
              ...scoreDisplayStyle,
              color: evaluation.score >= 80
                ? THEME.colors.success
                : evaluation.score >= 60
                  ? THEME.colors.warning
                  : THEME.colors.error,
            }}>
              {evaluation.score}<span style={{ fontSize: '1rem', color: THEME.colors.textMuted }}>/100</span>
            </p>
            <ConfidenceBar
              value={evaluation.score}
              label="Response Quality"
            />
          </div>

          {/* Feedback */}
          {evaluation.feedback && (
            <div>
              <h4 style={sectionTitleStyle}>Feedback</h4>
              <p style={feedbackTextStyle}>{evaluation.feedback}</p>
            </div>
          )}

          {/* Correct Steps */}
          {evaluation.correct_steps && evaluation.correct_steps.length > 0 && (
            <div>
              <h4 style={sectionTitleStyle}>Correct Steps</h4>
              <div style={stepsListStyle}>
                {evaluation.correct_steps.map((step, idx) => (
                  <div key={idx} style={stepItemStyle(true)}>
                    <span style={stepIconStyle(true)}>{'\u2713'}</span>
                    <span style={stepTextStyle}>{step}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Missed Steps */}
          {evaluation.missed_steps && evaluation.missed_steps.length > 0 && (
            <div>
              <h4 style={sectionTitleStyle}>Missed Steps</h4>
              <div style={stepsListStyle}>
                {evaluation.missed_steps.map((step, idx) => (
                  <div key={idx} style={stepItemStyle(false)}>
                    <span style={stepIconStyle(false)}>{'\u2717'}</span>
                    <span style={stepTextStyle}>{step}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div style={{ display: 'flex', gap: '10px', marginTop: '24px', justifyContent: 'center' }}>
            <Button variant="secondary" onClick={handleReset}>
              New Ticket
            </Button>
            <Button onClick={handleGenerateTicket}>
              Try Again
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default HelpdeskSimulator;
