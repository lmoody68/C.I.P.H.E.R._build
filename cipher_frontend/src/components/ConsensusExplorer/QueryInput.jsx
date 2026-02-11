/**
 * QueryInput.jsx
 * ==============
 * C.I.P.H.E.R. v3.0 — Multi-LLM Consensus Explorer
 * Agent H2 Build
 *
 * Query input panel: textarea, provider checkboxes, consensus mode
 * selector, and submit button.
 *
 * Props:
 *   onQuery  — (queryText: string, mode: string, providers: string[]) => void
 *   loading  — boolean
 */

import React, { useState, useCallback, useRef, useEffect } from 'react';
import THEME from '../../utils/theme';
import { useMultiLLM } from '../../contexts/MultiLLMContext';
import { useResponsive } from '../../hooks/useResponsive';
import './ConsensusExplorer.css';

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const CONSENSUS_MODES = [
  {
    key: 'fast',
    label: 'Fast',
    desc: 'Minimal rounds, quickest response',
  },
  {
    key: 'balanced',
    label: 'Balanced',
    desc: 'Standard consensus with verification',
  },
  {
    key: 'thorough',
    label: 'Thorough',
    desc: 'Deep multi-pass consensus analysis',
  },
];

/* ------------------------------------------------------------------ */
/*  Inline styles                                                      */
/* ------------------------------------------------------------------ */

const sx = {
  container: {
    background: `${THEME?.colors?.surface ?? '#12121a'}`,
    border: `1px solid ${THEME?.colors?.accent ?? '#00d4ff'}22`,
    borderRadius: '12px',
    padding: '1.25rem 1.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },

  sectionLabel: {
    fontFamily: "'Orbitron', sans-serif",
    fontSize: '0.7rem',
    fontWeight: 600,
    letterSpacing: '0.12em',
    textTransform: 'uppercase',
    color: THEME?.colors?.accent ?? '#00d4ff',
    margin: '0 0 0.25rem 0',
  },

  textarea: {
    width: '100%',
    minHeight: '100px',
    resize: 'vertical',
    background: THEME?.colors?.background ?? '#0a0a0f',
    border: `1px solid ${THEME?.colors?.accent ?? '#00d4ff'}30`,
    borderRadius: '8px',
    padding: '0.85rem 1rem',
    fontFamily: "'Share Tech Mono', monospace",
    fontSize: '0.9rem',
    color: THEME?.colors?.text ?? '#e0e0e0',
    outline: 'none',
    transition: 'border-color 0.25s ease, box-shadow 0.25s ease',
    boxSizing: 'border-box',
  },

  textareaFocus: {
    borderColor: THEME?.colors?.accent ?? '#00d4ff',
    boxShadow: `0 0 14px ${THEME?.colors?.accent ?? '#00d4ff'}22`,
  },

  providerGrid: (isMobile) => ({
    display: 'flex',
    flexWrap: 'wrap',
    gap: '0.5rem',
  }),

  providerChip: (selected) => ({
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.35rem',
    padding: '0.35rem 0.75rem',
    borderRadius: '20px',
    fontSize: '0.78rem',
    fontFamily: "'Share Tech Mono', monospace",
    cursor: 'pointer',
    border: `1px solid ${
      selected
        ? THEME?.colors?.accent ?? '#00d4ff'
        : (THEME?.colors?.text ?? '#e0e0e0') + '30'
    }`,
    background: selected
      ? `${THEME?.colors?.accent ?? '#00d4ff'}18`
      : 'transparent',
    color: selected
      ? THEME?.colors?.accent ?? '#00d4ff'
      : (THEME?.colors?.text ?? '#e0e0e0') + '90',
    transition: 'all 0.2s ease',
    userSelect: 'none',
  }),

  providerCheckbox: {
    accentColor: THEME?.colors?.accent ?? '#00d4ff',
    cursor: 'pointer',
  },

  modeRow: {
    display: 'flex',
    gap: '0.5rem',
    flexWrap: 'wrap',
  },

  modeButton: (active) => ({
    flex: '1 1 auto',
    minWidth: '120px',
    padding: '0.55rem 0.85rem',
    borderRadius: '8px',
    fontSize: '0.8rem',
    fontFamily: "'Rajdhani', sans-serif",
    fontWeight: 600,
    cursor: 'pointer',
    border: `1px solid ${
      active
        ? THEME?.colors?.accent ?? '#00d4ff'
        : (THEME?.colors?.text ?? '#e0e0e0') + '20'
    }`,
    background: active
      ? `${THEME?.colors?.accent ?? '#00d4ff'}18`
      : 'transparent',
    color: active
      ? THEME?.colors?.accent ?? '#00d4ff'
      : THEME?.colors?.text ?? '#e0e0e0',
    transition: 'all 0.2s ease',
    textAlign: 'center',
  }),

  modeDesc: {
    display: 'block',
    fontSize: '0.65rem',
    fontWeight: 400,
    opacity: 0.65,
    marginTop: '2px',
    fontFamily: "'Share Tech Mono', monospace",
  },

  bottomRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '0.75rem',
    flexWrap: 'wrap',
  },

  charCount: {
    fontFamily: "'Share Tech Mono', monospace",
    fontSize: '0.7rem',
    color: (THEME?.colors?.text ?? '#e0e0e0') + '60',
  },

  submitBtn: (disabled) => ({
    padding: '0.65rem 2rem',
    borderRadius: '8px',
    fontSize: '0.85rem',
    fontFamily: "'Orbitron', sans-serif",
    fontWeight: 700,
    letterSpacing: '0.06em',
    textTransform: 'uppercase',
    cursor: disabled ? 'not-allowed' : 'pointer',
    border: 'none',
    background: disabled
      ? `${THEME?.colors?.accent ?? '#00d4ff'}30`
      : `linear-gradient(135deg, ${THEME?.colors?.accent ?? '#00d4ff'}, ${THEME?.colors?.accentAlt ?? '#0090b0'})`,
    color: disabled
      ? (THEME?.colors?.text ?? '#e0e0e0') + '50'
      : THEME?.colors?.background ?? '#0a0a0f',
    transition: 'all 0.25s ease',
    boxShadow: disabled
      ? 'none'
      : `0 0 18px ${THEME?.colors?.accent ?? '#00d4ff'}33`,
  }),
};

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

