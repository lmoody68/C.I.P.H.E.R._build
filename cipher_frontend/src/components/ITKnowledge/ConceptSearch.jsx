/**
 * ConceptSearch.jsx
 * =================
 * C.I.P.H.E.R. v3.0 — IT Knowledge Encyclopedia
 * Agent H4 Build
 *
 * Search input with autocomplete-style suggestions from recent
 * searches stored in localStorage. Domain filter dropdown.
 * Level selector (Beginner / Intermediate / Expert).
 *
 * Props:
 *   onSearch  — (query: string, domain: string, level: string) => void
 *   loading   — boolean
 */

import React, { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import THEME from '../../utils/theme';
import { useResponsive } from '../../hooks/useResponsive';
import { IT_DOMAINS, EXPERIENCE_LEVELS } from '../../utils/constants';

/* ------------------------------------------------------------------ */
/*  Inline styles                                                      */
/* ------------------------------------------------------------------ */

const sx = {
  container: {
    background: THEME.colors.bgSecondary,
    border: `1px solid ${THEME.colors.cyan}22`,
    borderRadius: THEME.borderRadius.lg,
    padding: '1.25rem 1.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },

  sectionLabel: {
    fontFamily: THEME.fonts.heading,
    fontSize: '0.7rem',
    fontWeight: 600,
    letterSpacing: '0.12em',
    textTransform: 'uppercase',
    color: THEME.colors.cyan,
    margin: '0 0 0.25rem 0',
  },

  searchRow: (isMobile) => ({
    display: 'flex',
    gap: '0.75rem',
    flexDirection: isMobile ? 'column' : 'row',
    alignItems: isMobile ? 'stretch' : 'flex-end',
  }),

  inputWrapper: {
    flex: 1,
    position: 'relative',
  },

  searchInput: {
    width: '100%',
    padding: '0.75rem 1rem',
    paddingRight: '2.5rem',
    background: THEME.colors.bgPrimary,
    border: `1px solid ${THEME.colors.cyan}30`,
    borderRadius: THEME.borderRadius.md,
    fontFamily: THEME.fonts.mono,
    fontSize: '0.9rem',
    color: THEME.colors.textPrimary,
    outline: 'none',
    transition: `border-color ${THEME.transitions.normal}, box-shadow ${THEME.transitions.normal}`,
    boxSizing: 'border-box',
  },

  searchInputFocus: {
    borderColor: THEME.colors.cyan,
    boxShadow: `0 0 14px ${THEME.colors.cyan}22`,
  },

  searchIcon: {
    position: 'absolute',
    right: '0.75rem',
    top: '50%',
    transform: 'translateY(-50%)',
    fontFamily: THEME.fonts.mono,
    fontSize: '0.85rem',
    color: THEME.colors.textMuted,
    pointerEvents: 'none',
  },

  suggestionsDropdown: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    marginTop: '4px',
    background: THEME.colors.bgTertiary,
    border: `1px solid ${THEME.colors.cyan}30`,
    borderRadius: THEME.borderRadius.md,
    maxHeight: '200px',
    overflowY: 'auto',
    zIndex: THEME.zIndex.dropdown,
    boxShadow: THEME.shadows.modal,
  },

  suggestionItem: (highlighted) => ({
    padding: '0.55rem 1rem',
    fontFamily: THEME.fonts.mono,
    fontSize: '0.82rem',
    color: highlighted ? THEME.colors.cyan : THEME.colors.textPrimary,
    background: highlighted ? `${THEME.colors.cyan}12` : 'transparent',
    cursor: 'pointer',
    transition: THEME.transitions.fast,
    borderBottom: `1px solid ${THEME.colors.border}`,
  }),

  filtersRow: (isMobile) => ({
    display: 'flex',
    gap: '0.75rem',
    flexDirection: isMobile ? 'column' : 'row',
    alignItems: 'stretch',
  }),

  filterGroup: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem',
  },

  select: {
    width: '100%',
    padding: '0.6rem 0.85rem',
    background: THEME.colors.bgPrimary,
    border: `1px solid ${THEME.colors.border}`,
    borderRadius: THEME.borderRadius.md,
    fontFamily: THEME.fonts.mono,
    fontSize: '0.82rem',
    color: THEME.colors.textPrimary,
    outline: 'none',
    cursor: 'pointer',
    transition: `border-color ${THEME.transitions.normal}`,
    appearance: 'none',
    boxSizing: 'border-box',
  },

  levelRow: {
    display: 'flex',
    gap: '0.5rem',
    flexWrap: 'wrap',
  },

  levelButton: (active) => ({
    flex: '1 1 auto',
    minWidth: '100px',
    padding: '0.5rem 0.75rem',
    borderRadius: THEME.borderRadius.md,
    fontSize: '0.78rem',
    fontFamily: THEME.fonts.body,
    fontWeight: 600,
    cursor: 'pointer',
    border: `1px solid ${active ? THEME.colors.cyan : THEME.colors.border}`,
    background: active ? `${THEME.colors.cyan}18` : 'transparent',
    color: active ? THEME.colors.cyan : THEME.colors.textSecondary,
    transition: THEME.transitions.normal,
    textAlign: 'center',
  }),

  levelDesc: {
    display: 'block',
    fontSize: '0.62rem',
    fontWeight: 400,
    opacity: 0.6,
    marginTop: '2px',
    fontFamily: THEME.fonts.mono,
  },

  submitBtn: (disabled) => ({
    padding: '0.65rem 2rem',
    borderRadius: THEME.borderRadius.md,
    fontSize: '0.85rem',
    fontFamily: THEME.fonts.heading,
    fontWeight: 700,
    letterSpacing: '0.06em',
    textTransform: 'uppercase',
    cursor: disabled ? 'not-allowed' : 'pointer',
    border: 'none',
    background: disabled
      ? `${THEME.colors.cyan}30`
      : `linear-gradient(135deg, ${THEME.colors.cyan}, ${THEME.colors.cyanDark})`,
    color: disabled ? `${THEME.colors.textPrimary}50` : THEME.colors.bgPrimary,
    transition: THEME.transitions.normal,
    boxShadow: disabled ? 'none' : `0 0 18px ${THEME.colors.cyan}33`,
    whiteSpace: 'nowrap',
    alignSelf: 'flex-end',
  }),
};

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

