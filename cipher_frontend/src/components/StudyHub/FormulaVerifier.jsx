// C.I.P.H.E.R. v3.0 — FormulaVerifier Component
// Agent H3 — Formula input, verification, simplified form, LaTeX-style display
// N.O.R.M.A. Pattern: inline CSS-in-JS + companion .css

import React, { useState, useCallback } from 'react';
import THEME from '../../utils/theme';
import { useResponsive } from '../../hooks/useResponsive';
import Button from '../common/Button';
import Card from '../common/Card';
import Badge from '../common/Badge';
import Loading from '../common/Loading';

const FormulaVerifier = () => {
  const { isMobile } = useResponsive();

  const [formula, setFormula] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [history, setHistory] = useState([]);

  // Submit formula for verification
  const handleVerify = useCallback(async () => {
    if (!formula.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const response = await fetch('/api/notebook/verify-formula', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ formula: formula.trim() }),
      });
      if (!response.ok) throw new Error(`Verification failed: ${response.status}`);
      const data = await response.json();
      setResult(data);
      // Add to history
      setHistory((prev) => [
        { formula: formula.trim(), result: data, timestamp: Date.now() },
        ...prev.slice(0, 9), // keep last 10
      ]);
    } catch (err) {
      console.error('[FormulaVerifier] verify error:', err);
      setError(err.message || 'Failed to verify formula');
    } finally {
      setLoading(false);
    }
  }, [formula]);

  // Load from history
  const loadFromHistory = useCallback((item) => {
    setFormula(item.formula);
    setResult(item.result);
    setError(null);
  }, []);

  // Clear
  const handleClear = useCallback(() => {
    setFormula('');
    setResult(null);
    setError(null);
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

  const inputWrapStyle = {
    display: 'flex',
    gap: '12px',
    marginBottom: '24px',
    flexDirection: isMobile ? 'column' : 'row',
  };

  const inputStyle = {
    flex: 1,
    padding: '12px 16px',
    borderRadius: THEME.borderRadius.md,
    border: `1px solid ${THEME.colors.border}`,
    background: THEME.colors.bgInput,
    color: THEME.colors.textPrimary,
    fontFamily: THEME.fonts.mono,
    fontSize: '1rem',
    letterSpacing: '0.5px',
  };

  const resultSectionStyle = {
    marginBottom: '24px',
  };

  const verificationBannerStyle = (isCorrect) => ({
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '14px 18px',
    borderRadius: THEME.borderRadius.md,
    background: isCorrect ? 'rgba(0, 255, 136, 0.06)' : 'rgba(255, 68, 68, 0.06)',
    border: `1px solid ${isCorrect ? 'rgba(0, 255, 136, 0.25)' : 'rgba(255, 68, 68, 0.25)'}`,
    marginBottom: '16px',
  });

  const verificationTextStyle = {
    fontFamily: THEME.fonts.body,
    fontSize: '0.92rem',
    color: THEME.colors.textPrimary,
    lineHeight: 1.6,
  };

  const simplifiedSectionStyle = {
    marginTop: '16px',
  };

  const simplifiedLabelStyle = {
    fontFamily: THEME.fonts.heading,
    fontSize: '0.78rem',
    color: THEME.colors.cyan,
    letterSpacing: '1px',
    textTransform: 'uppercase',
    marginBottom: '8px',
  };

  const noteStyle = {
    fontFamily: THEME.fonts.body,
    fontSize: '0.85rem',
    color: THEME.colors.textSecondary,
    lineHeight: 1.6,
    padding: '10px 14px',
    borderLeft: `2px solid ${THEME.colors.border}`,
    marginTop: '12px',
  };

  const historyTitleStyle = {
    fontFamily: THEME.fonts.heading,
    fontSize: '0.82rem',
    color: THEME.colors.textMuted,
    letterSpacing: '1px',
    textTransform: 'uppercase',
    marginBottom: '10px',
  };

  const historyItemStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '8px 12px',
    borderRadius: THEME.borderRadius.sm,
    border: `1px solid ${THEME.colors.border}`,
    background: THEME.colors.bgCard,
    marginBottom: '6px',
    cursor: 'pointer',
    transition: `all ${THEME.transitions.fast}`,
  };

  const historyFormulaStyle = {
    fontFamily: THEME.fonts.mono,
    fontSize: '0.82rem',
    color: THEME.colors.textPrimary,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    maxWidth: '70%',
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

  return (
    <div>
      <h3 style={headerStyle}>{'\u2211'} Formula Verifier</h3>
      <p style={subtextStyle}>
        Enter a mathematical formula or expression to verify its correctness,
        see its simplified form, and get detailed verification notes.
      </p>

      {/* ---- Input ---- */}
      <div style={inputWrapStyle}>
        <input
          type="text"
          style={inputStyle}
          value={formula}
          onChange={(e) => setFormula(e.target.value)}
          placeholder="e.g., E = mc^2, F = ma, PV = nRT ..."
          onKeyDown={(e) => { if (e.key === 'Enter') handleVerify(); }}
        />
        <div style={{ display: 'flex', gap: '8px' }}>
          <Button onClick={handleVerify} loading={loading} disabled={!formula.trim()}>
            Verify
          </Button>
          <Button variant="ghost" onClick={handleClear}>
            Clear
          </Button>
        </div>
      </div>

      {error && <div style={errorBoxStyle}>{error}</div>}
      {loading && <Loading message="Verifying formula..." />}

      {/* ---- Result ---- */}
      {!loading && result && (
        <div style={resultSectionStyle}>
          {/* Formula display (LaTeX-style) */}
          <div className="studyhub-formula-display" style={{ marginBottom: '16px' }}>
            {formula}
          </div>

          {/* Correctness banner */}
          <div style={verificationBannerStyle(result.is_correct)}>
            <Badge variant={result.is_correct ? 'success' : 'error'}>
              {result.is_correct ? 'VERIFIED' : 'ISSUE FOUND'}
            </Badge>
            <span style={verificationTextStyle}>
              {result.verification || (result.is_correct ? 'Formula is correct.' : 'Formula has issues.')}
            </span>
          </div>

          {/* Simplified form */}
          {result.simplified_form && (
            <div style={simplifiedSectionStyle}>
              <div style={simplifiedLabelStyle}>Simplified Form</div>
              <div className="studyhub-formula-display">
                {result.simplified_form}
              </div>
            </div>
          )}

          {/* Notes */}
          {result.notes && (
            <div style={noteStyle}>
              {result.notes}
            </div>
          )}
        </div>
      )}

      {/* ---- History ---- */}
      {history.length > 0 && (
        <div style={{ marginTop: '32px' }}>
          <div style={historyTitleStyle}>Recent Verifications</div>
          {history.map((item, idx) => (
            <div
              key={idx}
              style={historyItemStyle}
              onClick={() => loadFromHistory(item)}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = THEME.colors.cyan;
                e.currentTarget.style.background = 'rgba(0, 212, 255, 0.04)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = THEME.colors.border;
                e.currentTarget.style.background = THEME.colors.bgCard;
              }}
            >
              <span style={historyFormulaStyle}>{item.formula}</span>
              <Badge variant={item.result.is_correct ? 'success' : 'error'}>
                {item.result.is_correct ? '\u2713' : '\u2717'}
              </Badge>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FormulaVerifier;
