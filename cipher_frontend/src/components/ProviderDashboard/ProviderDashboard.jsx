/**
 * ProviderDashboard.jsx
 * =====================
 * C.I.P.H.E.R. v3.0 -- Provider Dashboard
 * Agent H5 Build
 *
 * Main dashboard with 4 sections: Provider Status Grid, Cost Tracker,
 * Query History, Usage Analytics. Summary stats at top: total providers,
 * active count, total queries, total cost.
 */

import React, { useMemo } from 'react';
import THEME from '../../utils/theme';
import { useMultiLLM } from '../../contexts/MultiLLMContext';
import { useResponsive } from '../../hooks/useResponsive';
import { formatCost, formatTokenCount } from '../../utils/formatters';
import Card from '../common/Card';
import ModelStatusCard from './ModelStatusCard';
import CostTracker from './CostTracker';
import QueryHistory from './QueryHistory';
import './Dashboard.css';

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const TIER_ORDER = ['free', 'cheap', 'premium', 'specialized'];

const TIER_LABELS = {
  free:        'Free Tier',
  cheap:       'Budget Tier',
  premium:     'Premium Tier',
  specialized: 'Specialized',
};

/* ------------------------------------------------------------------ */
/*  Inline styles                                                      */
/* ------------------------------------------------------------------ */

const sx = {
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
    fontSize: THEME.fontSizes.xs,
    color: THEME.colors.textMuted,
    letterSpacing: '0.04em',
    marginTop: '0.2rem',
  },

  versionBadge: {
    fontFamily: THEME.fonts.mono,
    fontSize: '0.6rem',
    fontWeight: 700,
    padding: '0.15rem 0.5rem',
    borderRadius: THEME.borderRadius.pill,
    background: THEME.colors.cyanGlow,
    color: THEME.colors.cyan,
    border: `1px solid ${THEME.colors.cyan}44`,
    letterSpacing: '0.06em',
  },

  /* Summary stat card */
  statCard: {
    background: THEME.colors.bgCard,
    border: `1px solid ${THEME.colors.border}`,
    borderRadius: THEME.borderRadius.md,
    padding: '1rem 1.1rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem',
    position: 'relative',
    overflow: 'hidden',
  },

  statLabel: {
    fontFamily: THEME.fonts.mono,
    fontSize: '0.62rem',
    color: THEME.colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
  },

  statValue: {
    fontFamily: THEME.fonts.heading,
    fontSize: '1.5rem',
    fontWeight: 700,
    color: THEME.colors.textWhite,
    lineHeight: 1.1,
  },

  statSubtext: {
    fontFamily: THEME.fonts.mono,
    fontSize: '0.6rem',
    color: THEME.colors.textMuted,
  },

  /* Section wrapper */
  section: {
    background: THEME.colors.bgSecondary,
    border: `1px solid ${THEME.colors.border}`,
    borderRadius: THEME.borderRadius.lg,
    padding: '1.25rem',
  },

  /* Usage analytics */
  analyticsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
    gap: '0.75rem',
  },

  analyticItem: {
    background: THEME.colors.bgCard,
    border: `1px solid ${THEME.colors.border}`,
    borderRadius: THEME.borderRadius.md,
    padding: '0.85rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.3rem',
  },

  analyticLabel: {
    fontFamily: THEME.fonts.mono,
    fontSize: '0.6rem',
    color: THEME.colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
  },

  analyticValue: {
    fontFamily: THEME.fonts.heading,
    fontSize: '1.15rem',
    fontWeight: 700,
    color: THEME.colors.cyan,
  },

  analyticSubtext: {
    fontFamily: THEME.fonts.mono,
    fontSize: '0.58rem',
    color: THEME.colors.textMuted,
  },

  tierDivider: {
    marginTop: '0.75rem',
    marginBottom: '0.25rem',
  },
};

/* ------------------------------------------------------------------ */
/*  Summary Stat Card                                                  */
/* ------------------------------------------------------------------ */

const SummaryStatCard = ({ label, value, subtext, accentColor }) => (
  <div className="pd-stat-card" style={sx.statCard}>
    <span style={sx.statLabel}>{label}</span>
    <span style={{ ...sx.statValue, color: accentColor || THEME.colors.textWhite }}>
      {value}
    </span>
    {subtext && <span style={sx.statSubtext}>{subtext}</span>}
  </div>
);

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

