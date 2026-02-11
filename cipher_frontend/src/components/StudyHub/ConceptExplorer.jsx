// C.I.P.H.E.R. v3.0 — ConceptExplorer Component
// Agent H3 — Browse extracted concepts with multi-perspective explanations
// N.O.R.M.A. Pattern: inline CSS-in-JS + companion .css

import React, { useState, useEffect, useCallback } from 'react';
import THEME from '../../utils/theme';
import { useResponsive } from '../../hooks/useResponsive';
import Card from '../common/Card';
import Loading from '../common/Loading';
import MultiPerspective from './MultiPerspective';

const ConceptExplorer = ({ notebookId }) => {
  const { isMobile } = useResponsive();

  const [concepts, setConcepts] = useState([]);
  const [selectedConcept, setSelectedConcept] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch concepts from notebook analysis
  const fetchConcepts = useCallback(async () => {
    if (!notebookId) return;
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/notebook/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          notebook_id: notebookId,
          analysis_type: 'concepts',
        }),
      });
      if (!response.ok) throw new Error(`Concept extraction failed: ${response.status}`);
      const data = await response.json();
      setConcepts(data.results?.concepts || data.results?.key_concepts || []);
    } catch (err) {
      console.error('[ConceptExplorer] fetch error:', err);
      setError(err.message || 'Failed to extract concepts');
    } finally {
      setLoading(false);
    }
  }, [notebookId]);

  useEffect(() => {
    fetchConcepts();
  }, [fetchConcepts]);

  const handleConceptClick = useCallback((concept) => {
    setSelectedConcept(concept === selectedConcept ? null : concept);
  }, [selectedConcept]);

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

  const backBtnStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    padding: '6px 14px',
    border: `1px solid ${THEME.colors.border}`,
    borderRadius: THEME.borderRadius.sm,
    background: 'transparent',
    color: THEME.colors.textSecondary,
    fontFamily: THEME.fonts.body,
    fontSize: '0.85rem',
    cursor: 'pointer',
    transition: `all ${THEME.transitions.fast}`,
    marginBottom: '20px',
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

  const emptyStyle = {
    textAlign: 'center',
    padding: '40px',
    fontFamily: THEME.fonts.body,
    fontSize: '0.95rem',
    color: THEME.colors.textMuted,
  };

  if (loading) return <Loading message="Extracting concepts..." />;
  if (error) return <div style={errorBoxStyle}>{error}</div>;

  // Show multi-perspective view for selected concept
  if (selectedConcept) {
    return (
      <div>
        <button
          style={backBtnStyle}
          onClick={() => setSelectedConcept(null)}
          onMouseEnter={(e) => { e.target.style.borderColor = THEME.colors.cyan; e.target.style.color = THEME.colors.cyan; }}
          onMouseLeave={(e) => { e.target.style.borderColor = THEME.colors.border; e.target.style.color = THEME.colors.textSecondary; }}
        >
          {'\u2190'} Back to concepts
        </button>
        <MultiPerspective concept={selectedConcept} />
      </div>
    );
  }

  return (
    <div>
      <h3 style={headerStyle}>{'\u2726'} Concept Explorer</h3>
      <p style={subtextStyle}>
        Click a concept to explore it from multiple perspectives: Mathematical, Code, Practical, Visual, and Research.
      </p>

      {concepts.length === 0 ? (
        <div style={emptyStyle}>No concepts extracted yet. Upload a notebook to begin.</div>
      ) : (
        <div className="studyhub-concept-grid">
          {concepts.map((concept, idx) => {
            const conceptName = typeof concept === 'string' ? concept : concept.name || concept.label;
            return (
              <div
                key={idx}
                className={`studyhub-concept-chip${selectedConcept === conceptName ? ' selected' : ''}`}
                onClick={() => handleConceptClick(conceptName)}
              >
                <span style={{ fontFamily: THEME.fonts.body, fontWeight: 600 }}>
                  {conceptName}
                </span>
                {concept.category && (
                  <span style={{
                    display: 'block',
                    fontFamily: THEME.fonts.mono,
                    fontSize: '0.7rem',
                    color: THEME.colors.textMuted,
                    marginTop: '4px',
                  }}>
                    {concept.category}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ConceptExplorer;
