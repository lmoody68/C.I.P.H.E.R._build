// C.I.P.H.E.R. v3.0 — NotebookOverview Component
// Agent H3 — Notebook analysis display: stats, libraries, concepts, complexity
// N.O.R.M.A. Pattern: inline CSS-in-JS + companion .css

import React, { useState, useEffect, useCallback } from 'react';
import THEME from '../../utils/theme';
import { useResponsive } from '../../hooks/useResponsive';
import Card from '../common/Card';
import Loading from '../common/Loading';
import Badge from '../common/Badge';
import ProgressBar from '../common/ProgressBar';

const NotebookOverview = ({ notebookId, meta }) => {
  const { isMobile, isTablet } = useResponsive();

  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch analysis on mount or notebookId change
  const fetchAnalysis = useCallback(async () => {
    if (!notebookId) return;
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/notebook/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          notebook_id: notebookId,
          analysis_type: 'overview',
        }),
      });
      if (!response.ok) throw new Error(`Analysis failed: ${response.status}`);
      const data = await response.json();
      setAnalysis(data.results);
    } catch (err) {
      console.error('[NotebookOverview] analysis error:', err);
      setError(err.message || 'Failed to analyze notebook');
    } finally {
      setLoading(false);
    }
  }, [notebookId]);

  useEffect(() => {
    fetchAnalysis();
  }, [fetchAnalysis]);

  // ---- Inline Styles ----
  const sectionTitleStyle = {
    fontFamily: THEME.fonts.heading,
    fontSize: isMobile ? '0.9rem' : '1rem',
    color: THEME.colors.cyan,
    margin: '0 0 16px 0',
    letterSpacing: '1.5px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  };

  const sectionStyle = {
    marginBottom: '28px',
  };

  const libraryTagStyle = {
    display: 'inline-block',
    padding: '4px 12px',
    margin: '4px',
    borderRadius: THEME.borderRadius.pill,
    background: 'rgba(0, 212, 255, 0.08)',
    border: '1px solid rgba(0, 212, 255, 0.2)',
    fontFamily: THEME.fonts.mono,
    fontSize: '0.78rem',
    color: THEME.colors.cyan,
  };

  const conceptTagStyle = {
    display: 'inline-block',
    padding: '4px 12px',
    margin: '4px',
    borderRadius: THEME.borderRadius.pill,
    background: 'rgba(0, 255, 136, 0.08)',
    border: '1px solid rgba(0, 255, 136, 0.2)',
    fontFamily: THEME.fonts.body,
    fontSize: '0.82rem',
    color: THEME.colors.success,
  };

  const complexityBarColors = {
    low: THEME.colors.success,
    medium: THEME.colors.warning,
    high: THEME.colors.error,
  };

  const descriptionStyle = {
    fontFamily: THEME.fonts.body,
    fontSize: '0.9rem',
    color: THEME.colors.textSecondary,
    lineHeight: 1.65,
    margin: '0 0 8px 0',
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

  if (loading) return <Loading message="Analyzing notebook structure..." />;
  if (error) return <div style={errorBoxStyle}>{error}</div>;

  const complexityScore = analysis?.complexity_score || 0;
  const complexityLevel =
    complexityScore <= 33 ? 'low' : complexityScore <= 66 ? 'medium' : 'high';
  const libraries = analysis?.detected_libraries || [];
  const keyConcepts = analysis?.key_concepts || [];
  const summary = analysis?.summary || '';

  return (
    <div>
      {/* ---- Stats Grid ---- */}
      <div style={sectionStyle}>
        <h3 style={sectionTitleStyle}>{'\u25A6'} Notebook Statistics</h3>
        <div className="studyhub-overview-grid">
          <div className="studyhub-stat-card">
            <div className="studyhub-stat-value">
              {meta?.cellCount || analysis?.cell_count || 0}
            </div>
            <div className="studyhub-stat-label">Total Cells</div>
          </div>
          <div className="studyhub-stat-card">
            <div className="studyhub-stat-value">
              {meta?.codeCells || analysis?.code_cells || 0}
            </div>
            <div className="studyhub-stat-label">Code Cells</div>
          </div>
          <div className="studyhub-stat-card">
            <div className="studyhub-stat-value">
              {meta?.markdownCells || analysis?.markdown_cells || 0}
            </div>
            <div className="studyhub-stat-label">Markdown Cells</div>
          </div>
          <div className="studyhub-stat-card">
            <div className="studyhub-stat-value">
              {libraries.length}
            </div>
            <div className="studyhub-stat-label">Libraries</div>
          </div>
        </div>
      </div>

      {/* ---- Code/Markdown Ratio ---- */}
      <div style={sectionStyle}>
        <h3 style={sectionTitleStyle}>{'\u2261'} Cell Ratio</h3>
        <Card>
          <div style={{ display: 'flex', gap: '16px', flexDirection: isMobile ? 'column' : 'row' }}>
            <div style={{ flex: 1 }}>
              <ProgressBar
                value={meta?.codeCells || 0}
                max={(meta?.codeCells || 0) + (meta?.markdownCells || 0) || 1}
                label="Code cells"
                color={THEME.colors.cyan}
              />
            </div>
            <div style={{ flex: 1 }}>
              <ProgressBar
                value={meta?.markdownCells || 0}
                max={(meta?.codeCells || 0) + (meta?.markdownCells || 0) || 1}
                label="Markdown cells"
                color={THEME.colors.success}
              />
            </div>
          </div>
        </Card>
      </div>

      {/* ---- Complexity Score ---- */}
      <div style={sectionStyle}>
        <h3 style={sectionTitleStyle}>{'\u26A1'} Complexity Score</h3>
        <Card>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: '200px' }}>
              <ProgressBar
                value={complexityScore}
                max={100}
                label="Complexity"
                color={complexityBarColors[complexityLevel]}
              />
            </div>
            <Badge variant={complexityLevel === 'low' ? 'success' : complexityLevel === 'medium' ? 'warning' : 'error'}>
              {complexityLevel.toUpperCase()}
            </Badge>
          </div>
          {summary && <p style={{ ...descriptionStyle, marginTop: '12px' }}>{summary}</p>}
        </Card>
      </div>

      {/* ---- Detected Libraries ---- */}
      {libraries.length > 0 && (
        <div style={sectionStyle}>
          <h3 style={sectionTitleStyle}>{'\u2630'} Detected Libraries</h3>
          <Card>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
              {libraries.map((lib, idx) => (
                <span key={idx} style={libraryTagStyle}>{lib}</span>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* ---- Key Concepts ---- */}
      {keyConcepts.length > 0 && (
        <div style={sectionStyle}>
          <h3 style={sectionTitleStyle}>{'\u2726'} Key Concepts</h3>
          <Card>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
              {keyConcepts.map((concept, idx) => (
                <span key={idx} style={conceptTagStyle}>{concept}</span>
              ))}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

export default NotebookOverview;
