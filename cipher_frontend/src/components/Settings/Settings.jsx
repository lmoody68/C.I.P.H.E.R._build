/**
 * Settings.jsx
 * Agent C5 — C.I.P.H.E.R. v3.0 Settings Module
 * Main settings page with Voice, LLM, Display, Data, and About sections.
 * N.O.R.M.A. pattern: inline CSS-in-JS + companion Settings.css.
 */

import React, { useState, useCallback } from 'react';
import THEME from '../../utils/theme';
import { useApp } from '../../contexts/AppContext';
import { useSession } from '../../contexts/SessionContext';
import { useVoiceContext } from '../../contexts/VoiceContext';
import { useMultiLLM } from '../../contexts/MultiLLMContext';
import { useResponsive } from '../../hooks/useResponsive';
import ProviderStatus from './ProviderStatus';
import VoiceProfileSettings from './VoiceProfileSettings';
import Card from '../common/Card';
import Badge from '../common/Badge';
import Button from '../common/Button';
import Modal from '../common/Modal';
import './Settings.css';

/* ================================================================== */
/*  Settings Component                                                */
/* ================================================================== */
const Settings = () => {
  const { darkMode, toggleDarkMode } = useApp();
  const { sessions, clearSessions, sessionCount } = useSession();
  const {
    voiceEnabled,
    ttsEnabled,
    toggleVoice,
    toggleTts,
  } = useVoiceContext();
  const { consensusMode, toggleProvider } = useMultiLLM();
  const { isMobile, isTablet } = useResponsive();

  /* ---- local state ---- */
  const [fontSize, setFontSize] = useState('medium');
  const [showClearModal, setShowClearModal] = useState(false);
  const [consensusModeLocal, setConsensusModeLocal] = useState(
    consensusMode || false
  );

  /* ---- handlers ---- */
  const handleClearHistory = useCallback(() => {
    clearSessions();
    setShowClearModal(false);
  }, [clearSessions]);

  const handleExportData = useCallback(() => {
    // Placeholder — will be wired to a real export service later
    const blob = new Blob([JSON.stringify(sessions, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cipher_sessions_export_${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [sessions]);

  /* ================================================================ */
  /*  Inline styles                                                   */
  /* ================================================================ */
  const styles = {
    container: {
      padding: isMobile ? '16px' : '32px',
      maxWidth: '960px',
      margin: '0 auto',
      fontFamily: "'Rajdhani', sans-serif",
      color: '#e0e0e0',
    },
    pageTitle: {
      fontFamily: "'Orbitron', sans-serif",
      fontSize: isMobile ? '1.4rem' : '1.8rem',
      color: '#00d4ff',
      marginBottom: '28px',
      letterSpacing: '1px',
    },
    sectionTitle: {
      fontFamily: "'Orbitron', sans-serif",
      fontSize: '1.05rem',
      color: '#00d4ff',
      marginBottom: '18px',
      letterSpacing: '0.5px',
    },
    sectionCard: {
      background: 'rgba(0, 212, 255, 0.03)',
      border: '1px solid rgba(0, 212, 255, 0.12)',
      borderRadius: '12px',
      padding: isMobile ? '18px' : '24px',
      marginBottom: '20px',
    },
    row: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '12px 0',
      borderBottom: '1px solid rgba(0, 212, 255, 0.06)',
      gap: '12px',
      flexWrap: 'wrap',
    },
    rowNoBorder: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '12px 0',
      gap: '12px',
      flexWrap: 'wrap',
    },
    label: {
      fontFamily: "'Rajdhani', sans-serif",
      fontSize: '0.95rem',
      fontWeight: 600,
      color: '#e0e0e0',
    },
    sublabel: {
      fontFamily: "'Rajdhani', sans-serif",
      fontSize: '0.82rem',
      color: 'rgba(224, 224, 224, 0.5)',
      marginTop: '2px',
    },
    sliderContainer: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
    },
    sliderValue: {
      fontFamily: "'Share Tech Mono', monospace",
      fontSize: '0.85rem',
      color: '#00d4ff',
      minWidth: '36px',
      textAlign: 'right',
    },
    fontSizeSelect: {
      padding: '8px 12px',
      background: 'rgba(0, 212, 255, 0.06)',
      border: '1px solid rgba(0, 212, 255, 0.25)',
      borderRadius: '6px',
      color: '#e0e0e0',
      fontFamily: "'Rajdhani', sans-serif",
      fontSize: '0.9rem',
      outline: 'none',
      cursor: 'pointer',
    },
    aboutSection: {
      textAlign: 'center',
      padding: '12px 0',
    },
    version: {
      fontFamily: "'Share Tech Mono', monospace",
      fontSize: '1.1rem',
      color: '#00d4ff',
      marginBottom: '8px',
    },
    aboutText: {
      fontFamily: "'Rajdhani', sans-serif",
      fontSize: '0.9rem',
      color: 'rgba(224, 224, 224, 0.6)',
      lineHeight: 1.6,
    },
    aboutLinks: {
      display: 'flex',
      justifyContent: 'center',
      gap: '20px',
      marginTop: '12px',
    },
    aboutLink: {
      fontFamily: "'Share Tech Mono', monospace",
      fontSize: '0.82rem',
      color: '#00d4ff',
      textDecoration: 'none',
      cursor: 'pointer',
      transition: 'opacity 0.2s',
    },
    modalBody: {
      fontFamily: "'Rajdhani', sans-serif",
      fontSize: '1.05rem',
      color: '#e0e0e0',
      lineHeight: 1.6,
      padding: '8px 0',
    },
    modalActions: {
      display: 'flex',
      justifyContent: 'flex-end',
      gap: '12px',
      marginTop: '24px',
    },
    buttonGroup: {
      display: 'flex',
      gap: '12px',
      flexWrap: 'wrap',
    },
  };

  /* ================================================================ */
  /*  Render                                                          */
  /* ================================================================ */
  return (
    <div style={styles.container}>
      <h2 style={styles.pageTitle}>Settings</h2>

      {/* ========================================================== */}
      {/*  Voice Settings (Profile-Aware)                            */}
      {/* ========================================================== */}
      <VoiceProfileSettings />

      {/* ========================================================== */}
      {/*  LLM Provider Settings                                     */}
      {/* ========================================================== */}
      <div style={styles.sectionCard} className="settings-section">
        <h3 style={styles.sectionTitle}>LLM Provider Settings</h3>

        <ProviderStatus />

        <div style={{ ...styles.rowNoBorder, marginTop: '16px' }}>
          <div>
            <div style={styles.label}>Consensus Mode</div>
            <div style={styles.sublabel}>
              Query multiple providers and merge results
            </div>
          </div>
          <label className="settings-toggle">
            <input
              type="checkbox"
              checked={consensusModeLocal}
              onChange={() => setConsensusModeLocal((prev) => !prev)}
            />
            <span className="settings-toggle-slider" />
          </label>
        </div>
      </div>

      {/* ========================================================== */}
      {/*  Display Settings                                          */}
      {/* ========================================================== */}
      <div style={styles.sectionCard} className="settings-section">
        <h3 style={styles.sectionTitle}>Display Settings</h3>

        {/* Dark mode toggle */}
        <div style={styles.row}>
          <div>
            <div style={styles.label}>Dark Mode</div>
            <div style={styles.sublabel}>Toggle dark/light interface theme</div>
          </div>
          <label className="settings-toggle">
            <input
              type="checkbox"
              checked={darkMode}
              onChange={toggleDarkMode}
            />
            <span className="settings-toggle-slider" />
          </label>
        </div>

        {/* Font size preference */}
        <div style={styles.rowNoBorder}>
          <div>
            <div style={styles.label}>Font Size</div>
            <div style={styles.sublabel}>Adjust interface text size</div>
          </div>
          <select
            style={styles.fontSizeSelect}
            value={fontSize}
            onChange={(e) => setFontSize(e.target.value)}
          >
            <option value="small">Small</option>
            <option value="medium">Medium</option>
            <option value="large">Large</option>
          </select>
        </div>
      </div>

      {/* ========================================================== */}
      {/*  Data Management                                           */}
      {/* ========================================================== */}
      <div style={styles.sectionCard} className="settings-section">
        <h3 style={styles.sectionTitle}>Data Management</h3>

        <div style={styles.rowNoBorder}>
          <div>
            <div style={styles.label}>Session History</div>
            <div style={styles.sublabel}>
              {sessionCount} session{sessionCount !== 1 ? 's' : ''} stored
              locally
            </div>
          </div>
          <div style={styles.buttonGroup}>
            <Button
              variant="secondary"
              size="small"
              onClick={handleExportData}
              disabled={sessionCount === 0}
            >
              Export Data
            </Button>
            <Button
              variant="danger"
              size="small"
              onClick={() => setShowClearModal(true)}
              disabled={sessionCount === 0}
            >
              Clear History
            </Button>
          </div>
        </div>
      </div>

      {/* ========================================================== */}
      {/*  About                                                     */}
      {/* ========================================================== */}
      <div style={styles.sectionCard} className="settings-section settings-about">
        <h3 style={styles.sectionTitle}>About</h3>

        <div style={styles.aboutSection}>
          <div style={styles.version}>C.I.P.H.E.R. v3.0.0</div>
          <p style={styles.aboutText}>
            Career Intelligence Platform for Hiring, Employment &amp; Readiness.
            <br />
            Built with the N.O.R.M.A. architecture pattern.
          </p>
          <div style={styles.aboutLinks}>
            <a
              href="#documentation"
              style={styles.aboutLink}
              onClick={(e) => e.preventDefault()}
            >
              Documentation
            </a>
            <a
              href="#changelog"
              style={styles.aboutLink}
              onClick={(e) => e.preventDefault()}
            >
              Changelog
            </a>
            <a
              href="#support"
              style={styles.aboutLink}
              onClick={(e) => e.preventDefault()}
            >
              Support
            </a>
          </div>
        </div>
      </div>

      {/* ---------- Clear Confirmation Modal ---------- */}
      {showClearModal && (
        <Modal
          title="Clear Session History"
          onClose={() => setShowClearModal(false)}
        >
          <div style={styles.modalBody}>
            This will permanently delete all{' '}
            <strong>{sessionCount}</strong> session
            {sessionCount !== 1 ? 's' : ''} from local storage.
            This action cannot be undone.
          </div>
          <div style={styles.modalActions}>
            <Button
              variant="secondary"
              onClick={() => setShowClearModal(false)}
            >
              Cancel
            </Button>
            <Button variant="danger" onClick={handleClearHistory}>
              Confirm Clear
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default Settings;
