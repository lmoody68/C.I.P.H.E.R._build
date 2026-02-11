// C.I.P.H.E.R. v3.0 — FeatureCard Component
// N.O.R.M.A. Pattern: inline CSS-in-JS + companion .css animations

import React, { useState, useCallback } from 'react';
import THEME from '../../utils/theme';

const FeatureCard = ({ id, label, icon, description, onClick }) => {
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseEnter = useCallback(() => setIsHovered(true), []);
  const handleMouseLeave = useCallback(() => setIsHovered(false), []);

  const handleClick = useCallback(() => {
    if (onClick) onClick(id);
  }, [onClick, id]);

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (onClick) onClick(id);
    }
  }, [onClick, id]);

  // ---- Inline Styles (N.O.R.M.A.) ----

  const cardStyle = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    padding: '24px 20px',
    background: isHovered ? THEME.colors.bgCardHover : THEME.colors.bgCard,
    border: `1px solid ${isHovered ? THEME.colors.cyan : THEME.colors.border}`,
    borderRadius: THEME.borderRadius.lg,
    cursor: 'pointer',
    transition: `all ${THEME.transitions.normal}`,
    boxShadow: isHovered ? THEME.shadows.cardHover : THEME.shadows.card,
    position: 'relative',
    overflow: 'hidden',
    outline: 'none',
  };

  const iconContainerStyle = {
    width: '48px',
    height: '48px',
    borderRadius: '50%',
    border: `2px solid ${isHovered ? THEME.colors.cyan : THEME.colors.border}`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '16px',
    background: isHovered
      ? 'rgba(0, 212, 255, 0.1)'
      : 'rgba(0, 212, 255, 0.04)',
    transition: `all ${THEME.transitions.normal}`,
    boxShadow: isHovered ? `0 0 12px ${THEME.colors.cyanGlow}` : 'none',
  };

  const iconTextStyle = {
    fontFamily: THEME.fonts.heading,
    fontSize: THEME.fontSizes.lg,
    fontWeight: 700,
    color: THEME.colors.cyan,
    lineHeight: 1,
    userSelect: 'none',
  };

  const labelStyle = {
    fontFamily: THEME.fonts.heading,
    fontSize: THEME.fontSizes.base,
    fontWeight: 700,
    color: isHovered ? THEME.colors.cyan : THEME.colors.textPrimary,
    letterSpacing: '0.5px',
    marginBottom: '8px',
    transition: `color ${THEME.transitions.normal}`,
  };

  const descriptionStyle = {
    fontFamily: THEME.fonts.body,
    fontSize: THEME.fontSizes.sm,
    color: THEME.colors.textSecondary,
    lineHeight: 1.5,
    margin: 0,
  };

  const glowOverlayStyle = {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: isHovered
      ? 'linear-gradient(135deg, rgba(0, 212, 255, 0.05) 0%, transparent 50%)'
      : 'transparent',
    transition: `background ${THEME.transitions.normal}`,
    pointerEvents: 'none',
    borderRadius: THEME.borderRadius.lg,
  };

  return (
    <div
      className="cipher-feature-card"
      style={cardStyle}
      onClick={handleClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={0}
      aria-label={`Navigate to ${label}: ${description}`}
    >
      <div style={glowOverlayStyle} />

      <div style={iconContainerStyle}>
        <span style={iconTextStyle}>{icon}</span>
      </div>

      <h3 style={labelStyle}>{label}</h3>
      <p style={descriptionStyle}>{description}</p>
    </div>
  );
};

export default FeatureCard;
