// C.I.P.H.E.R. v3.0 — Knowledge Check / Quiz Component
// N.O.R.M.A. Pattern: inline CSS-in-JS + companion .css for animations
// Agent H1 — OJT AI Agent Module

import React, { useState, useCallback } from 'react';
import THEME from '../../utils/theme';
import { useResponsive } from '../../hooks/useResponsive';
import { handleError } from '../../utils/errorHandler';
import { showToast } from '../common/Toast';
import Button from '../common/Button';
import ProgressBar from '../common/ProgressBar';
import Loading from '../common/Loading';

const KnowledgeCheck = ({ domain, domains = [], onDomainChange }) => {
  const { isMobile } = useResponsive();

  // Quiz setup state
  const [topic, setTopic] = useState('');
  const [numQuestions, setNumQuestions] = useState(5);
  const [questions, setQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [quizComplete, setQuizComplete] = useState(false);
  const [loading, setLoading] = useState(false);

  const currentQuestion = questions[currentIdx] || null;

  // ---- Start Quiz ----
  const handleStartQuiz = useCallback(async () => {
    if (!topic.trim()) {
      showToast('Enter a topic for the quiz', 'warning');
      return;
    }
    setLoading(true);
    setQuestions([]);
    setCurrentIdx(0);
    setSelectedAnswer(null);
    setShowResult(false);
    setScore(0);
    setAnswers([]);
    setQuizComplete(false);
    try {
      const res = await fetch('/api/ojt/knowledge-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ domain, topic: topic.trim(), num_questions: numQuestions }),
      });
      const data = await res.json();
      if (data.questions && data.questions.length > 0) {
        setQuestions(data.questions);
        showToast(`Quiz started: ${data.questions.length} questions`, 'info');
      } else {
        showToast('No questions generated. Try a different topic.', 'warning');
      }
    } catch (error) {
      handleError(error, 'KnowledgeCheck.startQuiz');
    } finally {
      setLoading(false);
    }
  }, [domain, topic, numQuestions]);

  // ---- Submit Answer ----
  const handleSubmitAnswer = useCallback(() => {
    if (selectedAnswer === null || !currentQuestion) return;

    const correctAnswer = currentQuestion.correct_answer ?? currentQuestion.correct ?? currentQuestion.answer;
    const isCorrect = selectedAnswer === correctAnswer
      || (typeof correctAnswer === 'number' && selectedAnswer === correctAnswer)
      || (currentQuestion.options && currentQuestion.options[selectedAnswer] === correctAnswer);

    const answerRecord = {
      question: currentQuestion.question || currentQuestion.text,
      selected: selectedAnswer,
      correct: correctAnswer,
      isCorrect,
      explanation: currentQuestion.explanation || '',
    };

    setAnswers((prev) => [...prev, answerRecord]);
    if (isCorrect) setScore((prev) => prev + 1);
    setShowResult(true);
  }, [selectedAnswer, currentQuestion]);

  // ---- Next Question ----
  const handleNext = useCallback(() => {
    if (currentIdx + 1 >= questions.length) {
      setQuizComplete(true);
      showToast('Quiz complete!', 'success');
    } else {
      setCurrentIdx((prev) => prev + 1);
      setSelectedAnswer(null);
      setShowResult(false);
    }
  }, [currentIdx, questions.length]);

  // ---- Restart ----
  const handleRestart = useCallback(() => {
    setQuestions([]);
    setCurrentIdx(0);
    setSelectedAnswer(null);
    setShowResult(false);
    setScore(0);
    setAnswers([]);
    setQuizComplete(false);
  }, []);

  // ---- Inline Styles ----

  const containerStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  };

  const setupCardStyle = {
    background: THEME.colors.bgCard,
    borderRadius: THEME.borderRadius.lg,
    padding: isMobile ? '16px' : '24px',
    border: `1px solid ${THEME.colors.border}`,
  };

  const inputStyle = {
    width: '100%',
    padding: '10px 14px',
    background: THEME.colors.bgInput,
    border: `1px solid ${THEME.colors.border}`,
    borderRadius: THEME.borderRadius.md,
    color: THEME.colors.textPrimary,
    fontFamily: THEME.fonts.body,
    fontSize: '0.95rem',
    outline: 'none',
    boxSizing: 'border-box',
    transition: `border-color ${THEME.transitions.fast}`,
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

  const labelStyle = {
    fontFamily: THEME.fonts.mono,
    fontSize: '0.72rem',
    color: THEME.colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: '1px',
    marginBottom: '6px',
    display: 'block',
  };

  const sectionTitleStyle = {
    fontFamily: THEME.fonts.heading,
    fontSize: '0.9rem',
    color: THEME.colors.cyan,
    margin: '0 0 14px 0',
    letterSpacing: '1.5px',
    textTransform: 'uppercase',
  };

  const questionCardStyle = {
    background: THEME.colors.bgCard,
    borderRadius: THEME.borderRadius.lg,
    padding: isMobile ? '16px' : '24px',
    border: `1px solid ${THEME.colors.border}`,
  };

  const questionTextStyle = {
    fontFamily: THEME.fonts.body,
    fontSize: '1.05rem',
    color: THEME.colors.textWhite,
    lineHeight: 1.6,
    margin: '0 0 20px 0',
  };

  const questionNumStyle = {
    fontFamily: THEME.fonts.mono,
    fontSize: '0.72rem',
    color: THEME.colors.textMuted,
    letterSpacing: '1px',
    marginBottom: '8px',
    display: 'block',
  };

  const optionStyle = (idx, isSelected, isCorrect, isWrong) => ({
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '12px 16px',
    background: isCorrect
      ? 'rgba(0, 255, 136, 0.1)'
      : isWrong
        ? 'rgba(255, 68, 68, 0.1)'
        : isSelected
          ? THEME.colors.cyanGlow
          : THEME.colors.bgTertiary,
    borderRadius: THEME.borderRadius.md,
    border: `1px solid ${
      isCorrect
        ? THEME.colors.success
        : isWrong
          ? THEME.colors.error
          : isSelected
            ? THEME.colors.cyan
            : THEME.colors.border
    }`,
    cursor: showResult ? 'default' : 'pointer',
    transition: `all ${THEME.transitions.fast}`,
    marginBottom: '8px',
  });

  const radioStyle = (isSelected) => ({
    width: '18px',
    height: '18px',
    borderRadius: THEME.borderRadius.round,
    border: `2px solid ${isSelected ? THEME.colors.cyan : THEME.colors.border}`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  });

  const radioDotStyle = {
    width: '8px',
    height: '8px',
    borderRadius: THEME.borderRadius.round,
    background: THEME.colors.cyan,
  };

  const optionTextStyle = {
    fontFamily: THEME.fonts.body,
    fontSize: '0.95rem',
    color: THEME.colors.textPrimary,
    flex: 1,
  };

  const explanationBoxStyle = {
    background: THEME.colors.bgTertiary,
    borderRadius: THEME.borderRadius.md,
    padding: '14px 16px',
    borderLeft: `3px solid ${THEME.colors.info}`,
    marginTop: '16px',
  };

  const explanationTextStyle = {
    fontFamily: THEME.fonts.body,
    fontSize: '0.9rem',
    color: THEME.colors.textSecondary,
    lineHeight: 1.6,
    margin: 0,
  };

  const finalScoreStyle = {
    background: THEME.colors.bgCard,
    borderRadius: THEME.borderRadius.lg,
    padding: isMobile ? '24px' : '40px',
    border: `1px solid ${THEME.colors.border}`,
    textAlign: 'center',
  };

  const scoreNumberStyle = {
    fontFamily: THEME.fonts.heading,
    fontSize: '3rem',
    fontWeight: 700,
    margin: '0 0 8px 0',
  };

  const scoreLabelStyle = {
    fontFamily: THEME.fonts.body,
    fontSize: '1rem',
    color: THEME.colors.textSecondary,
    margin: '0 0 20px 0',
  };

  // ---- Render Quiz Setup ----
  if (questions.length === 0 && !loading) {
    return (
      <div className="ojt-knowledge-check" style={containerStyle}>
        <div style={setupCardStyle}>
          <h3 style={sectionTitleStyle}>// Knowledge Check Setup</h3>

          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '16px' }}>
            <div style={{ flex: '1 1 200px' }}>
              <label style={labelStyle}>Domain</label>
              <select
                className="ojt-select"
                value={domain}
                onChange={(e) => onDomainChange && onDomainChange(e.target.value)}
                style={{ ...selectStyle, width: '100%' }}
              >
                {domains.map((d, idx) => {
                  const val = typeof d === 'string' ? d : d.id || d.name;
                  const label = typeof d === 'string' ? d : d.name;
                  return <option key={idx} value={val}>{label}</option>;
                })}
              </select>
            </div>

            <div style={{ flex: '1 1 200px' }}>
              <label style={labelStyle}>Topic</label>
              <input
                className="ojt-input"
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g., TCP/IP, Active Directory, Docker..."
                style={inputStyle}
              />
            </div>

            <div style={{ flex: '0 0 120px' }}>
              <label style={labelStyle}>Questions</label>
              <select
                className="ojt-select"
                value={numQuestions}
                onChange={(e) => setNumQuestions(Number(e.target.value))}
                style={{ ...selectStyle, width: '100%' }}
              >
                {[3, 5, 10, 15, 20].map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
            </div>
          </div>

          <Button
            onClick={handleStartQuiz}
            disabled={!topic.trim() || loading}
            style={{ width: isMobile ? '100%' : 'auto' }}
          >
            Start Quiz
          </Button>
        </div>
      </div>
    );
  }

  // ---- Render Loading ----
  if (loading) {
    return (
      <div className="ojt-knowledge-check" style={containerStyle}>
        <Loading message="Generating quiz questions..." />
      </div>
    );
  }

  // ---- Render Final Score ----
  if (quizComplete) {
    const pct = Math.round((score / questions.length) * 100);
    const scoreColor = pct >= 80 ? THEME.colors.success : pct >= 60 ? THEME.colors.warning : THEME.colors.error;

    return (
      <div className="ojt-knowledge-check" style={containerStyle}>
        <div className="ojt-quiz-final-score" style={finalScoreStyle}>
          <h3 style={sectionTitleStyle}>// Quiz Complete</h3>
          <p style={{ ...scoreNumberStyle, color: scoreColor }}>
            {score}/{questions.length}
          </p>
          <p style={scoreLabelStyle}>{pct}% correct</p>
          <ProgressBar
            value={score}
            max={questions.length}
            color={scoreColor}
            label="Score"
            height={8}
          />

          {/* Answer Review */}
          <div style={{ marginTop: '24px', textAlign: 'left' }}>
            <h4 style={{ ...sectionTitleStyle, marginTop: '20px' }}>// Review</h4>
            {answers.map((a, idx) => (
              <div
                key={idx}
                className="ojt-quiz-review-item"
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '10px',
                  padding: '10px 12px',
                  background: a.isCorrect ? 'rgba(0, 255, 136, 0.06)' : 'rgba(255, 68, 68, 0.06)',
                  borderRadius: THEME.borderRadius.md,
                  border: `1px solid ${a.isCorrect ? 'rgba(0, 255, 136, 0.2)' : 'rgba(255, 68, 68, 0.2)'}`,
                  marginBottom: '6px',
                }}
              >
                <span style={{
                  fontFamily: THEME.fonts.mono,
                  fontSize: '0.8rem',
                  color: a.isCorrect ? THEME.colors.success : THEME.colors.error,
                  fontWeight: 700,
                  flexShrink: 0,
                }}>{a.isCorrect ? '\u2713' : '\u2717'}</span>
                <span style={{
                  fontFamily: THEME.fonts.body,
                  fontSize: '0.85rem',
                  color: THEME.colors.textPrimary,
                }}>
                  Q{idx + 1}: {a.question}
                </span>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginTop: '24px' }}>
            <Button variant="secondary" onClick={handleRestart}>
              New Quiz
            </Button>
            <Button onClick={() => {
              setCurrentIdx(0);
              setSelectedAnswer(null);
              setShowResult(false);
              setScore(0);
              setAnswers([]);
              setQuizComplete(false);
            }}>
              Retry Same Quiz
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // ---- Render Current Question ----
  const correctAnswer = currentQuestion.correct_answer ?? currentQuestion.correct ?? currentQuestion.answer;
  const options = currentQuestion.options || [];

  return (
    <div className="ojt-knowledge-check" style={containerStyle}>
      {/* Progress */}
      <ProgressBar
        value={currentIdx + 1}
        max={questions.length}
        label={`Question ${currentIdx + 1} of ${questions.length}`}
        height={6}
      />

      {/* Question Card */}
      <div className="ojt-quiz-question-card" style={questionCardStyle}>
        <span style={questionNumStyle}>
          Question {currentIdx + 1}/{questions.length}
        </span>
        <p style={questionTextStyle}>
          {currentQuestion.question || currentQuestion.text}
        </p>

        {/* Options */}
        <div className="ojt-quiz-options">
          {options.map((option, idx) => {
            const isSelected = selectedAnswer === idx;
            const isCorrectOption = showResult && (idx === correctAnswer || option === correctAnswer);
            const isWrongOption = showResult && isSelected && !isCorrectOption;

            return (
              <div
                key={idx}
                className={`ojt-quiz-option ${isCorrectOption ? 'ojt-quiz-option--correct' : ''} ${isWrongOption ? 'ojt-quiz-option--wrong' : ''}`}
                style={optionStyle(idx, isSelected, isCorrectOption, isWrongOption)}
                onClick={() => {
                  if (!showResult) setSelectedAnswer(idx);
                }}
              >
                <div style={radioStyle(isSelected || isCorrectOption)}>
                  {(isSelected || isCorrectOption) && <div style={radioDotStyle} />}
                </div>
                <span style={optionTextStyle}>
                  {typeof option === 'string' ? option : option.text || option.label || JSON.stringify(option)}
                </span>
                {showResult && isCorrectOption && (
                  <span style={{ color: THEME.colors.success, fontWeight: 700, fontFamily: THEME.fonts.mono, fontSize: '0.85rem' }}>{'\u2713'}</span>
                )}
                {showResult && isWrongOption && (
                  <span style={{ color: THEME.colors.error, fontWeight: 700, fontFamily: THEME.fonts.mono, fontSize: '0.85rem' }}>{'\u2717'}</span>
                )}
              </div>
            );
          })}
        </div>

        {/* Explanation */}
        {showResult && currentQuestion.explanation && (
          <div className="ojt-quiz-explanation" style={explanationBoxStyle}>
            <span style={{
              fontFamily: THEME.fonts.mono,
              fontSize: '0.72rem',
              color: THEME.colors.info,
              textTransform: 'uppercase',
              letterSpacing: '1px',
              fontWeight: 600,
              display: 'block',
              marginBottom: '6px',
            }}>Explanation</span>
            <p style={explanationTextStyle}>{currentQuestion.explanation}</p>
          </div>
        )}

        {/* Actions */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
          {!showResult ? (
            <Button
              onClick={handleSubmitAnswer}
              disabled={selectedAnswer === null}
            >
              Submit Answer
            </Button>
          ) : (
            <Button onClick={handleNext}>
              {currentIdx + 1 >= questions.length ? 'View Results' : 'Next Question'}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default KnowledgeCheck;
