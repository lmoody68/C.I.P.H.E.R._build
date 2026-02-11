// C.I.P.H.E.R. v3.0 — GradeResults Component
// N.O.R.M.A. Pattern: inline CSS-in-JS + companion .css for animations
// Agent C3 — Mock Interview Module

import React, { useState, useEffect, useRef } from 'react';
import THEME from '../../utils/theme';
import { useResponsive } from '../../hooks/useResponsive';
import Button from '../common/Button';
import Badge from '../common/Badge';
import Card from '../common/Card';

// Letter grade color mapping
const GRADE_COLORS = {
  'A+': THEME.colors.success,
  'A': THEME.colors.success,
  'A-': THEME.colors.success,
  'B+': THEME.colors.cyan,
  'B': THEME.colors.cyan,
  'B-': THEME.colors.cyan,
  'C+': THEME.colors.warning,
  'C': THEME.colors.warning,
  'C-': THEME.colors.warning,
  'D+': '#ff8844',
  'D': '#ff8844',
  'D-': '#ff8844',
  'F': THEME.colors.error,
};

const getGradeColor = (grade) => {
  return GRADE_COLORS[grade] || THEME.colors.textMuted;
};

// Circular progress SVG component
const CircularProgress = ({ percentage, color, size = 160, strokeWidth = 10 }) => {
  const [animatedPct, setAnimatedPct] = useState(0);
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (animatedPct / 100) * circumference;

  useEffect(() => {
    // Animate from 0 to target percentage
    const duration = 1200;
    const startTime = Date.now();
    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setAnimatedPct(Math.round(percentage * eased));
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    requestAnimationFrame(animate);
  }, [percentage]);

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {/* Background circle */}
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke={THEME.colors.border}
        strokeWidth={strokeWidth}
      />
      {/* Progress arc */}
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
        style={{
          transition: 'stroke-dashoffset 0.1s ease',
          filter: `drop-shadow(0 0 6px ${color}66)`,
        }}
      />
      {/* Center text */}
      <text
        x="50%"
        y="50%"
        dominantBaseline="central"
        textAnchor="middle"
        style={{
          fontFamily: "'Orbitron', sans-serif",
          fontSize: size * 0.18,
          fontWeight: 700,
          fill: color,
        }}
      >
        {animatedPct}%
      </text>
    </svg>
  );
};

