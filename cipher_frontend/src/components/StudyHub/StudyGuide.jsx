// C.I.P.H.E.R. v3.0 — StudyGuide Component
// Agent H3 — Generated study guide with sections, concepts, prerequisites
// N.O.R.M.A. Pattern: inline CSS-in-JS + companion .css

import React, { useState, useEffect, useCallback } from 'react';
import THEME from '../../utils/theme';
import { useResponsive } from '../../hooks/useResponsive';
import Card from '../common/Card';
import Loading from '../common/Loading';
import Badge from '../common/Badge';
import Button from '../common/Button';

const StudyGuide = ({ notebookId }) => {
  const { isMobile } = useResponsive();

  const [guide, setGuide] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [expandedSections, setExpandedSections] = useState({});

  // Fetch study guide
  const fetchGuide = useCallback(async () => {
    if (!notebookId) return;
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/notebook/study-guide', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notebook_id: notebookId }),
      });
      if (!response.ok) throw new Error(`Study guide generation failed: ${response.status}`);
      const data = await response.json();
      setGuide(data);
      // Expand all sections by default
      const expanded = {};
      (data.sections || []).forEach((_, idx) => { expanded[idx] = true; });
      setExpandedSections(expanded);
    } catch (err) {
      console.error('[StudyGuide] fetch error:', err);
      setError(err.message || 'Failed to generate study guide');
    } finally {
      setLoading(false);
    }
  }, [notebookId]);

  useEffect(() => {
    fetchGuide();
  }, [fetchGuide]);

  const toggleSection = useCallback((idx) => {
    setExpandedSections((prev) => ({ ...prev, [idx]: !prev[idx] }));
  }, []);

  // ---- Inline Styles ----
  const titleStyle = {
    fontFamily: THEME.fonts.heading,
    fontSize: isMobile ? '1.1rem' : '1.3rem',
    color: THEME.colors.cyan,
    margin: '0 0 8px 0',
    letterSpacing: '2px',
    textAlign: 'center',
  };

  const metaRowStyle = {
    display: 'flex',
    justifyContent: 'center',
    gap: '16px',
    flexWrap: 'wrap',
    marginBottom: '28px',
  };

  const metaItemStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontFamily: THEME.fonts.mono,
    fontSize: '0.78rem',
    color: THEME.colors.textSecondary,
  };

  const sectionHeaderStyle = (isExpanded) => ({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '14px 18px',
    background: isExpanded ? 'rgba(0, 212, 255, 0.04)' : THEME.colors.bgCard,
    border: `1px solid ${isExpanded ? 'rgba(0, 212, 255, 0.2)' : THEME.colors.border}`,
    borderRadius: isExpanded ? '8px 8px 0 0' : THEME.borderRadius.md,
    cursor: 'pointer',
    transition: `all ${THEME.transitions.normal}`,
    marginBottom: isExpanded ? 0 : '8px',
  });

  const sectionTitleTextStyle = {
    fontFamily: THEME.fonts.heading,
    fontSize: isMobile ? '0.85rem' : '0.95rem',
    color: THEME.colors.cyan,
    margin: 0,
    letterSpacing: '1px',
  };

  const sectionBodyStyle = {
    padding: '18px',
    background: THEME.colors.bgSecondary,
    border: `1px solid ${THEME.colors.border}`,
    borderTop: 'none',
    borderRadius: '0 0 8px 8px',
    marginBottom: '8px',
  };

  const sectionContentStyle = {
    fontFamily: THEME.fonts.body,
    fontSize: '0.9rem',
    color: THEME.colors.textPrimary,
    lineHeight: 1.75,
    whiteSpace: 'pre-wrap',
  };

  const prerequisitesStyle = {
    marginBottom: '24px',
  };

  const prereqListStyle = {
    listStyle: 'none',
    padding: 0,
    margin: '8px 0 0 0',
  };

  const prereqItemStyle = {
    fontFamily: THEME.fonts.body,
    fontSize: '0.88rem',
    color: THEME.colors.textPrimary,
    padding: '6px 0 6px 16px',
    borderLeft: `2px solid ${THEME.colors.border}`,
    marginBottom: '4px',
  };

  const objectivesStyle = {
    marginBottom: '24px',
  };

  const objectiveItemStyle = {
    fontFamily: THEME.fonts.body,
    fontSize: '0.88rem',
    color: THEME.colors.textPrimary,
    padding: '6px 0 6px 16px',
    borderLeft: `2px solid ${THEME.colors.success}`,
    marginBottom: '4px',
  };

  const conceptsWrapStyle = {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '6px',
    marginBottom: '24px',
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

  const arrowStyle = (expanded) => ({
    color: THEME.colors.textMuted,
    fontSize: '0.75rem',
    transition: `transform ${THEME.transitions.normal}`,
    transform: expanded ? 'rotate(90deg)' : 'rotate(0deg)',
  });

  if (loading) return <Loading message="Generating study guide..." />;
  if (error) {
    return (
      <div style={errorBoxStyle}>
        <p>{error}</p>
        <Button variant="secondary" onClick={fetchGuide} style={{ marginTop: '12px' }}>
          Retry
        </Button>
      </div>
    );
  }
  if (!guide) return null;

  const sections = guide.sections || [];
  const keyConcepts = guide.key_concepts || [];
  const prerequisites = guide.prerequisites || [];
  const objectives = guide.learning_objectives || [];
  const estimatedTime = guide.estimated_study_time || null;

  return (
    <div>
      {/* ---- Title ---- */}
      <h2 style={titleStyle}>{guide.title || 'Study Guide'}</h2>

      {/* ---- Meta info ---- */}
      <div style={metaRowStyle}>
        <span style={metaItemStyle}>
          {'\u2630'} {sections.length} sections
        </span>
        <span style={metaItemStyle}>
          {'\u2726'} {keyConcepts.length} key concepts
        </span>
        {estimatedTime && (
          <span style={metaItemStyle}>
            {'\u23F1'} {estimatedTime}
          </span>
        )}
      </div>

      {/* ---- Prerequisites ---- */}
      {prerequisites.length > 0 && (
        <div style={prerequisitesStyle}>
          <Card title="Prerequisites" icon={'\u2609'}>
            <ul style={prereqListStyle}>
              {prerequisites.map((prereq, idx) => (
                <li key={idx} style={prereqItemStyle}>{prereq}</li>
              ))}
            </ul>
          </Card>
        </div>
      )}

      {/* ---- Learning Objectives ---- */}
      {objectives.length > 0 && (
        <div style={objectivesStyle}>
          <Card title="Learning Objectives" icon={'\u2713'}>
            <ul style={prereqListStyle}>
              {objectives.map((obj, idx) => (
                <li key={idx} style={objectiveItemStyle}>{obj}</li>
              ))}
            </ul>
          </Card>
        </div>
      )}

      {/* ---- Key Concepts ---- */}
      {keyConcepts.length > 0 && (
        <div style={conceptsWrapStyle}>
          {keyConcepts.map((concept, idx) => (
            <span key={idx} className="studyhub-guide-concept-tag">{concept}</span>
          ))}
        </div>
      )}

      {/* ---- Sections ---- */}
      {sections.map((section, idx) => (
        <div key={idx} className="studyhub-guide-section">
          <div
            style={sectionHeaderStyle(expandedSections[idx])}
            onClick={() => toggleSection(idx)}
          >
            <h4 style={sectionTitleTextStyle}>
              {section.title || `Section ${idx + 1}`}
            </h4>
            <span style={arrowStyle(expandedSections[idx])}>{'\u25B6'}</span>
          </div>
          {expandedSections[idx] && (
            <div style={sectionBodyStyle}>
              <div style={sectionContentStyle}>
                {section.content || section.text || 'No content available.'}
              </div>
              {section.key_points && section.key_points.length > 0 && (
                <div style={{ marginTop: '12px' }}>
                  <span style={{
                    fontFamily: THEME.fonts.heading,
                    fontSize: '0.78rem',
                    color: THEME.colors.cyan,
                    letterSpacing: '1px',
                    textTransform: 'uppercase',
                  }}>
                    Key Points
                  </span>
                  <ul style={{ ...prereqListStyle, marginTop: '8px' }}>
                    {section.key_points.map((point, pIdx) => (
                      <li key={pIdx} style={prereqItemStyle}>{point}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default StudyGuide;
