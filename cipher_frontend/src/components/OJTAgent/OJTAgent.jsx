// C.I.P.H.E.R. v3.0 — OJT Agent Main Container
// N.O.R.M.A. Pattern: inline CSS-in-JS + companion .css for animations
// Agent H1 — OJT AI Agent Module

import React, { useState, useCallback, useEffect } from 'react';
import THEME from '../../utils/theme';
import { useApp } from '../../contexts/AppContext';
import { useResponsive } from '../../hooks/useResponsive';
import { askOJT, getITDomains } from '../../services/api';
import { handleError } from '../../utils/errorHandler';
import { showToast } from '../common/Toast';
import Loading from '../common/Loading';
import QuestionInput from './QuestionInput';
import ConceptExplanation from './ConceptExplanation';
import RealWorldScenario from './RealWorldScenario';
import HelpdeskSimulator from './HelpdeskSimulator';
import LearningPath from './LearningPath';
import KnowledgeCheck from './KnowledgeCheck';
import DomainSelector from './DomainSelector';
import ExpertPanel from './ExpertPanel';
import './OJTAgent.css';

// Sub-tab definitions
const SUB_TABS = [
  { key: 'ask', label: 'Ask', icon: '?' },
  { key: 'concepts', label: 'Concepts', icon: '\u{1D56B}' },
  { key: 'scenarios', label: 'Scenarios', icon: '\u25B6' },
  { key: 'helpdesk', label: 'Help Desk', icon: '\u2328' },
  { key: 'learning', label: 'Learning Path', icon: '\u2191' },
  { key: 'quiz', label: 'Knowledge Check', icon: '\u2713' },
];