const ProviderDashboard = () => {
  const {
    providers,
    selectedProviders,
    toggleProvider,
    totalCost,
    queryCount,
    queryHistory,
  } = useMultiLLM();

  const { isMobile, isTablet } = useResponsive();

  /* ---- Computed values ---- */
  const activeCount = useMemo(
    () => providers.filter(p => selectedProviders.includes(p.id)).length,
    [providers, selectedProviders]
  );

  const totalTokens = useMemo(() => {
    return (queryHistory || []).reduce((sum, q) => sum + (q.tokens || 0), 0);
  }, [queryHistory]);

  const avgLatency = useMemo(() => {
    const entries = (queryHistory || []).filter(q => q.latency || q.responseTime);
    if (entries.length === 0) return null;
    const total = entries.reduce((s, q) => s + (q.latency || q.responseTime || 0), 0);
    return Math.round(total / entries.length);
  }, [queryHistory]);

  const costPerQuery = useMemo(() => {
    return queryCount > 0 ? totalCost / queryCount : 0;
  }, [totalCost, queryCount]);

  /* ---- Group providers by tier ---- */
  const groupedProviders = useMemo(() => {
    const groups = {};
    TIER_ORDER.forEach(tier => { groups[tier] = []; });
    providers.forEach(p => {
      const tier = p.tier || 'free';
      if (!groups[tier]) groups[tier] = [];
      groups[tier].push(p);
    });
    return groups;
  }, [providers]);

  /* ---- Track provider index for staggered animation ---- */
  let animIndex = 0;

  return (
    <div className="provider-dashboard-root" style={sx.wrapper(isMobile)}>
      {/* Scanline decoration */}
      <div className="pd-scanline" />

      {/* ============ Header ============ */}
      <div>
        <div style={sx.header}>
          <h1 style={sx.title}>Provider Dashboard</h1>
          <span style={sx.versionBadge}>v3.0</span>
        </div>
        <div style={sx.subtitle}>
          C.I.P.H.E.R. Multi-LLM Provider Management & Analytics
        </div>
      </div>

      {/* ============ Summary Stats ============ */}
      <div className="pd-summary-stats">
        <SummaryStatCard
          label="Total Providers"
          value={providers.length}
          subtext={`${TIER_ORDER.length} tiers configured`}
        />
        <SummaryStatCard
          label="Active Providers"
          value={activeCount}
          subtext={`of ${providers.length} available`}
          accentColor={THEME.colors.success}
        />
        <SummaryStatCard
          label="Total Queries"
          value={queryCount.toLocaleString()}
          subtext={avgLatency != null ? `avg ${avgLatency}ms` : 'no data yet'}
          accentColor={THEME.colors.cyan}
        />
        <SummaryStatCard
          label="Total Cost"
          value={formatCost(totalCost)}
          subtext={queryCount > 0 ? `~${formatCost(costPerQuery)}/query` : 'no spend yet'}
          accentColor={totalCost > 0 ? THEME.colors.warning : THEME.colors.textWhite}
        />
      </div>

      {/* ============ Main Grid: 2-column layout ============ */}
      <div className="pd-dashboard-grid">

        {/* ------ Section 1: Provider Status Grid (full width) ------ */}
        <div className="pd-section-full" style={sx.section}>
          <h2 className="pd-section-title">Provider Status Grid</h2>

          {TIER_ORDER.map(tier => {
            const group = groupedProviders[tier] || [];
            if (group.length === 0) return null;

            return (
              <div key={tier} style={sx.tierDivider}>
                <div className="pd-tier-group-header">
                  <span>{TIER_LABELS[tier] || tier}</span>
                </div>
                <div className="pd-provider-grid">
                  {group.map(provider => {
                    const idx = animIndex++;
                    return (
                      <ModelStatusCard
                        key={provider.id}
                        provider={provider}
                        isSelected={selectedProviders.includes(provider.id)}
                        onToggle={toggleProvider}
                        animDelay={idx}
                      />
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* ------ Section 2: Cost Tracker ------ */}
        <div style={sx.section}>
          <h2 className="pd-section-title">Cost Tracker</h2>
          <CostTracker />
        </div>

        {/* ------ Section 3: Query History ------ */}
        <div style={sx.section}>
          <h2 className="pd-section-title">Query History</h2>
          <QueryHistory />
        </div>

        {/* ------ Section 4: Usage Analytics (full width) ------ */}
        <div className="pd-section-full" style={sx.section}>
          <h2 className="pd-section-title">Usage Analytics</h2>
          <div style={sx.analyticsGrid}>
            <div style={sx.analyticItem}>
              <span style={sx.analyticLabel}>Total Tokens</span>
              <span style={sx.analyticValue}>{formatTokenCount(totalTokens)}</span>
              <span style={sx.analyticSubtext}>across all providers</span>
            </div>
            <div style={sx.analyticItem}>
              <span style={sx.analyticLabel}>Avg Cost/Query</span>
              <span style={sx.analyticValue}>{formatCost(costPerQuery)}</span>
              <span style={sx.analyticSubtext}>
                {queryCount > 0 ? `over ${queryCount} queries` : 'no data'}
              </span>
            </div>
            <div style={sx.analyticItem}>
              <span style={sx.analyticLabel}>Avg Latency</span>
              <span style={sx.analyticValue}>
                {avgLatency != null ? `${avgLatency}ms` : '--'}
              </span>
              <span style={sx.analyticSubtext}>mean response time</span>
            </div>
            <div style={sx.analyticItem}>
              <span style={sx.analyticLabel}>Active Ratio</span>
              <span style={sx.analyticValue}>
                {providers.length > 0
                  ? `${Math.round((activeCount / providers.length) * 100)}%`
                  : '0%'}
              </span>
              <span style={sx.analyticSubtext}>
                {activeCount}/{providers.length} providers enabled
              </span>
            </div>
            <div style={sx.analyticItem}>
              <span style={sx.analyticLabel}>Free Tier Usage</span>
              <span style={sx.analyticValue}>
                {(() => {
                  const freeIds = providers.filter(p => p.tier === 'free').map(p => p.id);
                  const freeActive = freeIds.filter(id => selectedProviders.includes(id));
                  return `${freeActive.length}/${freeIds.length}`;
                })()}
              </span>
              <span style={sx.analyticSubtext}>free providers active</span>
            </div>
            <div style={sx.analyticItem}>
              <span style={sx.analyticLabel}>Premium Providers</span>
              <span style={sx.analyticValue}>
                {(() => {
                  const premiumIds = providers.filter(p => p.tier === 'premium').map(p => p.id);
                  const premActive = premiumIds.filter(id => selectedProviders.includes(id));
                  return `${premActive.length}/${premiumIds.length}`;
                })()}
              </span>
              <span style={sx.analyticSubtext}>premium providers active</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProviderDashboard;
