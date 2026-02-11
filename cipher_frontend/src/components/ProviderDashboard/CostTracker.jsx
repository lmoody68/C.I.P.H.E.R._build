/**
 * CostTracker.jsx
 * ===============
 * C.I.P.H.E.R. v3.0 -- Provider Dashboard
 * Agent H5 Build
 *
 * Cost tracking visualization. Total spend display, per-provider cost
 * breakdown as horizontal bars, daily/weekly cost chart (simple bar chart
 * using divs), budget usage indicator.
 *
 * Reads from useMultiLLM() context for live cost data.
 */

import React, { useMemo } from 'react';
import THEME from '../../utils/theme';
import { useMultiLLM } from '../../contexts/MultiLLMContext';
import { useResponsive } from '../../hooks/useResponsive';
import { formatCost } from '../../utils/formatters';
import Card from '../common/Card';
import ProgressBar from '../common/ProgressBar';
import './Dashboard.css';

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const BUDGET_DEFAULT = 25.00; // default monthly budget cap
const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/* ------------------------------------------------------------------ */
/*  Inline styles                                                      */
/* ------------------------------------------------------------------ */

const sx = {
  wrapper: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
  },

  totalSpendContainer: {
    display: 'flex',
    alignItems: 'baseline',
    gap: '0.5rem',
    marginBottom: '0.25rem',
  },

  totalLabel: {
    fontFamily: THEME.fonts.mono,
    fontSize: THEME.fontSizes.xs,
    color: THEME.colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
  },

  totalValue: {
    fontFamily: THEME.fonts.heading,
    fontSize: '1.8rem',
    fontWeight: 700,
    color: THEME.colors.cyan,
    textShadow: `0 0 14px ${THEME.colors.cyanGlow}`,
    lineHeight: 1,
  },

  totalSubtext: {
    fontFamily: THEME.fonts.mono,
    fontSize: THEME.fontSizes.xs,
    color: THEME.colors.textMuted,
  },

  sectionLabel: {
    fontFamily: THEME.fonts.heading,
    fontSize: '0.8rem',
    fontWeight: 600,
    color: THEME.colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    margin: '0 0 0.5rem 0',
  },

  budgetRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '0.35rem',
  },

  budgetLabel: {
    fontFamily: THEME.fonts.mono,
    fontSize: '0.68rem',
    color: THEME.colors.textMuted,
  },

  budgetValue: {
    fontFamily: THEME.fonts.mono,
    fontSize: '0.68rem',
    color: THEME.colors.textPrimary,
    fontWeight: 600,
  },

  noData: {
    fontFamily: THEME.fonts.body,
    fontSize: THEME.fontSizes.sm,
    color: THEME.colors.textMuted,
    textAlign: 'center',
    padding: '1.5rem 0',
  },

  chartHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
};

/* ------------------------------------------------------------------ */
/*  Helper: compute per-provider costs from query history              */
/* ------------------------------------------------------------------ */

const computeProviderCosts = (queryHistory, providers) => {
  const costMap = {};
  providers.forEach(p => { costMap[p.id] = { name: p.name, cost: 0 }; });

  (queryHistory || []).forEach(entry => {
    const perProvider = entry.providerCosts || entry.costs || {};
    Object.entries(perProvider).forEach(([pid, c]) => {
      if (costMap[pid]) costMap[pid].cost += c;
      else costMap[pid] = { name: pid, cost: c };
    });
  });

  return Object.entries(costMap)
    .map(([id, data]) => ({ id, ...data }))
    .filter(p => p.cost > 0)
    .sort((a, b) => b.cost - a.cost);
};

/* ------------------------------------------------------------------ */
/*  Helper: aggregate daily costs (last 7 days)                        */
/* ------------------------------------------------------------------ */

