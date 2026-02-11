// C.I.P.H.E.R. v3.0 — Documentation Writer Component
// N.O.R.M.A. pattern: inline CSS-in-JS + companion .css file

import React, { useState, useCallback, useMemo } from 'react';
import THEME from '../../utils/theme';
import { useSession } from '../../contexts/SessionContext';
import { useResponsive } from '../../hooks/useResponsive';
import Button from '../common/Button';
import Card from '../common/Card';
import ProgressBar from '../common/ProgressBar';
import './HelpDesk.css';

/**
 * Template sections for internal KB documentation.
 * Each section has an id, label, placeholder hint, and weight for scoring.
 */
const DOC_SECTIONS = [
  {
    id: 'problem',
    label: 'Problem',
    hint: 'Describe the reported issue clearly. Include symptoms, error messages, and affected systems.',
    weight: 25,
    minLength: 40,
  },
  {
    id: 'environment',
    label: 'Environment',
    hint: 'Specify OS, software versions, hardware, network config, and any relevant context.',
    weight: 20,
    minLength: 30,
  },
  {
    id: 'solution',
    label: 'Solution',
    hint: 'Step-by-step resolution instructions. Be specific enough that another technician can follow them.',
    weight: 35,
    minLength: 60,
  },
  {
    id: 'prevention',
    label: 'Prevention',
    hint: 'Recommendations to prevent recurrence. Include configuration changes, user training, or monitoring.',
    weight: 20,
    minLength: 30,
  },
];

/**
 * Score the documentation based on completeness.
 * Returns { total, sections: [{ id, score, maxScore, feedback }] }
 */
const scoreDocumentation = (fields) => {
  const results = DOC_SECTIONS.map((section) => {
    const text = (fields[section.id] || '').trim();
    let score = 0;
    let feedback = '';

    if (!text) {
      feedback = 'Section is empty.';
    } else if (text.length < section.minLength) {
      score = Math.round(section.weight * 0.4);
      feedback = `Too brief. Aim for at least ${section.minLength} characters of detail.`;
    } else if (text.length < section.minLength * 2) {
      score = Math.round(section.weight * 0.7);
      feedback = 'Adequate, but more detail would improve clarity.';
    } else {
      score = section.weight;
      feedback = 'Well documented.';
    }

    return {
      id: section.id,
      label: section.label,
      score,
      maxScore: section.weight,
      feedback,
    };
  });

  const total = results.reduce((sum, r) => sum + r.score, 0);
  return { total, sections: results };
};

