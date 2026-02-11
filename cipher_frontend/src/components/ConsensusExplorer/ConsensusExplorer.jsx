/**
 * ConsensusExplorer.jsx
 * =====================
 * C.I.P.H.E.R. v3.0 — Multi-LLM Consensus Explorer
 * Agent H2 Build
 *
 * Main container orchestrating query input, consensus results,
 * agreement visualization, individual responses, and dissenting views.
 */

import React, { useState, useCallback, useRef, useEffect } from 'react';
import THEME from '../../utils/theme';
import { useMultiLLM } from '../../contexts/MultiLLMContext';
import { useResponsive } from '../../hooks/useResponsive';
import { queryLLM, getProviders } from '../../services/api';
import { queryWithConsensus } from '../../services/multiLLMService';
import QueryInput from './QueryInput';
import ConsensusResults from './ConsensusResults';
import AgreementMeter from './AgreementMeter';
import IndividualResponses from './IndividualResponses';
import DissentingViews from './DissentingViews';
import './ConsensusExplorer.css';

/* ------------------------------------------------------------------ */
/*  Inline style factories                                             */
/* ------------------------------------------------------------------ */

const styles = {
  wrapper: (isMobile) => ({
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
    padding: isMobile ? '1rem' : '2rem 2.5rem',
    minHeight: '100vh',
    background: `linear-gradient(168deg, ${THEME?.colors?.background ?? '#0a0a0f'} 0%, #0d0d18 100%)`,
    fontFamily: "'Rajdhani', 'Segoe UI', sans-serif",
    color: THEME?.colors?.text ?? '#e0e0e0',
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
    fontFamily: "'Orbitron', sans-serif",
    fontSize: '1.6rem',
    fontWeight: 700,
    letterSpacing: '0.08em',
    color: THEME?.colors?.accent ?? '#00d4ff',
    margin: 0,
    textTransform: 'uppercase',
    textShadow: `0 0 12px ${THEME?.colors?.accent ?? '#00d4ff'}55`,
  },

  subtitle: {
    fontFamily: "'Share Tech Mono', monospace",
    fontSize: '0.82rem',
    color: THEME?.colors?.textSecondary ?? '#e0e0e080',
    margin: 0,
    letterSpacing: '0.04em',
  },

  gridArea: (isMobile) => ({
    display: 'grid',
    gridTemplateColumns: isMobile ? '1fr' : '1fr 320px',
    gap: '1.5rem',
    alignItems: 'start',
  }),

  mainColumn: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
    minWidth: 0,
  },

  sideColumn: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },

  statusBar: {
    fontFamily: "'Share Tech Mono', monospace",
    fontSize: '0.75rem',
    color: THEME?.colors?.accent ?? '#00d4ff',
    padding: '0.5rem 1rem',
    borderRadius: '6px',
    background: `${THEME?.colors?.accent ?? '#00d4ff'}0a`,
    border: `1px solid ${THEME?.colors?.accent ?? '#00d4ff'}20`,
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  errorBanner: {
    fontFamily: "'Share Tech Mono', monospace",
    fontSize: '0.85rem',
    color: '#ff4757',
    padding: '0.75rem 1rem',
    borderRadius: '8px',
    background: '#ff475712',
    border: '1px solid #ff475730',
  },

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
};

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

const ConsensusExplorer = () => {
  const { providers, selectedProviders, setSelectedProviders } = useMultiLLM();
  const { isMobile, isTablet } = useResponsive();

  const [loading, setLoading] = useState(false);
  const [consensusResults, setConsensusResults] = useState(null);
  const [individualResponses, setIndividualResponses] = useState([]);
  const [dissentingViews, setDissentingViews] = useState([]);
  const [agreementScore, setAgreementScore] = useState(null);
  const [error, setError] = useState(null);
  const [queryTimestamp, setQueryTimestamp] = useState(null);
  const [queryDuration, setQueryDuration] = useState(null);

  const abortRef = useRef(null);

  /* Clean up on unmount */
  useEffect(() => {
    return () => {
      if (abortRef.current) abortRef.current.abort();
    };
  }, []);

  /* ---- Query handler -------------------------------------------- */
  const handleQuery = useCallback(
    async (queryText, mode, chosenProviders) => {
      if (!queryText.trim()) return;

      setLoading(true);
      setError(null);
      setConsensusResults(null);
      setIndividualResponses([]);
      setDissentingViews([]);
      setAgreementScore(null);

      const startTime = Date.now();
      setQueryTimestamp(new Date().toISOString());

      try {
        if (abortRef.current) abortRef.current.abort();
        abortRef.current = new AbortController();

        const result = await queryWithConsensus({
          query: queryText,
          providers: chosenProviders,
          mode,
          signal: abortRef.current.signal,
        });

        const elapsed = Date.now() - startTime;
        setQueryDuration(elapsed);

        if (result) {
          setConsensusResults(result.consensus ?? null);
          setIndividualResponses(result.responses ?? []);
          setDissentingViews(result.dissents ?? []);
          setAgreementScore(
            result.consensus?.agreementScore ?? result.agreementScore ?? null
          );
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Consensus query failed. Please retry.');
        }
      } finally {
        setLoading(false);
      }
    },
    []
  );

  /* ---- Derived -------------------------------------------------- */
  const participatingProviders = individualResponses.map(
    (r) => r.provider ?? r.model ?? 'Unknown'
  );

  const compact = isMobile || isTablet;

  /* ---- Render --------------------------------------------------- */
  return (
    <section
      className="consensus-explorer-root"
      style={styles.wrapper(compact)}
    >
      {/* CRT scanline overlay */}
      <div style={styles.scanline} />

      <div style={styles.contentLayer}>
        {/* Header */}
        <header style={styles.header}>
          <div>
            <h1 style={styles.title}>Consensus Explorer</h1>
            <p style={styles.subtitle}>
              Multi-LLM Consensus Engine &mdash; C.I.P.H.E.R. v3.0
            </p>
          </div>
        </header>

        {/* Query Input */}
        <QueryInput onQuery={handleQuery} loading={loading} />

        {/* Error banner */}
        {error && <div style={styles.errorBanner}>{error}</div>}

        {/* Status bar */}
        {queryTimestamp && !loading && (
          <div style={styles.statusBar}>
            <span>QUERY_TS: {queryTimestamp}</span>
            {queryDuration != null && (
              <span>ELAPSED: {queryDuration}ms</span>
            )}
            <span>
              PROVIDERS: {participatingProviders.length} /{' '}
              {providers?.length ?? 0}
            </span>
          </div>
        )}

        {/* Main content grid */}
        <div style={styles.gridArea(compact)}>
          {/* Left / main column */}
          <div style={styles.mainColumn}>
            {consensusResults && (
              <ConsensusResults results={consensusResults} />
            )}

            {individualResponses.length > 0 && (
              <IndividualResponses responses={individualResponses} />
            )}

            {dissentingViews.length > 0 && (
              <DissentingViews dissents={dissentingViews} />
            )}
          </div>

          {/* Right / side column */}
          {agreementScore != null && (
            <div style={styles.sideColumn}>
              <AgreementMeter
                score={agreementScore}
                providers={participatingProviders}
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default ConsensusExplorer;
