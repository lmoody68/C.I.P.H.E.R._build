// C.I.P.H.E.R. v3.0 - Voice Input Component
// Agent D1 | N.O.R.M.A. Pattern (Inline CSS-in-JS)
// Speech-to-text microphone input with visual feedback

import React, { useState, useCallback, useEffect } from 'react';
import THEME from '../../utils/theme';
import { useVoice } from '../../hooks/useVoice';
import { useResponsive } from '../../hooks/useResponsive';

// --- Keyframe injection (once) for pulsing ring animation ---
const ANIMATION_ID = 'cipher-voice-input-keyframes';
if (typeof document !== 'undefined' && !document.getElementById(ANIMATION_ID)) {
  const styleSheet = document.createElement('style');
  styleSheet.id = ANIMATION_ID;
  styleSheet.textContent = `
    @keyframes cipherMicPulse {
      0% { box-shadow: 0 0 0 0 rgba(0, 212, 255, 0.5); }
      50% { box-shadow: 0 0 0 12px rgba(0, 212, 255, 0); }
      100% { box-shadow: 0 0 0 0 rgba(0, 212, 255, 0); }
    }
    @keyframes cipherMicGlow {
      0% { filter: drop-shadow(0 0 4px rgba(0, 212, 255, 0.6)); }
      50% { filter: drop-shadow(0 0 10px rgba(0, 212, 255, 0.9)); }
      100% { filter: drop-shadow(0 0 4px rgba(0, 212, 255, 0.6)); }
    }
  `;
  document.head.appendChild(styleSheet);
}

// --- Styles ---
const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: THEME.spacing.md,
    fontFamily: THEME.fonts.body,
  },
  micButton: (isListening, isSupported) => ({
    width: '56px',
    height: '56px',
    borderRadius: THEME.borderRadius.round,
    border: `2px solid ${isListening ? THEME.colors.cyan : THEME.colors.border}`,
    background: isListening
      ? `linear-gradient(135deg, ${THEME.colors.bgTertiary}, ${THEME.colors.bgCard})`
      : THEME.colors.bgSecondary,
    color: isListening ? THEME.colors.cyan : isSupported ? THEME.colors.textSecondary : THEME.colors.textMuted,
    cursor: isSupported ? 'pointer' : 'not-allowed',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: THEME.transitions.normal,
    animation: isListening ? 'cipherMicPulse 1.5s ease-in-out infinite' : 'none',
    opacity: isSupported ? 1 : 0.4,
    position: 'relative',
    outline: 'none',
  }),
  micButtonHover: {
    borderColor: THEME.colors.cyan,
    boxShadow: THEME.shadows.glow,
  },
  micIcon: (isListening) => ({
    width: '24px',
    height: '24px',
    animation: isListening ? 'cipherMicGlow 1.2s ease-in-out infinite' : 'none',
  }),
  statusLabel: (isListening) => ({
    fontFamily: THEME.fonts.mono,
    fontSize: THEME.fontSizes.xs,
    color: isListening ? THEME.colors.cyan : THEME.colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: '1px',
    userSelect: 'none',
  }),
  transcriptArea: {
    width: '100%',
    maxWidth: '320px',
    minHeight: '60px',
    maxHeight: '120px',
    padding: THEME.spacing.md,
    fontFamily: THEME.fonts.mono,
    fontSize: THEME.fontSizes.sm,
    color: THEME.colors.textPrimary,
    background: THEME.colors.bgInput,
    border: `1px solid ${THEME.colors.border}`,
    borderRadius: THEME.borderRadius.md,
    resize: 'vertical',
    outline: 'none',
    transition: THEME.transitions.fast,
    boxShadow: THEME.shadows.input,
    lineHeight: 1.5,
  },
  transcriptAreaFocus: {
    borderColor: THEME.colors.cyan,
    boxShadow: `inset 0 1px 3px rgba(0, 0, 0, 0.3), 0 0 8px ${THEME.colors.cyanGlow}`,
  },
  useTextButton: (hasText) => ({
    padding: `${THEME.spacing.sm} ${THEME.spacing.lg}`,
    fontFamily: THEME.fonts.body,
    fontSize: THEME.fontSizes.sm,
    fontWeight: 600,
    color: hasText ? THEME.colors.bgPrimary : THEME.colors.textMuted,
    background: hasText
      ? `linear-gradient(135deg, ${THEME.colors.cyan}, ${THEME.colors.cyanDark})`
      : THEME.colors.bgTertiary,
    border: `1px solid ${hasText ? THEME.colors.cyan : THEME.colors.border}`,
    borderRadius: THEME.borderRadius.pill,
    cursor: hasText ? 'pointer' : 'not-allowed',
    transition: THEME.transitions.normal,
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    outline: 'none',
    opacity: hasText ? 1 : 0.5,
  }),
  useTextButtonHover: {
    boxShadow: THEME.shadows.glowStrong,
    transform: 'translateY(-1px)',
  },
  tooltip: {
    position: 'absolute',
    bottom: '-32px',
    left: '50%',
    transform: 'translateX(-50%)',
    padding: `${THEME.spacing.xs} ${THEME.spacing.sm}`,
    fontFamily: THEME.fonts.mono,
    fontSize: THEME.fontSizes.xs,
    color: THEME.colors.warning,
    background: THEME.colors.bgTertiary,
    border: `1px solid ${THEME.colors.border}`,
    borderRadius: THEME.borderRadius.sm,
    whiteSpace: 'nowrap',
    zIndex: THEME.zIndex.tooltip,
    pointerEvents: 'none',
  },
  placeholderText: {
    fontFamily: THEME.fonts.body,
    fontSize: THEME.fontSizes.sm,
    color: THEME.colors.textMuted,
    fontStyle: 'italic',
    textAlign: 'center',
    userSelect: 'none',
  },
};

