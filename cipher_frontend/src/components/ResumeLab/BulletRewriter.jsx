// C.I.P.H.E.R. v3.0 -- Bullet Rewriter Component
// N.O.R.M.A. Pattern: inline CSS-in-JS + companion .css
// Client-side transformation only -- no API dependency

import React, { useState, useCallback } from 'react';
import THEME from '../../utils/theme';
import { useResponsive } from '../../hooks/useResponsive';
import { showToast } from '../common/Toast';
import Card from '../common/Card';
import Button from '../common/Button';

// ---- Local Transformation Logic ----

const STRONG_VERBS = [
  'Spearheaded', 'Engineered', 'Orchestrated', 'Architected', 'Implemented',
  'Optimized', 'Automated', 'Streamlined', 'Configured', 'Deployed',
  'Resolved', 'Administered', 'Secured', 'Migrated', 'Provisioned',
  'Troubleshot', 'Designed', 'Established', 'Integrated', 'Led',
];

const METRIC_TEMPLATES = [
  'reducing downtime by X%',
  'improving performance by X%',
  'saving $X annually',
  'supporting X+ concurrent users',
  'across X environments',
  'within X-hour SLA',
  'achieving X% uptime',
  'decreasing resolution time by X%',
];

const TECHNICAL_KEYWORDS = [
  'utilizing CI/CD pipelines', 'leveraging cloud-native architecture',
  'implementing infrastructure as code', 'via automation frameworks',
  'with zero-downtime deployment', 'using containerized microservices',
  'through proactive monitoring and alerting', 'employing defense-in-depth strategies',
  'with comprehensive logging and observability', 'applying industry best practices',
];

const cleanBullet = (text) => {
  let cleaned = text.trim();
  // Remove leading bullet characters
  cleaned = cleaned.replace(/^[-*\u2022\u25CF\u25CB\u2023\u2043]\s*/, '');
  return cleaned;
};

const generateActionOriented = (bullet) => {
  const cleaned = cleanBullet(bullet);
  if (!cleaned) return '';

  // Check if it already starts with a strong verb
  const firstWord = cleaned.split(/\s+/)[0];
  const alreadyStrong = STRONG_VERBS.some(
    (v) => v.toLowerCase() === firstWord.toLowerCase()
  );

  if (alreadyStrong) {
    // Enhance the rest of the sentence
    return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  }

  // Pick a contextually reasonable verb
  const lowerBullet = cleaned.toLowerCase();
  let verb = 'Spearheaded';
  if (lowerBullet.includes('manage') || lowerBullet.includes('led') || lowerBullet.includes('team')) {
    verb = 'Orchestrated';
  } else if (lowerBullet.includes('build') || lowerBullet.includes('creat') || lowerBullet.includes('develop')) {
    verb = 'Engineered';
  } else if (lowerBullet.includes('fix') || lowerBullet.includes('resolv') || lowerBullet.includes('troubleshoot')) {
    verb = 'Resolved';
  } else if (lowerBullet.includes('improv') || lowerBullet.includes('optim') || lowerBullet.includes('enhanc')) {
    verb = 'Optimized';
  } else if (lowerBullet.includes('automat') || lowerBullet.includes('script')) {
    verb = 'Automated';
  } else if (lowerBullet.includes('deploy') || lowerBullet.includes('install') || lowerBullet.includes('set up')) {
    verb = 'Deployed';
  } else if (lowerBullet.includes('secur') || lowerBullet.includes('protect') || lowerBullet.includes('firewall')) {
    verb = 'Secured';
  } else if (lowerBullet.includes('design') || lowerBullet.includes('architect') || lowerBullet.includes('plan')) {
    verb = 'Architected';
  } else if (lowerBullet.includes('monitor') || lowerBullet.includes('track') || lowerBullet.includes('alert')) {
    verb = 'Administered';
  } else if (lowerBullet.includes('migrat') || lowerBullet.includes('transfer') || lowerBullet.includes('mov')) {
    verb = 'Migrated';
  } else if (lowerBullet.includes('config') || lowerBullet.includes('setup')) {
    verb = 'Configured';
  }

  // Remove weak starters and reconstruct
  let rest = cleaned
    .replace(/^(responsible for|helped with|assisted in|worked on|tasked with|involved in)\s+/i, '')
    .replace(/^(I\s+)/i, '');

  // Lowercase the first char of the remaining text
  if (rest.length > 0) {
    rest = rest.charAt(0).toLowerCase() + rest.slice(1);
  }

  return `${verb} ${rest}`;
};