const DocumentationWriter = ({ ticket, evaluation, onBack }) => {
  const { addSession } = useSession();
  const { isMobile } = useResponsive();

  // Fields state — one entry per DOC_SECTIONS id
  const [fields, setFields] = useState({
    problem: '',
    environment: '',
    solution: '',
    prevention: '',
  });

  const [scored, setScored] = useState(false);
  const [result, setResult] = useState(null);

  // Update a single field
  const handleFieldChange = useCallback((id, value) => {
    setFields(prev => ({ ...prev, [id]: value }));
    // Reset score when content changes
    if (scored) {
      setScored(false);
      setResult(null);
    }
  }, [scored]);

  // Calculate current completeness in real-time (lightweight preview)
  const completeness = useMemo(() => {
    let filled = 0;
    DOC_SECTIONS.forEach(s => {
      if ((fields[s.id] || '').trim().length >= s.minLength) filled++;
    });
    return Math.round((filled / DOC_SECTIONS.length) * 100);
  }, [fields]);

  // Score the documentation
  const handleScore = useCallback(() => {
    const res = scoreDocumentation(fields);
    setResult(res);
    setScored(true);

    // Save to session
    addSession({
      type: 'help-desk-documentation',
      title: `KB Doc: ${ticket?.title || 'Unknown Ticket'}`,
      summary: `Documentation score: ${res.total}/100`,
      data: {
        ticket,
        documentation: fields,
        score: res,
      },
    });
  }, [fields, ticket, addSession]);

  // Derive score color
  const getScoreColor = (score) => {
    if (score >= 80) return THEME.colors.success;
    if (score >= 60) return THEME.colors.warning;
    return THEME.colors.error;
  };

  // -- Inline styles --
  const styles = {
    container: {
      maxWidth: '900px',
      margin: '0 auto',
    },
    headerRow: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: THEME.spacing.xxl,
      flexWrap: 'wrap',
      gap: THEME.spacing.md,
    },
    headerTitle: {
      fontFamily: THEME.fonts.heading,
      fontSize: isMobile ? THEME.fontSizes.xl : THEME.fontSizes.xxl,
      color: THEME.colors.textWhite,
      margin: 0,
      letterSpacing: '1px',
    },
    headerAccent: {
      color: THEME.colors.cyan,
    },
    ticketRef: {
      fontFamily: THEME.fonts.mono,
      fontSize: THEME.fontSizes.xs,
      color: THEME.colors.textMuted,
      background: THEME.colors.bgCard,
      padding: `${THEME.spacing.xs} ${THEME.spacing.md}`,
      borderRadius: THEME.borderRadius.pill,
    },
    completenessBar: {
      marginBottom: THEME.spacing.xxl,
    },
    sectionCard: {
      background: THEME.colors.bgSecondary,
      borderRadius: THEME.borderRadius.lg,
      border: `1px solid ${THEME.colors.border}`,
      padding: THEME.spacing.xxl,
      marginBottom: THEME.spacing.xl,
    },
    sectionHeader: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: THEME.spacing.md,
    },
    sectionLabel: {
      fontFamily: THEME.fonts.heading,
      fontSize: THEME.fontSizes.base,
      color: THEME.colors.cyan,
      letterSpacing: '1px',
      textTransform: 'uppercase',
    },
    sectionWeight: {
      fontFamily: THEME.fonts.mono,
      fontSize: THEME.fontSizes.xs,
      color: THEME.colors.textMuted,
    },
    sectionHint: {
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.sm,
      color: THEME.colors.textSecondary,
      marginBottom: THEME.spacing.md,
      lineHeight: 1.5,
      fontStyle: 'italic',
    },
    textarea: {
      width: '100%',
      minHeight: '120px',
      padding: THEME.spacing.lg,
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.base,
      color: THEME.colors.textPrimary,
      background: THEME.colors.bgInput,
      border: `1px solid ${THEME.colors.border}`,
      borderRadius: THEME.borderRadius.md,
      resize: 'vertical',
      outline: 'none',
      transition: THEME.transitions.fast,
      lineHeight: 1.6,
      boxSizing: 'border-box',
    },
    charCount: {
      fontFamily: THEME.fonts.mono,
      fontSize: THEME.fontSizes.xs,
      color: THEME.colors.textMuted,
      textAlign: 'right',
      marginTop: THEME.spacing.xs,
    },
    actionsRow: {
      display: 'flex',
      justifyContent: 'center',
      gap: THEME.spacing.lg,
      marginTop: THEME.spacing.xxl,
      flexWrap: 'wrap',
    },
    scoreContainer: {
      marginTop: THEME.spacing.xxl,
    },
    scoreHeader: {
      textAlign: 'center',
      padding: THEME.spacing.xxl,
      background: THEME.colors.bgCard,
      borderRadius: THEME.borderRadius.lg,
      border: `1px solid ${THEME.colors.border}`,
      marginBottom: THEME.spacing.xl,
    },
    scoreValue: {
      fontFamily: THEME.fonts.heading,
      fontSize: '3rem',
      margin: 0,
      letterSpacing: '2px',
    },
    scoreSublabel: {
      fontFamily: THEME.fonts.mono,
      fontSize: THEME.fontSizes.xs,
      color: THEME.colors.textSecondary,
      textTransform: 'uppercase',
      letterSpacing: '2px',
      marginTop: THEME.spacing.sm,
    },
    sectionScoreRow: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: `${THEME.spacing.md} ${THEME.spacing.lg}`,
      background: THEME.colors.bgSecondary,
      borderRadius: THEME.borderRadius.md,
      border: `1px solid ${THEME.colors.border}`,
      marginBottom: THEME.spacing.sm,
    },
    sectionScoreLabel: {
      fontFamily: THEME.fonts.heading,
      fontSize: THEME.fontSizes.sm,
      color: THEME.colors.textPrimary,
      letterSpacing: '0.5px',
    },
    sectionScoreValue: {
      fontFamily: THEME.fonts.mono,
      fontSize: THEME.fontSizes.sm,
      fontWeight: 700,
    },
    sectionFeedback: {
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.xs,
      color: THEME.colors.textSecondary,
      marginTop: THEME.spacing.xs,
      paddingLeft: THEME.spacing.lg,
    },
  };

  return (
    <div style={styles.container} className="documentation-writer">
      {/* Header */}
      <div style={styles.headerRow}>
        <div>
          <h2 style={styles.headerTitle}>
            <span style={styles.headerAccent}>KB</span> Documentation
          </h2>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: THEME.spacing.md }}>
          {ticket?.ticket_id && (
            <span style={styles.ticketRef}>REF: #{ticket.ticket_id}</span>
          )}
          {onBack && (
            <Button variant="ghost" onClick={onBack}>
              Back to Results
            </Button>
          )}
        </div>
      </div>

      {/* Completeness Progress */}
      <div style={styles.completenessBar}>
        <ProgressBar
          value={completeness}
          max={100}
          label="Completeness"
          color={completeness >= 75 ? THEME.colors.success : completeness >= 50 ? THEME.colors.warning : THEME.colors.cyan}
          height={8}
        />
      </div>

      {/* Template Sections */}
      {DOC_SECTIONS.map((section) => (
        <div
          key={section.id}
          style={styles.sectionCard}
          className={`documentation-writer__section documentation-writer__section--${section.id}`}
        >
          <div style={styles.sectionHeader}>
            <span style={styles.sectionLabel}>{section.label}</span>
            <span style={styles.sectionWeight}>{section.weight} pts</span>
          </div>
          <p style={styles.sectionHint}>{section.hint}</p>
          <textarea
            style={styles.textarea}
            className="documentation-writer__textarea"
            value={fields[section.id]}
            onChange={(e) => handleFieldChange(section.id, e.target.value)}
            placeholder={`Enter ${section.label.toLowerCase()} details...`}
          />
          <div style={styles.charCount}>
            {(fields[section.id] || '').length} / {section.minLength}+ chars
          </div>
        </div>
      ))}

      {/* Actions */}
      <div style={styles.actionsRow}>
        <Button
          variant="primary"
          onClick={handleScore}
          disabled={!Object.values(fields).some(v => v.trim())}
          style={{ padding: '12px 40px', fontFamily: THEME.fonts.heading, letterSpacing: '1px' }}
        >
          Score Documentation
        </Button>
      </div>

      {/* Score Results */}
      {scored && result && (
        <div style={styles.scoreContainer} className="documentation-writer__results">
          <div style={styles.scoreHeader}>
            <div style={{ ...styles.scoreValue, color: getScoreColor(result.total) }}>
              {result.total}
            </div>
            <div style={styles.scoreSublabel}>Documentation Score</div>
            <div style={{ marginTop: THEME.spacing.md, maxWidth: '350px', margin: `${THEME.spacing.md} auto 0` }}>
              <ProgressBar
                value={result.total}
                max={100}
                color={getScoreColor(result.total)}
                height={8}
              />
            </div>
          </div>

          {/* Per-Section Breakdown */}
          {result.sections.map((s) => (
            <div key={s.id}>
              <div style={styles.sectionScoreRow}>
                <span style={styles.sectionScoreLabel}>{s.label}</span>
                <span style={{
                  ...styles.sectionScoreValue,
                  color: s.score === s.maxScore
                    ? THEME.colors.success
                    : s.score > 0
                      ? THEME.colors.warning
                      : THEME.colors.error,
                }}>
                  {s.score}/{s.maxScore}
                </span>
              </div>
              <p style={styles.sectionFeedback}>{s.feedback}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DocumentationWriter;