// --- Mic SVG Icon ---
const MicIcon = ({ size = 24, color = 'currentColor' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
    <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
    <line x1="12" y1="19" x2="12" y2="23" />
    <line x1="8" y1="23" x2="16" y2="23" />
  </svg>
);

// --- Mic Off SVG Icon ---
const MicOffIcon = ({ size = 24, color = 'currentColor' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <line x1="1" y1="1" x2="23" y2="23" />
    <path d="M9 9v3a3 3 0 0 0 5.12 2.12M15 9.34V4a3 3 0 0 0-5.94-.6" />
    <path d="M17 16.95A7 7 0 0 1 5 12v-2m14 0v2c0 .76-.13 1.49-.35 2.17" />
    <line x1="12" y1="19" x2="12" y2="23" />
    <line x1="8" y1="23" x2="16" y2="23" />
  </svg>
);

// --- Component ---
const VoiceInput = ({ onTranscript, placeholder = 'Tap the mic and speak...' }) => {
  const { isListening, transcript, startListening, stopListening, isSupported } = useVoice();
  const responsive = useResponsive();

  const [localTranscript, setLocalTranscript] = useState('');
  const [micHover, setMicHover] = useState(false);
  const [btnHover, setBtnHover] = useState(false);
  const [textareaFocus, setTextareaFocus] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);

  // Sync transcript from hook into local state
  useEffect(() => {
    if (transcript) {
      setLocalTranscript(transcript);
    }
  }, [transcript]);

  const handleMicToggle = useCallback(() => {
    if (!isSupported) return;
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  }, [isListening, isSupported, startListening, stopListening]);

  const handleUseText = useCallback(() => {
    const trimmed = localTranscript.trim();
    if (trimmed && onTranscript) {
      onTranscript(trimmed);
      setLocalTranscript('');
    }
  }, [localTranscript, onTranscript]);

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Enter' && e.ctrlKey) {
      e.preventDefault();
      handleUseText();
    }
  }, [handleUseText]);

  const hasText = localTranscript.trim().length > 0;

  return (
    <div style={styles.container} role="group" aria-label="Voice input controls">
      {/* Microphone Button */}
      <div style={{ position: 'relative', display: 'inline-flex' }}>
        <button
          style={{
            ...styles.micButton(isListening, isSupported),
            ...(micHover && isSupported ? styles.micButtonHover : {}),
          }}
          onClick={handleMicToggle}
          onMouseEnter={() => {
            setMicHover(true);
            if (!isSupported) setShowTooltip(true);
          }}
          onMouseLeave={() => {
            setMicHover(false);
            setShowTooltip(false);
          }}
          onFocus={() => { if (!isSupported) setShowTooltip(true); }}
          onBlur={() => setShowTooltip(false)}
          aria-label={
            !isSupported
              ? 'Microphone disabled: voice input not supported in this browser'
              : isListening
                ? 'Stop listening'
                : 'Start voice input'
          }
          aria-pressed={isListening}
          disabled={!isSupported}
          type="button"
        >
          <span style={styles.micIcon(isListening)}>
            {isSupported ? (
              <MicIcon size={24} color={isListening ? THEME.colors.cyan : 'currentColor'} />
            ) : (
              <MicOffIcon size={24} color={THEME.colors.textMuted} />
            )}
          </span>
        </button>

        {/* Tooltip for unsupported browsers */}
        {showTooltip && !isSupported && (
          <div style={styles.tooltip} role="tooltip">
            Voice not supported
          </div>
        )}
      </div>

      {/* Status Label */}
      <span style={styles.statusLabel(isListening)} aria-live="polite">
        {isListening ? 'Listening...' : isSupported ? 'Ready' : 'Unavailable'}
      </span>

      {/* Transcript Preview Area */}
      <textarea
        style={{
          ...styles.transcriptArea,
          ...(textareaFocus ? styles.transcriptAreaFocus : {}),
        }}
        value={localTranscript}
        onChange={(e) => setLocalTranscript(e.target.value)}
        onFocus={() => setTextareaFocus(true)}
        onBlur={() => setTextareaFocus(false)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        aria-label="Voice transcript preview"
        rows={3}
      />

      {/* Hint Text */}
      {!hasText && (
        <span style={styles.placeholderText}>
          {isSupported ? 'Speak or type your message' : 'Voice input not available'}
        </span>
      )}

      {/* Use Text Button */}
      <button
        style={{
          ...styles.useTextButton(hasText),
          ...(btnHover && hasText ? styles.useTextButtonHover : {}),
        }}
        onClick={handleUseText}
        onMouseEnter={() => setBtnHover(true)}
        onMouseLeave={() => setBtnHover(false)}
        disabled={!hasText}
        aria-label={hasText ? 'Use transcribed text' : 'No text to submit'}
        type="button"
      >
        Use Text
      </button>
    </div>
  );
};

export default VoiceInput;
