/**
 * KnowledgeIndicator.jsx
 * C.I.P.H.E.R. v3.0 - Visual Knowledge Level Indicator
 * Displays knowledge level, XP progress, category breakdown, and recent learnings.
 * N.O.R.M.A. Pattern: inline CSS-in-JS + THEME object.
 */

import React, { useMemo } from 'react';
import THEME from '../../utils/theme';
import { useKnowledge } from '../../contexts/KnowledgeContext';
import { useUserProfile } from '../../contexts/UserProfileContext';

// Category display labels and colors
const CATEGORY_META = {
  it_concepts: { label: 'IT Concepts', color: '#00d4ff' },
  user_skills: { label: 'Skills', color: '#00ff88' },
  career_goals: { label: 'Career Goals', color: '#ffaa00' },
  learning_history: { label: 'Learning', color: '#cc66ff' },
  domain_expertise: { label: 'Domain Expertise', color: '#ff6688' },
};

// Source module display labels
const MODULE_LABELS = {
  resume_lab: 'Resume Lab',
  study_hub: 'Study Hub',
  ojt: 'OJT Agent',
  interview: 'Interview',
  job_intel: 'Job Intel',
  help_desk: 'Help Desk',
  manual: 'Manual',
};

const KnowledgeIndicator = () => {
  const { knowledgeStats, recentLearnings } = useKnowledge();
  const { activeProfile } = useUserProfile();

  const { totalEntries, categories, level, xp, lastActivity } = knowledgeStats;

  // Progress to next level: every 10 entries = 1 level
  const progressToNext = totalEntries > 0 ? (totalEntries % 10) / 10 : 0;
  const entriesForNext = 10 - (totalEntries % 10);

  // Glow intensity scales with level
  const glowOpacity = Math.min(0.8, 0.15 + level * 0.05);

  const styles = useMemo(() => ({
    card: {
      background: THEME.colors.bgSecondary,
      border: `1px solid ${THEME.colors.border}`,
      borderRadius: THEME.borderRadius.xl,
      padding: '24px',
      marginBottom: '24px',
      boxShadow: `0 0 ${10 + level * 3}px rgba(0, 212, 255, ${glowOpacity})`,
      transition: `box-shadow ${THEME.transitions.slow}`,
      position: 'relative',
      overflow: 'hidden',
    },
    headerRow: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: '20px',
      flexWrap: 'wrap',
      gap: '12px',
    },
    titleGroup: {
      display: 'flex',
      alignItems: 'center',
      gap: '14px',
    },
    brainIcon: {
      width: '48px',
      height: '48px',
      borderRadius: '12px',
      background: `linear-gradient(135deg, rgba(0, 212, 255, 0.15) 0%, rgba(0, 212, 255, 0.05) 100%)`,
      border: `1px solid rgba(0, 212, 255, 0.3)`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: THEME.fonts.heading,
      fontSize: '1.2rem',
      fontWeight: 700,
      color: THEME.colors.cyan,
      boxShadow: `0 0 12px rgba(0, 212, 255, ${glowOpacity * 0.5})`,
    },
    titleText: {
      display: 'flex',
      flexDirection: 'column',
      gap: '2px',
    },
    title: {
      fontFamily: THEME.fonts.heading,
      fontSize: '0.85rem',
      fontWeight: 700,
      color: THEME.colors.textPrimary,
      letterSpacing: '2px',
      textTransform: 'uppercase',
      margin: 0,
    },
    profileName: {
      fontFamily: THEME.fonts.body,
      fontSize: '0.8rem',
      color: THEME.colors.textMuted,
      margin: 0,
    },
    levelBadge: {
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
    },
    levelNumber: {
      fontFamily: THEME.fonts.heading,
      fontSize: '2.2rem',
      fontWeight: 900,
      color: THEME.colors.cyan,
      lineHeight: 1,
      textShadow: `0 0 20px rgba(0, 212, 255, ${glowOpacity})`,
    },
    levelLabel: {
      fontFamily: THEME.fonts.mono,
      fontSize: '0.7rem',
      color: THEME.colors.textMuted,
      letterSpacing: '1px',
      textTransform: 'uppercase',
    },
    xpRow: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: '6px',
      gap: '8px',
    },
    xpLabel: {
      fontFamily: THEME.fonts.mono,
      fontSize: '0.75rem',
      color: THEME.colors.textSecondary,
    },
    xpValue: {
      fontFamily: THEME.fonts.mono,
      fontSize: '0.75rem',
      color: THEME.colors.cyan,
      fontWeight: 600,
    },
    progressBarOuter: {
      width: '100%',
      height: '8px',
      background: THEME.colors.bgTertiary,
      borderRadius: THEME.borderRadius.pill,
      overflow: 'hidden',
      marginBottom: '20px',
      border: `1px solid ${THEME.colors.border}`,
    },
    progressBarInner: {
      height: '100%',
      width: `${progressToNext * 100}%`,
      background: `linear-gradient(90deg, ${THEME.colors.cyanDark}, ${THEME.colors.cyan}, ${THEME.colors.cyanLight})`,
      borderRadius: THEME.borderRadius.pill,
      transition: `width ${THEME.transitions.slow}`,
      boxShadow: `0 0 8px rgba(0, 212, 255, 0.4)`,
    },
    sectionLabel: {
      fontFamily: THEME.fonts.heading,
      fontSize: '0.7rem',
      fontWeight: 600,
      color: THEME.colors.textMuted,
      letterSpacing: '1.5px',
      textTransform: 'uppercase',
      marginBottom: '10px',
    },
    categoryGrid: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: '8px',
      marginBottom: '20px',
    },
    categoryBadge: (color, count, maxCount) => ({
      display: 'flex',
      alignItems: 'center',
      gap: '6px',
      padding: '4px 10px',
      background: `rgba(${hexToRgb(color)}, 0.08)`,
      border: `1px solid rgba(${hexToRgb(color)}, 0.25)`,
      borderRadius: THEME.borderRadius.pill,
      fontFamily: THEME.fonts.body,
      fontSize: '0.75rem',
      fontWeight: 600,
      color: color,
      whiteSpace: 'nowrap',
    }),
    categoryCount: {
      fontFamily: THEME.fonts.mono,
      fontSize: '0.7rem',
      fontWeight: 700,
      opacity: 0.9,
    },
    recentList: {
      display: 'flex',
      flexDirection: 'column',
      gap: '6px',
    },
    recentItem: {
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
      padding: '6px 10px',
      background: THEME.colors.bgTertiary,
      borderRadius: THEME.borderRadius.md,
      border: `1px solid ${THEME.colors.border}`,
    },
    recentModuleBadge: {
      fontFamily: THEME.fonts.mono,
      fontSize: '0.65rem',
      fontWeight: 600,
      color: THEME.colors.cyan,
      background: 'rgba(0, 212, 255, 0.1)',
      border: '1px solid rgba(0, 212, 255, 0.2)',
      borderRadius: THEME.borderRadius.sm,
      padding: '2px 8px',
      whiteSpace: 'nowrap',
      textTransform: 'uppercase',
      letterSpacing: '0.5px',
    },
    recentText: {
      fontFamily: THEME.fonts.body,
      fontSize: '0.8rem',
      color: THEME.colors.textSecondary,
      flex: 1,
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
    },
    recentTime: {
      fontFamily: THEME.fonts.mono,
      fontSize: '0.65rem',
      color: THEME.colors.textMuted,
      whiteSpace: 'nowrap',
    },
    emptyState: {
      fontFamily: THEME.fonts.body,
      fontSize: '0.85rem',
      color: THEME.colors.textMuted,
      textAlign: 'center',
      padding: '16px 0',
      fontStyle: 'italic',
    },
    statsRow: {
      display: 'flex',
      gap: '16px',
      marginBottom: '16px',
      flexWrap: 'wrap',
    },
    statItem: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '2px',
      flex: '1 1 auto',
      minWidth: '60px',
    },
    statValue: {
      fontFamily: THEME.fonts.heading,
      fontSize: '1.1rem',
      fontWeight: 700,
      color: THEME.colors.textPrimary,
    },
    statLabel: {
      fontFamily: THEME.fonts.mono,
      fontSize: '0.6rem',
      color: THEME.colors.textMuted,
      letterSpacing: '1px',
      textTransform: 'uppercase',
    },
    divider: {
      height: '1px',
      background: THEME.colors.border,
      margin: '16px 0',
    },
    // Background decorative scan line
    scanLine: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      height: '1px',
      background: `linear-gradient(90deg, transparent, rgba(0, 212, 255, ${glowOpacity * 0.3}), transparent)`,
      animation: 'knowledgeScan 4s linear infinite',
      pointerEvents: 'none',
    },
  }), [level, glowOpacity, progressToNext]);

  // Format relative time
  const formatRelativeTime = (isoStr) => {
    if (!isoStr) return '';
    try {
      const diff = Date.now() - new Date(isoStr).getTime();
      const minutes = Math.floor(diff / 60000);
      if (minutes < 1) return 'just now';
      if (minutes < 60) return `${minutes}m ago`;
      const hours = Math.floor(minutes / 60);
      if (hours < 24) return `${hours}h ago`;
      const days = Math.floor(hours / 24);
      return `${days}d ago`;
    } catch {
      return '';
    }
  };

  // Summarize content for recent learnings display
  const summarizeContent = (content) => {
    if (!content) return 'Knowledge entry';
    if (typeof content === 'string') return content;
    const type = content.type || content.source || '';
    const label = type.replace(/_/g, ' ');
    if (content.skills) return `Skills: ${content.skills.slice(0, 3).join(', ')}`;
    if (content.domain) return `${label} - ${content.domain}`;
    if (content.search_query) return `Search: ${content.search_query}`;
    if (content.role) return `${label} - ${content.role}`;
    return label || 'Knowledge entry';
  };

  const categoryEntries = Object.entries(categories);
  const maxCategoryCount = categoryEntries.length > 0
    ? Math.max(...categoryEntries.map(([, c]) => c))
    : 1;

  return (
    <div style={styles.card}>
      {/* Decorative scan line */}
      <div style={styles.scanLine} />

      {/* Header: Icon + Title + Level */}
      <div style={styles.headerRow}>
        <div style={styles.titleGroup}>
          <div style={styles.brainIcon}>[K]</div>
          <div style={styles.titleText}>
            <h3 style={styles.title}>Knowledge Core</h3>
            <p style={styles.profileName}>{activeProfile?.name || 'Unknown'} - Neural Index</p>
          </div>
        </div>
        <div style={styles.levelBadge}>
          <div>
            <div style={styles.levelNumber}>{level}</div>
            <div style={styles.levelLabel}>Level</div>
          </div>
        </div>
      </div>

      {/* XP Progress Bar */}
      <div style={styles.xpRow}>
        <span style={styles.xpLabel}>XP Progress</span>
        <span style={styles.xpValue}>{xp} XP - {entriesForNext} entries to next level</span>
      </div>
      <div style={styles.progressBarOuter}>
        <div style={styles.progressBarInner} />
      </div>

      {/* Quick Stats Row */}
      <div style={styles.statsRow}>
        <div style={styles.statItem}>
          <span style={styles.statValue}>{totalEntries}</span>
          <span style={styles.statLabel}>Entries</span>
        </div>
        <div style={styles.statItem}>
          <span style={styles.statValue}>{categoryEntries.length}</span>
          <span style={styles.statLabel}>Categories</span>
        </div>
        <div style={styles.statItem}>
          <span style={styles.statValue}>{lastActivity ? formatRelativeTime(lastActivity) : '--'}</span>
          <span style={styles.statLabel}>Last Active</span>
        </div>
      </div>

      <div style={styles.divider} />

      {/* Category Breakdown */}
      {categoryEntries.length > 0 && (
        <>
          <div style={styles.sectionLabel}>Categories</div>
          <div style={styles.categoryGrid}>
            {categoryEntries.map(([cat, count]) => {
              const meta = CATEGORY_META[cat] || { label: cat, color: THEME.colors.textSecondary };
              return (
                <div key={cat} style={styles.categoryBadge(meta.color, count, maxCategoryCount)}>
                  <span>{meta.label}</span>
                  <span style={styles.categoryCount}>{count}</span>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Recent Learnings Feed */}
      <div style={styles.sectionLabel}>Recent Learnings</div>
      {recentLearnings.length > 0 ? (
        <div style={styles.recentList}>
          {recentLearnings.slice(0, 5).map((item, idx) => (
            <div key={idx} style={styles.recentItem}>
              <span style={styles.recentModuleBadge}>
                {MODULE_LABELS[item.sourceModule] || item.sourceModule}
              </span>
              <span style={styles.recentText}>
                {summarizeContent(item.content)}
              </span>
              <span style={styles.recentTime}>
                {formatRelativeTime(item.timestamp)}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div style={styles.emptyState}>
          No recent learnings yet. Interact with C.I.P.H.E.R. modules to build knowledge.
        </div>
      )}

      {/* Inline keyframes for the scan line animation */}
      <style>{`
        @keyframes knowledgeScan {
          0% { top: 0; opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
      `}</style>
    </div>
  );
};

// Helper: convert hex color to r,g,b string for rgba usage
function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return '0, 212, 255'; // fallback to cyan
  return `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}`;
}

export default KnowledgeIndicator;