const GradeResults = ({ results, onTryAgain, onChangeDomain }) => {
  const { isMobile, isTablet } = useResponsive();

  const {
    overall_score = 0,
    letter_grade = 'N/A',
    strengths = [],
    improvements = [],
    summary = '',
  } = results || {};

  const gradeColor = getGradeColor(letter_grade);

  // ---- Inline Styles (N.O.R.M.A.) ----

  const resultsContainerStyle = {
    maxWidth: '900px',
    margin: '0 auto',
  };

  const topSectionStyle = {
    display: 'flex',
    flexDirection: isMobile ? 'column' : 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: isMobile ? '24px' : '48px',
    padding: isMobile ? '24px 16px' : '36px 32px',
    background: `linear-gradient(135deg, ${THEME.colors.bgCard} 0%, ${THEME.colors.bgSecondary} 100%)`,
    border: `1px solid ${THEME.colors.border}`,
    borderRadius: THEME.borderRadius.xl,
    marginBottom: isMobile ? '20px' : '28px',
    textAlign: 'center',
    boxShadow: THEME.shadows.card,
    position: 'relative',
    overflow: 'hidden',
  };

  const letterGradeContainerStyle = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '8px',
  };

  const letterGradeStyle = {
    fontFamily: THEME.fonts.heading,
    fontSize: isMobile ? '4rem' : '5rem',
    fontWeight: 900,
    color: gradeColor,
    lineHeight: 1,
    textShadow: `0 0 30px ${gradeColor}66, 0 0 60px ${gradeColor}33`,
    letterSpacing: '4px',
  };

  const gradeLabelStyle = {
    fontFamily: THEME.fonts.mono,
    fontSize: '0.75rem',
    color: THEME.colors.textMuted,
    letterSpacing: '2px',
    textTransform: 'uppercase',
  };

  const circularProgressContainerStyle = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '8px',
  };

  const scoreSubLabelStyle = {
    fontFamily: THEME.fonts.mono,
    fontSize: '0.75rem',
    color: THEME.colors.textMuted,
    letterSpacing: '2px',
    textTransform: 'uppercase',
  };

  const sectionTitleStyle = {
    fontFamily: THEME.fonts.heading,
    fontSize: isMobile ? '0.85rem' : '0.95rem',
    fontWeight: 700,
    color: THEME.colors.textPrimary,
    letterSpacing: '1px',
    textTransform: 'uppercase',
    marginBottom: '16px',
    paddingBottom: '8px',
    borderBottom: `1px solid ${THEME.colors.border}`,
  };

  const listContainerStyle = {
    display: 'flex',
    flexDirection: isMobile ? 'column' : 'row',
    gap: isMobile ? '20px' : '24px',
    marginBottom: isMobile ? '20px' : '28px',
  };

  const listColumnStyle = {
    flex: 1,
    padding: isMobile ? '16px' : '20px',
    background: THEME.colors.bgCard,
    border: `1px solid ${THEME.colors.border}`,
    borderRadius: THEME.borderRadius.lg,
  };

  const listItemStyle = (isStrength) => ({
    display: 'flex',
    alignItems: 'flex-start',
    gap: '10px',
    padding: '8px 0',
    borderBottom: `1px solid ${THEME.colors.border}`,
  });

  const listIconStyle = (isStrength) => ({
    fontFamily: THEME.fonts.mono,
    fontSize: '0.8rem',
    fontWeight: 700,
    color: isStrength ? THEME.colors.success : THEME.colors.warning,
    minWidth: '18px',
    marginTop: '2px',
  });

  const listTextStyle = {
    fontFamily: THEME.fonts.body,
    fontSize: '0.9rem',
    color: THEME.colors.textSecondary,
    lineHeight: 1.5,
  };

  const summaryCardStyle = {
    padding: isMobile ? '20px 16px' : '24px',
    background: THEME.colors.bgSecondary,
    border: `1px solid ${THEME.colors.border}`,
    borderRadius: THEME.borderRadius.lg,
    marginBottom: isMobile ? '24px' : '32px',
  };

  const summaryTextStyle = {
    fontFamily: THEME.fonts.body,
    fontSize: '1rem',
    color: THEME.colors.textPrimary,
    lineHeight: 1.7,
    margin: 0,
  };

  const actionsStyle = {
    display: 'flex',
    justifyContent: 'center',
    gap: '16px',
    flexWrap: 'wrap',
  };

  const circleSize = isMobile ? 130 : 160;

  return (
    <div className="grade-results-wrapper" style={resultsContainerStyle}>
      {/* ---- Top Section: Grade + Score ---- */}
      <div className="grade-results-top" style={topSectionStyle}>
        {/* Letter Grade */}
        <div style={letterGradeContainerStyle}>
          <div className="grade-letter-display" style={letterGradeStyle}>
            {letter_grade}
          </div>
          <span style={gradeLabelStyle}>Letter Grade</span>
        </div>

        {/* Circular Progress */}
        <div style={circularProgressContainerStyle}>
          <CircularProgress
            percentage={overall_score}
            color={gradeColor}
            size={circleSize}
            strokeWidth={isMobile ? 8 : 10}
          />
          <span style={scoreSubLabelStyle}>Overall Score</span>
        </div>
      </div>

      {/* ---- Strengths & Improvements ---- */}
      <div style={listContainerStyle}>
        {/* Strengths */}
        <div style={listColumnStyle}>
          <div style={sectionTitleStyle}>
            <span style={{ color: THEME.colors.success }}>+</span> Strengths
          </div>
          {strengths.length > 0 ? (
            strengths.map((item, idx) => (
              <div key={idx} style={listItemStyle(true)}>
                <span style={listIconStyle(true)}>[+]</span>
                <span style={listTextStyle}>{item}</span>
              </div>
            ))
          ) : (
            <div style={{
              fontFamily: THEME.fonts.body,
              fontSize: '0.9rem',
              color: THEME.colors.textMuted,
              fontStyle: 'italic',
            }}>
              No specific strengths identified.
            </div>
          )}
        </div>

        {/* Improvements */}
        <div style={listColumnStyle}>
          <div style={sectionTitleStyle}>
            <span style={{ color: THEME.colors.warning }}>!</span> Areas for Improvement
          </div>
          {improvements.length > 0 ? (
            improvements.map((item, idx) => (
              <div key={idx} style={listItemStyle(false)}>
                <span style={listIconStyle(false)}>[!]</span>
                <span style={listTextStyle}>{item}</span>
              </div>
            ))
          ) : (
            <div style={{
              fontFamily: THEME.fonts.body,
              fontSize: '0.9rem',
              color: THEME.colors.textMuted,
              fontStyle: 'italic',
            }}>
              No areas for improvement identified. Great job!
            </div>
          )}
        </div>
      </div>

      {/* ---- Summary ---- */}
      {summary && (
        <div style={summaryCardStyle}>
          <div style={sectionTitleStyle}>
            <span style={{ color: THEME.colors.cyan }}>//</span> Summary
          </div>
          <p style={summaryTextStyle}>{summary}</p>
        </div>
      )}

      {/* ---- Actions ---- */}
      <div style={actionsStyle}>
        <Button
          variant="primary"
          onClick={onTryAgain}
          style={{
            padding: '12px 32px',
            fontWeight: 700,
            letterSpacing: '1px',
          }}
        >
          Try Again
        </Button>
        <Button
          variant="secondary"
          onClick={onChangeDomain}
          style={{
            padding: '12px 32px',
            fontWeight: 700,
            letterSpacing: '1px',
          }}
        >
          Change Domain
        </Button>
      </div>
    </div>
  );
};

export default GradeResults;
