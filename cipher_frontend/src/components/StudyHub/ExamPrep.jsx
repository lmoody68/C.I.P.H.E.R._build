// C.I.P.H.E.R. v3.0 — ExamPrep Component
// Agent H3 — Exam question generation, quiz interface, scoring, results page
// N.O.R.M.A. Pattern: inline CSS-in-JS + companion .css

import React, { useState, useCallback, useMemo } from 'react';
import THEME from '../../utils/theme';
import { useResponsive } from '../../hooks/useResponsive';
import Button from '../common/Button';
import Card from '../common/Card';
import Badge from '../common/Badge';
import ProgressBar from '../common/ProgressBar';
import Loading from '../common/Loading';

const PHASES = {
  SETUP: 'SETUP',
  QUIZ: 'QUIZ',
  RESULTS: 'RESULTS',
};

const ExamPrep = ({ notebookId }) => {
  const { isMobile } = useResponsive();

  const [phase, setPhase] = useState(PHASES.SETUP);
  const [numQuestions, setNumQuestions] = useState(10);
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [submittedAnswers, setSubmittedAnswers] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Generate exam questions
  const handleGenerate = useCallback(async () => {
    if (!notebookId) return;
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/notebook/exam-prep', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          notebook_id: notebookId,
          num_questions: numQuestions,
        }),
      });
      if (!response.ok) throw new Error(`Exam generation failed: ${response.status}`);
      const data = await response.json();
      setQuestions(data.questions || []);
      setCurrentIndex(0);
      setSelectedAnswers({});
      setSubmittedAnswers({});
      setPhase(PHASES.QUIZ);
    } catch (err) {
      console.error('[ExamPrep] generate error:', err);
      setError(err.message || 'Failed to generate exam');
    } finally {
      setLoading(false);
    }
  }, [notebookId, numQuestions]);

  // Select an option
  const handleSelectOption = useCallback((optionIndex) => {
    if (submittedAnswers[currentIndex] !== undefined) return; // already submitted
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentIndex]: optionIndex,
    }));
  }, [currentIndex, submittedAnswers]);

  // Submit answer for current question
  const handleSubmitAnswer = useCallback(() => {
    if (selectedAnswers[currentIndex] === undefined) return;
    setSubmittedAnswers((prev) => ({
      ...prev,
      [currentIndex]: selectedAnswers[currentIndex],
    }));
  }, [currentIndex, selectedAnswers]);

  // Navigation
  const goToNext = useCallback(() => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    }
  }, [currentIndex, questions.length]);

  const goToPrev = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  }, [currentIndex]);

  // Finish exam and show results
  const handleFinishExam = useCallback(() => {
    setPhase(PHASES.RESULTS);
  }, []);

  // Reset
  const handleReset = useCallback(() => {
    setPhase(PHASES.SETUP);
    setQuestions([]);
    setCurrentIndex(0);
    setSelectedAnswers({});
    setSubmittedAnswers({});
    setError(null);
  }, []);

  // Calculate score
  const score = useMemo(() => {
    let correct = 0;
    let total = questions.length;
    let answered = Object.keys(submittedAnswers).length;
    questions.forEach((q, idx) => {
      if (submittedAnswers[idx] !== undefined) {
        const correctAnswer = q.correct_answer ?? q.correct_index ?? 0;
        if (submittedAnswers[idx] === correctAnswer) {
          correct++;
        }
      }
    });
    const percentage = total > 0 ? Math.round((correct / total) * 100) : 0;
    return { correct, total, answered, percentage };
  }, [questions, submittedAnswers]);

  // Letter grade
  const getLetterGrade = (pct) => {
    if (pct >= 93) return 'A';
    if (pct >= 90) return 'A-';
    if (pct >= 87) return 'B+';
    if (pct >= 83) return 'B';
    if (pct >= 80) return 'B-';
    if (pct >= 77) return 'C+';
    if (pct >= 73) return 'C';
    if (pct >= 70) return 'C-';
    if (pct >= 60) return 'D';
    return 'F';
  };

  const getGradeVariant = (pct) => {
    if (pct >= 80) return 'success';
    if (pct >= 60) return 'warning';
    return 'error';
  };

  // ---- Inline Styles ----
  const headerStyle = {
    fontFamily: THEME.fonts.heading,
    fontSize: isMobile ? '0.95rem' : '1.1rem',
    color: THEME.colors.cyan,
    margin: '0 0 8px 0',
    letterSpacing: '1.5px',
  };

  const subtextStyle = {
    fontFamily: THEME.fonts.body,
    fontSize: '0.85rem',
    color: THEME.colors.textSecondary,
    margin: '0 0 20px 0',
  };

  const setupRowStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    marginBottom: '24px',
    flexWrap: 'wrap',
    justifyContent: 'center',
  };

  const labelStyle = {
    fontFamily: THEME.fonts.body,
    fontSize: '0.85rem',
    color: THEME.colors.textSecondary,
  };

  const inputStyle = {
    width: '70px',
    padding: '8px 10px',
    borderRadius: THEME.borderRadius.sm,
    border: `1px solid ${THEME.colors.border}`,
    background: THEME.colors.bgInput,
    color: THEME.colors.textPrimary,
    fontFamily: THEME.fonts.mono,
    fontSize: '0.85rem',
    textAlign: 'center',
  };

  const questionNumStyle = {
    fontFamily: THEME.fonts.mono,
    fontSize: '0.75rem',
    color: THEME.colors.textMuted,
    marginBottom: '8px',
    letterSpacing: '0.5px',
  };

  const questionTextStyle = {
    fontFamily: THEME.fonts.body,
    fontSize: isMobile ? '0.95rem' : '1.05rem',
    color: THEME.colors.textWhite,
    lineHeight: 1.65,
    marginBottom: '20px',
    fontWeight: 600,
  };

  const navRowStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: '20px',
    paddingTop: '16px',
    borderTop: `1px solid ${THEME.colors.border}`,
  };

  const navBtnStyle = (disabled) => ({
    padding: '8px 18px',
    border: `1px solid ${THEME.colors.border}`,
    borderRadius: THEME.borderRadius.sm,
    background: 'transparent',
    color: disabled ? THEME.colors.textMuted : THEME.colors.textSecondary,
    fontFamily: THEME.fonts.body,
    fontSize: '0.88rem',
    fontWeight: 600,
    cursor: disabled ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.4 : 1,
    transition: `all ${THEME.transitions.fast}`,
  });

  const counterStyle = {
    fontFamily: THEME.fonts.mono,
    fontSize: '0.82rem',
    color: THEME.colors.cyan,
    letterSpacing: '1px',
  };

  // Results page styles
  const resultsContainerStyle = {
    textAlign: 'center',
    padding: isMobile ? '20px' : '40px',
  };

  const gradeDisplayStyle = {
    fontFamily: THEME.fonts.heading,
    fontSize: '4rem',
    fontWeight: 700,
    color: THEME.colors.cyan,
    margin: '0 0 8px 0',
    textShadow: '0 0 20px rgba(0, 212, 255, 0.3)',
  };

  const scoreTextStyle = {
    fontFamily: THEME.fonts.body,
    fontSize: '1.2rem',
    color: THEME.colors.textPrimary,
    margin: '0 0 24px 0',
  };

  const reviewItemStyle = (isCorrect) => ({
    display: 'flex',
    alignItems: 'flex-start',
    gap: '12px',
    padding: '12px 16px',
    borderRadius: THEME.borderRadius.md,
    background: isCorrect ? 'rgba(0, 255, 136, 0.04)' : 'rgba(255, 68, 68, 0.04)',
    border: `1px solid ${isCorrect ? 'rgba(0, 255, 136, 0.15)' : 'rgba(255, 68, 68, 0.15)'}`,
    marginBottom: '8px',
    textAlign: 'left',
  });

  const reviewQuestionStyle = {
    fontFamily: THEME.fonts.body,
    fontSize: '0.88rem',
    color: THEME.colors.textPrimary,
    lineHeight: 1.5,
    flex: 1,
  };

  const errorBoxStyle = {
    padding: '16px',
    borderRadius: THEME.borderRadius.md,
    background: 'rgba(255, 68, 68, 0.08)',
    border: '1px solid rgba(255, 68, 68, 0.25)',
    fontFamily: THEME.fonts.body,
    fontSize: '0.9rem',
    color: THEME.colors.error,
    textAlign: 'center',
    marginBottom: '16px',
  };

  // Determine option class for styling
  const getOptionClass = (qIdx, optIdx) => {
    const isSubmitted = submittedAnswers[qIdx] !== undefined;
    const isSelected = selectedAnswers[qIdx] === optIdx;
    const correctAnswer = questions[qIdx]?.correct_answer ?? questions[qIdx]?.correct_index ?? 0;

    if (!isSubmitted) {
      return isSelected ? 'studyhub-exam-option selected' : 'studyhub-exam-option';
    }
    if (optIdx === correctAnswer) return 'studyhub-exam-option correct';
    if (isSelected && optIdx !== correctAnswer) return 'studyhub-exam-option incorrect';
    return 'studyhub-exam-option';
  };

  // ---- SETUP Phase ----
  if (phase === PHASES.SETUP) {
    return (
      <div style={{ textAlign: 'center', padding: '20px' }}>
        <h3 style={headerStyle}>{'\u2328'} Exam Preparation</h3>
        <p style={subtextStyle}>
          Generate exam-style questions from your notebook to test your understanding.
        </p>

        <div style={setupRowStyle}>
          <label style={labelStyle}>Number of questions:</label>
          <input
            type="number"
            min="3"
            max="30"
            value={numQuestions}
            onChange={(e) => setNumQuestions(Math.max(3, Math.min(30, parseInt(e.target.value) || 10)))}
            style={inputStyle}
          />
          <Button onClick={handleGenerate} loading={loading} disabled={!notebookId}>
            Generate Exam
          </Button>
        </div>

        {error && <div style={errorBoxStyle}>{error}</div>}
        {loading && <Loading message="Generating exam questions..." />}
      </div>
    );
  }

  // ---- QUIZ Phase ----
  if (phase === PHASES.QUIZ) {
    const currentQ = questions[currentIndex];
    const isCurrentSubmitted = submittedAnswers[currentIndex] !== undefined;
    const allAnswered = Object.keys(submittedAnswers).length === questions.length;
    const options = currentQ?.options || currentQ?.choices || [];

    return (
      <div>
        <h3 style={headerStyle}>{'\u2328'} Exam Preparation</h3>

        {/* Progress */}
        <div style={{ marginBottom: '20px' }}>
          <ProgressBar
            value={Object.keys(submittedAnswers).length}
            max={questions.length}
            label="Progress"
            color={THEME.colors.cyan}
          />
        </div>

        {/* Question */}
        <Card>
          <div className="studyhub-exam-question">
            <div style={questionNumStyle}>
              Question {currentIndex + 1} of {questions.length}
            </div>
            <div style={questionTextStyle}>
              {currentQ?.question || currentQ?.text || 'No question text'}
            </div>

            {/* Options */}
            {options.map((option, optIdx) => {
              const optionText = typeof option === 'string' ? option : option.text || option.label;
              return (
                <button
                  key={optIdx}
                  className={getOptionClass(currentIndex, optIdx)}
                  onClick={() => handleSelectOption(optIdx)}
                >
                  <span style={{
                    fontFamily: THEME.fonts.mono,
                    fontSize: '0.78rem',
                    marginRight: '10px',
                    opacity: 0.6,
                  }}>
                    {String.fromCharCode(65 + optIdx)}.
                  </span>
                  {optionText}
                </button>
              );
            })}

            {/* Submit answer / explanation */}
            {!isCurrentSubmitted && (
              <div style={{ marginTop: '16px' }}>
                <Button
                  onClick={handleSubmitAnswer}
                  disabled={selectedAnswers[currentIndex] === undefined}
                >
                  Submit Answer
                </Button>
              </div>
            )}

            {isCurrentSubmitted && currentQ?.explanation && (
              <div style={{
                marginTop: '16px',
                padding: '12px 16px',
                borderRadius: THEME.borderRadius.md,
                background: 'rgba(0, 212, 255, 0.04)',
                borderLeft: `3px solid ${THEME.colors.cyan}`,
              }}>
                <span style={{
                  fontFamily: THEME.fonts.heading,
                  fontSize: '0.75rem',
                  color: THEME.colors.cyan,
                  letterSpacing: '1px',
                  textTransform: 'uppercase',
                  display: 'block',
                  marginBottom: '6px',
                }}>
                  Explanation
                </span>
                <span style={{
                  fontFamily: THEME.fonts.body,
                  fontSize: '0.88rem',
                  color: THEME.colors.textPrimary,
                  lineHeight: 1.6,
                }}>
                  {currentQ.explanation}
                </span>
              </div>
            )}
          </div>

          {/* Navigation */}
          <div style={navRowStyle}>
            <button
              style={navBtnStyle(currentIndex === 0)}
              onClick={goToPrev}
              disabled={currentIndex === 0}
            >
              {'\u2190'} Prev
            </button>
            <span style={counterStyle}>
              {currentIndex + 1} / {questions.length}
            </span>
            {currentIndex < questions.length - 1 ? (
              <button
                style={navBtnStyle(false)}
                onClick={goToNext}
              >
                Next {'\u2192'}
              </button>
            ) : (
              <Button
                onClick={handleFinishExam}
                disabled={!allAnswered}
                variant={allAnswered ? 'primary' : 'ghost'}
              >
                {allAnswered ? 'Finish Exam' : `${Object.keys(submittedAnswers).length}/${questions.length} answered`}
              </Button>
            )}
          </div>
        </Card>
      </div>
    );
  }

  // ---- RESULTS Phase ----
  if (phase === PHASES.RESULTS) {
    const letterGrade = getLetterGrade(score.percentage);
    const gradeVariant = getGradeVariant(score.percentage);

    return (
      <div>
        <div style={resultsContainerStyle}>
          <h3 style={{ ...headerStyle, textAlign: 'center', marginBottom: '24px' }}>
            Exam Results
          </h3>

          <div style={gradeDisplayStyle}>{letterGrade}</div>
          <div style={scoreTextStyle}>
            {score.correct} / {score.total} correct ({score.percentage}%)
          </div>

          <div style={{ display: 'inline-block', marginBottom: '24px' }}>
            <Badge variant={gradeVariant} style={{ fontSize: '0.9rem', padding: '6px 20px' }}>
              {score.percentage >= 80 ? 'PASS' : score.percentage >= 60 ? 'NEEDS IMPROVEMENT' : 'REVIEW REQUIRED'}
            </Badge>
          </div>

          <div style={{ maxWidth: '400px', margin: '0 auto 32px' }}>
            <ProgressBar
              value={score.correct}
              max={score.total}
              label="Score"
              color={score.percentage >= 80 ? THEME.colors.success : score.percentage >= 60 ? THEME.colors.warning : THEME.colors.error}
              height={12}
            />
          </div>
        </div>

        {/* Review */}
        <Card title="Question Review" icon={'\u2630'}>
          {questions.map((q, idx) => {
            const correctAnswer = q.correct_answer ?? q.correct_index ?? 0;
            const userAnswer = submittedAnswers[idx];
            const isCorrect = userAnswer === correctAnswer;
            const options = q.options || q.choices || [];

            return (
              <div key={idx} style={reviewItemStyle(isCorrect)}>
                <Badge variant={isCorrect ? 'success' : 'error'} style={{ marginTop: '2px', flexShrink: 0 }}>
                  {isCorrect ? '\u2713' : '\u2717'}
                </Badge>
                <div style={reviewQuestionStyle}>
                  <div style={{ fontWeight: 600, marginBottom: '4px' }}>
                    Q{idx + 1}: {q.question || q.text}
                  </div>
                  {userAnswer !== undefined && options[userAnswer] && (
                    <div style={{
                      fontSize: '0.82rem',
                      color: isCorrect ? THEME.colors.success : THEME.colors.error,
                    }}>
                      Your answer: {typeof options[userAnswer] === 'string' ? options[userAnswer] : options[userAnswer]?.text}
                    </div>
                  )}
                  {!isCorrect && options[correctAnswer] && (
                    <div style={{ fontSize: '0.82rem', color: THEME.colors.success }}>
                      Correct: {typeof options[correctAnswer] === 'string' ? options[correctAnswer] : options[correctAnswer]?.text}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </Card>

        {/* Actions */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', marginTop: '24px' }}>
          <Button onClick={handleGenerate}>
            New Exam
          </Button>
          <Button variant="secondary" onClick={handleReset}>
            Back to Setup
          </Button>
        </div>
      </div>
    );
  }

  return null;
};

export default ExamPrep;