const computeDailyCosts = (queryHistory) => {
  const now = new Date();
  const days = [];

  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().split('T')[0];
    const dayIndex = d.getDay();
    days.push({ key, label: DAY_LABELS[dayIndex === 0 ? 6 : dayIndex - 1], cost: 0 });
  }

  (queryHistory || []).forEach(entry => {
    if (!entry.timestamp) return;
    const entryDate = new Date(entry.timestamp).toISOString().split('T')[0];
    const match = days.find(d => d.key === entryDate);
    if (match) {
      const entryCost = entry.totalCost || entry.cost || 0;
      match.cost += entryCost;
    }
  });

  return days;
};

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

const CostTracker = ({ budget = BUDGET_DEFAULT }) => {
  const { totalCost, queryCount, queryHistory, providers } = useMultiLLM();
  const { isMobile } = useResponsive();

  const providerCosts = useMemo(
    () => computeProviderCosts(queryHistory, providers),
    [queryHistory, providers]
  );

  const dailyCosts = useMemo(
    () => computeDailyCosts(queryHistory),
    [queryHistory]
  );

  const maxProviderCost = useMemo(
    () => Math.max(...providerCosts.map(p => p.cost), 0.001),
    [providerCosts]
  );

  const maxDailyCost = useMemo(
    () => Math.max(...dailyCosts.map(d => d.cost), 0.001),
    [dailyCosts]
  );

  const budgetPercent = budget > 0 ? Math.min(100, (totalCost / budget) * 100) : 0;
  const budgetClass = budgetPercent >= 90 ? 'pd-budget-danger'
    : budgetPercent >= 70 ? 'pd-budget-warning'
    : 'pd-budget-safe';

  return (
    <div style={sx.wrapper}>
      {/* ------ Total Spend Display ------ */}
      <div>
        <div style={sx.totalLabel}>Total Spend</div>
        <div style={sx.totalSpendContainer}>
          <span style={sx.totalValue}>{formatCost(totalCost)}</span>
          <span style={sx.totalSubtext}>/ {queryCount} queries</span>
        </div>
      </div>

      {/* ------ Budget Usage Indicator ------ */}
      <div>
        <div style={sx.budgetRow}>
          <span style={sx.budgetLabel}>MONTHLY BUDGET</span>
          <span style={sx.budgetValue}>
            {formatCost(totalCost)} / {formatCost(budget)}
          </span>
        </div>
        <div className="pd-budget-track">
          <div
            className={`pd-budget-fill ${budgetClass}`}
            style={{ width: `${budgetPercent}%` }}
          />
        </div>
        <div style={{ ...sx.budgetLabel, marginTop: '0.25rem', textAlign: 'right' }}>
          {Math.round(budgetPercent)}% used
        </div>
      </div>

      {/* ------ Per-Provider Cost Breakdown ------ */}
      <div>
        <h4 style={sx.sectionLabel}>Provider Breakdown</h4>
        {providerCosts.length === 0 ? (
          <p style={sx.noData}>No cost data yet. Start querying to track spending.</p>
        ) : (
          providerCosts.map(pc => (
            <div key={pc.id} className="pd-cost-bar-row">
              <span className="pd-cost-bar-label" title={pc.name}>
                {pc.name}
              </span>
              <div className="pd-cost-bar-track">
                <div
                  className="pd-cost-bar-fill"
                  style={{ width: `${(pc.cost / maxProviderCost) * 100}%` }}
                />
              </div>
              <span className="pd-cost-bar-value">{formatCost(pc.cost)}</span>
            </div>
          ))
        )}
      </div>

      {/* ------ Daily/Weekly Cost Chart ------ */}
      <div>
        <div style={sx.chartHeader}>
          <h4 style={sx.sectionLabel}>7-Day Cost Trend</h4>
        </div>
        <div className="pd-daily-chart">
          {dailyCosts.map((day, i) => {
            const barHeight = maxDailyCost > 0
              ? Math.max(2, (day.cost / maxDailyCost) * 100)
              : 2;
            return (
              <div key={day.key} className="pd-daily-bar-wrapper">
                <div
                  className="pd-daily-bar"
                  style={{ height: `${barHeight}%` }}
                  title={`${day.label}: ${formatCost(day.cost)}`}
                />
                <span className="pd-daily-bar-label">{day.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default CostTracker;
