// C.I.P.H.E.R. v3.0 — MockInterview Main Container
// N.O.R.M.A. Pattern: inline CSS-in-JS + companion .css for animations
// Agent C3 — Mock Interview Module

import React, { useState, useCallback } from 'react';
import THEME from '../../utils/theme';
import { useApp } from '../../contexts/AppContext';
import { useSession } from '../../contexts/SessionContext';
import { useResponsive } from '../../hooks/useResponsive';
import { startInterview, answerInterview, gradeInterview } from '../../services/api';
import { handleError } from '../../utils/errorHandler';
import { showToast } from '../common/Toast';
import Loading from '../common/Loading';
import DomainSelector from './DomainSelector';
import InterviewSession from './InterviewSession';
import GradeResults from './GradeResults';
import './MockInterview.css';

// Phase state machine
const PHASES = {
  SETUP: 'SETUP',
  INTERVIEW: 'INTERVIEW',
  RESULTS: 'RESULTS',
};

const MockInterview = () => {
  const { navigateTo } = useApp();
  const { addSession } = useSession();
  const { isMobile, isTablet } = useResponsive();

  // Phase state machine
  const [phase, setPhase] = useState(PHASES.SETUP);

  // Interview session state
  const [sessionId, setSessionId] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedDomain, setSelectedDomain] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState('');

  // ---- Start Interview ----
  const handleStart = useCallback(async ({ domain, difficulty, num_questions }) => {
    setLoading(true);
    try {
      const response = await startInterview(domain, difficulty, num_questions);
      setSessionId(response.session_id);
      setCurrentQuestion(response.first_question);
      setTotalQuestions(response.total_questions);
      setQuestionIndex(0);
      setAnswers([]);
      setResults(null);
      setSelectedDomain(domain);
      setSelectedDifficulty(difficulty);
      setPhase(PHASES.INTERVIEW);
      showToast(`Interview started: ${domain} (${difficulty})`, 'info');
    } catch (error) {
      handleError(error, 'MockInterview.handleStart');
    } finally {
      setLoading(false);
    }
  }, []);

  // ---- Submit Answer ----
  const handleAnswer = useCallback(async (answerText) => {
    setLoading(true);
    try {
      const response = await answerInterview(sessionId, questionIndex, answerText);

      // Store the answer with feedback
      const answerRecord = {
        questionIndex,
        question: currentQuestion,
        answer: answerText,
        score: response.score,
        feedback: response.feedback,
      };
      setAnswers(prev => [...prev, answerRecord]);

      if (response.is_complete) {
        // Interview is complete — fetch final grade
        try {
          const gradeResponse = await gradeInterview(sessionId);
          setResults(gradeResponse);

          // Save to session history
          addSession({
            type: 'mock-interview',
            title: `Mock Interview: ${selectedDomain}`,
            domain: selectedDomain,
            difficulty: selectedDifficulty,
            totalQuestions,
            overallScore: gradeResponse.overall_score,
            letterGrade: gradeResponse.letter_grade,
            summary: gradeResponse.summary,
          });

          setPhase(PHASES.RESULTS);
          showToast('Interview complete! Reviewing your results...', 'success');
        } catch (gradeError) {
          handleError(gradeError, 'MockInterview.gradeInterview');
        }
      } else {
        // Move to next question
        setCurrentQuestion(response.next_question);
        setQuestionIndex(prev => prev + 1);
      }

      return response;
    } catch (error) {
      handleError(error, 'MockInterview.handleAnswer');
      return null;
    } finally {
      setLoading(false);
    }
  }, [sessionId, questionIndex, currentQuestion, selectedDomain, selectedDifficulty, totalQuestions, addSession]);

  // ---- Reset to Setup ----
  const handleReset = useCallback(() => {
    setPhase(PHASES.SETUP);
    setSessionId(null);
    setCurrentQuestion(null);
    setQuestionIndex(0);
    setTotalQuestions(0);
    setAnswers([]);
    setResults(null);
    setSelectedDomain('');
    setSelectedDifficulty('');
  }, []);

  // ---- Try Again (same domain) ----
  const handleTryAgain = useCallback(() => {
    setPhase(PHASES.SETUP);
    setSessionId(null);
    setCurrentQuestion(null);
    setQuestionIndex(0);
    setTotalQuestions(0);
    setAnswers([]);
    setResults(null);
  }, []);

  // ---- Inline Styles (N.O.R.M.A.) ----

  const containerStyle = {
    width: '100%',
    maxWidth: '1100px',
    margin: '0 auto',
    padding: isMobile ? '16px' : isTablet ? '24px' : '32px',
    boxSizing: 'border-box',
    minHeight: '100%',
  };

  const headerStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: isMobile ? '20px' : '32px',
  };

  const titleStyle = {
    fontFamily: THEME.fonts.heading,
    fontSize: isMobile ? '1.25rem' : '1.5rem',
    fontWeight: 700,
    color: THEME.colors.cyan,
    margin: 0,
    letterSpacing: '2px',
  };

  const subtitleStyle = {
    fontFamily: THEME.fonts.body,
    fontSize: isMobile ? '0.85rem' : '0.95rem',
    color: THEME.colors.textSecondary,
    margin: '4px 0 0 0',
  };

  const phaseIndicatorStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '24px',
  };

  const phaseStepStyle = (isActive, isComplete) => ({
    padding: '4px 14px',
    borderRadius: THEME.borderRadius.pill,
    fontFamily: THEME.fonts.mono,
    fontSize: '0.75rem',
    fontWeight: 600,
    letterSpacing: '1px',
    textTransform: 'uppercase',
    background: isActive
      ? THEME.colors.cyanGlow
      : isComplete
        ? 'rgba(0, 255, 136, 0.12)'
        : 'rgba(255, 255, 255, 0.04)',
    color: isActive
      ? THEME.colors.cyan
      : isComplete
        ? THEME.colors.success
        : THEME.colors.textMuted,
    border: `1px solid ${
      isActive
        ? THEME.colors.cyan
        : isComplete
          ? 'rgba(0, 255, 136, 0.3)'
          : THEME.colors.border
    }`,
    transition: `all ${THEME.transitions.normal}`,
  });

  const phaseConnectorStyle = {
    width: '24px',
    height: '1px',
    background: THEME.colors.border,
  };

  // Phase resolution
  const phaseOrder = [PHASES.SETUP, PHASES.INTERVIEW, PHASES.RESULTS];
  const currentPhaseIdx = phaseOrder.indexOf(phase);

  return (
    <div className="mock-interview-container" style={containerStyle}>
      {/* ---- Header ---- */}
      <div style={headerStyle}>
        <div>
          <h1 style={titleStyle}>// Mock Interview</h1>
          <p style={subtitleStyle}>
            AI-powered technical interview simulator across 9 IT domains
          </p>
        </div>
      </div>

      {/* ---- Phase Indicator ---- */}
      <div className="mock-interview-phase-indicator" style={phaseIndicatorStyle}>
        {phaseOrder.map((p, idx) => (
          <React.Fragment key={p}>
            {idx > 0 && <div style={phaseConnectorStyle} />}
            <span style={phaseStepStyle(phase === p, idx < currentPhaseIdx)}>
              {p === PHASES.SETUP && 'Setup'}
              {p === PHASES.INTERVIEW && 'Interview'}
              {p === PHASES.RESULTS && 'Results'}
            </span>
          </React.Fragment>
        ))}
      </div>

      {/* ---- Phase Content ---- */}
      <div className="mock-interview-phase-content">
        {phase === PHASES.SETUP && (
          <DomainSelector onStart={handleStart} loading={loading} />
        )}

        {phase === PHASES.INTERVIEW && (
          <InterviewSession
            question={currentQuestion}
            questionIndex={questionIndex}
            totalQuestions={totalQuestions}
            onAnswer={handleAnswer}
            loading={loading}
          />
        )}

        {phase === PHASES.RESULTS && results && (
          <GradeResults
            results={results}
            onTryAgain={handleTryAgain}
            onChangeDomain={handleReset}
          />
        )}

        {phase === PHASES.RESULTS && !results && (
          <Loading message="Calculating your final grade..." />
        )}
      </div>
    </div>
  );
};

export default MockInterview;
