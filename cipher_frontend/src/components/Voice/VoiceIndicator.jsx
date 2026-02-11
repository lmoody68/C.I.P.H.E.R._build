// C.I.P.H.E.R. v3.0 - Voice Indicator Component
// Agent D1 | N.O.R.M.A. Pattern (Inline CSS-in-JS)
// Compact status indicator for voice listening/speaking state

import React, { useMemo } from 'react';
import THEME from '../../utils/theme';
import { useResponsive } from '../../hooks/useResponsive';

// --- Keyframe injection (once) for indicator animations ---
const ANIMATION_ID = 'cipher-voice-indicator-keyframes';
if (typeof document !== 'undefined' && !document.getElementById(ANIMATION_ID)) {
  const styleSheet = document.createElement('style');
  styleSheet.id = ANIMATION_ID;
  styleSheet.textContent = `
    @keyframes cipherBar1 {
      0%, 100% { transform: scaleY(0.3); }
      50% { transform: scaleY(1); }
    }
    @keyframes cipherBar2 {
      0%, 100% { transform: scaleY(0.5); }
      35% { transform: scaleY(0.2); }
      70% { transform: scaleY(1); }
    }
    @keyframes cipherBar3 {
      0%, 100% { transform: scaleY(0.4); }
      40% { transform: scaleY(1); }
      80% { transform: scaleY(0.2); }
    }
    @keyframes cipherPulseRing1 {
      0% { transform: scale(0.5); opacity: 0.8; }
      100% { transform: scale(1.8); opacity: 0; }
    }
    @keyframes cipherPulseRing2 {
      0% { transform: scale(0.5); opacity: 0.6; }
      100% { transform: scale(2.2); opacity: 0; }
    }
    @keyframes cipherPulseRing3 {
      0% { transform: scale(0.5); opacity: 0.4; }
      100% { transform: scale(2.6); opacity: 0; }
    }
  `;
  document.head.appendChild(styleSheet);
}

// --- Styles ---
const styles = {
  wrapper: (size) => ({
    width: `${size}px`,
    height: `${size}px`,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    flexShrink: 0,
  }),

  // --- Listening Mode: Sound Wave Bars ---
  barsContainer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '2px',
    height: '100%',
    width: '100%',
  },
  bar: (index, isActive) => {
    const delays = ['0s', '0.15s', '0.3s'];
    const animations = [
      'cipherBar1 0.8s ease-in-out infinite',
      'cipherBar2 0.7s ease-in-out infinite',
      'cipherBar3 0.9s ease-in-out infinite',
    ];
    return {
      width: '3px',
      height: '60%',
      borderRadius: '1.5px',
      background: isActive ? THEME.colors.cyan : THEME.colors.textMuted,
      transformOrigin: 'center center',
      transition: THEME.transitions.fast,
      animation: isActive ? animations[index] : 'none',
      animationDelay: isActive ? delays[index] : '0s',
      opacity: isActive ? 1 : 0.4,
    };
  },

  // --- Speaking Mode: Pulse Rings ---
  pulseContainer: {
    position: 'relative',
    width: '100%',
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pulseRing: (index, isActive) => {
    const animations = [
      'cipherPulseRing1 1.8s ease-out infinite',
      'cipherPulseRing2 1.8s ease-out infinite 0.4s',
      'cipherPulseRing3 1.8s ease-out infinite 0.8s',
    ];
    return {
      position: 'absolute',
      width: '10px',
      height: '10px',
      borderRadius: THEME.borderRadius.round,
      border: `1.5px solid ${isActive ? THEME.colors.cyan : 'transparent'}`,
      animation: isActive ? animations[index] : 'none',
      pointerEvents: 'none',
    };
  },
  pulseCenter: (isActive) => ({
    width: '8px',
    height: '8px',
    borderRadius: THEME.borderRadius.round,
    background: isActive ? THEME.colors.cyan : THEME.colors.textMuted,
    opacity: isActive ? 1 : 0.4,
    transition: THEME.transitions.normal,
    zIndex: 1,
  }),

  // --- Idle Mode: Static Icon ---
  idleIcon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.4,
  },
};

// --- Small Mic Icon (for idle listening mode) ---
const SmallMicIcon = ({ size = 14, color = 'currentColor' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth="2.5"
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

// --- Small Speaker Icon (for idle speaking mode) ---
const SmallSpeakerIcon = ({ size = 14, color = 'currentColor' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
  </svg>
);

// --- Component ---
const VoiceIndicator = ({ isActive = false, mode = 'listening', size = 24 }) => {
  const responsive = useResponsive();

  const ariaLabel = useMemo(() => {
    if (!isActive) {
      return mode === 'listening' ? 'Voice input idle' : 'Speech output idle';
    }
    return mode === 'listening' ? 'Listening for voice input' : 'Speaking text aloud';
  }, [isActive, mode]);

  // --- Listening Mode ---
  if (mode === 'listening') {
    if (isActive) {
      return (
        <span
          style={styles.wrapper(size)}
          role="status"
          aria-label={ariaLabel}
          aria-live="polite"
          title="Listening..."
        >
          <span style={styles.barsContainer}>
            <span style={styles.bar(0, true)} />
            <span style={styles.bar(1, true)} />
            <span style={styles.bar(2, true)} />
          </span>
        </span>
      );
    }

    // Idle listening
    return (
      <span
        style={styles.wrapper(size)}
        role="status"
        aria-label={ariaLabel}
        title="Mic idle"
      >
        <span style={styles.idleIcon}>
          <SmallMicIcon size={Math.round(size * 0.6)} color={THEME.colors.textMuted} />
        </span>
      </span>
    );
  }

  // --- Speaking Mode ---
  if (mode === 'speaking') {
    if (isActive) {
      return (
        <span
          style={styles.wrapper(size)}
          role="status"
          aria-label={ariaLabel}
          aria-live="polite"
          title="Speaking..."
        >
          <span style={styles.pulseContainer}>
            <span style={styles.pulseRing(0, true)} />
            <span style={styles.pulseRing(1, true)} />
            <span style={styles.pulseRing(2, true)} />
            <span style={styles.pulseCenter(true)} />
          </span>
        </span>
      );
    }

    // Idle speaking
    return (
      <span
        style={styles.wrapper(size)}
        role="status"
        aria-label={ariaLabel}
        title="Speaker idle"
      >
        <span style={styles.idleIcon}>
          <SmallSpeakerIcon size={Math.round(size * 0.6)} color={THEME.colors.textMuted} />
        </span>
      </span>
    );
  }

  // Fallback (unknown mode) - render idle mic
  return (
    <span
      style={styles.wrapper(size)}
      role="status"
      aria-label="Voice indicator idle"
    >
      <span style={styles.idleIcon}>
        <SmallMicIcon size={Math.round(size * 0.6)} color={THEME.colors.textMuted} />
      </span>
    </span>
  );
};

export default VoiceIndicator;
