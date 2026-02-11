// C.I.P.H.E.R. v3.0 — HomePage Component
// N.O.R.M.A. Pattern: inline CSS-in-JS + companion .css for animations

import React, { useMemo } from 'react';
import THEME from '../../utils/theme';
import { useApp } from '../../contexts/AppContext';
import { TAB_CONFIG } from '../../utils/constants';
import { useResponsive } from '../../hooks/useResponsive';
import FeatureCard from './FeatureCard';
import KnowledgeIndicator from './KnowledgeIndicator';
import './HomePage.css';

const QUICK_STATS = [
  { icon: '\u2728', text: 'Powered by 10+ AI Models' },
  { icon: '\uD83C\uDF10', text: 'Real-time Web Intelligence' },
  { icon: '\uD83D\uDCD3', text: 'Jupyter Notebook Analysis' },
];

const HomePage = () => {
  const { navigateTo } = useApp();
  const { isMobile, isTablet } = useResponsive();

  // Filter out 'home' tab, show remaining 12 modules
  const moduleCards = useMemo(() => {
    return TAB_CONFIG.filter((tab) => tab.id !== 'home');
  }, []);

  // ---- Inline Styles (N.O.R.M.A.) ----

  const containerStyle = {
    width: '100%',
    maxWidth: '1400px',
    margin: '0 auto',
    padding: isMobile ? '16px' : isTablet ? '24px' : '32px',
    boxSizing: 'border-box',
  };

  const heroSectionStyle = {
    position: 'relative',
    border: `1px solid ${THEME.colors.border}`,
    borderRadius: THEME.borderRadius.xl,
    padding: isMobile ? '32px 20px' : isTablet ? '48px 32px' : '56px 40px',
    textAlign: 'center',
    background: `linear-gradient(135deg, ${THEME.colors.bgSecondary} 0%, ${THEME.colors.bgCard} 50%, ${THEME.colors.bgSecondary} 100%)`,
    overflow: 'hidden',
  };

  const heroTitleStyle = {
    fontFamily: THEME.fonts.heading,
    fontSize: isMobile ? '2rem' : isTablet ? '2.75rem' : '3.5rem',
    fontWeight: 900,
    letterSpacing: isMobile ? '4px' : '8px',
    margin: '0 0 8px 0',
    background: `linear-gradient(135deg, ${THEME.colors.cyan} 0%, ${THEME.colors.cyanLight || '#66e5ff'} 40%, ${THEME.colors.cyan} 70%, ${THEME.colors.cyanDark || '#0099cc'} 100%)`,
    backgroundSize: '200% auto',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
    lineHeight: 1.2,
  };

  const heroSubtitleStyle = {
    fontFamily: THEME.fonts.body,
    fontSize: isMobile ? '1.1rem' : '1.35rem',
    fontWeight: 600,
    color: THEME.colors.cyan,
    margin: '0 0 16px 0',
    letterSpacing: '2px',
    textTransform: 'uppercase',
  };

  const heroDescriptionStyle = {
    fontFamily: THEME.fonts.body,
    fontSize: isMobile ? '0.95rem' : '1.05rem',
    color: THEME.colors.textSecondary,
    maxWidth: '640px',
    margin: '0 auto',
    lineHeight: 1.6,
  };

  const sectionTitleStyle = {
    fontFamily: THEME.fonts.heading,
    fontSize: isMobile ? '0.95rem' : '1.1rem',
    fontWeight: 700,
    color: THEME.colors.textPrimary,
    letterSpacing: '1px',
    textTransform: 'uppercase',
    margin: '40px 0 20px 0',
    paddingBottom: '10px',
    borderBottom: `1px solid ${THEME.colors.border}`,
  };

  const quickStatsContainerStyle = {
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: isMobile ? '10px' : '16px',
    marginTop: '32px',
  };

  const statBadgeStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    padding: isMobile ? '8px 16px' : '12px 24px',
    background: 'linear-gradient(135deg, rgba(0, 212, 255, 0.08) 0%, rgba(0, 212, 255, 0.03) 100%)',
    border: '1px solid rgba(0, 212, 255, 0.2)',
    borderRadius: THEME.borderRadius.pill,
    fontFamily: THEME.fonts.body,
    fontSize: isMobile ? '0.85rem' : '0.95rem',
    fontWeight: 600,
    color: THEME.colors.cyan,
    letterSpacing: '0.5px',
    cursor: 'default',
    userSelect: 'none',
    transition: `all ${THEME.transitions.normal}`,
  };

  return (
    <div className="cipher-homepage" style={containerStyle}>

      {/* ---- Hero Section ---- */}
      <div className="cipher-hero-section" style={heroSectionStyle}>
        <div className="cipher-hero-content">
          <h1 className="cipher-hero-title" style={heroTitleStyle}>
            C.I.P.H.E.R.
          </h1>
          <h2 className="cipher-hero-subtitle" style={heroSubtitleStyle}>
            AI-Powered IT Learning Ecosystem
          </h2>
          <p className="cipher-hero-description" style={heroDescriptionStyle}>
            Your comprehensive platform for IT career development. Master certifications,
            resolve complex technical issues, prepare for interviews, and leverage multiple
            AI models — all in one intelligent workspace.
          </p>
        </div>
      </div>

      {/* ---- Knowledge Level Indicator ---- */}
      <KnowledgeIndicator />

      {/* ---- Quick Stats ---- */}
      <div className="cipher-quick-stats" style={quickStatsContainerStyle}>
        {QUICK_STATS.map((stat) => (
          <span key={stat.text} className="cipher-stat-badge" style={statBadgeStyle}>
            <span className="cipher-stat-badge-icon">{stat.icon}</span>
            {stat.text}
          </span>
        ))}
      </div>

      {/* ---- Module Grid ---- */}
      <h2 className="cipher-section-title" style={sectionTitleStyle}>
        <span className="accent" style={{ color: THEME.colors.cyan }}>//</span>{' '}
        Explore Modules
      </h2>

      <div className="cipher-feature-grid">
        {moduleCards.map((tab) => (
          <FeatureCard
            key={tab.id}
            id={tab.id}
            label={tab.label}
            icon={tab.icon}
            description={tab.description}
            onClick={navigateTo}
          />
        ))}
      </div>
    </div>
  );
};

export default HomePage;
