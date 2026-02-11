// C.I.P.H.E.R. v3.0 - Text-to-Speech Output Component
// Agent D1 | N.O.R.M.A. Pattern (Inline CSS-in-JS)
// Inline speaker button for reading text aloud via VoiceContext

import React, { useState, useEffect, useRef, useCallback } from 'react';
import THEME from '../../utils/theme';
import { useVoiceContext } from '../../contexts/VoiceContext';
import { useResponsive } from '../../hooks/useResponsive';

// --- Keyframe injection (once) for speaker pulse animation ---
const ANIMATION_ID = 'cipher-tts-output-keyframes';
if (typeof document !== 'undefined' && !document.getElementById(ANIMATION_ID)) {
  const styleSheet = document.createElement('style');
  styleSheet.id = ANIMATION_ID;
  styleSheet.textContent = `
    @keyframes cipherSpeakerPulse {
      0% { filter: drop-shadow(0 0 3px rgba(0, 212, 255, 0.4)); }
      50% { filter: drop-shadow(0 0 10px rgba(0, 212, 255, 0.8)); }
      100% { filter: drop-shadow(0 0 3px rgba(0, 212, 255, 0.4)); }
    }
    @keyframes cipherSpeakerGlow {
      0% { box-shadow: 0 0 4px rgba(0, 212, 255, 0.3); }
      50% { box-shadow: 0 0 12px rgba(0, 212, 255, 0.6); }
      100% { box-shadow: 0 0 4px rgba(0, 212, 255, 0.3); }
    }
  `;
  document.head.appendChild(styleSheet);
}

// --- Styles ---
const styles = {
  container: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: THEME.spacing.xs,
    fontFamily: THEME.fonts.body,
  },
  speakButton: (isSpeaking, hover) => ({
    width: '32px',
    height: '32px',
    borderRadius: THEME.borderRadius.round,
    border: `1.5px solid ${isSpeaking ? THEME.colors.cyan : hover ? THEME.colors.borderLight : THEME.colors.border}`,
    background: isSpeaking
      ? `linear-gradient(135deg, ${THEME.colors.bgTertiary}, ${THEME.colors.bgCard})`
      : hover
        ? THEME.colors.bgTertiary
        : THEME.colors.bgSecondary,
    color: isSpeaking ? THEME.colors.cyan : THEME.colors.textSecondary,
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: THEME.transitions.fast,
    animation: isSpeaking ? 'cipherSpeakerGlow 1.4s ease-in-out infinite' : 'none',
    padding: 0,
    outline: 'none',
    flexShrink: 0,
  }),
  stopButton: (hover) => ({
    width: '32px',
    height: '32px',
    borderRadius: THEME.borderRadius.round,
    border: `1.5px solid ${hover ? THEME.colors.error : THEME.colors.border}`,
    background: hover ? 'rgba(255, 68, 68, 0.1)' : THEME.colors.bgSecondary,
    color: THEME.colors.error,
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: THEME.transitions.fast,
    padding: 0,
    outline: 'none',
    flexShrink: 0,
  }),
  iconWrapper: (isSpeaking) => ({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    animation: isSpeaking ? 'cipherSpeakerPulse 1.2s ease-in-out infinite' : 'none',
  }),
  rateLabel: {
    fontFamily: THEME.fonts.mono,
    fontSize: '10px',
    color: THEME.colors.textMuted,
    letterSpacing: '0.5px',
    userSelect: 'none',
    lineHeight: 1,
  },
};

// --- Speaker SVG Icon ---
const SpeakerIcon = ({ size = 16, color = 'currentColor' }) => (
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
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
    <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
  </svg>
);

// --- Stop SVG Icon ---
const StopIcon = ({ size = 14, color = 'currentColor' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill={color}
    stroke="none"
    aria-hidden="true"
  >
    <rect x="4" y="4" width="16" height="16" rx="2" />
  </svg>
);

// --- Component ---
const TTSOutput = ({ text, autoSpeak = false }) => {
  const { speak, stopSpeaking, isSpeaking, ttsEnabled, ttsRate, ttsPitch } = useVoiceContext();
  const responsive = useResponsive();

  const [speakHover, setSpeakHover] = useState(false);
  const [stopHover, setStopHover] = useState(false);
  const prevTextRef = useRef(text);
  const hasAutoSpokenRef = useRef(false);

  // Auto-speak when text changes (if autoSpeak enabled and TTS is enabled)
  useEffect(() => {
    if (autoSpeak && ttsEnabled && text && text !== prevTextRef.current) {
      prevTextRef.current = text;
      hasAutoSpokenRef.current = true;
      speak(text);
    }
  }, [text, autoSpeak, ttsEnabled, speak]);

  // Auto-speak on initial mount if autoSpeak and text is present
  useEffect(() => {
    if (autoSpeak && ttsEnabled && text && !hasAutoSpokenRef.current) {
      hasAutoSpokenRef.current = true;
      speak(text);
    }
    // Only run on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Cleanup: stop speaking on unmount
  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, [stopSpeaking]);

  const handleSpeak = useCallback(() => {
    if (text) {
      speak(text);
    }
  }, [text, speak]);

  const handleStop = useCallback(() => {
    stopSpeaking();
  }, [stopSpeaking]);

  // Don't render if TTS is not enabled
  if (!ttsEnabled) return null;

  const hasText = text && text.trim().length > 0;

  return (
    <span style={styles.container} role="group" aria-label="Text-to-speech controls">
      {/* Speak / Stop Button */}
      {isSpeaking ? (
        <button
          style={styles.stopButton(stopHover)}
          onClick={handleStop}
          onMouseEnter={() => setStopHover(true)}
          onMouseLeave={() => setStopHover(false)}
          aria-label="Stop speaking"
          title="Stop speaking"
          type="button"
        >
          <StopIcon size={14} color={THEME.colors.error} />
        </button>
      ) : (
        <button
          style={{
            ...styles.speakButton(false, speakHover),
            opacity: hasText ? 1 : 0.4,
            cursor: hasText ? 'pointer' : 'not-allowed',
          }}
          onClick={handleSpeak}
          onMouseEnter={() => setSpeakHover(true)}
          onMouseLeave={() => setSpeakHover(false)}
          disabled={!hasText}
          aria-label={hasText ? 'Read text aloud' : 'No text to read'}
          title={hasText ? `Speak (rate: ${ttsRate}x, pitch: ${ttsPitch})` : 'No text available'}
          type="button"
        >
          <span style={styles.iconWrapper(false)}>
            <SpeakerIcon size={16} color={speakHover && hasText ? THEME.colors.cyan : 'currentColor'} />
          </span>
        </button>
      )}

      {/* Active speaking indicator button (replaces speak button while speaking) */}
      {isSpeaking && (
        <span
          style={{
            ...styles.speakButton(true, false),
            cursor: 'default',
            pointerEvents: 'none',
          }}
          aria-live="polite"
          aria-label="Currently speaking"
        >
          <span style={styles.iconWrapper(true)}>
            <SpeakerIcon size={16} color={THEME.colors.cyan} />
          </span>
        </span>
      )}
    </span>
  );
};

export default TTSOutput;
