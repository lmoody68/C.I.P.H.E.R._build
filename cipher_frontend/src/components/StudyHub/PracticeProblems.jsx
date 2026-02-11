// C.I.P.H.E.R. v3.0 — PracticeProblems Component
// Agent H3 — Difficulty selector, progressive hints, hidden solutions
// N.O.R.M.A. Pattern: inline CSS-in-JS + companion .css

import React, { useState, useCallback } from 'react';
import THEME from '../../utils/theme';
import { useResponsive } from '../../hooks/useResponsive';
import Button from '../common/Button';
import Card from '../common/Card';
import Badge from '../common/Badge';
import Loading from '../common/Loading';
import CodeBlock from '../common/CodeBlock';

const DIFFICULTIES = ['easy', 'medium', 'hard'];

const PracticeProblems = ({ notebookId }) => {
  const { isMobile } = useResponsive();

  const [difficulty, setDifficulty] = useState('medium');
  const [numProblems, setNumProblems] = useState(5);
  const [problems, setProblems] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Per-problem state
  const [revealedHints, setRevealedHints] = useState({});
  const [revealedSolutions, setRevealedSolutions] = useState({});
  const [userAnswers, setUserAnswers] = useState({});

  // Generate problems
  const handleGenerate = useCallback(async () => {
    if (!notebookId) return;
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/notebook/practice-problems', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          notebook_id: notebookId,
          num_problems: numProblems,
          difficulty,
        }),
      });
      if (!response.ok) throw new Error(`Problem generation failed: ${response.status}`);
      const data = await response.json();
      setProblems(data.problems || []);
      setCurrentIndex(0);
      setRevealedHints({});
      setRevealedSolutions({});
      setUserAnswers({});
    } catch (err) {
      console.error('[PracticeProblems] generate error:', err);
      setError(err.message || 'Failed to generate problems');
    } finally {
      setLoading(false);
    }
  }, [notebookId, numProblems, difficulty]);

  // Reveal next hint for current problem
  const revealNextHint = useCallback(() => {
    const current = revealedHints[currentIndex] || 0;
    setRevealedHints((prev) => ({
      ...prev,
      [currentIndex]: current + 1,
    }));
  }, [currentIndex, revealedHints]);

  // Reveal solution
  const revealSolution = useCallback(() => {
    setRevealedSolutions((prev) => ({
      ...prev,
      [currentIndex]: true,
    }));
  }, [currentIndex]);

  // Update user answer
  const handleAnswerChange = useCallback((value) => {
    setUserAnswers((prev) => ({
      ...prev,
      [currentIndex]: value,
    }));
  }, [currentIndex]);

  // Navigation
  const goToPrev = useCallback(() => {
    setCurrentIndex((prev) => Math.max(0, prev - 1));
  }, []);

  const goToNext = useCallback(() => {
    setCurrentIndex((prev) => Math.min(problems.length - 1, prev + 1));
  }, [problems.length]);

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
  };

  const selectStyle = {
    padding: '8px 14px',
    borderRadius: THEME.borderRadius.sm,
    border: `1px solid ${THEME.colors.border}`,
    background: THEME.colors.bgInput,
    color: THEME.colors.textPrimary,
    fontFamily: THEME.fonts.body,
    fontSize: '0.88rem',
    cursor: 'pointer',
  };

  const inputStyle = {
    width: '60px',
    padding: '8px 10px',
    borderRadius: THEME.borderRadius.sm,
    border: `1px solid ${THEME.colors.border}`,
    background: THEME.colors.bgInput,
    color: THEME.colors.textPrimary,
    fontFamily: THEME.fonts.mono,
    fontSize: '0.85rem',
    textAlign: 'center',
  };

  const labelStyle = {
    fontFamily: THEME.fonts.body,
    fontSize: '0.85rem',
    color: THEME.colors.textSecondary,
  };

  const problemTitleStyle = {
    fontFamily: THEME.fonts.heading,
    fontSize: isMobile ? '0.95rem' : '1.05rem',
    color: THEME.colors.textWhite,
    margin: '0 0 12px 0',
    letterSpacing: '1px',
  };

  const problemTextStyle = {
    fontFamily: THEME.fonts.body,
    fontSize: '0.92rem',
    color: THEME.colors.textPrimary,
    lineHeight: 1.7,
    marginBottom: '16px',
  };

  const hintStyle = {
    padding: '10px 14px',
    borderLeft: `3px solid ${THEME.colors.warning}`,
    background: 'rgba(255, 170, 0, 0.05)',
    borderRadius: '0 6px 6px 0',
    marginBottom: '8px',
    fontFamily: THEME.fonts.body,
    fontSize: '0.88rem',
    color: THEME.colors.textPrimary,
    lineHeight: 1.6,
  };

  const solutionWrapStyle = {
    padding: '16px',
    borderLeft: `3px solid ${THEME.colors.success}`,
    background: 'rgba(0, 255, 136, 0.04)',
    borderRadius: '0 6px 6px 0',
    marginTop: '12px',
  };

  const solutionLabelStyle = {
    fontFamily: THEME.fonts.heading,
    fontSize: '0.78rem',
    color: THEME.colors.success,
    letterSpacing: '1px',
    textTransform: 'uppercase',
    marginBottom: '8px',
  };

  const solutionTextStyle = {
    fontFamily: THEME.fonts.body,
    fontSize: '0.9rem',
    color: THEME.colors.textPrimary,
    lineHeight: 1.7,
    whiteSpace: 'pre-wrap',
  };

  const textareaStyle = {
    width: '100%',
    minHeight: '100px',
    padding: '12px',
    borderRadius: THEME.borderRadius.md,
    border: `1px solid ${THEME.colors.border}`,
    background: THEME.colors.bgInput,
    color: THEME.colors.textPrimary,
    fontFamily: THEME.fonts.mono,
    fontSize: '0.85rem',
    resize: 'vertical',
    boxSizing: 'border-box',
    lineHeight: 1.5,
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

  const errorBoxStyle = {
    padding: '16px',
    borderRadius: THEME.borderRadius.md,
    background: 'rgba(255, 68, 68, 0.08)',
    border: '1px solid rgba(255, 68, 68, 0.25)',
    fontFamily: THEME.fonts.body,
    fontSize: '0.9rem',
    color: THEME.colors.error,
    textAlign: 'center',
  };

  const diffBadgeVariant = {
    easy: 'success',
    medium: 'warning',
    hard: 'error',
  };

  const currentProblem = problems[currentIndex] || null;
  const hints = currentProblem?.hints || [];
  const numHintsRevealed = revealedHints[currentIndex] || 0;
  const isSolutionRevealed = revealedSolutions[currentIndex] || false;

  return (
    <div>
      <h3 style={headerStyle}>{'\u270E'} Practice Problems</h3>
      <p style={subtextStyle}>
        Generate problems from your notebook. Use hints progressively before revealing the solution.
      </p>

      {/* ---- Setup Controls ---- */}
      <div style={setupRowStyle}>
        <label style={labelStyle}>Difficulty:</label>
        <select
          style={selectStyle}
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value)}
        >
          {DIFFICULTIES.map((d) => (
            <option key={d} value={d}>{d.charAt(0).toUpperCase() + d.slice(1)}</option>
          ))}
        </select>

        <label style={labelStyle}>Count:</label>
        <input
          type="number"
          min="1"
          max="20"
          value={numProblems}
          onChange={(e) => setNumProblems(Math.max(1, Math.min(20, parseInt(e.target.value) || 5)))}
          style={inputStyle}
        />

        <Button onClick={handleGenerate} loading={loading}>
          Generate
        </Button>
      </div>

      {error && <div style={errorBoxStyle}>{error}</div>}
      {loading && <Loading message="Generating practice problems..." />}

      {/* ---- Problem Display ---- */}
      {!loading && currentProblem && (
        <Card>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
            <h4 style={problemTitleStyle}>
              Problem {currentIndex + 1}
            </h4>
            <Badge variant={diffBadgeVariant[currentProblem.difficulty || difficulty]}>
              {(currentProblem.difficulty || difficulty).toUpperCase()}
            </Badge>
            {currentProblem.topic && (
              <Badge variant="info">{currentProblem.topic}</Badge>
            )}
          </div>

          <p style={problemTextStyle}>
            {currentProblem.question || currentProblem.text || currentProblem.problem}
          </p>

          {/* Code snippet if present */}
          {currentProblem.code && (
            <CodeBlock
              code={currentProblem.code}
              language={currentProblem.language || 'python'}
              title="Code Context"
            />
          )}

          {/* User answer area */}
          <div style={{ marginBottom: '16px' }}>
            <label style={{ ...labelStyle, display: 'block', marginBottom: '6px' }}>
              Your answer:
            </label>
            <textarea
              style={textareaStyle}
              value={userAnswers[currentIndex] || ''}
              onChange={(e) => handleAnswerChange(e.target.value)}
              placeholder="Type your answer here..."
            />
          </div>

          {/* Hints (progressive reveal) */}
          {hints.length > 0 && (
            <div style={{ marginBottom: '16px' }}>
              {hints.slice(0, numHintsRevealed).map((hint, idx) => (
                <div key={idx} style={hintStyle}>
                  <span style={{
                    fontFamily: THEME.fonts.mono,
                    fontSize: '0.72rem',
                    color: THEME.colors.warning,
                    marginRight: '8px',
                  }}>
                    Hint {idx + 1}:
                  </span>
                  {hint}
                </div>
              ))}

              {numHintsRevealed < hints.length && (
                <Button variant="ghost" onClick={revealNextHint} style={{ marginTop: '4px' }}>
                  Show Hint ({numHintsRevealed}/{hints.length})
                </Button>
              )}
            </div>
          )}

          {/* Solution */}
          {!isSolutionRevealed ? (
            <Button variant="secondary" onClick={revealSolution}>
              Reveal Solution
            </Button>
          ) : (
            <div style={solutionWrapStyle}>
              <div style={solutionLabelStyle}>Solution</div>
              {currentProblem.solution_code ? (
                <CodeBlock
                  code={currentProblem.solution_code}
                  language={currentProblem.language || 'python'}
                  title="Solution"
                />
              ) : null}
              <div style={solutionTextStyle}>
                {currentProblem.solution || currentProblem.explanation || 'No solution provided.'}
              </div>
            </div>
          )}

          {/* Navigation */}
          <div style={navRowStyle}>
            <button
              style={navBtnStyle(currentIndex === 0)}
              onClick={goToPrev}
              disabled={currentIndex === 0}
            >
              {'\u2190'} Previous
            </button>
            <span style={counterStyle}>
              {currentIndex + 1} / {problems.length}
            </span>
            <button
              style={navBtnStyle(currentIndex === problems.length - 1)}
              onClick={goToNext}
              disabled={currentIndex === problems.length - 1}
            >
              Next {'\u2192'}
            </button>
          </div>
        </Card>
      )}
    </div>
  );
};

export default PracticeProblems;
