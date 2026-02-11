/**
 * ITKnowledge.jsx
 * ===============
 * C.I.P.H.E.R. v3.0 — IT Knowledge Encyclopedia
 * Agent H4 Build
 *
 * Main container with sub-tabs: Search, Browse by Domain,
 * Protocol Reference, Cert Prep. Orchestrates all child
 * components and manages top-level state.
 */

import React, { useState, useCallback } from 'react';
import THEME from '../../utils/theme';
import { useResponsive } from '../../hooks/useResponsive';
import { IT_DOMAINS, EXPERIENCE_LEVELS } from '../../utils/constants';
import Loading from '../common/Loading';
import ConceptSearch from './ConceptSearch';
import ConceptDetail from './ConceptDetail';
import ProtocolReference from './ProtocolReference';
import CertificationPrep from './CertificationPrep';
import './ITKnowledge.css';

/* ------------------------------------------------------------------ */
/*  Sub-tab configuration                                              */
/* ------------------------------------------------------------------ */

const SUB_TABS = [
  { key: 'search', label: 'Search', icon: 'S' },
  { key: 'domains', label: 'Browse by Domain', icon: 'D' },
  { key: 'protocols', label: 'Protocol Reference', icon: 'P' },
  { key: 'certs', label: 'Cert Prep', icon: 'C' },
];

/* ------------------------------------------------------------------ */
/*  Inline styles                                                      */
/* ------------------------------------------------------------------ */

const styles = {
  wrapper: (isMobile) => ({
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
    padding: isMobile ? '1rem' : '2rem 2.5rem',
    minHeight: '100vh',
    background: `linear-gradient(168deg, ${THEME.colors.bgPrimary} 0%, #0d0d18 100%)`,
    fontFamily: THEME.fonts.body,
    color: THEME.colors.textPrimary,
    position: 'relative',
    overflow: 'hidden',
  }),

  scanline: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    pointerEvents: 'none',
    background:
      'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,212,255,0.015) 2px, rgba(0,212,255,0.015) 4px)',
    zIndex: 0,
  },

  contentLayer: {
    position: 'relative',
    zIndex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },

  header: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    marginBottom: '0.25rem',
  },

  title: {
    fontFamily: THEME.fonts.heading,
    fontSize: '1.6rem',
    fontWeight: 700,
    letterSpacing: '0.08em',
    color: THEME.colors.cyan,
    margin: 0,
    textTransform: 'uppercase',
    textShadow: `0 0 12px ${THEME.colors.cyan}55`,
  },

  subtitle: {
    fontFamily: THEME.fonts.mono,
    fontSize: '0.82rem',
    color: THEME.colors.textSecondary,
    margin: 0,
    letterSpacing: '0.04em',
  },

  tabBar: (isMobile) => ({
    display: 'flex',
    gap: isMobile ? '0.35rem' : '0.5rem',
    flexWrap: 'wrap',
    padding: '0.5rem',
    background: THEME.colors.bgSecondary,
    borderRadius: THEME.borderRadius.lg,
    border: `1px solid ${THEME.colors.border}`,
  }),

  tabButton: (active, isMobile) => ({
    flex: isMobile ? '1 1 45%' : '0 0 auto',
    padding: isMobile ? '0.55rem 0.75rem' : '0.6rem 1.25rem',
    borderRadius: THEME.borderRadius.md,
    fontSize: isMobile ? '0.75rem' : '0.82rem',
    fontFamily: THEME.fonts.heading,
    fontWeight: 600,
    letterSpacing: '0.06em',
    textTransform: 'uppercase',
    cursor: 'pointer',
    border: `1px solid ${active ? THEME.colors.cyan : 'transparent'}`,
    background: active ? `${THEME.colors.cyan}18` : 'transparent',
    color: active ? THEME.colors.cyan : THEME.colors.textSecondary,
    transition: THEME.transitions.normal,
    textAlign: 'center',
    whiteSpace: 'nowrap',
  }),

  tabIcon: {
    fontFamily: THEME.fonts.mono,
    fontSize: '0.7rem',
    marginRight: '0.35rem',
    opacity: 0.7,
  },

  domainGrid: (isMobile, isTablet) => ({
    display: 'grid',
    gridTemplateColumns: isMobile
      ? '1fr'
      : isTablet
      ? 'repeat(2, 1fr)'
      : 'repeat(3, 1fr)',
    gap: '1rem',
  }),

  domainCard: (hovered) => ({
    background: hovered ? THEME.colors.bgCardHover : THEME.colors.bgCard,
    borderRadius: THEME.borderRadius.lg,
    padding: '1.25rem',
    border: `1px solid ${hovered ? THEME.colors.cyan + '60' : THEME.colors.border}`,
    cursor: 'pointer',
    transition: THEME.transitions.normal,
    boxShadow: hovered ? THEME.shadows.cardHover : THEME.shadows.card,
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  }),

  domainTitle: {
    fontFamily: THEME.fonts.heading,
    fontSize: '0.95rem',
    fontWeight: 600,
    color: THEME.colors.cyan,
    margin: 0,
    letterSpacing: '0.04em',
  },

  domainDescription: {
    fontFamily: THEME.fonts.body,
    fontSize: '0.82rem',
    color: THEME.colors.textSecondary,
    margin: 0,
    lineHeight: 1.5,
  },

  backButton: {
    padding: '0.5rem 1rem',
    borderRadius: THEME.borderRadius.md,
    fontSize: '0.8rem',
    fontFamily: THEME.fonts.heading,
    fontWeight: 600,
    cursor: 'pointer',
    border: `1px solid ${THEME.colors.cyan}`,
    background: 'transparent',
    color: THEME.colors.cyan,
    transition: THEME.transitions.fast,
    alignSelf: 'flex-start',
    letterSpacing: '0.04em',
  },

  sectionLabel: {
    fontFamily: THEME.fonts.heading,
    fontSize: '0.7rem',
    fontWeight: 600,
    letterSpacing: '0.12em',
    textTransform: 'uppercase',
    color: THEME.colors.cyan,
    margin: '0 0 0.75rem 0',
  },
};

