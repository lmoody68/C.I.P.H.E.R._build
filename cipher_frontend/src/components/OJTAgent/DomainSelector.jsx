// C.I.P.H.E.R. v3.0 — Domain Selector Grid Component
// N.O.R.M.A. Pattern: inline CSS-in-JS + companion .css for animations
// Agent H1 — OJT AI Agent Module

import React, { useState } from 'react';
import THEME from '../../utils/theme';
import { useResponsive } from '../../hooks/useResponsive';

// Domain icons and descriptions for the 10 IT domains
const DOMAIN_META = {
  'Networking': { icon: '\u{1F310}', desc: 'Routers, switches, protocols, subnets' },
  'Cybersecurity': { icon: '\u{1F6E1}', desc: 'Threats, encryption, firewalls, compliance' },
  'Cloud Computing': { icon: '\u2601', desc: 'AWS, Azure, GCP, serverless, IaC' },
  'DevOps': { icon: '\u267B', desc: 'CI/CD, containers, orchestration, monitoring' },
  'Database Administration': { icon: '\u{1F5C4}', desc: 'SQL, NoSQL, replication, optimization' },
  'System Administration': { icon: '\u{1F5A5}', desc: 'Linux, Windows Server, AD, GPO' },
  'Web Development': { icon: '\u{1F4BB}', desc: 'Frontend, backend, APIs, frameworks' },
  'Data Science': { icon: '\u{1F4CA}', desc: 'ML, analytics, visualization, pipelines' },
  'IT Support': { icon: '\u{1F527}', desc: 'Troubleshooting, helpdesk, hardware, software' },
  'Software Engineering': { icon: '\u2699', desc: 'Architecture, patterns, testing, SDLC' },
};

const DomainSelector = ({ domains = [], selected, onSelect }) => {
  const [hoveredDomain, setHoveredDomain] = useState(null);
  const { isMobile, isTablet, isDesktop } = useResponsive();

  const domainList = domains.length > 0 ? domains : Object.keys(DOMAIN_META);

  // ---- Inline Styles ----

  const gridStyle = {
    display: 'grid',
    gridTemplateColumns: isMobile
      ? 'repeat(2, 1fr)'
      : isTablet
        ? 'repeat(3, 1fr)'
        : isDesktop
          ? 'repeat(4, 1fr)'
          : 'repeat(5, 1fr)',
    gap: isMobile ? '8px' : '12px',
  };

  const cardStyle = (domainName, isHovered) => {
    const isSelected = selected === domainName;
    return {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px',
      padding: isMobile ? '14px 10px' : '18px 14px',
      background: isSelected
        ? THEME.colors.cyanGlow
        : isHovered
          ? THEME.colors.bgCardHover
          : THEME.colors.bgCard,
      borderRadius: THEME.borderRadius.lg,
      border: `1px solid ${
        isSelected
          ? THEME.colors.cyan
          : isHovered
            ? 'rgba(0, 212, 255, 0.4)'
            : THEME.colors.border
      }`,
      cursor: 'pointer',
      transition: `all ${THEME.transitions.normal}`,
      boxShadow: isSelected
        ? THEME.shadows.glow
        : isHovered
          ? THEME.shadows.cardHover
          : THEME.shadows.card,
      textAlign: 'center',
      minHeight: isMobile ? '80px' : '100px',
    };
  };

  const iconStyle = {
    fontSize: isMobile ? '1.5rem' : '2rem',
    lineHeight: 1,
  };

  const nameStyle = (isSelected) => ({
    fontFamily: THEME.fonts.heading,
    fontSize: isMobile ? '0.65rem' : '0.75rem',
    color: isSelected ? THEME.colors.cyan : THEME.colors.textPrimary,
    fontWeight: 600,
    letterSpacing: '0.5px',
    lineHeight: 1.3,
  });

  const descStyle = {
    fontFamily: THEME.fonts.body,
    fontSize: '0.65rem',
    color: THEME.colors.textMuted,
    lineHeight: 1.3,
    display: isMobile ? 'none' : 'block',
  };

  const selectedIndicatorStyle = {
    width: '6px',
    height: '6px',
    borderRadius: THEME.borderRadius.round,
    background: THEME.colors.cyan,
    boxShadow: `0 0 6px ${THEME.colors.cyan}`,
  };

  return (
    <div className="ojt-domain-selector">
      <div className="ojt-domain-grid" style={gridStyle}>
        {domainList.map((domain, idx) => {
          const domainName = typeof domain === 'string' ? domain : domain.name || domain.id;
          const meta = DOMAIN_META[domainName] || { icon: '\u{1F4D6}', desc: '' };
          const isHovered = hoveredDomain === domainName;
          const isSelected = selected === domainName;

          return (
            <div
              key={idx}
              className={`ojt-domain-card ${isSelected ? 'ojt-domain-card--selected' : ''}`}
              style={cardStyle(domainName, isHovered)}
              onClick={() => onSelect && onSelect(domain)}
              onMouseEnter={() => setHoveredDomain(domainName)}
              onMouseLeave={() => setHoveredDomain(null)}
            >
              <span style={iconStyle}>{meta.icon}</span>
              <span style={nameStyle(isSelected)}>{domainName}</span>
              {meta.desc && <span style={descStyle}>{meta.desc}</span>}
              {isSelected && <div style={selectedIndicatorStyle} />}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default DomainSelector;
