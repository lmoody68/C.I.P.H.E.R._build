/**
 * ProviderStatus.jsx
 * Agent C5 — C.I.P.H.E.R. v3.0 Provider Status Grid
 * Displays LLM provider cards grouped by tier with toggle switches.
 * N.O.R.M.A. pattern: inline CSS-in-JS + companion Settings.css classes.
 */

import React, { useState, useMemo, useEffect } from 'react';
import THEME from '../../utils/theme';
import { useMultiLLM } from '../../contexts/MultiLLMContext';
import { useResponsive } from '../../hooks/useResponsive';
import { getProviders } from '../../services/api';
import Badge from '../common/Badge';

/* ------------------------------------------------------------------ */
/*  Tier ordering and labels                                          */
/* ------------------------------------------------------------------ */
const TIER_ORDER = ['Free', 'Cheap', 'Premium', 'Specialized'];

/* ------------------------------------------------------------------ */
/*  Status color mapping                                              */
/* ------------------------------------------------------------------ */
const STATUS_STYLES = {
  available: { color: '#00ff88', label: 'Available' },
  offline: { color: '#666666', label: 'Offline' },
  error: { color: '#ff4444', label: 'Error' },
};

/* ================================================================== */
/*  ProviderStatus Component                                          */
/* ================================================================== */
const ProviderStatus = () => {
  const {
    providers,
    selectedProviders,
    toggleProvider,
    totalCost,
    queryCount,
  } = useMultiLLM();
  const { isMobile, isTablet } = useResponsive();

  const [fetchedProviders, setFetchedProviders] = useState(null);

  /* ---- fetch provider catalog on mount ---- */
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const data = await getProviders();
        if (!cancelled && data) {
          setFetchedProviders(data);
        }
      } catch {
        // Silently fail — fall back to context providers
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  /* ---- merge fetched data with context providers ---- */
  const providerList = useMemo(() => {
    return fetchedProviders || providers || [];
  }, [fetchedProviders, providers]);

  /* ---- group providers by tier ---- */
  const groupedByTier = useMemo(() => {
    const groups = {};
    TIER_ORDER.forEach((tier) => {
      groups[tier] = [];
    });

    providerList.forEach((p) => {
      const tier = p.tier || 'Free';
      if (!groups[tier]) groups[tier] = [];
      groups[tier].push(p);
    });

    return groups;
  }, [providerList]);

  /* ---- selected count ---- */
  const selectedCount = useMemo(() => {
    if (!selectedProviders) return 0;
    if (Array.isArray(selectedProviders)) return selectedProviders.length;
    return Object.values(selectedProviders).filter(Boolean).length;
  }, [selectedProviders]);

  /* ---- helpers ---- */
  const isSelected = (providerId) => {
    if (!selectedProviders) return false;
    if (Array.isArray(selectedProviders)) {
      return selectedProviders.includes(providerId);
    }
    return !!selectedProviders[providerId];
  };

  const formatCost = (cost) => {
    if (cost === 0 || cost === undefined || cost === null) return 'Free';
    if (cost < 0.01) return `$${cost.toFixed(4)}`;
    return `$${cost.toFixed(2)}`;
  };

  /* ================================================================ */
  /*  Inline styles                                                   */
  /* ================================================================ */
  const styles = {
    wrapper: {
      fontFamily: "'Rajdhani', sans-serif",
    },
    summaryBar: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      flexWrap: 'wrap',
      gap: '12px',
      marginBottom: '20px',
      padding: '12px 16px',
      background: 'rgba(0, 212, 255, 0.04)',
      borderRadius: '8px',
      border: '1px solid rgba(0, 212, 255, 0.1)',
    },
    summaryItem: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
    },
    summaryValue: {
      fontFamily: "'Share Tech Mono', monospace",
      fontSize: '1.1rem',
      color: '#00d4ff',
      fontWeight: 700,
    },
    summaryLabel: {
      fontFamily: "'Rajdhani', sans-serif",
      fontSize: '0.75rem',
      color: 'rgba(224, 224, 224, 0.5)',
      textTransform: 'uppercase',
      letterSpacing: '0.5px',
    },
    tierSection: {
      marginBottom: '20px',
    },
    tierTitle: {
      fontFamily: "'Orbitron', sans-serif",
      fontSize: '0.85rem',
      color: 'rgba(0, 212, 255, 0.7)',
      textTransform: 'uppercase',
      letterSpacing: '1px',
      marginBottom: '10px',
      paddingBottom: '6px',
      borderBottom: '1px solid rgba(0, 212, 255, 0.08)',
    },
    providerGrid: {
      display: 'grid',
      gridTemplateColumns: isMobile
        ? '1fr'
        : isTablet
        ? 'repeat(2, 1fr)'
        : 'repeat(3, 1fr)',
      gap: '12px',
    },
    providerCard: (status, selected) => ({
      display: 'flex',
      flexDirection: 'column',
      gap: '8px',
      padding: '14px 16px',
      borderRadius: '10px',
      border: `1px solid ${
        selected
          ? 'rgba(0, 212, 255, 0.4)'
          : 'rgba(0, 212, 255, 0.1)'
      }`,
      background: selected
        ? 'rgba(0, 212, 255, 0.06)'
        : 'rgba(10, 10, 15, 0.4)',
      transition: 'all 0.2s ease',
      cursor: 'pointer',
      opacity: status === 'offline' ? 0.55 : 1,
    }),
    cardHeader: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    providerName: {
      fontFamily: "'Rajdhani', sans-serif",
      fontSize: '0.95rem',
      fontWeight: 700,
      color: '#e0e0e0',
    },
    statusRow: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
    },
    statusDot: (statusKey) => ({
      width: '8px',
      height: '8px',
      borderRadius: '50%',
      background: (STATUS_STYLES[statusKey] || STATUS_STYLES.offline).color,
      boxShadow:
        statusKey === 'available'
          ? `0 0 6px ${STATUS_STYLES.available.color}88`
          : 'none',
      animation:
        statusKey === 'available'
          ? 'providerPulse 2s ease-in-out infinite'
          : 'none',
      flexShrink: 0,
    }),
    statusLabel: (statusKey) => ({
      fontFamily: "'Share Tech Mono', monospace",
      fontSize: '0.72rem',
      color: (STATUS_STYLES[statusKey] || STATUS_STYLES.offline).color,
      textTransform: 'uppercase',
      letterSpacing: '0.5px',
    }),
    costLine: {
      fontFamily: "'Share Tech Mono', monospace",
      fontSize: '0.78rem',
      color: 'rgba(224, 224, 224, 0.5)',
    },
  };

  /* ================================================================ */
  /*  Render                                                          */
  /* ================================================================ */
  return (
    <div style={styles.wrapper}>
      {/* ---- Summary Bar ---- */}
      <div style={styles.summaryBar}>
        <div style={styles.summaryItem}>
          <span style={styles.summaryValue}>{selectedCount}</span>
          <span style={styles.summaryLabel}>Selected</span>
        </div>
        <div style={styles.summaryItem}>
          <span style={styles.summaryValue}>{providerList.length}</span>
          <span style={styles.summaryLabel}>Total Providers</span>
        </div>
        <div style={styles.summaryItem}>
          <span style={styles.summaryValue}>{queryCount ?? 0}</span>
          <span style={styles.summaryLabel}>Queries</span>
        </div>
        <div style={styles.summaryItem}>
          <span style={styles.summaryValue}>
            {totalCost !== undefined && totalCost !== null
              ? `$${totalCost.toFixed(4)}`
              : '$0.00'}
          </span>
          <span style={styles.summaryLabel}>Est. Cost / Query</span>
        </div>
      </div>

      {/* ---- Tier Groups ---- */}
      {TIER_ORDER.map((tier) => {
        const tierProviders = groupedByTier[tier];
        if (!tierProviders || tierProviders.length === 0) return null;

        return (
          <div key={tier} style={styles.tierSection}>
            <div style={styles.tierTitle}>
              {tier} Tier ({tierProviders.length})
            </div>

            <div style={styles.providerGrid} className="provider-grid">
              {tierProviders.map((provider) => {
                const pid = provider.id || provider.name;
                const status = provider.status || 'offline';
                const selected = isSelected(pid);
                const statusMeta =
                  STATUS_STYLES[status] || STATUS_STYLES.offline;

                return (
                  <div
                    key={pid}
                    style={styles.providerCard(status, selected)}
                    className="provider-card"
                    onClick={() => toggleProvider(pid)}
                    role="switch"
                    aria-checked={selected}
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        toggleProvider(pid);
                      }
                    }}
                  >
                    <div style={styles.cardHeader}>
                      <span style={styles.providerName}>
                        {provider.name || pid}
                      </span>
                      <label
                        className="settings-toggle settings-toggle--small"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <input
                          type="checkbox"
                          checked={selected}
                          onChange={() => toggleProvider(pid)}
                        />
                        <span className="settings-toggle-slider" />
                      </label>
                    </div>

                    <div style={styles.statusRow}>
                      <span
                        style={styles.statusDot(status)}
                        className={
                          status === 'available'
                            ? 'provider-status-dot--pulse'
                            : ''
                        }
                      />
                      <span style={styles.statusLabel(status)}>
                        {statusMeta.label}
                      </span>
                    </div>

                    <div style={styles.costLine}>
                      {formatCost(provider.costPer1MTokens)} / 1M tokens
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}

      {providerList.length === 0 && (
        <div
          style={{
            textAlign: 'center',
            padding: '32px',
            color: 'rgba(224, 224, 224, 0.4)',
            fontFamily: "'Rajdhani', sans-serif",
          }}
        >
          No providers configured. Add providers in your environment settings.
        </div>
      )}
    </div>
  );
};

export default ProviderStatus;