/* ------------------------------------------------------------------ */
/*  Domain descriptions                                                */
/* ------------------------------------------------------------------ */

const DOMAIN_DESCRIPTIONS = {
  'Networking': 'TCP/IP, routing, switching, subnetting, VLANs, and network architecture fundamentals.',
  'Cybersecurity': 'Threat analysis, vulnerability management, encryption, firewalls, and incident response.',
  'Help Desk': 'Ticketing systems, troubleshooting workflows, customer communication, and escalation procedures.',
  'Data Analytics': 'Data visualization, SQL, Python for analysis, BI tools, and statistical methods.',
  'AI / Machine Learning': 'Neural networks, NLP, computer vision, model training, and deployment pipelines.',
  'Cloud Computing': 'AWS, Azure, GCP services, IaC, serverless architectures, and cloud migration.',
  'System Administration': 'Windows Server, Linux administration, Active Directory, GPOs, and system hardening.',
  'DevOps': 'CI/CD pipelines, Docker, Kubernetes, Terraform, monitoring, and SRE practices.',
  'Programming': 'Python, JavaScript, algorithms, data structures, design patterns, and code optimization.',
  'Databases': 'SQL, NoSQL, database design, normalization, indexing, replication, and query optimization.',
  'Web Development': 'Frontend frameworks, backend APIs, REST, GraphQL, responsive design, and web security.',
};

/* ------------------------------------------------------------------ */
/*  Domain Card sub-component                                          */
/* ------------------------------------------------------------------ */

