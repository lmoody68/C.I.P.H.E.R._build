import React from 'react';

const VARIANTS = {
  default: { bg: '#1a2a3a', color: '#e0e0e0' },
  success: { bg: 'rgba(0,255,136,0.15)', color: '#00ff88' },
  warning: { bg: 'rgba(255,170,0,0.15)', color: '#ffaa00' },
  error: { bg: 'rgba(255,68,68,0.15)', color: '#ff4444' },
  info: { bg: 'rgba(0,212,255,0.15)', color: '#00d4ff' },
};

const Badge = ({ children, variant = 'default', style: customStyle = {} }) => {
  const v = VARIANTS[variant] || VARIANTS.default;
  return (
    <span style={{ display: 'inline-block', padding: '2px 10px', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 600, background: v.bg, color: v.color, ...customStyle }}>
      {children}
    </span>
  );
};

export default Badge;
