// C.I.P.H.E.R. v3.0 — InterviewSession Component
// N.O.R.M.A. Pattern: inline CSS-in-JS + companion .css for animations
// Agent C3 — Mock Interview Module

import React, { useState, useCallback, useEffect, useRef } from 'react';
import THEME from '../../utils/theme';
import { useResponsive } from '../../hooks/useResponsive';
import { validateInterviewAnswer } from '../../utils/validation';
import { showToast } from '../common/Toast';
import Button from '../common/Button';
import Badge from '../common/Badge';
import ProgressBar from '../common/ProgressBar';
import Loading from '../common/Loading';

const InterviewSession = ({ question, questionIndex, totalQuestions, onAnswer, loading }) => {
  const { isMobile, isTablet } = useResponsive();
  const textareaRef = useRef(null);

  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [timerActive, setTimerActive] = useState(true);
  const timerRef = useRef(null);

  // Reset answer and feedback when question changes
  useEffect(() => {
    setAnswer('');
    setFeedback(null);
    setElapsedTime(0);
    setTimerActive(true);
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [questionIndex]);

  // Elapsed timer
  useEffect(() => {
    if (timerActive) {
      timerRef.current = setInterval(() => {
        setElapsedTime(prev => prev + 1);
      }, 1000);
    }
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [timerActive]);

  // Format seconds to mm:ss
  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  // Submit answer handler
  const handleSubmit = useCallback(async () => {
    const validation = validateInterviewAnswer(answer);
    if (!validation.valid) {
      showToast(validation.error, 'warning');
      return;
    }

    setTimerActive(false);
    const response = await onAnswer(answer.trim());

    if (response) {
      setFeedback({
        score: response.score,
        feedbackText: response.feedback,
        isComplete: response.is_complete,
      });
    }
  }, [answer, onAnswer]);

  // Next question handler (after feedback)
  const handleNext = useCallback(() => {
    setFeedback(null);
    setAnswer('');
  }, []);

  // Keyboard shortcut: Ctrl+Enter to submit
  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && !feedback && !loading) {
      e.preventDefault();
      handleSubmit();
    }
  }, [handleSubmit, feedback, loading]);

  // ---- Score color helper ----
  const getScoreColor = (score) => {
    if (score >= 80) return THEME.colors.success;
    if (score >= 60) return THEME.colors.cyan;
    if (score >= 40) return THEME.colors.warning;
    return THEME.colors.error;
  };

  // ---- Inline Styles (N.O.R.M.A.) ----

  const progressSectionStyle = {
    marginBottom: isMobile ? '16px' : '24px',
  };

  const progressHeaderStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '10px',
  };

  const progressLabelStyle = {
    fontFamily: THEME.fonts.body,
    fontSize: '0.9rem',
    color: THEME.colors.textSecondary,
    fontWeight: 600,
  };

  const timerStyle = {
    fontFamily: THEME.fonts.mono,
    fontSize: '0.9rem',
    color: elapsedTime > 120
      ? THEME.colors.warning
      : THEME.colors.textMuted,
    letterSpacing: '1px',
    padding: '4px 12px',
    background: THEME.colors.bgSecondary,
    borderRadius: THEME.borderRadius.md,
    border: `1px solid ${THEME.colors.border}`,
    transition: `color ${THEME.transitions.normal}`,
  };

  const questionCardStyle = {
    padding: isMobile ? '20px 16px' : '28px 24px',
    background: `linear-gradient(135deg, ${THEME.colors.bgCard} 0%, ${THEME.colors.bgSecondary} 100%)`,
    border: `1px solid ${THEME.colors.border}`,
    borderRadius: THEME.borderRadius.lg,
    marginBottom: isMobile ? '16px' : '24px',
    position: 'relative',
    boxShadow: THEME.shadows.card,
  };

  const questionHeaderStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '16px',
  };

  const questionNumberStyle = {
    fontFamily: THEME.fonts.mono,
    fontSize: '0.75rem',
    fontWeight: 700,
    color: THEME.colors.bgPrimary,
    background: THEME.colors.cyan,
    padding: '4px 10px',
    borderRadius: THEME.borderRadius.pill,
    letterSpacing: '1px',
    whiteSpace: 'nowrap',
  };

  const questionLabelStyle = {
    fontFamily: THEME.fonts.heading,
    fontSize: isMobile ? '0.8rem' : '0.85rem',
    color: THEME.colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: '1px',
  };

  const questionTextStyle = {
    fontFamily: THEME.fonts.body,
    fontSize: isMobile ? '1.05rem' : '1.2rem',
    fontWeight: 600,
    color: THEME.colors.textPrimary,
    lineHeight: 1.6,
    margin: 0,
  };

  const answerSectionStyle = {
    marginBottom: isMobile ? '16px' : '24px',
  };

  const textareaWrapperStyle = {
    position: 'relative',
  };

  const textareaStyle = {
    width: '100%',
    minHeight: isMobile ? '120px' : '160px',
    padding: '16px',
    background: THEME.colors.bgInput,
    border: `1px solid ${THEME.colors.border}`,
    borderRadius: THEME.borderRadius.md,
    color: THEME.colors.textPrimary,
    fontFamily: THEME.fonts.body,
    fontSize: '1rem',
    lineHeight: 1.6,
    resize: 'vertical',
    outline: 'none',
    transition: `border-color ${THEME.transitions.fast}`,
    boxSizing: 'border-box',
  };

  const charCountStyle = {
    position: 'absolute',
    bottom: '10px',
    right: '14px',
    fontFamily: THEME.fonts.mono,
    fontSize: '0.7rem',
    color: answer.trim().length < 10 ? THEME.colors.warning : THEME.colors.textMuted,
    letterSpacing: '0.5px',
    pointerEvents: 'none',
  };

  const submitRowStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '12px',
    flexWrap: 'wrap',
  };

  const hintStyle = {
    fontFamily: THEME.fonts.mono,
    fontSize: '0.75rem',
    color: THEME.colors.textMuted,
    letterSpacing: '0.5px',
  };

  const feedbackCardStyle = {
    padding: isMobile ? '20px 16px' : '24px',
    background: THEME.colors.bgSecondary,
    border: `1px solid ${THEME.colors.border}`,
    borderRadius: THEME.borderRadius.lg,
    marginTop: '20px',
    boxShadow: THEME.shadows.card,
  };

  const feedbackHeaderStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '16px',
    flexWrap: 'wrap',
    gap: '12px',
  };

  const feedbackTitleStyle = {
    fontFamily: THEME.fonts.heading,
    fontSize: '1rem',
    fontWeight: 700,
    color: THEME.colors.textPrimary,
    letterSpacing: '1px',
  };

  const feedbackScoreStyle = (score) => ({
    fontFamily: THEME.fonts.mono,
    fontSize: '1.2rem',
    fontWeight: 700,
    color: getScoreColor(score),
    letterSpacing: '1px',
  });

  const feedbackTextStyle = {
    fontFamily: THEME.fonts.body,
    fontSize: '0.95rem',
    color: THEME.colors.textSecondary,
    lineHeight: 1.7,
    margin: '0 0 20px 0',
  };

  const feedbackActionsStyle = {
    display: 'flex',
    justifyContent: 'flex-end',
  };

  return (
    <div className="interview-session-wrapper">
      {/* ---- Progress Section ---- */}
      <div style={progressSectionStyle}>
        <div style={progressHeaderStyle}>
          <span style={progressLabelStyle}>
            Question {questionIndex + 1} of {totalQuestions}
          </span>
          <span className="interview-timer" style={timerStyle}>
            {formatTime(elapsedTime)}
          </span>
        </div>
        <ProgressBar
          value={questionIndex + 1}
          max={totalQuestions}
          label={`Progress`}
          color={THEME.colors.cyan}
          height={6}
        />
      </div>

      {/* ---- Question Card ---- */}
      <div className="interview-question-card" style={questionCardStyle}>
        <div style={questionHeaderStyle}>
          <span style={questionNumberStyle}>
            Q{questionIndex + 1}
          </span>
          <span style={questionLabelStyle}>Technical Question</span>
        </div>
        <p style={questionTextStyle}>{question}</p>
      </div>

      {/* ---- Answer Section (hidden when feedback is showing) ---- */}
      {!feedback && (
        <div style={answerSectionStyle}>
          <div style={textareaWrapperStyle}>
            <textarea
              ref={textareaRef}
              className="interview-textarea"
              style={textareaStyle}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type your answer here... Be thorough and specific."
              disabled={loading}
            />
            <span style={charCountStyle}>
              {answer.trim().length} chars {answer.trim().length < 10 ? '(min 10)' : ''}
            </span>
          </div>

          <div style={{ marginTop: '14px', ...submitRowStyle }}>
            <span style={hintStyle}>Ctrl+Enter to submit</span>
            <Button
              variant="primary"
              onClick={handleSubmit}
              disabled={loading || answer.trim().length < 10}
              loading={loading}
              style={{
                padding: '10px 28px',
                fontWeight: 700,
                letterSpacing: '1px',
              }}
            >
              Submit Answer
            </Button>
          </div>
        </div>
      )}

      {/* ---- Loading State ---- */}
      {loading && !feedback && (
        <Loading message="Evaluating your answer..." size={32} />
      )}

      {/* ---- Feedback Card ---- */}
      {feedback && (
        <div className="interview-feedback-card" style={feedbackCardStyle}>
          <div style={feedbackHeaderStyle}>
            <span style={feedbackTitleStyle}>Answer Feedback</span>
            <span style={feedbackScoreStyle(feedback.score)}>
              {feedback.score}/100
            </span>
          </div>

          {/* Score badge */}
          <div style={{ marginBottom: '16px' }}>
            <Badge variant={
              feedback.score >= 80 ? 'success' :
              feedback.score >= 60 ? 'info' :
              feedback.score >= 40 ? 'warning' : 'error'
            }>
              {feedback.score >= 80 ? 'Excellent' :
               feedback.score >= 60 ? 'Good' :
               feedback.score >= 40 ? 'Needs Improvement' : 'Needs More Detail'}
            </Badge>
          </div>

          <p style={feedbackTextStyle}>{feedback.feedbackText}</p>

          <div style={feedbackActionsStyle}>
            {!feedback.isComplete ? (
              <Button
                variant="primary"
                onClick={handleNext}
                style={{
                  padding: '10px 28px',
                  fontWeight: 700,
                  letterSpacing: '1px',
                }}
              >
                Next Question
              </Button>
            ) : (
              <div style={{
                fontFamily: THEME.fonts.mono,
                fontSize: '0.85rem',
                color: THEME.colors.success,
                letterSpacing: '1px',
              }}>
                Interview complete. Calculating results...
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default InterviewSession;