const DomainCard = ({ domain, onClick }) => {
  const [hovered, setHovered] = React.useState(false);

  return (
    <div
      className="itk-domain-card"
      style={styles.domainCard(hovered)}
      onClick={() => onClick(domain)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <h3 style={styles.domainTitle}>{domain}</h3>
      <p style={styles.domainDescription}>
        {DOMAIN_DESCRIPTIONS[domain] || 'Explore concepts, protocols, and best practices.'}
      </p>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/*  Main Component                                                     */
/* ------------------------------------------------------------------ */

const ITKnowledge = () => {
  const { isMobile, isTablet } = useResponsive();

  /* --- State --- */
  const [activeTab, setActiveTab] = useState('search');
  const [selectedConcept, setSelectedConcept] = useState(null);
  const [conceptData, setConceptData] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedDomain, setSelectedDomain] = useState(null);

  /* --- Handlers --- */
  const handleSearch = useCallback(async (query, domain, level) => {
    if (!query.trim()) return;

    setLoading(true);
    setError(null);
    setSearchQuery(query);
    setSelectedConcept(null);
    setConceptData(null);

    try {
      const response = await fetch('/api/ojt/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: query,
          domain: domain || undefined,
          level: level || 'intermediate',
          context: 'it-knowledge-encyclopedia',
        }),
      });

      if (!response.ok) {
        throw new Error(`Search failed (${response.status})`);
      }

      const data = await response.json();
      const resultList = data.results || data.answers || (data.answer ? [data] : []);
      setResults(resultList);

      /* Store in recent searches */
      try {
        const stored = JSON.parse(localStorage.getItem('cipher_itk_recent') || '[]');
        const updated = [query, ...stored.filter((s) => s !== query)].slice(0, 20);
        localStorage.setItem('cipher_itk_recent', JSON.stringify(updated));
      } catch (_) {
        /* localStorage unavailable */
      }
    } catch (err) {
      setError(err.message || 'Search failed. Please try again.');
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleSelectConcept = useCallback(async (concept) => {
    setSelectedConcept(concept);
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/ojt/explain-concept', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          concept: typeof concept === 'string' ? concept : concept.title || concept.name,
          level: 'intermediate',
          context: 'it-knowledge-encyclopedia',
        }),
      });

      if (!response.ok) {
        throw new Error(`Failed to load concept (${response.status})`);
      }

      const data = await response.json();
      setConceptData(data);
    } catch (err) {
      setError(err.message || 'Failed to load concept details.');
    } finally {
      setLoading(false);
    }
  }, []);

  const handleDomainClick = useCallback((domain) => {
    setSelectedDomain(domain);
    setActiveTab('search');
    handleSearch(domain, domain, 'intermediate');
  }, [handleSearch]);

  const handleBackToResults = useCallback(() => {
    setSelectedConcept(null);
    setConceptData(null);
  }, []);

  /* --- Render sub-tab content --- */
  const renderContent = () => {
    /* If a concept is selected, show detail view */
    if (selectedConcept && conceptData) {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <button
            className="itk-back-btn"
            style={styles.backButton}
            onClick={handleBackToResults}
          >
            &larr; BACK TO RESULTS
          </button>
          <ConceptDetail
            concept={selectedConcept}
            data={conceptData}
          />
        </div>
      );
    }

    switch (activeTab) {
      case 'search':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <ConceptSearch
              onSearch={handleSearch}
              loading={loading}
            />

            {error && (
              <div className="itk-error-banner" style={{
                fontFamily: THEME.fonts.mono,
                fontSize: '0.85rem',
                color: THEME.colors.error,
                padding: '0.75rem 1rem',
                borderRadius: THEME.borderRadius.md,
                background: `${THEME.colors.error}12`,
                border: `1px solid ${THEME.colors.error}30`,
              }}>
                {error}
              </div>
            )}

            {loading && <Loading message="Searching IT Knowledge Base..." />}

            {!loading && results.length > 0 && (
              <div>
                <p style={styles.sectionLabel}>
                  RESULTS ({results.length})
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {results.map((result, idx) => (
                    <ResultCard
                      key={idx}
                      result={result}
                      index={idx}
                      onClick={() => handleSelectConcept(result)}
                    />
                  ))}
                </div>
              </div>
            )}

            {!loading && results.length === 0 && searchQuery && !error && (
              <div style={{
                textAlign: 'center',
                padding: '2rem',
                fontFamily: THEME.fonts.mono,
                fontSize: '0.85rem',
                color: THEME.colors.textMuted,
              }}>
                No results found for "{searchQuery}". Try a different query.
              </div>
            )}
          </div>
        );

      case 'domains':
        return (
          <div>
            <p style={styles.sectionLabel}>BROWSE IT DOMAINS</p>
            <div style={styles.domainGrid(isMobile, isTablet)}>
              {IT_DOMAINS.map((domain) => (
                <DomainCard
                  key={domain}
                  domain={domain}
                  onClick={handleDomainClick}
                />
              ))}
            </div>
          </div>
        );

      case 'protocols':
        return <ProtocolReference />;

      case 'certs':
        return <CertificationPrep />;

      default:
        return null;
    }
  };

  /* --- Main render --- */
  return (
    <section
      className="itk-root"
      style={styles.wrapper(isMobile)}
    >
      {/* CRT scanline overlay */}
      <div style={styles.scanline} />

      <div style={styles.contentLayer}>
        {/* Header */}
        <header style={styles.header}>
          <div>
            <h1 style={styles.title}>IT Knowledge Encyclopedia</h1>
            <p style={styles.subtitle}>
              Search &bull; Learn &bull; Certify &mdash; C.I.P.H.E.R. v3.0
            </p>
          </div>
        </header>

        {/* Sub-tab bar */}
        <nav style={styles.tabBar(isMobile)}>
          {SUB_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              className="itk-tab-btn"
              style={styles.tabButton(activeTab === tab.key, isMobile)}
              onClick={() => {
                setActiveTab(tab.key);
                setSelectedConcept(null);
                setConceptData(null);
                setError(null);
              }}
            >
              <span style={styles.tabIcon}>[{tab.icon}]</span>
              {tab.label}
            </button>
          ))}
        </nav>

        {/* Tab content */}
        {renderContent()}
      </div>
    </section>
  );
};

