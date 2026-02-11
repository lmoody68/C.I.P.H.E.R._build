/**
 * ConceptDetail.jsx
 * =================
 * C.I.P.H.E.R. v3.0 — IT Knowledge Encyclopedia
 * Agent H4 Build
 *
 * Full concept display with level toggle (Beginner / Intermediate / Expert).
 * Explanation text, code examples via CodeBlock, related concepts as
 * clickable tags, and sources.
 *
 * Props:
 *   concept — string | { title, name, ... }
 *   data    — { explanation, explanations, codeExamples, relatedConcepts, sources, ... }
 */

import React, { useState, useCallback } from 'react';
import THEME from '../../utils/theme';
import { useResponsive } from '../../hooks/useResponsive';
import { EXPERIENCE_LEVELS } from '../../utils/constants';
import CodeBlock from '../common/CodeBlock';
import Badge from '../common/Badge';

/* ------------------------------------------------------------------ */
/*  Inline styles                                                      */
/* ------------------------------------------------------------------ */

const sx = {
  container: {
    background: THEME.colors.bgSecondary,
    border: `1px solid ${THEME.colors.border}`,
    borderRadius: THEME.borderRadius.lg,
    padding: '1.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
  },

  header: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
    borderBottom: `1px solid ${THEME.colors.border}`,
    paddingBottom: '1rem',
  },

  titleRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '1rem',
    flexWrap: 'wrap',
  },

  title: {
    fontFamily: THEME.fonts.heading,
    fontSize: '1.3rem',
    fontWeight: 700,
    color: THEME.colors.cyan,
    margin: 0,
    letterSpacing: '0.05em',
    textShadow: `0 0 8px ${THEME.colors.cyan}33`,
  },

  domainBadge: {
    fontFamily: THEME.fonts.mono,
    fontSize: '0.68rem',
    padding: '0.2rem 0.6rem',
    borderRadius: THEME.borderRadius.pill,
    background: `${THEME.colors.cyan}12`,
    border: `1px solid ${THEME.colors.cyan}30`,
    color: THEME.colors.cyan,
    whiteSpace: 'nowrap',
  },

  sectionLabel: {
    fontFamily: THEME.fonts.heading,
    fontSize: '0.72rem',
    fontWeight: 600,
    letterSpacing: '0.12em',
    textTransform: 'uppercase',
    color: THEME.colors.cyan,
    margin: '0 0 0.5rem 0',
  },

  levelToggle: {
    display: 'flex',
    gap: '0.4rem',
    flexWrap: 'wrap',
  },

  levelBtn: (active) => ({
    padding: '0.4rem 0.85rem',
    borderRadius: THEME.borderRadius.md,
    fontSize: '0.76rem',
    fontFamily: THEME.fonts.body,
    fontWeight: 600,
    cursor: 'pointer',
    border: `1px solid ${active ? THEME.colors.cyan : THEME.colors.border}`,
    background: active ? `${THEME.colors.cyan}18` : 'transparent',
    color: active ? THEME.colors.cyan : THEME.colors.textSecondary,
    transition: THEME.transitions.fast,
  }),

  explanation: {
    fontFamily: THEME.fonts.body,
    fontSize: '0.95rem',
    color: THEME.colors.textPrimary,
    lineHeight: 1.75,
    margin: 0,
    whiteSpace: 'pre-wrap',
  },

  codeSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },

  relatedTags: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '0.5rem',
  },

  relatedTag: (hovered) => ({
    display: 'inline-block',
    padding: '0.3rem 0.75rem',
    borderRadius: THEME.borderRadius.pill,
    fontSize: '0.76rem',
    fontFamily: THEME.fonts.mono,
    cursor: 'pointer',
    border: `1px solid ${hovered ? THEME.colors.cyan : THEME.colors.borderLight}`,
    background: hovered ? `${THEME.colors.cyan}15` : `${THEME.colors.bgTertiary}`,
    color: hovered ? THEME.colors.cyan : THEME.colors.textSecondary,
    transition: THEME.transitions.fast,
  }),

  sourcesList: {
    listStyle: 'none',
    margin: 0,
    padding: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: '0.4rem',
  },

  sourceItem: {
    fontFamily: THEME.fonts.mono,
    fontSize: '0.78rem',
    color: THEME.colors.textSecondary,
    padding: '0.35rem 0.65rem',
    borderRadius: THEME.borderRadius.sm,
    background: THEME.colors.bgTertiary,
    border: `1px solid ${THEME.colors.border}`,
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },

  sourceLink: {
    color: THEME.colors.cyan,
    textDecoration: 'none',
    transition: THEME.transitions.fast,
    wordBreak: 'break-all',
  },

  keyPointsBox: {
    background: `${THEME.colors.cyan}08`,
    border: `1px solid ${THEME.colors.cyan}25`,
    borderRadius: THEME.borderRadius.md,
    padding: '1rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },

  keyPoint: {
    fontFamily: THEME.fonts.body,
    fontSize: '0.88rem',
    color: THEME.colors.textPrimary,
    lineHeight: 1.6,
    margin: 0,
    paddingLeft: '1rem',
    borderLeft: `2px solid ${THEME.colors.cyan}40`,
  },
};

/* ------------------------------------------------------------------ */
/*  Related Tag sub-component                                          */
/* ------------------------------------------------------------------ */