const QueryInput = ({ onQuery, loading }) => {
  const { providers = [] } = useMultiLLM();
  const { isMobile } = useResponsive();

  const [query, setQuery] = useState('');
  const [selectedProviders, setSelectedProviders] = useState([]);
  const [mode, setMode] = useState('balanced');
  const [focused, setFocused] = useState(false);

  const textareaRef = useRef(null);

  /* Auto-select all providers when they load */
  useEffect(() => {
    if (providers.length > 0 && selectedProviders.length === 0) {
      setSelectedProviders(providers.map((p) => p.id ?? p.name ?? p));
    }
  }, [providers]);

  /* Toggle provider */
  const toggleProvider = useCallback(
    (id) => {
      setSelectedProviders((prev) =>
        prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
      );
    },
    []
  );

  /* Submit handler */
  const handleSubmit = useCallback(() => {
    if (loading || !query.trim() || selectedProviders.length === 0) return;
    onQuery(query.trim(), mode, selectedProviders);
  }, [loading, query, mode, selectedProviders, onQuery]);

  /* Keyboard shortcut: Ctrl+Enter to submit */
  const handleKeyDown = useCallback(
    (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        handleSubmit();
      }
    },
    [handleSubmit]
  );

  const isDisabled = loading || !query.trim() || selectedProviders.length === 0;

  return (
    <div className="query-input-panel" style={sx.container}>
      {/* Query textarea */}
      <div>
        <p style={sx.sectionLabel}>Query</p>
        <textarea
          ref={textareaRef}
          style={{
            ...sx.textarea,
            ...(focused ? sx.textareaFocus : {}),
          }}
          placeholder="Enter your query for multi-LLM consensus analysis..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onKeyDown={handleKeyDown}
          disabled={loading}
          spellCheck={false}
        />
      </div>

      {/* Provider selection */}
      <div>
        <p style={sx.sectionLabel}>Providers</p>
        <div style={sx.providerGrid(isMobile)}>
          {providers.map((provider) => {
            const id = provider.id ?? provider.name ?? provider;
            const label = provider.name ?? provider.label ?? id;
            const selected = selectedProviders.includes(id);
            return (
              <label
                key={id}
                className="provider-chip"
                style={sx.providerChip(selected)}
              >
                <input
                  type="checkbox"
                  checked={selected}
                  onChange={() => toggleProvider(id)}
                  style={sx.providerCheckbox}
                />
                {label}
              </label>
            );
          })}

          {providers.length === 0 && (
            <span
              style={{
                fontFamily: "'Share Tech Mono', monospace",
                fontSize: '0.78rem',
                color: (THEME?.colors?.text ?? '#e0e0e0') + '50',
              }}
            >
              No providers available
            </span>
          )}
        </div>
      </div>

      {/* Consensus mode selector */}
      <div>
        <p style={sx.sectionLabel}>Consensus Mode</p>
        <div style={sx.modeRow}>
          {CONSENSUS_MODES.map((m) => (
            <button
              key={m.key}
              type="button"
              className="consensus-mode-btn"
              style={sx.modeButton(mode === m.key)}
              onClick={() => setMode(m.key)}
            >
              {m.label}
              <span style={sx.modeDesc}>{m.desc}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Bottom row: char count + submit */}
      <div style={sx.bottomRow}>
        <span style={sx.charCount}>{query.length} chars</span>
        <button
          type="button"
          className="consensus-submit-btn"
          style={sx.submitBtn(isDisabled)}
          onClick={handleSubmit}
          disabled={isDisabled}
        >
          {loading ? 'Querying...' : 'Run Consensus'}
        </button>
      </div>
    </div>
  );
};

export default QueryInput;