/* ------------------------------------------------------------------ */
/*  Result Card sub-component                                          */
/* ------------------------------------------------------------------ */

const ResultCard = ({ result, index, onClick }) => {
  const [hovered, setHovered] = React.useState(false);

  const title = result.title || result.name || result.concept || `Result ${index + 1}`;
  const summary = result.summary || result.answer || result.explanation || '';
  const domain = result.domain || result.category || '';

  return (
    <div
      className="itk-result-card"
      style={{
        background: hovered ? THEME.colors.bgCardHover : THEME.colors.bgCard,
        borderRadius: THEME.borderRadius.lg,
        padding: '1rem 1.25rem',
        border: `1px solid ${hovered ? THEME.colors.cyan + '50' : THEME.colors.border}`,
        cursor: 'pointer',
        transition: THEME.transitions.normal,
        boxShadow: hovered ? THEME.shadows.cardHover : THEME.shadows.card,
        animationDelay: `${index * 0.07}s`,
      }}
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem' }}>
        <h4 style={{
          fontFamily: THEME.fonts.heading,
          fontSize: '0.95rem',
          fontWeight: 600,
          color: THEME.colors.cyan,
          margin: 0,
        }}>
          {title}
        </h4>
        {domain && (
          <span style={{
            fontFamily: THEME.fonts.mono,
            fontSize: '0.65rem',
            color: THEME.colors.textSecondary,
            padding: '0.15rem 0.5rem',
            borderRadius: THEME.borderRadius.pill,
            background: `${THEME.colors.cyan}12`,
            border: `1px solid ${THEME.colors.cyan}25`,
            whiteSpace: 'nowrap',
          }}>
            {domain}
          </span>
        )}
      </div>
      {summary && (
        <p style={{
          fontFamily: THEME.fonts.body,
          fontSize: '0.85rem',
          color: THEME.colors.textSecondary,
          margin: '0.5rem 0 0 0',
          lineHeight: 1.6,
          display: '-webkit-box',
          WebkitLineClamp: 3,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
        }}>
          {summary}
        </p>
      )}
    </div>
  );
};

export default ITKnowledge;
