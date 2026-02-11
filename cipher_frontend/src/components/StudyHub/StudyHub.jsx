// C.I.P.H.E.R. v3.0 — StudyHub Main Container
// Agent H3 — Jupyter Notebook Study Hub Frontend (Flagship Module)
// N.O.R.M.A. Pattern: inline CSS-in-JS + companion .css for animations

import React, { useState, useCallback } from 'react';
import THEME from '../../utils/theme';
import { useApp } from '../../contexts/AppContext';
import { useResponsive } from '../../hooks/useResponsive';
import Loading from '../common/Loading';
import NotebookUpload from './NotebookUpload';
import NotebookOverview from './NotebookOverview';
import ConceptExplorer from './ConceptExplorer';
import CodeWalkthrough from './CodeWalkthrough';
import StudyGuide from './StudyGuide';
import FlashcardViewer from './FlashcardViewer';
import PracticeProblems from './PracticeProblems';
import DebugHelper from './DebugHelper';
import FormulaVerifier from './FormulaVerifier';
import MultiPerspective from './MultiPerspective';
import ExamPrep from './ExamPrep';
import './StudyHub.css';

// Sub-tab definitions
const TABS = [
  { key: 'upload', label: 'Upload', icon: '\u2191' },
  { key: 'overview', label: 'Overview', icon: '\u25A6' },
  { key: 'walkthrough', label: 'Code Walkthrough', icon: '\u25B6' },
  { key: 'study-guide', label: 'Study Guide', icon: '\u2630' },
  { key: 'flashcards', label: 'Flashcards', icon: '\u2B12' },
  { key: 'practice', label: 'Practice', icon: '\u270E' },
  { key: 'debug', label: 'Debug', icon: '\u2699' },
];