const generateQuantified = (bullet) => {
  const cleaned = cleanBullet(bullet);
  if (!cleaned) return '';

  // Pick a metric template based on bullet content
  const lowerBullet = cleaned.toLowerCase();
  let metric = METRIC_TEMPLATES[0]; // default

  if (lowerBullet.includes('performan') || lowerBullet.includes('speed') || lowerBullet.includes('fast')) {
    metric = 'improving performance by X%';
  } else if (lowerBullet.includes('cost') || lowerBullet.includes('budget') || lowerBullet.includes('sav')) {
    metric = 'saving $X annually';
  } else if (lowerBullet.includes('user') || lowerBullet.includes('client') || lowerBullet.includes('customer')) {
    metric = 'supporting X+ concurrent users';
  } else if (lowerBullet.includes('uptime') || lowerBullet.includes('availab') || lowerBullet.includes('reliab')) {
    metric = 'achieving X% uptime';
  } else if (lowerBullet.includes('resolv') || lowerBullet.includes('ticket') || lowerBullet.includes('incident')) {
    metric = 'decreasing resolution time by X%';
  } else if (lowerBullet.includes('deploy') || lowerBullet.includes('environment') || lowerBullet.includes('server')) {
    metric = 'across X environments';
  } else if (lowerBullet.includes('sla') || lowerBullet.includes('deadline') || lowerBullet.includes('time')) {
    metric = 'within X-hour SLA';
  }

  // Ensure the bullet ends cleanly
  let base = cleaned.replace(/[.;,]+$/, '');
  return `${base}, ${metric}`;
};

const generateTechnical = (bullet) => {
  const cleaned = cleanBullet(bullet);
  if (!cleaned) return '';

  const lowerBullet = cleaned.toLowerCase();
  let techPhrase = TECHNICAL_KEYWORDS[9]; // default: best practices

  if (lowerBullet.includes('deploy') || lowerBullet.includes('releas') || lowerBullet.includes('pipeline')) {
    techPhrase = 'utilizing CI/CD pipelines';
  } else if (lowerBullet.includes('cloud') || lowerBullet.includes('aws') || lowerBullet.includes('azure')) {
    techPhrase = 'leveraging cloud-native architecture';
  } else if (lowerBullet.includes('automat') || lowerBullet.includes('terraform') || lowerBullet.includes('ansible')) {
    techPhrase = 'implementing infrastructure as code';
  } else if (lowerBullet.includes('container') || lowerBullet.includes('docker') || lowerBullet.includes('kubernetes')) {
    techPhrase = 'using containerized microservices';
  } else if (lowerBullet.includes('secur') || lowerBullet.includes('firewall') || lowerBullet.includes('compliance')) {
    techPhrase = 'employing defense-in-depth strategies';
  } else if (lowerBullet.includes('monitor') || lowerBullet.includes('log') || lowerBullet.includes('alert')) {
    techPhrase = 'with comprehensive logging and observability';
  } else if (lowerBullet.includes('zero') || lowerBullet.includes('uptime') || lowerBullet.includes('high avail')) {
    techPhrase = 'with zero-downtime deployment';
  } else if (lowerBullet.includes('script') || lowerBullet.includes('python') || lowerBullet.includes('bash')) {
    techPhrase = 'via automation frameworks';
  }

  let base = cleaned.replace(/[.;,]+$/, '');
  return `${base}, ${techPhrase}`;
};

// ---- Component ----