const OJTAgent = () => {
  const { setGlobalLoading } = useApp();
  const { isMobile, isTablet } = useResponsive();

  // Sub-tab navigation
  const [activeSubTab, setActiveSubTab] = useState('ask');

  // Shared state
  const [domains, setDomains] = useState([]);
  const [selectedDomain, setSelectedDomain] = useState('');
  const [level, setLevel] = useState('Beginner');
  const [loading, setLoading] = useState(false);
  const [domainsLoading, setDomainsLoading] = useState(false);

  // Ask tab state
  const [askResult, setAskResult] = useState(null);

  // Concept tab state
  const [conceptData, setConceptData] = useState(null);

  // Scenario tab state
  const [scenarioData, setScenarioData] = useState(null);

  // Load IT domains on mount
  useEffect(() => {
    const loadDomains = async () => {
      setDomainsLoading(true);
      try {
        const response = await getITDomains();
        setDomains(response.domains || []);
        if (response.domains && response.domains.length > 0) {
          setSelectedDomain(response.domains[0].id || response.domains[0].name || response.domains[0]);
        }
      } catch (error) {
        handleError(error, 'OJTAgent.loadDomains');
        // Fallback domains
        const fallback = [
          'Networking', 'Cybersecurity', 'Cloud Computing', 'DevOps',
          'Database Administration', 'System Administration', 'Web Development',
          'Data Science', 'IT Support', 'Software Engineering',
        ];
        setDomains(fallback);
        setSelectedDomain(fallback[0]);
      } finally {
        setDomainsLoading(false);
      }
    };
    loadDomains();
  }, []);

  // ---- Ask Handler ----
  const handleAskSubmit = useCallback(async (question) => {
    setLoading(true);
    setGlobalLoading(true);
    try {
      const response = await askOJT(question, selectedDomain, level);
      setAskResult(response);
      showToast('Answer received from OJT Agent', 'success');
    } catch (error) {
      handleError(error, 'OJTAgent.handleAskSubmit');
    } finally {
      setLoading(false);
      setGlobalLoading(false);
    }
  }, [selectedDomain, level, setGlobalLoading]);

  // ---- Concept Handler ----
  const handleConceptSubmit = useCallback(async (concept) => {
    setLoading(true);
    try {
      const response = await fetch('/api/ojt/explain-concept', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ concept, domain: selectedDomain, level }),
      });
      const data = await response.json();
      setConceptData(data);
      showToast('Concept explanation loaded', 'success');
    } catch (error) {
      handleError(error, 'OJTAgent.handleConceptSubmit');
    } finally {
      setLoading(false);
    }
  }, [selectedDomain, level]);

  // ---- Scenario Handler ----
  const handleScenarioGenerate = useCallback(async (concept, difficulty) => {
    setLoading(true);
    try {
      const response = await fetch('/api/ojt/real-world-scenario', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ domain: selectedDomain, concept, difficulty }),
      });
      const data = await response.json();
      setScenarioData(data);
      showToast('Scenario generated', 'success');
    } catch (error) {
      handleError(error, 'OJTAgent.handleScenarioGenerate');
    } finally {
      setLoading(false);
    }
  }, [selectedDomain]);

  // ---- Domain Selection Handler ----
  const handleDomainSelect = useCallback((domain) => {
    const domainId = domain.id || domain.name || domain;
    setSelectedDomain(domainId);
    showToast(`Domain set: ${typeof domain === 'string' ? domain : domain.name}`, 'info');
  }, []);

  // ---- Level Change Handler ----
  const handleLevelChange = useCallback((newLevel) => {
    setLevel(newLevel);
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
    fontSize: isMobile ? '0.85rem' : '0.95rem',
    color: THEME.colors.textSecondary,
    margin: '4px 0 0 0',
  };

  const subTabBarStyle = {
    display: 'flex',
    flexWrap: 'wrap',
    gap: isMobile ? '4px' : '6px',
    marginBottom: '24px',
    padding: '4px',
    background: THEME.colors.bgSecondary,
    borderRadius: THEME.borderRadius.lg,
    border: `1px solid ${THEME.colors.border}`,
  };

  const subTabStyle = (isActive) => ({
    padding: isMobile ? '8px 12px' : '10px 18px',
    borderRadius: THEME.borderRadius.md,
    fontFamily: THEME.fonts.mono,
    fontSize: isMobile ? '0.7rem' : '0.8rem',
    fontWeight: 600,
    letterSpacing: '0.5px',
    textTransform: 'uppercase',
    background: isActive ? THEME.colors.cyanGlow : 'transparent',
    color: isActive ? THEME.colors.cyan : THEME.colors.textMuted,
    border: isActive ? `1px solid ${THEME.colors.cyan}` : '1px solid transparent',
    cursor: 'pointer',
    transition: `all ${THEME.transitions.fast}`,
    whiteSpace: 'nowrap',
    flex: isMobile ? '1 1 auto' : 'none',
    textAlign: 'center',
  });

  const domainBarStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '20px',
    padding: '12px 16px',
    background: THEME.colors.bgTertiary,
    borderRadius: THEME.borderRadius.md,
    border: `1px solid ${THEME.colors.border}`,
    flexWrap: 'wrap',
  };

  const domainLabelStyle = {
    fontFamily: THEME.fonts.mono,
    fontSize: '0.75rem',
    color: THEME.colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: '1px',
  };

  const domainValueStyle = {
    fontFamily: THEME.fonts.body,
    fontSize: '0.95rem',
    color: THEME.colors.cyan,
    fontWeight: 600,
  };

  const levelToggleContainerStyle = {
    display: 'flex',
    gap: '4px',
    marginLeft: 'auto',
  };

  const levelBtnStyle = (isActive) => ({
    padding: '4px 12px',
    borderRadius: THEME.borderRadius.pill,
    fontFamily: THEME.fonts.mono,
    fontSize: '0.7rem',
    fontWeight: 600,
    background: isActive ? THEME.colors.cyanGlow : 'transparent',
    color: isActive ? THEME.colors.cyan : THEME.colors.textMuted,
    border: isActive ? `1px solid ${THEME.colors.cyan}` : `1px solid ${THEME.colors.border}`,
    cursor: 'pointer',
    transition: `all ${THEME.transitions.fast}`,
  });

  const contentAreaStyle = {
    minHeight: '400px',
  };

  // ---- Render Sub-Tab Content ----
  const renderContent = () => {
    switch (activeSubTab) {
      case 'ask':
        return (
          <div className="ojt-ask-view">
            <QuestionInput
              onSubmit={handleAskSubmit}
              loading={loading}
              domains={domains}
              selectedDomain={selectedDomain}
              onDomainChange={handleDomainSelect}
              level={level}
              onLevelChange={handleLevelChange}
            />
            {loading && <Loading message="OJT Agent is analyzing your question..." />}
            {askResult && !loading && (
              <div className="ojt-ask-results">
                <div style={{
                  background: THEME.colors.bgCard,
                  borderRadius: THEME.borderRadius.lg,
                  padding: isMobile ? '16px' : '24px',
                  border: `1px solid ${THEME.colors.border}`,
                  marginTop: '20px',
                }}>
                  <h3 style={{
                    fontFamily: THEME.fonts.heading,
                    fontSize: '1rem',
                    color: THEME.colors.cyan,
                    margin: '0 0 16px 0',
                    letterSpacing: '1px',
                  }}>// Answer</h3>
                  <p style={{
                    fontFamily: THEME.fonts.body,
                    fontSize: '1rem',
                    color: THEME.colors.textPrimary,
                    lineHeight: 1.7,
                    margin: 0,
                    whiteSpace: 'pre-wrap',
                  }}>{askResult.answer}</p>

                  {askResult.confidence != null && (
                    <ExpertPanel
                      confidence={askResult.confidence}
                      sources={askResult.sources}
                    />
                  )}

                  {askResult.follow_up_questions && askResult.follow_up_questions.length > 0 && (
                    <div style={{ marginTop: '20px' }}>
                      <h4 style={{
                        fontFamily: THEME.fonts.heading,
                        fontSize: '0.85rem',
                        color: THEME.colors.textSecondary,
                        margin: '0 0 10px 0',
                        letterSpacing: '1px',
                      }}>Follow-Up Questions</h4>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        {askResult.follow_up_questions.map((q, idx) => (
                          <button
                            key={idx}
                            className="ojt-followup-btn"
                            onClick={() => handleAskSubmit(q)}
                            style={{
                              background: THEME.colors.bgTertiary,
                              border: `1px solid ${THEME.colors.border}`,
                              borderRadius: THEME.borderRadius.md,
                              padding: '10px 14px',
                              color: THEME.colors.textPrimary,
                              fontFamily: THEME.fonts.body,
                              fontSize: '0.9rem',
                              cursor: 'pointer',
                              textAlign: 'left',
                              transition: `all ${THEME.transitions.fast}`,
                            }}
                          >{q}</button>
                        ))}
                      </div>
                    </div>
                  )}

                  {askResult.related_concepts && askResult.related_concepts.length > 0 && (
                    <div style={{ marginTop: '16px', display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {askResult.related_concepts.map((concept, idx) => (
                        <span
                          key={idx}
                          className="ojt-concept-badge"
                          onClick={() => {
                            setActiveSubTab('concepts');
                            handleConceptSubmit(concept);
                          }}
                          style={{
                            display: 'inline-block',
                            padding: '4px 12px',
                            borderRadius: THEME.borderRadius.pill,
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            fontFamily: THEME.fonts.mono,
                            background: 'rgba(0, 212, 255, 0.1)',
                            color: THEME.colors.cyan,
                            border: `1px solid rgba(0, 212, 255, 0.25)`,
                            cursor: 'pointer',
                            transition: `all ${THEME.transitions.fast}`,
                          }}
                        >{concept}</span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        );

      case 'concepts':
        return (
          <div className="ojt-concepts-view">
            <QuestionInput
              onSubmit={handleConceptSubmit}
              loading={loading}
              domains={domains}
              selectedDomain={selectedDomain}
              onDomainChange={handleDomainSelect}
              level={level}
              onLevelChange={handleLevelChange}
              placeholder="Enter a concept to explore (e.g., DNS, TCP/IP, RAID)..."
              submitLabel="Explain"
            />
            {loading && <Loading message="Building concept explanation..." />}
            {conceptData && !loading && <ConceptExplanation data={conceptData} />}
          </div>
        );

      case 'scenarios':
        return (
          <div className="ojt-scenarios-view">
            <div style={{
              display: 'flex',
              gap: '12px',
              marginBottom: '20px',
              flexWrap: 'wrap',
              alignItems: 'center',
            }}>
              <input
                id="scenario-concept-input"
                className="ojt-input"
                type="text"
                placeholder="Enter a concept for the scenario..."
                style={{
                  flex: 1,
                  minWidth: '200px',
                  padding: '12px 16px',
                  background: THEME.colors.bgInput,
                  border: `1px solid ${THEME.colors.border}`,
                  borderRadius: THEME.borderRadius.md,
                  color: THEME.colors.textPrimary,
                  fontFamily: THEME.fonts.body,
                  fontSize: '1rem',
                  outline: 'none',
                }}
              />
              <select
                id="scenario-difficulty-select"
                className="ojt-select"
                defaultValue="intermediate"
                style={{
                  padding: '12px 16px',
                  background: THEME.colors.bgInput,
                  border: `1px solid ${THEME.colors.border}`,
                  borderRadius: THEME.borderRadius.md,
                  color: THEME.colors.textPrimary,
                  fontFamily: THEME.fonts.body,
                  fontSize: '0.9rem',
                  outline: 'none',
                }}
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="expert">Expert</option>
              </select>
              <button
                className="ojt-generate-btn"
                onClick={() => {
                  const conceptEl = document.getElementById('scenario-concept-input');
                  const diffEl = document.getElementById('scenario-difficulty-select');
                  if (conceptEl.value.trim()) {
                    handleScenarioGenerate(conceptEl.value.trim(), diffEl.value);
                  }
                }}
                disabled={loading}
                style={{
                  padding: '12px 24px',
                  background: THEME.colors.cyan,
                  color: THEME.colors.bgPrimary,
                  border: 'none',
                  borderRadius: THEME.borderRadius.md,
                  fontFamily: THEME.fonts.body,
                  fontSize: '1rem',
                  fontWeight: 700,
                  cursor: loading ? 'not-allowed' : 'pointer',
                  opacity: loading ? 0.6 : 1,
                  transition: `all ${THEME.transitions.fast}`,
                }}
              >{loading ? 'Generating...' : 'Generate Scenario'}</button>
            </div>
            {loading && <Loading message="Creating real-world scenario..." />}
            {scenarioData && !loading && <RealWorldScenario scenario={scenarioData} />}
          </div>
        );

      case 'helpdesk':
        return (
          <HelpdeskSimulator
            domain={selectedDomain}
            domains={domains}
            onDomainChange={handleDomainSelect}
          />
        );

      case 'learning':
        return (
          <LearningPath
            domain={selectedDomain}
            domains={domains}
            onDomainChange={handleDomainSelect}
          />
        );

      case 'quiz':
        return (
          <KnowledgeCheck
            domain={selectedDomain}
            domains={domains}
            onDomainChange={handleDomainSelect}
          />
        );

      default:
        return null;
    }
  };

  return (
    <div className="ojt-agent-container" style={containerStyle}>
      {/* ---- Header ---- */}
      <div style={headerStyle}>
        <div>
          <h1 style={titleStyle}>// OJT Agent</h1>
          <p style={subtitleStyle}>
            On-the-Job Training AI -- your interactive IT knowledge companion
          </p>
        </div>
      </div>

      {/* ---- Domain + Level Bar ---- */}
      <div className="ojt-domain-bar" style={domainBarStyle}>
        <span style={domainLabelStyle}>Domain:</span>
        <span style={domainValueStyle}>
          {typeof selectedDomain === 'string'
            ? selectedDomain
            : selectedDomain?.name || 'Select a domain'}
        </span>
        <span style={{ ...domainLabelStyle, marginLeft: isMobile ? '0' : '20px' }}>Level:</span>
        <div style={levelToggleContainerStyle}>
          {['Beginner', 'Intermediate', 'Expert'].map((lvl) => (
            <button
              key={lvl}
              style={levelBtnStyle(level === lvl)}
              onClick={() => handleLevelChange(lvl)}
            >{lvl}</button>
          ))}
        </div>
      </div>

      {/* ---- Sub-Tab Navigation ---- */}
      <div className="ojt-subtab-bar" style={subTabBarStyle}>
        {SUB_TABS.map((tab) => (
          <button
            key={tab.key}
            className={`ojt-subtab ${activeSubTab === tab.key ? 'ojt-subtab--active' : ''}`}
            style={subTabStyle(activeSubTab === tab.key)}
            onClick={() => setActiveSubTab(tab.key)}
          >
            <span style={{ marginRight: '6px' }}>{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      {/* ---- Content Area ---- */}
      <div className="ojt-content-area" style={contentAreaStyle}>
        {domainsLoading ? (
          <Loading message="Loading IT domains..." />
        ) : (
          renderContent()
        )}
      </div>
    </div>
  );
};

export default OJTAgent;
