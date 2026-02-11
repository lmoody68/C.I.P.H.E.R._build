// C.I.P.H.E.R. v3.0 Theme Constants
// Matches N.O.R.M.A.'s inline-style-first pattern

const THEME = {
  colors: {
    // Backgrounds
    bgPrimary: '#0a0a0f',
    bgSecondary: '#0d1117',
    bgTertiary: '#161b22',
    bgCard: '#1a1a2e',
    bgCardHover: '#1e2a3a',
    bgInput: '#0d1117',
    bgModal: 'rgba(0, 0, 0, 0.85)',

    // Accent colors
    cyan: '#00d4ff',
    cyanDark: '#0099cc',
    cyanLight: '#66e5ff',
    cyanGlow: 'rgba(0, 212, 255, 0.3)',
    cyanGlowStrong: 'rgba(0, 212, 255, 0.6)',

    // Text
    textPrimary: '#e0e0e0',
    textSecondary: '#a0a0b0',
    textMuted: '#6a6a7a',
    textAccent: '#00d4ff',
    textWhite: '#ffffff',

    // Status colors
    success: '#00ff88',
    warning: '#ffaa00',
    error: '#ff4444',
    info: '#00d4ff',

    // Borders
    border: '#1a2a3a',
    borderLight: '#2a3a4a',
    borderAccent: '#00d4ff',

    // Confidence/agreement levels
    highConfidence: '#00ff88',
    mediumConfidence: '#ffaa00',
    lowConfidence: '#ff4444',
  },

  fonts: {
    heading: "'Orbitron', sans-serif",
    body: "'Rajdhani', sans-serif",
    mono: "'Share Tech Mono', monospace",
  },

  fontSizes: {
    xs: '0.75rem',
    sm: '0.875rem',
    base: '1rem',
    lg: '1.125rem',
    xl: '1.25rem',
    xxl: '1.5rem',
    xxxl: '2rem',
    title: '2.5rem',
  },

  spacing: {
    xs: '4px',
    sm: '8px',
    md: '12px',
    lg: '16px',
    xl: '20px',
    xxl: '24px',
    xxxl: '32px',
    section: '40px',
  },

  borderRadius: {
    sm: '4px',
    md: '8px',
    lg: '12px',
    xl: '16px',
    round: '50%',
    pill: '9999px',
  },

  shadows: {
    card: '0 2px 8px rgba(0, 0, 0, 0.3)',
    cardHover: '0 4px 16px rgba(0, 212, 255, 0.15)',
    glow: '0 0 15px rgba(0, 212, 255, 0.3)',
    glowStrong: '0 0 25px rgba(0, 212, 255, 0.5)',
    modal: '0 8px 32px rgba(0, 0, 0, 0.5)',
    input: 'inset 0 1px 3px rgba(0, 0, 0, 0.3)',
  },

  transitions: {
    fast: '0.15s ease',
    normal: '0.25s ease',
    slow: '0.4s ease',
  },

  zIndex: {
    base: 1,
    dropdown: 100,
    sticky: 200,
    modal: 300,
    toast: 400,
    tooltip: 500,
  },
};

export default THEME;
