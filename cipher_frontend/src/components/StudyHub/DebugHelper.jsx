// C.I.P.H.E.R. v3.0 — DebugHelper Component
// Agent H3 — Code + error input, progressive hints, suggested fixes (no direct answers)
// N.O.R.M.A. Pattern: inline CSS-in-JS + companion .css

import React, { useState, useCallback } from 'react';
import THEME from '../../utils/theme';
import { useResponsive } from '../../hooks/useResponsive';
import Button from '../common/Button';
import Card from '../common/Card';
import Badge from '../common/Badge';
import Loading from '../common/Loading';
import CodeBlock from '../common/CodeBlock';

const DebugHelper = () => {
  const { isMobile } = useResponsive();

  const [code, setCode] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  // Progressive hint state
  const [hintsRevealed, setHintsRevealed] = useState(0);
  const [fixesRevealed, setFixesRevealed] = useState(0);

  // Submit for analysis
  const handleSubmit = useCallback(async () => {
    if (!code.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);
    setHintsRevealed(0);
    setFixesRevealed(0);
    try {
      const response = await fetch('/api/notebook/debug-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: code.trim(),
          error_message: errorMessage.trim(),
        }),
      });
      if (!response.ok) throw new Error(`Debug analysis failed: ${response.status}`);
      const data = await response.json();
      setResult(data);
    } catch (err) {
      console.error('[DebugHelper] submit error:', err);
      setError(err.message || 'Failed to analyze code');
    } finally {
      setLoading(false);
    }
  }, [code, errorMessage]);

  // Progressive reveal
  const revealNextHint = useCallback(() => {
    setHintsRevealed((prev) => prev + 1);
  }, []);

  const revealNextFix = useCallback(() => {
    setFixesRevealed((prev) => prev + 1);
  }, []);

  // Clear form
  const handleClear = useCallback(() => {
    setCode('');
    setErrorMessage('');
    setResult(null);
    setError(null);
    setHintsRevealed(0);
    setFixesRevealed(0);
  }, []);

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
    lineHeight: 1.6,
  };

  const labelStyle = {
    display: 'block',
    fontFamily: THEME.fonts.heading,
    fontSize: '0.8rem',
    color: THEME.colors.cyan,
    letterSpacing: '1px',
    marginBottom: '6px',
  };

  const codeInputStyle = {
    width: '100%',
    minHeight: '160px',
    padding: '14px',
    borderRadius: THEME.borderRadius.md,
    border: `1px solid ${THEME.colors.border}`,
    background: THEME.colors.bgInput,
    color: THEME.colors.textPrimary,
    fontFamily: THEME.fonts.mono,
    fontSize: '0.85rem',
    resize: 'vertical',
    boxSizing: 'border-box',
    lineHeight: 1.6,
  };

  const errorInputStyle = {
    width: '100%',
    minHeight: '60px',
    padding: '12px',
    borderRadius: THEME.borderRadius.md,
    border: `1px solid rgba(255, 68, 68, 0.3)`,
    background: 'rgba(255, 68, 68, 0.04)',
    color: THEME.colors.error,
    fontFamily: THEME.fonts.mono,
    fontSize: '0.82rem',
    resize: 'vertical',
    boxSizing: 'border-box',
    lineHeight: 1.5,
  };

  const formGroupStyle = {
    marginBottom: '16px',
  };

  const buttonRowStyle = {
    display: 'flex',
    gap: '12px',
    marginTop: '16px',
    marginBottom: '24px',
  };

  const sectionTitleStyle = {
    fontFamily: THEME.fonts.heading,
    fontSize: '0.88rem',
    color: THEME.colors.cyan,
    margin: '0 0 12px 0',
    letterSpacing: '1px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  };

  const errorTypeBannerStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '14px 18px',
    borderRadius: THEME.borderRadius.md,
    background: 'rgba(255, 68, 68, 0.06)',
    border: '1px solid rgba(255, 68, 68, 0.2)',
    marginBottom: '20px',
  };

  const errorTypeTextStyle = {
    fontFamily: THEME.fonts.heading,
    fontSize: '0.95rem',
    color: THEME.colors.error,
    letterSpacing: '1px',
  };

  const hintsSectionStyle = {
    marginBottom: '24px',
  };

  const fixSectionStyle = {
    marginBottom: '24px',
  };

  const pedagogyNoteStyle = {
    padding: '12px 16px',
    borderRadius: THEME.borderRadius.md,
    background: 'rgba(0, 212, 255, 0.04)',
    border: `1px solid rgba(0, 212, 255, 0.15)`,
    fontFamily: THEME.fonts.body,
    fontSize: '0.82rem',
    color: THEME.colors.textSecondary,
    fontStyle: 'italic',
    marginBottom: '20px',
    lineHeight: 1.6,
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

  const hints = result?.hints || [];
  const suggestedFixes = result?.suggested_fixes || [];

  return (
    <div>
      <h3 style={headerStyle}>{'\u2699'} Debug Helper</h3>
      <p style={subtextStyle}>
        Paste your code and error message below. C.I.P.H.E.R. provides guided hints and
        suggestions to help you fix the issue yourself — not direct answers.
      </p>

      {/* Pedagogy note */}
      <div style={pedagogyNoteStyle}>
        This tool follows a teaching approach: hints are revealed progressively to guide
        your debugging process. Try to understand each hint before requesting the next one.
      </div>

      {/* ---- Input Form ---- */}
      <div style={formGroupStyle}>
        <label style={labelStyle}>// Code</label>
        <textarea
          style={codeInputStyle}
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Paste your code here..."
          spellCheck={false}
        />
      </div>

      <div style={formGroupStyle}>
        <label style={labelStyle}>// Error Message (optional)</label>
        <textarea
          style={errorInputStyle}
          value={errorMessage}
          onChange={(e) => setErrorMessage(e.target.value)}
          placeholder="Paste error message or traceback..."
          spellCheck={false}
        />
      </div>

      <div style={buttonRowStyle}>
        <Button onClick={handleSubmit} loading={loading} disabled={!code.trim()}>
          Analyze Code
        </Button>
        <Button variant="ghost" onClick={handleClear}>
          Clear
        </Button>
      </div>

      {error && <div style={errorBoxStyle}>{error}</div>}
      {loading && <Loading message="Analyzing your code..." />}

      {/* ---- Results ---- */}
      {!loading && result && (
        <div>
          {/* Error Type */}
          {result.error_type && (
            <div style={errorTypeBannerStyle}>
              <Badge variant="error">Error Type</Badge>
              <span style={errorTypeTextStyle}>{result.error_type}</span>
            </div>
          )}

          {/* Guided Hints (progressive) */}
          {hints.length > 0 && (
            <div style={hintsSectionStyle}>
              <h4 style={sectionTitleStyle}>
                {'\u2726'} Guided Hints
              </h4>
              {hints.slice(0, hintsRevealed).map((hint, idx) => (
                <div key={idx} className="studyhub-debug-hint">
                  <span style={{
                    fontFamily: THEME.fonts.mono,
                    fontSize: '0.72rem',
                    color: THEME.colors.warning,
                    display: 'block',
                    marginBottom: '4px',
                  }}>
                    Hint {idx + 1} of {hints.length}
                  </span>
                  <span style={{
                    fontFamily: THEME.fonts.body,
                    fontSize: '0.88rem',
                    color: THEME.colors.textPrimary,
                    lineHeight: 1.6,
                  }}>
                    {hint}
                  </span>
                </div>
              ))}
              {hintsRevealed < hints.length && (
                <Button variant="ghost" onClick={revealNextHint} style={{ marginTop: '4px' }}>
                  {hintsRevealed === 0 ? 'Show First Hint' : `Show Next Hint (${hintsRevealed}/${hints.length})`}
                </Button>
              )}
            </div>
          )}

          {/* Suggested Fixes (progressive) */}
          {suggestedFixes.length > 0 && (
            <div style={fixSectionStyle}>
              <h4 style={sectionTitleStyle}>
                {'\u2692'} Suggested Fixes
              </h4>
              {suggestedFixes.slice(0, fixesRevealed).map((fix, idx) => (
                <div key={idx} className="studyhub-debug-fix">
                  <span style={{
                    fontFamily: THEME.fonts.mono,
                    fontSize: '0.72rem',
                    color: THEME.colors.success,
                    display: 'block',
                    marginBottom: '6px',
                  }}>
                    Fix {idx + 1}
                  </span>
                  {typeof fix === 'string' ? (
                    <span style={{
                      fontFamily: THEME.fonts.body,
                      fontSize: '0.88rem',
                      color: THEME.colors.textPrimary,
                      lineHeight: 1.6,
                    }}>
                      {fix}
                    </span>
                  ) : (
                    <div>
                      {fix.description && (
                        <p style={{
                          fontFamily: THEME.fonts.body,
                          fontSize: '0.88rem',
                          color: THEME.colors.textPrimary,
                          margin: '0 0 8px 0',
                          lineHeight: 1.6,
                        }}>
                          {fix.description}
                        </p>
                      )}
                      {fix.code && (
                        <CodeBlock
                          code={fix.code}
                          language={fix.language || 'python'}
                          title="Suggested Change"
                        />
                      )}
                    </div>
                  )}
                </div>
              ))}
              {fixesRevealed < suggestedFixes.length && (
                <Button variant="ghost" onClick={revealNextFix} style={{ marginTop: '4px' }}>
                  {fixesRevealed === 0 ? 'Show First Fix' : `Show Next Fix (${fixesRevealed}/${suggestedFixes.length})`}
                </Button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default DebugHelper;
