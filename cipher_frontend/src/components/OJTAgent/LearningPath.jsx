// C.I.P.H.E.R. v3.0 — Learning Path Component
// N.O.R.M.A. Pattern: inline CSS-in-JS + companion .css for animations
// Agent H1 — OJT AI Agent Module

import React, { useState, useCallback } from 'react';
import THEME from '../../utils/theme';
import { useResponsive } from '../../hooks/useResponsive';
import { handleError } from '../../utils/errorHandler';
import { showToast } from '../common/Toast';
import Button from '../common/Button';
import Badge from '../common/Badge';
import ProgressBar from '../common/ProgressBar';
import Loading from '../common/Loading';

const SKILL_LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];

const LearningPath = ({ domain, domains = [], onDomainChange }) => {
  const { isMobile, isTablet } = useResponsive();

  const [currentLevel, setCurrentLevel] = useState('Beginner');
  const [targetLevel, setTargetLevel] = useState('Expert');
  const [pathData, setPathData] = useState(null);
  const [loading, setLoading] = useState(false);

  // ---- Generate Learning Path ----
  const handleGenerate = useCallback(async () => {
    setLoading(true);
    setPathData(null);
    try {
      const res = await fetch('/api/ojt/learning-path', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          domain,
          current_level: currentLevel,
          target_level: targetLevel,
        }),
      });
      const data = await res.json();
      setPathData(data);
      showToast('Learning path generated!', 'success');
    } catch (error) {
      handleError(error, 'LearningPath.generate');
    } finally {
      setLoading(false);
    }
  }, [domain, currentLevel, targetLevel]);

  // ---- Inline Styles ----

  const containerStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  };

  const inputSectionStyle = {
    background: THEME.colors.bgCard,
    borderRadius: THEME.borderRadius.lg,
    padding: isMobile ? '16px' : '24px',
    border: `1px solid ${THEME.colors.border}`,
  };

  const inputRowStyle = {
    display: 'flex',
    gap: '12px',
    flexWrap: 'wrap',
    alignItems: 'flex-end',
    marginBottom: '16px',
  };

  const fieldStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    flex: isMobile ? '1 1 100%' : '1 1 auto',
  };

  const labelStyle = {
    fontFamily: THEME.fonts.mono,
    fontSize: '0.72rem',
    color: THEME.colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: '1px',
  };

  const selectStyle = {
    padding: '10px 14px',
    background: THEME.colors.bgInput,
    border: `1px solid ${THEME.colors.border}`,
    borderRadius: THEME.borderRadius.md,
    color: THEME.colors.textPrimary,
    fontFamily: THEME.fonts.body,
    fontSize: '0.9rem',
    outline: 'none',
    cursor: 'pointer',
  };

  const sectionTitleStyle = {
    fontFamily: THEME.fonts.heading,
    fontSize: '0.9rem',
    color: THEME.colors.cyan,
    margin: '0 0 16px 0',
    letterSpacing: '1.5px',
    textTransform: 'uppercase',
  };

  const timelineContainerStyle = {
    position: 'relative',
    paddingLeft: isMobile ? '24px' : '36px',
  };

  const timelineLineStyle = {
    position: 'absolute',
    left: isMobile ? '10px' : '16px',
    top: 0,
    bottom: 0,
    width: '2px',
    background: `linear-gradient(to bottom, ${THEME.colors.cyan}, ${THEME.colors.success})`,
  };

  const milestoneCardStyle = (idx, total) => ({
    position: 'relative',
    background: THEME.colors.bgCard,
    borderRadius: THEME.borderRadius.lg,
    padding: isMobile ? '14px' : '20px',
    border: `1px solid ${THEME.colors.border}`,
    marginBottom: idx < total - 1 ? '16px' : 0,
    transition: `all ${THEME.transitions.normal}`,
  });

  const milestoneDotStyle = {
    position: 'absolute',
    left: isMobile ? '-20px' : '-28px',
    top: '20px',
    width: '12px',
    height: '12px',
    borderRadius: THEME.borderRadius.round,
    background: THEME.colors.cyan,
    border: `2px solid ${THEME.colors.bgPrimary}`,
    boxShadow: `0 0 8px ${THEME.colors.cyanGlow}`,
  };

  const milestoneTitleStyle = {
    fontFamily: THEME.fonts.heading,
    fontSize: '1rem',
    color: THEME.colors.textWhite,
    margin: '0 0 8px 0',
    letterSpacing: '0.5px',
  };

  const milestoneDescStyle = {
    fontFamily: THEME.fonts.body,
    fontSize: '0.9rem',
    color: THEME.colors.textSecondary,
    lineHeight: 1.6,
    margin: '0 0 10px 0',
  };

  const milestoneMetaStyle = {
    display: 'flex',
    gap: '12px',
    flexWrap: 'wrap',
    alignItems: 'center',
  };

  const hoursStyle = {
    fontFamily: THEME.fonts.mono,
    fontSize: '0.75rem',
    color: THEME.colors.warning,
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
  };

  const resourcesSectionStyle = {
    background: THEME.colors.bgCard,
    borderRadius: THEME.borderRadius.lg,
    padding: isMobile ? '16px' : '24px',
    border: `1px solid ${THEME.colors.border}`,
  };

  const resourceItemStyle = {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '10px',
    padding: '10px 12px',
    background: THEME.colors.bgTertiary,
    borderRadius: THEME.borderRadius.md,
    marginBottom: '8px',
    border: `1px solid ${THEME.colors.border}`,
  };

  const resourceTitleStyle = {
    fontFamily: THEME.fonts.body,
    fontSize: '0.9rem',
    color: THEME.colors.textPrimary,
    fontWeight: 500,
  };

  const resourceTypeStyle = {
    fontFamily: THEME.fonts.mono,
    fontSize: '0.65rem',
    color: THEME.colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  };

  const certBadgeStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    padding: '10px 16px',
    background: 'rgba(0, 255, 136, 0.08)',
    borderRadius: THEME.borderRadius.md,
    border: '1px solid rgba(0, 255, 136, 0.25)',
    marginBottom: '8px',
    marginRight: '8px',
  };

  const certNameStyle = {
    fontFamily: THEME.fonts.heading,
    fontSize: '0.85rem',
    color: THEME.colors.success,
    letterSpacing: '0.5px',
  };

  const certIconStyle = {
    fontSize: '1.2rem',
  };

  return (
    <div className="ojt-learning-path" style={containerStyle}>
      {/* ---- Input Section ---- */}
      <div style={inputSectionStyle}>
        <h3 style={sectionTitleStyle}>// Configure Your Path</h3>
        <div style={inputRowStyle}>
          <div style={fieldStyle}>
            <label style={labelStyle}>Domain</label>
            <select
              className="ojt-select"
              value={domain}
              onChange={(e) => onDomainChange && onDomainChange(e.target.value)}
              style={selectStyle}
            >
              {domains.map((d, idx) => {
                const val = typeof d === 'string' ? d : d.id || d.name;
                const label = typeof d === 'string' ? d : d.name;
                return <option key={idx} value={val}>{label}</option>;
              })}
            </select>
          </div>

          <div style={fieldStyle}>
            <label style={labelStyle}>Current Level</label>
            <select
              className="ojt-select"
              value={currentLevel}
              onChange={(e) => setCurrentLevel(e.target.value)}
              style={selectStyle}
            >
              {SKILL_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>{lvl}</option>
              ))}
            </select>
          </div>

          <div style={fieldStyle}>
            <label style={labelStyle}>Target Level</label>
            <select
              className="ojt-select"
              value={targetLevel}
              onChange={(e) => setTargetLevel(e.target.value)}
              style={selectStyle}
            >
              {SKILL_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>{lvl}</option>
              ))}
            </select>
          </div>
        </div>

        <Button
          onClick={handleGenerate}
          loading={loading}
          disabled={loading || currentLevel === targetLevel}
          style={{ width: isMobile ? '100%' : 'auto' }}
        >
          Generate Learning Path
        </Button>
        {currentLevel === targetLevel && (
          <span style={{
            fontFamily: THEME.fonts.body,
            fontSize: '0.8rem',
            color: THEME.colors.warning,
            marginLeft: '12px',
          }}>Current and target levels must differ.</span>
        )}
      </div>

      {/* ---- Loading ---- */}
      {loading && <Loading message="Building your personalized learning path..." />}

      {/* ---- Path Results ---- */}
      {pathData && !loading && (
        <>
          {/* ---- Milestones Timeline ---- */}
          {pathData.milestones && pathData.milestones.length > 0 && (
            <div>
              <h3 style={sectionTitleStyle}>// Milestones</h3>
              <div className="ojt-timeline" style={timelineContainerStyle}>
                <div className="ojt-timeline-line" style={timelineLineStyle} />
                {pathData.milestones.map((milestone, idx) => {
                  const title = typeof milestone === 'string' ? milestone : milestone.title || milestone.name || `Milestone ${idx + 1}`;
                  const desc = typeof milestone === 'object' ? milestone.description || '' : '';
                  const hours = typeof milestone === 'object' ? milestone.hours || milestone.estimated_hours : null;
                  const skills = typeof milestone === 'object' ? milestone.skills || milestone.topics || [] : [];
                  return (
                    <div
                      key={idx}
                      className="ojt-milestone-card"
                      style={milestoneCardStyle(idx, pathData.milestones.length)}
                    >
                      <div className="ojt-milestone-dot" style={milestoneDotStyle} />
                      <h4 style={milestoneTitleStyle}>{title}</h4>
                      {desc && <p style={milestoneDescStyle}>{desc}</p>}
                      <div style={milestoneMetaStyle}>
                        {hours && (
                          <span style={hoursStyle}>
                            {'\u23F1'} ~{hours} hours
                          </span>
                        )}
                        {skills.map((skill, sIdx) => (
                          <Badge key={sIdx} variant="info" style={{ fontSize: '0.7rem' }}>
                            {typeof skill === 'string' ? skill : skill.name || skill}
                          </Badge>
                        ))}
                      </div>
                      {hours && (
                        <div style={{ marginTop: '10px' }}>
                          <ProgressBar
                            value={0}
                            max={hours}
                            label={`0/${hours} hours`}
                            height={4}
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ---- Resources ---- */}
          {pathData.resources && pathData.resources.length > 0 && (
            <div style={resourcesSectionStyle}>
              <h3 style={sectionTitleStyle}>// Resources</h3>
              {pathData.resources.map((resource, idx) => {
                const title = typeof resource === 'string' ? resource : resource.title || resource.name || `Resource ${idx + 1}`;
                const type = typeof resource === 'object' ? resource.type || resource.format || 'resource' : 'resource';
                const url = typeof resource === 'object' ? resource.url || resource.link : null;
                return (
                  <div key={idx} style={resourceItemStyle} className="ojt-resource-item">
                    <span style={{
                      fontFamily: THEME.fonts.mono,
                      fontSize: '0.75rem',
                      color: THEME.colors.cyan,
                      fontWeight: 700,
                      minWidth: '20px',
                    }}>[{idx + 1}]</span>
                    <div style={{ flex: 1 }}>
                      {url ? (
                        <a
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ ...resourceTitleStyle, color: THEME.colors.cyan, textDecoration: 'none' }}
                        >{title}</a>
                      ) : (
                        <span style={resourceTitleStyle}>{title}</span>
                      )}
                      <div style={resourceTypeStyle}>{type}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* ---- Certifications ---- */}
          {pathData.certifications && pathData.certifications.length > 0 && (
            <div>
              <h3 style={sectionTitleStyle}>// Certifications</h3>
              <div style={{ display: 'flex', flexWrap: 'wrap' }}>
                {pathData.certifications.map((cert, idx) => {
                  const name = typeof cert === 'string' ? cert : cert.name || cert.title || `Certification ${idx + 1}`;
                  return (
                    <div key={idx} style={certBadgeStyle} className="ojt-cert-badge">
                      <span style={certIconStyle}>{'\u{1F3C6}'}</span>
                      <span style={certNameStyle}>{name}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default LearningPath;
