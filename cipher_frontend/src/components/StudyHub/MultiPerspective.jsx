// C.I.P.H.E.R. v3.0 — MultiPerspective Component
// Agent H3 — 5-tab view: Mathematical, Code, Practical, Visual, Research
// N.O.R.M.A. Pattern: inline CSS-in-JS + companion .css

import React, { useState, useEffect, useCallback } from 'react';
import THEME from '../../utils/theme';
import { useResponsive } from '../../hooks/useResponsive';
import Card from '../common/Card';
import Loading from '../common/Loading';
import CodeBlock from '../common/CodeBlock';

const PERSPECTIVES = [
  { key: 'math', label: 'Mathematical', icon: '\u2211' },
  { key: 'code', label: 'Code', icon: '\u2329\u232A' },
  { key: 'practical', label: 'Practical', icon: '\u2692' },
  { key: 'visual', label: 'Visual', icon: '\u25CE' },
  { key: 'research', label: 'Research', icon: '\u2637' },
];

const MultiPerspective = ({ concept }) => {
  const { isMobile } = useResponsive();

  const [activeTab, setActiveTab] = useState('math');
  const [perspectives, setPerspectives] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch multi-perspective explanation
  const fetchPerspectives = useCallback(async () => {
    if (!concept) return;
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/notebook/multi-perspective', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ concept }),
      });
      if (!response.ok) throw new Error(`Perspective fetch failed: ${response.status}`);
      const data = await response.json();
      setPerspectives(data.perspectives || {});
    } catch (err) {
      console.error('[MultiPerspective] fetch error:', err);
      setError(err.message || 'Failed to fetch perspectives');
    } finally {
      setLoading(false);
    }
  }, [concept]);

  useEffect(() => {
    fetchPerspectives();
  }, [fetchPerspectives]);

  // ---- Inline Styles ----
  const headerStyle = {
    fontFamily: THEME.fonts.heading,
    fontSize: isMobile ? '1rem' : '1.15rem',
    color: THEME.colors.cyan,
    margin: '0 0 4px 0',
    letterSpacing: '1.5px',
  };

  const conceptNameStyle = {
    fontFamily: THEME.fonts.body,
    fontSize: isMobile ? '0.85rem' : '0.95rem',
    color: THEME.colors.textSecondary,
    margin: '0 0 20px 0',
  };

  const contentStyle = {
    fontFamily: THEME.fonts.body,
    fontSize: '0.92rem',
    color: THEME.colors.textPrimary,
    lineHeight: 1.75,
    whiteSpace: 'pre-wrap',
  };

  const perspectiveWrapStyle = {
    padding: '20px',
    background: THEME.colors.bgSecondary,
    border: `1px solid ${THEME.colors.border}`,
    borderRadius: THEME.borderRadius.md,
    minHeight: '180px',
  };

  const perspectiveTitleStyle = {
    fontFamily: THEME.fonts.heading,
    fontSize: '0.85rem',
    color: THEME.colors.cyan,
    margin: '0 0 14px 0',
    letterSpacing: '1px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  };

  const connectionsStyle = {
    marginTop: '24px',
    padding: '16px',
    borderRadius: THEME.borderRadius.md,
    background: 'rgba(0, 212, 255, 0.03)',
    border: `1px solid rgba(0, 212, 255, 0.12)`,
  };

  const connectionsTitleStyle = {
    fontFamily: THEME.fonts.heading,
    fontSize: '0.82rem',
    color: THEME.colors.cyan,
    margin: '0 0 10px 0',
    letterSpacing: '1px',
  };

  const connectionItemStyle = {
    fontFamily: THEME.fonts.body,
    fontSize: '0.85rem',
    color: THEME.colors.textSecondary,
    padding: '4px 0',
    lineHeight: 1.6,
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

  if (loading) return <Loading message={`Analyzing "${concept}" from multiple perspectives...`} />;
  if (error) return <div style={errorBoxStyle}>{error}</div>;
  if (!perspectives) return null;

  const activePerspective = PERSPECTIVES.find((p) => p.key === activeTab);
  const activeContent = perspectives[activeTab];

  // Extract content parts
  const getContentText = (content) => {
    if (!content) return 'No content available for this perspective.';
    if (typeof content === 'string') return content;
    return content.text || content.explanation || JSON.stringify(content, null, 2);
  };

  const getContentCode = (content) => {
    if (!content || typeof content === 'string') return null;
    return content.code || content.example || null;
  };

  // Build connections between perspectives
  const buildConnections = () => {
    const connections = [];
    if (perspectives.math && perspectives.code) {
      connections.push('The mathematical formulation directly maps to code implementation patterns.');
    }
    if (perspectives.practical && perspectives.research) {
      connections.push('Research findings validate the practical applications described.');
    }
    if (perspectives.visual && perspectives.math) {
      connections.push('Visual representations help build intuition for the mathematical concepts.');
    }
    if (perspectives.code && perspectives.practical) {
      connections.push('Code patterns shown are commonly used in practical implementations.');
    }
    return connections;
  };

  const connections = buildConnections();

  return (
    <div>
      <h3 style={headerStyle}>{'\u25CE'} Multi-Perspective View</h3>
      <p style={conceptNameStyle}>
        Exploring: <span style={{ color: THEME.colors.textWhite, fontWeight: 600 }}>{concept}</span>
      </p>

      {/* Perspective tabs */}
      <div className="studyhub-perspective-tabs" style={{ marginBottom: '20px' }}>
        {PERSPECTIVES.map((p) => (
          <button
            key={p.key}
            className={`studyhub-perspective-tab${activeTab === p.key ? ' active' : ''}`}
            onClick={() => setActiveTab(p.key)}
          >
            <span style={{ marginRight: '4px' }}>{p.icon}</span>
            {!isMobile && p.label}
          </button>
        ))}
      </div>

      {/* Active perspective content */}
      <div style={perspectiveWrapStyle}>
        <h4 style={perspectiveTitleStyle}>
          <span>{activePerspective?.icon}</span>
          {activePerspective?.label} Perspective
        </h4>
        <div style={contentStyle}>
          {getContentText(activeContent)}
        </div>
        {getContentCode(activeContent) && (
          <div style={{ marginTop: '14px' }}>
            <CodeBlock
              code={getContentCode(activeContent)}
              language="python"
              title={`${activePerspective?.label} Example`}
            />
          </div>
        )}
      </div>

      {/* Connections between perspectives */}
      {connections.length > 0 && (
        <div style={connectionsStyle}>
          <h4 style={connectionsTitleStyle}>
            {'\u2194'} Connections Between Perspectives
          </h4>
          {connections.map((conn, idx) => (
            <p key={idx} style={connectionItemStyle}>
              {'\u2022'} {conn}
            </p>
          ))}
        </div>
      )}
    </div>
  );
};

export default MultiPerspective;