const ConceptSearch = ({ onSearch, loading }) => {
  const { isMobile } = useResponsive();

  const [query, setQuery] = useState('');
  const [domain, setDomain] = useState('');
  const [level, setLevel] = useState('intermediate');
  const [focused, setFocused] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  const inputRef = useRef(null);
  const suggestionsRef = useRef(null);

  /* --- Recent searches from localStorage --- */
  const recentSearches = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('cipher_itk_recent') || '[]');
    } catch {
      return [];
    }
  }, [focused]);

  /* --- Filtered suggestions --- */
  const suggestions = useMemo(() => {
    if (!query.trim()) return recentSearches.slice(0, 8);
    const lower = query.toLowerCase();
    return recentSearches
      .filter((s) => s.toLowerCase().includes(lower) && s.toLowerCase() !== lower)
      .slice(0, 8);
  }, [query, recentSearches]);

  /* --- Close suggestions on outside click --- */
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(e.target) &&
        inputRef.current &&
        !inputRef.current.contains(e.target)
      ) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  /* --- Submit handler --- */
  const handleSubmit = useCallback(() => {
    if (loading || !query.trim()) return;
    setShowSuggestions(false);
    onSearch(query.trim(), domain, level);
  }, [loading, query, domain, level, onSearch]);

  /* --- Keyboard navigation --- */
  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        if (highlightedIndex >= 0 && suggestions[highlightedIndex]) {
          setQuery(suggestions[highlightedIndex]);
          setShowSuggestions(false);
          setHighlightedIndex(-1);
        } else {
          handleSubmit();
        }
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setHighlightedIndex((prev) =>
          prev < suggestions.length - 1 ? prev + 1 : 0
        );
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setHighlightedIndex((prev) =>
          prev > 0 ? prev - 1 : suggestions.length - 1
        );
      } else if (e.key === 'Escape') {
        setShowSuggestions(false);
        setHighlightedIndex(-1);
      }
    },
    [highlightedIndex, suggestions, handleSubmit]
  );

  const handleSuggestionClick = useCallback((suggestion) => {
    setQuery(suggestion);
    setShowSuggestions(false);
    setHighlightedIndex(-1);
    if (inputRef.current) inputRef.current.focus();
  }, []);

  return (
    <div className="itk-search-panel" style={sx.container}>
      {/* Search input */}
      <div>
        <p style={sx.sectionLabel}>Search IT Concepts</p>
        <div style={sx.searchRow(isMobile)}>
          <div style={sx.inputWrapper}>
            <input
              ref={inputRef}
              type="text"
              className="itk-search-input"
              style={{
                ...sx.searchInput,
                ...(focused ? sx.searchInputFocus : {}),
              }}
              placeholder="e.g. What is subnetting? / Explain RAID levels / Docker networking..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setShowSuggestions(true);
                setHighlightedIndex(-1);
              }}
              onFocus={() => {
                setFocused(true);
                setShowSuggestions(true);
              }}
              onBlur={() => setFocused(false)}
              onKeyDown={handleKeyDown}
              disabled={loading}
              autoComplete="off"
              spellCheck={false}
            />
            <span style={sx.searchIcon}>&gt;_</span>

            {/* Autocomplete suggestions */}
            {showSuggestions && suggestions.length > 0 && (
              <div
                ref={suggestionsRef}
                className="itk-suggestions"
                style={sx.suggestionsDropdown}
              >
                {suggestions.map((suggestion, idx) => (
                  <div
                    key={idx}
                    style={sx.suggestionItem(idx === highlightedIndex)}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleSuggestionClick(suggestion);
                    }}
                    onMouseEnter={() => setHighlightedIndex(idx)}
                  >
                    {suggestion}
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            className="itk-search-btn"
            style={sx.submitBtn(loading || !query.trim())}
            onClick={handleSubmit}
            disabled={loading || !query.trim()}
          >
            {loading ? 'Searching...' : 'Search'}
          </button>
        </div>
      </div>

      {/* Filters row: domain + level */}
      <div style={sx.filtersRow(isMobile)}>
        {/* Domain filter */}
        <div style={sx.filterGroup}>
          <p style={sx.sectionLabel}>Domain Filter</p>
          <select
            className="itk-domain-select"
            style={sx.select}
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
          >
            <option value="">All Domains</option>
            {IT_DOMAINS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        {/* Level selector */}
        <div style={sx.filterGroup}>
          <p style={sx.sectionLabel}>Explanation Level</p>
          <div style={sx.levelRow}>
            {EXPERIENCE_LEVELS.map((lvl) => (
              <button
                key={lvl.id}
                type="button"
                className="itk-level-btn"
                style={sx.levelButton(level === lvl.id)}
                onClick={() => setLevel(lvl.id)}
              >
                {lvl.label}
                <span style={sx.levelDesc}>{lvl.description}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConceptSearch;