const RelatedTag = ({ tag, onClick }) => {
  const [hovered, setHovered] = React.useState(false);

  return (
    <span
      className="itk-related-tag"
      style={sx.relatedTag(hovered)}
      onClick={() => onClick(tag)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {tag}
    </span>
  );
};

/* ------------------------------------------------------------------ */
/*  Main Component                                                     */
/* ------------------------------------------------------------------ */

const ConceptDetail = ({ concept, data }) => {
  const { isMobile } = useResponsive();
  const [activeLevel, setActiveLevel] = useState('intermediate');

  /* --- Derive display values --- */
  const conceptTitle = typeof concept === 'string'
    ? concept
    : concept?.title || concept?.name || 'Concept';

  const domain = data?.domain || data?.category || (typeof concept === 'object' ? concept?.domain : '') || '';

  /* Support multi-level explanations or single explanation */
  const explanations = data?.explanations || {};
  const singleExplanation = data?.explanation || data?.answer || data?.content || '';

  const currentExplanation =
    explanations[activeLevel] ||
    explanations.intermediate ||
    singleExplanation;

  const codeExamples = data?.codeExamples || data?.code_examples || data?.examples || [];
  const relatedConcepts = data?.relatedConcepts || data?.related_concepts || data?.related || [];
  const sources = data?.sources || data?.references || [];
  const keyPoints = data?.keyPoints || data?.key_points || data?.highlights || [];

  /* --- Handler for related concept click --- */
  const handleRelatedClick = useCallback((tag) => {
    /* Scroll to top and trigger a new search via the page */
    window.dispatchEvent(
      new CustomEvent('cipher-itk-navigate', { detail: { concept: tag } })
    );
  }, []);

  return (
    <div className="itk-concept-detail" style={sx.container}>
      {/* Header */}
      <div style={sx.header}>
        <div style={sx.titleRow}>
          <h2 style={sx.title}>{conceptTitle}</h2>
          {domain && <span style={sx.domainBadge}>{domain}</span>}
        </div>

        {/* Level toggle */}
        <div>
          <p style={{ ...sx.sectionLabel, marginBottom: '0.35rem' }}>
            Explanation Level
          </p>
          <div style={sx.levelToggle}>
            {EXPERIENCE_LEVELS.map((lvl) => (
              <button
                key={lvl.id}
                type="button"
                className="itk-level-toggle-btn"
                style={sx.levelBtn(activeLevel === lvl.id)}
                onClick={() => setActiveLevel(lvl.id)}
              >
                {lvl.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Key points */}
      {keyPoints.length > 0 && (
        <div>
          <p style={sx.sectionLabel}>Key Points</p>
          <div style={sx.keyPointsBox}>
            {keyPoints.map((point, idx) => (
              <p key={idx} style={sx.keyPoint}>{point}</p>
            ))}
          </div>
        </div>
      )}

      {/* Explanation */}
      {currentExplanation && (
        <div>
          <p style={sx.sectionLabel}>
            Explanation
            <Badge
              variant="info"
              style={{ marginLeft: '0.5rem', fontSize: '0.62rem' }}
            >
              {activeLevel.toUpperCase()}
            </Badge>
          </p>
          <p style={sx.explanation}>{currentExplanation}</p>
        </div>
      )}

      {/* Code Examples */}
      {codeExamples.length > 0 && (
        <div>
          <p style={sx.sectionLabel}>Code Examples</p>
          <div style={sx.codeSection}>
            {codeExamples.map((example, idx) => {
              const code = typeof example === 'string' ? example : example.code || '';
              const language = typeof example === 'string' ? 'bash' : example.language || 'bash';
              const title = typeof example === 'string' ? null : example.title || example.description || null;

              return (
                <CodeBlock
                  key={idx}
                  code={code}
                  language={language}
                  title={title}
                  showLineNumbers
                />
              );
            })}
          </div>
        </div>
      )}

      {/* Related Concepts */}
      {relatedConcepts.length > 0 && (
        <div>
          <p style={sx.sectionLabel}>Related Concepts</p>
          <div style={sx.relatedTags}>
            {relatedConcepts.map((tag, idx) => {
              const tagName = typeof tag === 'string' ? tag : tag.name || tag.title || '';
              return (
                <RelatedTag
                  key={idx}
                  tag={tagName}
                  onClick={handleRelatedClick}
                />
              );
            })}
          </div>
        </div>
      )}

      {/* Sources */}
      {sources.length > 0 && (
        <div>
          <p style={sx.sectionLabel}>Sources</p>
          <ul style={sx.sourcesList}>
            {sources.map((source, idx) => {
              const label = typeof source === 'string'
                ? source
                : source.title || source.name || source.url || `Source ${idx + 1}`;
              const url = typeof source === 'string'
                ? (source.startsWith('http') ? source : null)
                : source.url || null;

              return (
                <li key={idx} style={sx.sourceItem}>
                  <span style={{
                    fontFamily: THEME.fonts.mono,
                    fontSize: '0.65rem',
                    color: THEME.colors.textMuted,
                  }}>
                    [{idx + 1}]
                  </span>
                  {url ? (
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={sx.sourceLink}
                    >
                      {label}
                    </a>
                  ) : (
                    <span>{label}</span>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
};

export default ConceptDetail;