const StudyHub = () => {
  const { setGlobalLoading } = useApp();
  const { isMobile, isTablet } = useResponsive();

  // Core state
  const [activeTab, setActiveTab] = useState('upload');
  const [notebookId, setNotebookId] = useState(null);
  const [notebookMeta, setNotebookMeta] = useState(null);
  const [cells, setCells] = useState([]);
  const [flashcards, setFlashcards] = useState([]);
  const [loading, setLoading] = useState(false);

  // Upload success handler — transitions to overview
  const handleUploadSuccess = useCallback((result) => {
    setNotebookId(result.notebook_id);
    setNotebookMeta({
      cellCount: result.cell_count,
      codeCells: result.code_cells,
      markdownCells: result.markdown_cells,
    });
    setCells(result.cells || []);
    setActiveTab('overview');
  }, []);

  // Generate flashcards handler
  const handleGenerateFlashcards = useCallback(async (numCards = 10) => {
    if (!notebookId) return;
    setLoading(true);
    try {
      const response = await fetch('/api/notebook/flashcards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notebook_id: notebookId, num_cards: numCards }),
      });
      if (!response.ok) throw new Error(`Flashcard generation failed: ${response.status}`);
      const data = await response.json();
      setFlashcards(data.cards || []);
      setActiveTab('flashcards');
    } catch (err) {
      console.error('[StudyHub] flashcard generation error:', err);
    } finally {
      setLoading(false);
    }
  }, [notebookId]);

  // Tab click handler — prevent navigation without notebook
  const handleTabClick = useCallback((tabKey) => {
    if (tabKey !== 'upload' && tabKey !== 'debug' && !notebookId) {
      return; // silently refuse — notebook required
    }
    setActiveTab(tabKey);
  }, [notebookId]);

  // Reset notebook
  const handleReset = useCallback(() => {
    setNotebookId(null);
    setNotebookMeta(null);
    setCells([]);
    setFlashcards([]);
    setActiveTab('upload');
  }, []);

  // ---- Inline Styles (N.O.R.M.A.) ----
  const containerStyle = {
    width: '100%',
    maxWidth: '1200px',
    margin: '0 auto',
    padding: isMobile ? '16px' : isTablet ? '24px' : '32px',
    boxSizing: 'border-box',
    minHeight: '100%',
  };

  const headerStyle = {
    display: 'flex',
    alignItems: isMobile ? 'flex-start' : 'center',
    justifyContent: 'space-between',
    flexDirection: isMobile ? 'column' : 'row',
    gap: '12px',
    marginBottom: isMobile ? '20px' : '28px',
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
    fontSize: isMobile ? '0.82rem' : '0.95rem',
    color: THEME.colors.textSecondary,
    margin: '4px 0 0 0',
  };

  const tabBarWrapperStyle = {
    marginBottom: '24px',
    borderBottom: `1px solid ${THEME.colors.border}`,
  };

  const notebookBadgeStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    padding: '4px 12px',
    borderRadius: THEME.borderRadius.pill,
    background: 'rgba(0, 255, 136, 0.1)',
    border: '1px solid rgba(0, 255, 136, 0.25)',
    fontFamily: THEME.fonts.mono,
    fontSize: '0.72rem',
    color: THEME.colors.success,
    letterSpacing: '0.5px',
  };

  const resetBtnStyle = {
    background: 'none',
    border: 'none',
    color: THEME.colors.textMuted,
    fontFamily: THEME.fonts.body,
    fontSize: '0.8rem',
    cursor: 'pointer',
    padding: '4px 8px',
    transition: `color ${THEME.transitions.fast}`,
  };

  const contentStyle = {
    animation: 'fadeIn 0.3s ease',
  };

  // Determine if tab should be disabled
  const isTabDisabled = (tabKey) => {
    if (tabKey === 'upload' || tabKey === 'debug') return false;
    return !notebookId;
  };

  return (
    <div className="studyhub-container" style={containerStyle}>
      {/* ---- Header ---- */}
      <div style={headerStyle}>
        <div>
          <h1 style={titleStyle}>// Study Hub</h1>
          <p style={subtitleStyle}>
            Jupyter Notebook analysis, study tools, and exam preparation
          </p>
        </div>
        {notebookId && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={notebookBadgeStyle}>
              {'\u2713'} Notebook loaded
            </span>
            <button
              style={resetBtnStyle}
              onClick={handleReset}
              onMouseEnter={(e) => { e.target.style.color = THEME.colors.error; }}
              onMouseLeave={(e) => { e.target.style.color = THEME.colors.textMuted; }}
            >
              Reset
            </button>
          </div>
        )}
      </div>

      {/* ---- Sub-tab Bar ---- */}
      <div style={tabBarWrapperStyle}>
        <div className="studyhub-tab-bar">
          {TABS.map((tab) => {
            const disabled = isTabDisabled(tab.key);
            return (
              <button
                key={tab.key}
                className={`studyhub-tab-btn${activeTab === tab.key ? ' active' : ''}`}
                onClick={() => handleTabClick(tab.key)}
                disabled={disabled}
                style={{
                  opacity: disabled ? 0.4 : 1,
                  cursor: disabled ? 'not-allowed' : 'pointer',
                }}
                title={disabled ? 'Upload a notebook first' : tab.label}
              >
                <span style={{ marginRight: '6px' }}>{tab.icon}</span>
                {!isMobile && tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ---- Tab Content ---- */}
      <div style={contentStyle}>
        {loading && <Loading message="Processing notebook data..." />}

        {!loading && activeTab === 'upload' && (
          <NotebookUpload onUploadSuccess={handleUploadSuccess} />
        )}

        {!loading && activeTab === 'overview' && notebookId && (
          <NotebookOverview
            notebookId={notebookId}
            meta={notebookMeta}
          />
        )}

        {!loading && activeTab === 'walkthrough' && notebookId && (
          <CodeWalkthrough
            notebookId={notebookId}
            cells={cells}
          />
        )}

        {!loading && activeTab === 'study-guide' && notebookId && (
          <StudyGuide notebookId={notebookId} />
        )}

        {!loading && activeTab === 'flashcards' && notebookId && (
          <FlashcardViewer
            cards={flashcards}
            notebookId={notebookId}
            onGenerate={handleGenerateFlashcards}
          />
        )}

        {!loading && activeTab === 'practice' && notebookId && (
          <PracticeProblems notebookId={notebookId} />
        )}

        {!loading && activeTab === 'debug' && (
          <DebugHelper />
        )}
      </div>
    </div>
  );
};

export default StudyHub;