const BulletRewriter = () => {
  const { isMobile } = useResponsive();
  const [inputBullet, setInputBullet] = useState('');
  const [rewrittenVersions, setRewrittenVersions] = useState(null);
  const [copiedIndex, setCopiedIndex] = useState(null);

  const handleRewrite = useCallback(() => {
    const trimmed = inputBullet.trim();
    if (trimmed.length < 10) {
      showToast('Please enter a longer bullet point (min 10 characters).', 'warning');
      return;
    }

    setRewrittenVersions([
      { label: 'Action-Oriented', description: 'Starts with a strong action verb', text: generateActionOriented(trimmed) },
      { label: 'Quantified', description: 'Adds metrics and measurable impact', text: generateQuantified(trimmed) },
      { label: 'Technical', description: 'Incorporates technical keywords', text: generateTechnical(trimmed) },
    ]);
    setCopiedIndex(null);
  }, [inputBullet]);

  const handleCopy = useCallback(async (text, index) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(index);
      showToast('Copied to clipboard!', 'success');
      setTimeout(() => setCopiedIndex(null), 2000);
    } catch {
      showToast('Failed to copy. Please select and copy manually.', 'warning');
    }
  }, []);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && e.ctrlKey) {
      handleRewrite();
    }
  };

  // -- Inline Styles (N.O.R.M.A. pattern) --
  const styles = {
    wrapper: {
      display: 'flex',
      flexDirection: 'column',
      gap: THEME.spacing.xxl,
    },
    inputSection: {
      display: 'flex',
      flexDirection: 'column',
      gap: THEME.spacing.lg,
    },
    label: {
      fontFamily: THEME.fonts.heading,
      fontSize: THEME.fontSizes.sm,
      fontWeight: 700,
      color: THEME.colors.cyan,
      letterSpacing: '1px',
      textTransform: 'uppercase',
    },
    textarea: {
      width: '100%',
      minHeight: '120px',
      padding: THEME.spacing.lg,
      background: THEME.colors.bgInput,
      color: THEME.colors.textPrimary,
      border: `1px solid ${THEME.colors.border}`,
      borderRadius: THEME.borderRadius.md,
      fontFamily: THEME.fonts.mono,
      fontSize: THEME.fontSizes.sm,
      lineHeight: 1.6,
      resize: 'vertical',
      outline: 'none',
      transition: `border-color ${THEME.transitions.fast}`,
      boxSizing: 'border-box',
    },
    resultsGrid: {
      display: 'grid',
      gridTemplateColumns: '1fr',
      gap: THEME.spacing.lg,
    },
    versionCard: {
      position: 'relative',
    },
    versionHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: THEME.spacing.md,
    },
    versionLabel: {
      fontFamily: THEME.fonts.heading,
      fontSize: THEME.fontSizes.sm,
      fontWeight: 700,
      color: THEME.colors.cyan,
      letterSpacing: '1px',
      textTransform: 'uppercase',
    },
    versionDescription: {
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.xs,
      color: THEME.colors.textMuted,
      margin: `${THEME.spacing.xs} 0 0 0`,
    },
    versionText: {
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.base,
      color: THEME.colors.textPrimary,
      lineHeight: 1.7,
      margin: 0,
      padding: THEME.spacing.md,
      background: THEME.colors.bgSecondary,
      borderRadius: THEME.borderRadius.sm,
      border: `1px solid ${THEME.colors.border}`,
    },
    copyBtn: {
      padding: '6px 14px',
      fontSize: THEME.fontSizes.xs,
      fontWeight: 600,
    },
    tipsSection: {
      marginTop: THEME.spacing.lg,
    },
    tipsTitle: {
      fontFamily: THEME.fonts.heading,
      fontSize: THEME.fontSizes.base,
      fontWeight: 700,
      color: THEME.colors.cyan,
      letterSpacing: '1px',
      margin: `0 0 ${THEME.spacing.lg} 0`,
    },
    tipsList: {
      listStyle: 'none',
      padding: 0,
      margin: 0,
      display: 'flex',
      flexDirection: 'column',
      gap: THEME.spacing.md,
    },
    tipItem: {
      display: 'flex',
      alignItems: 'flex-start',
      gap: THEME.spacing.md,
    },
    tipBullet: {
      fontFamily: THEME.fonts.mono,
      fontSize: THEME.fontSizes.sm,
      color: THEME.colors.cyan,
      flexShrink: 0,
    },
    tipText: {
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.sm,
      color: THEME.colors.textSecondary,
      lineHeight: 1.5,
    },
    tipHighlight: {
      color: THEME.colors.textPrimary,
      fontWeight: 700,
    },
  };

  return (
    <div style={styles.wrapper}>
      {/* Input Section */}
      <div style={styles.inputSection}>
        <label style={styles.label}>Resume Bullet Point</label>
        <textarea
          className="resume-lab__textarea"
          style={styles.textarea}
          value={inputBullet}
          onChange={(e) => setInputBullet(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Enter a resume bullet point to rewrite, e.g.: Responsible for managing network infrastructure and troubleshooting issues..."
          spellCheck={false}
        />
        <div style={{ display: 'flex', alignItems: 'center', gap: THEME.spacing.lg }}>
          <Button
            onClick={handleRewrite}
            disabled={inputBullet.trim().length < 10}
            style={{
              padding: '12px 28px',
              fontSize: THEME.fontSizes.base,
              fontWeight: 700,
            }}
          >
            Rewrite Bullet
          </Button>
          <span style={{
            fontFamily: THEME.fonts.mono,
            fontSize: THEME.fontSizes.xs,
            color: THEME.colors.textMuted,
          }}>
            Ctrl + Enter
          </span>
        </div>
      </div>

      {/* Rewritten Versions */}
      {rewrittenVersions && (
        <div style={styles.resultsGrid} className="bullet-rewriter__results">
          {rewrittenVersions.map((version, idx) => (
            <Card
              key={idx}
              hoverable
              className="bullet-rewriter__version-card"
              style={{
                ...styles.versionCard,
                animation: `resumeResultsSlideIn 0.3s ease-out ${idx * 0.1}s backwards`,
              }}
            >
              <div style={styles.versionHeader}>
                <div>
                  <span style={styles.versionLabel}>{version.label}</span>
                  <p style={styles.versionDescription}>{version.description}</p>
                </div>
                <Button
                  variant={copiedIndex === idx ? 'ghost' : 'secondary'}
                  onClick={() => handleCopy(version.text, idx)}
                  style={styles.copyBtn}
                  className="bullet-rewriter__copy-btn"
                >
                  {copiedIndex === idx ? 'Copied!' : 'Copy'}
                </Button>
              </div>
              <p style={styles.versionText}>{version.text}</p>
            </Card>
          ))}
        </div>
      )}

      {/* STAR Method Tips */}
      <Card style={styles.tipsSection}>
        <h4 style={styles.tipsTitle}>[i] STAR Method -- Writing Effective Resume Bullets</h4>
        <ul style={styles.tipsList}>
          <li style={styles.tipItem}>
            <span style={styles.tipBullet}>[S]</span>
            <span style={styles.tipText}>
              <span style={styles.tipHighlight}>Situation</span> -- Set the context. What was the environment, challenge, or project scope?
            </span>
          </li>
          <li style={styles.tipItem}>
            <span style={styles.tipBullet}>[T]</span>
            <span style={styles.tipText}>
              <span style={styles.tipHighlight}>Task</span> -- Define your specific responsibility. What were you accountable for?
            </span>
          </li>
          <li style={styles.tipItem}>
            <span style={styles.tipBullet}>[A]</span>
            <span style={styles.tipText}>
              <span style={styles.tipHighlight}>Action</span> -- Describe what you did. Use strong action verbs and be specific about technologies used.
            </span>
          </li>
          <li style={styles.tipItem}>
            <span style={styles.tipBullet}>[R]</span>
            <span style={styles.tipText}>
              <span style={styles.tipHighlight}>Result</span> -- Quantify the outcome. Use metrics like percentages, dollar amounts, time saved, or scale.
            </span>
          </li>
        </ul>
        <p style={{
          fontFamily: THEME.fonts.body,
          fontSize: THEME.fontSizes.xs,
          color: THEME.colors.textMuted,
          marginTop: THEME.spacing.lg,
          marginBottom: 0,
          lineHeight: 1.5,
        }}>
          Example: "Engineered automated monitoring solution using Prometheus and Grafana,
          reducing mean time to detection from 45 minutes to under 3 minutes across 200+
          production servers, achieving 99.95% uptime SLA compliance."
        </p>
      </Card>
    </div>
  );
};

export default BulletRewriter;
