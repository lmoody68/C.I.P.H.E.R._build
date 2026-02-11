// C.I.P.H.E.R. v3.0 — CodeWalkthrough Component
// Agent H3 — Cell-by-cell walkthrough with syntax highlighting and explanations
// N.O.R.M.A. Pattern: inline CSS-in-JS + companion .css

import React, { useState, useCallback } from 'react';
import THEME from '../../utils/theme';
import { useResponsive } from '../../hooks/useResponsive';
import CodeBlock from '../common/CodeBlock';
import Card from '../common/Card';
import Loading from '../common/Loading';
import Button from '../common/Button';

const CodeWalkthrough = ({ notebookId, cells = [] }) => {
  const { isMobile } = useResponsive();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [expandedCells, setExpandedCells] = useState({});
  const [explanations, setExplanations] = useState({});
  const [loadingExplanation, setLoadingExplanation] = useState(null);
  const [viewMode, setViewMode] = useState('single'); // 'single' or 'all'

  // Fetch explanation for a specific cell
  const fetchExplanation = useCallback(async (cellIndex) => {
    if (explanations[cellIndex]) return; // already cached
    setLoadingExplanation(cellIndex);
    try {
      const response = await fetch('/api/notebook/explain-cell', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          notebook_id: notebookId,
          cell_index: cellIndex,
        }),
      });
      if (!response.ok) throw new Error(`Explanation failed: ${response.status}`);
      const data = await response.json();
      setExplanations((prev) => ({
        ...prev,
        [cellIndex]: data.explanation,
      }));
    } catch (err) {
      console.error('[CodeWalkthrough] explain error:', err);
      setExplanations((prev) => ({
        ...prev,
        [cellIndex]: 'Failed to load explanation. Please try again.',
      }));
    } finally {
      setLoadingExplanation(null);
    }
  }, [notebookId, explanations]);

  // Toggle cell expansion
  const toggleCell = useCallback((idx) => {
    setExpandedCells((prev) => ({
      ...prev,
      [idx]: !prev[idx],
    }));
    // Auto-fetch explanation when expanding
    if (!expandedCells[idx]) {
      fetchExplanation(idx);
    }
  }, [expandedCells, fetchExplanation]);

  // Navigation
  const goToPrev = useCallback(() => {
    setCurrentIndex((prev) => Math.max(0, prev - 1));
  }, []);

  const goToNext = useCallback(() => {
    setCurrentIndex((prev) => Math.min(cells.length - 1, prev + 1));
  }, [cells.length]);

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
    margin: '0 0 16px 0',
  };

  const viewToggleStyle = {
    display: 'flex',
    gap: '8px',
    marginBottom: '20px',
  };

  const viewBtnStyle = (active) => ({
    padding: '6px 16px',
    border: `1px solid ${active ? THEME.colors.cyan : THEME.colors.border}`,
    borderRadius: THEME.borderRadius.sm,
    background: active ? 'rgba(0, 212, 255, 0.1)' : 'transparent',
    color: active ? THEME.colors.cyan : THEME.colors.textMuted,
    fontFamily: THEME.fonts.body,
    fontSize: '0.82rem',
    fontWeight: 600,
    cursor: 'pointer',
    transition: `all ${THEME.transitions.fast}`,
  });

  const markdownContentStyle = {
    fontFamily: THEME.fonts.body,
    fontSize: '0.9rem',
    color: THEME.colors.textPrimary,
    lineHeight: 1.7,
    whiteSpace: 'pre-wrap',
  };

  const explanationTextStyle = {
    fontFamily: THEME.fonts.body,
    fontSize: '0.88rem',
    color: THEME.colors.textPrimary,
    lineHeight: 1.65,
    margin: 0,
  };

  const emptyStyle = {
    textAlign: 'center',
    padding: '48px 20px',
    fontFamily: THEME.fonts.body,
    fontSize: '0.95rem',
    color: THEME.colors.textMuted,
  };

  if (cells.length === 0) {
    return <div style={emptyStyle}>No cells available. Upload a notebook to begin the walkthrough.</div>;
  }

  // Render a single cell
  const renderCell = (cell, idx) => {
    const cellType = cell.cell_type || 'code';
    const source = Array.isArray(cell.source) ? cell.source.join('') : (cell.source || '');
    const isExpanded = expandedCells[idx];
    const explanation = explanations[idx];
    const isLoadingThis = loadingExplanation === idx;

    return (
      <div key={idx} className="studyhub-cell" style={{ animationDelay: `${idx * 0.05}s` }}>
        {/* Cell Header */}
        <div className="studyhub-cell-header" onClick={() => toggleCell(idx)}>
          <div className="studyhub-cell-label">
            <span className={`studyhub-cell-type-badge ${cellType}`}>
              {cellType}
            </span>
            <span>Cell [{idx}]</span>
          </div>
          <span className={`studyhub-cell-expand-icon${isExpanded ? ' expanded' : ''}`}>
            {'\u25B6'}
          </span>
        </div>

        {/* Cell Body — always show source */}
        <div className="studyhub-cell-body">
          {cellType === 'code' ? (
            <CodeBlock
              code={source}
              language={cell.language || 'python'}
              title={`Cell [${idx}]`}
              showLineNumbers
            />
          ) : (
            <div style={markdownContentStyle}>{source}</div>
          )}
        </div>

        {/* Explanation (expanded) */}
        {isExpanded && (
          <div className="studyhub-cell-explanation">
            {isLoadingThis ? (
              <Loading size={24} message="Generating explanation..." />
            ) : explanation ? (
              <p style={explanationTextStyle}>{explanation}</p>
            ) : (
              <p style={{ ...explanationTextStyle, color: THEME.colors.textMuted }}>
                Loading explanation...
              </p>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div>
      <h3 style={headerStyle}>{'\u25B6'} Code Walkthrough</h3>
      <p style={subtextStyle}>
        Navigate through cells step by step. Click any cell header to see its AI explanation.
      </p>

      {/* View mode toggle */}
      <div style={viewToggleStyle}>
        <button
          style={viewBtnStyle(viewMode === 'single')}
          onClick={() => setViewMode('single')}
        >
          Single Cell
        </button>
        <button
          style={viewBtnStyle(viewMode === 'all')}
          onClick={() => setViewMode('all')}
        >
          All Cells
        </button>
      </div>

      {/* ---- Single Cell View ---- */}
      {viewMode === 'single' && (
        <div>
          {renderCell(cells[currentIndex], currentIndex)}

          {/* Navigation */}
          <div className="studyhub-walkthrough-nav">
            <button
              className="studyhub-walkthrough-nav-btn"
              onClick={goToPrev}
              disabled={currentIndex === 0}
            >
              {'\u2190'} Previous
            </button>
            <span className="studyhub-walkthrough-counter">
              {currentIndex + 1} / {cells.length}
            </span>
            <button
              className="studyhub-walkthrough-nav-btn"
              onClick={goToNext}
              disabled={currentIndex === cells.length - 1}
            >
              Next {'\u2192'}
            </button>
          </div>

          {/* Quick explain button */}
          {!explanations[currentIndex] && loadingExplanation !== currentIndex && (
            <div style={{ textAlign: 'center', marginTop: '12px' }}>
              <Button
                variant="secondary"
                onClick={() => {
                  setExpandedCells((prev) => ({ ...prev, [currentIndex]: true }));
                  fetchExplanation(currentIndex);
                }}
              >
                Explain This Cell
              </Button>
            </div>
          )}
        </div>
      )}

      {/* ---- All Cells View ---- */}
      {viewMode === 'all' && (
        <div>
          {cells.map((cell, idx) => renderCell(cell, idx))}
        </div>
      )}
    </div>
  );
};

export default CodeWalkthrough;
