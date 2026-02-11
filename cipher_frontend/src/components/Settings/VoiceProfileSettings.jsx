/**
 * VoiceProfileSettings.jsx
 * C.I.P.H.E.R. v3.0 - Per-Profile Voice Configuration
 * Replaces the simple voice section in Settings with profile-aware voice controls.
 * N.O.R.M.A. pattern: inline CSS-in-JS using THEME.
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useUserProfile } from '../../contexts/UserProfileContext';
import { useVoiceContext } from '../../contexts/VoiceContext';
import THEME from '../../utils/theme';
import { useResponsive } from '../../hooks/useResponsive';

const VoiceProfileSettings = () => {
  const {
    profiles,
    activeProfileId,
    activeProfile,
    updateProfileVoicePrefs,
  } = useUserProfile();
  const {
    voiceEnabled,
    ttsEnabled,
    toggleVoice,
    toggleTts,
  } = useVoiceContext();
  const { isMobile } = useResponsive();

  /* ---- Local state ---- */
  const [selectedProfileId, setSelectedProfileId] = useState(activeProfileId);
  const [availableVoices, setAvailableVoices] = useState([]);
  const [localVoiceName, setLocalVoiceName] = useState('');
  const [localRate, setLocalRate] = useState(1.0);
  const [localPitch, setLocalPitch] = useState(1.0);

  // Get the profile being edited
  const editingProfile = profiles.find(p => p.id === selectedProfileId) || activeProfile;

  /* ---- Populate voices from speechSynthesis ---- */
  useEffect(() => {
    const loadVoices = () => {
      if ('speechSynthesis' in window) {
        const voices = window.speechSynthesis.getVoices();
        if (voices.length > 0) {
          setAvailableVoices(voices);
        }
      }
    };

    loadVoices();

    // getVoices() often returns empty on first call; listen for voiceschanged
    if ('speechSynthesis' in window) {
      window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
      return () => {
        window.speechSynthesis.removeEventListener('voiceschanged', loadVoices);
      };
    }
  }, []);

  /* ---- Sync local state when selected profile changes ---- */
  useEffect(() => {
    if (editingProfile) {
      const prefs = editingProfile.voicePrefs || {};
      setLocalVoiceName(prefs.ttsVoiceName || '');
      setLocalRate(prefs.ttsRate ?? 1.0);
      setLocalPitch(prefs.ttsPitch ?? 1.0);
    }
  }, [editingProfile, selectedProfileId]);

  /* ---- Handlers ---- */
  const handleVoiceNameChange = useCallback((e) => {
    const name = e.target.value;
    setLocalVoiceName(name);
    updateProfileVoicePrefs(selectedProfileId, { ttsVoiceName: name });
  }, [selectedProfileId, updateProfileVoicePrefs]);

  const handleRateChange = useCallback((e) => {
    const rate = parseFloat(e.target.value);
    setLocalRate(rate);
    updateProfileVoicePrefs(selectedProfileId, { ttsRate: rate });
  }, [selectedProfileId, updateProfileVoicePrefs]);

  const handlePitchChange = useCallback((e) => {
    const pitch = parseFloat(e.target.value);
    setLocalPitch(pitch);
    updateProfileVoicePrefs(selectedProfileId, { ttsPitch: pitch });
  }, [selectedProfileId, updateProfileVoicePrefs]);

  const handleTestVoice = useCallback(() => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(
      `Hello, this is ${editingProfile?.name || 'your'} voice profile for C.I.P.H.E.R.`
    );
    utterance.rate = localRate;
    utterance.pitch = localPitch;
    utterance.lang = 'en-US';

    if (localVoiceName) {
      const matchedVoice = availableVoices.find(v => v.name === localVoiceName);
      if (matchedVoice) {
        utterance.voice = matchedVoice;
      }
    }

    window.speechSynthesis.speak(utterance);
  }, [localRate, localPitch, localVoiceName, availableVoices, editingProfile]);

  /* ---- Styles (N.O.R.M.A. pattern matching Settings.jsx) ---- */
  const styles = useMemo(() => ({
    sectionCard: {
      background: 'rgba(0, 212, 255, 0.03)',
      border: '1px solid rgba(0, 212, 255, 0.12)',
      borderRadius: '12px',
      padding: isMobile ? '18px' : '24px',
      marginBottom: '20px',
    },
    sectionTitle: {
      fontFamily: THEME.fonts.heading,
      fontSize: '1.05rem',
      color: THEME.colors.cyan,
      marginBottom: '18px',
      letterSpacing: '0.5px',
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
      fontFamily: THEME.fonts.body,
      fontSize: '0.95rem',
      fontWeight: 600,
      color: THEME.colors.textPrimary,
    },
    sublabel: {
      fontFamily: THEME.fonts.body,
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
      fontFamily: THEME.fonts.mono,
      fontSize: '0.85rem',
      color: THEME.colors.cyan,
      minWidth: '36px',
      textAlign: 'right',
    },
    profileSelect: {
      padding: '8px 12px',
      background: 'rgba(0, 212, 255, 0.06)',
      border: '1px solid rgba(0, 212, 255, 0.25)',
      borderRadius: '6px',
      color: THEME.colors.textPrimary,
      fontFamily: THEME.fonts.body,
      fontSize: '0.9rem',
      outline: 'none',
      cursor: 'pointer',
      minWidth: '140px',
    },
    voiceSelect: {
      padding: '8px 12px',
      background: 'rgba(0, 212, 255, 0.06)',
      border: '1px solid rgba(0, 212, 255, 0.25)',
      borderRadius: '6px',
      color: THEME.colors.textPrimary,
      fontFamily: THEME.fonts.body,
      fontSize: '0.9rem',
      outline: 'none',
      cursor: 'pointer',
      maxWidth: isMobile ? '160px' : '240px',
    },
    testButton: {
      padding: '8px 16px',
      background: 'rgba(0, 212, 255, 0.1)',
      border: `1px solid ${THEME.colors.cyan}`,
      borderRadius: '6px',
      color: THEME.colors.cyan,
      fontFamily: THEME.fonts.body,
      fontSize: '0.85rem',
      fontWeight: 600,
      cursor: 'pointer',
      transition: THEME.transitions.fast,
      letterSpacing: '0.3px',
    },
    profileIndicator: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '6px',
      padding: '4px 10px',
      background: 'rgba(0, 212, 255, 0.08)',
      borderRadius: '16px',
      fontFamily: THEME.fonts.mono,
      fontSize: '0.78rem',
      color: THEME.colors.cyan,
      marginBottom: '14px',
    },
    avatarMini: {
      width: '20px',
      height: '20px',
      borderRadius: THEME.borderRadius.round,
      border: `1.5px solid ${THEME.colors.cyan}`,
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: THEME.fonts.heading,
      fontSize: '0.65rem',
      fontWeight: 700,
      color: THEME.colors.cyan,
    },
  }), [isMobile]);

  return (
    <div style={styles.sectionCard} className="settings-section">
      <h3 style={styles.sectionTitle}>Voice Settings</h3>

      {/* Profile selector for voice config */}
      <div style={styles.row}>
        <div>
          <div style={styles.label}>Configure Voice For</div>
          <div style={styles.sublabel}>Select which profile to configure</div>
        </div>
        <select
          style={styles.profileSelect}
          value={selectedProfileId}
          onChange={(e) => setSelectedProfileId(e.target.value)}
        >
          {profiles.map(p => (
            <option key={p.id} value={p.id}>
              {p.name} {p.id === activeProfileId ? '(Active)' : ''}
            </option>
          ))}
        </select>
      </div>

      {/* Active profile indicator */}
      <div style={{ padding: '8px 0 0 0' }}>
        <span style={styles.profileIndicator}>
          <span style={styles.avatarMini}>{editingProfile?.avatar}</span>
          Editing: {editingProfile?.name}
        </span>
      </div>

      {/* Voice input toggle */}
      <div style={styles.row}>
        <div>
          <div style={styles.label}>Voice Input</div>
          <div style={styles.sublabel}>Enable microphone for voice commands</div>
        </div>
        <label className="settings-toggle">
          <input
            type="checkbox"
            checked={voiceEnabled}
            onChange={toggleVoice}
          />
          <span className="settings-toggle-slider" />
        </label>
      </div>

      {/* TTS toggle */}
      <div style={styles.row}>
        <div>
          <div style={styles.label}>Text-to-Speech</div>
          <div style={styles.sublabel}>Read responses aloud</div>
        </div>
        <label className="settings-toggle">
          <input
            type="checkbox"
            checked={ttsEnabled}
            onChange={toggleTts}
          />
          <span className="settings-toggle-slider" />
        </label>
      </div>

      {/* TTS Voice selection (per profile) */}
      <div style={styles.row}>
        <div>
          <div style={styles.label}>TTS Voice</div>
          <div style={styles.sublabel}>
            {availableVoices.length > 0
              ? `${availableVoices.length} voices available`
              : 'Loading voices...'}
          </div>
        </div>
        <select
          style={styles.voiceSelect}
          value={localVoiceName}
          onChange={handleVoiceNameChange}
          disabled={!ttsEnabled}
        >
          <option value="">System Default</option>
          {availableVoices.map((voice, idx) => (
            <option key={`${voice.name}-${idx}`} value={voice.name}>
              {voice.name} ({voice.lang})
            </option>
          ))}
        </select>
      </div>

      {/* Speech rate slider (per profile) */}
      <div style={styles.row}>
        <div>
          <div style={styles.label}>Speech Rate</div>
          <div style={styles.sublabel}>0.5x (slow) to 2.0x (fast)</div>
        </div>
        <div style={styles.sliderContainer}>
          <input
            type="range"
            className="settings-slider"
            min="0.5"
            max="2.0"
            step="0.1"
            value={localRate}
            onChange={handleRateChange}
            disabled={!ttsEnabled}
          />
          <span style={styles.sliderValue}>{localRate.toFixed(1)}x</span>
        </div>
      </div>

      {/* Speech pitch slider (per profile) */}
      <div style={styles.row}>
        <div>
          <div style={styles.label}>Speech Pitch</div>
          <div style={styles.sublabel}>0.5 (low) to 2.0 (high)</div>
        </div>
        <div style={styles.sliderContainer}>
          <input
            type="range"
            className="settings-slider"
            min="0.5"
            max="2.0"
            step="0.1"
            value={localPitch}
            onChange={handlePitchChange}
            disabled={!ttsEnabled}
          />
          <span style={styles.sliderValue}>{localPitch.toFixed(1)}</span>
        </div>
      </div>

      {/* Test voice button */}
      <div style={styles.rowNoBorder}>
        <div>
          <div style={styles.label}>Test Voice</div>
          <div style={styles.sublabel}>Preview the selected voice settings</div>
        </div>
        <button
          style={{
            ...styles.testButton,
            opacity: ttsEnabled ? 1 : 0.4,
            cursor: ttsEnabled ? 'pointer' : 'not-allowed',
          }}
          onClick={handleTestVoice}
          disabled={!ttsEnabled}
          type="button"
        >
          Test Voice
        </button>
      </div>
    </div>
  );
};

export default VoiceProfileSettings;
