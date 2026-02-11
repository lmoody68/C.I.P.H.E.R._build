import React from 'react';

const Button = ({ children, onClick, variant = 'primary', disabled = false, loading = false, style: customStyle = {} }) => {
  const variants = {
    primary: { background: '#00d4ff', color: '#0a0a0f', border: 'none' },
    secondary: { background: 'transparent', color: '#00d4ff', border: '1px solid #00d4ff' },
    ghost: { background: 'transparent', color: '#a0a0b0', border: '1px solid #1a2a3a' },
    danger: { background: '#ff4444', color: '#ffffff', border: 'none' },
  };
  const v = variants[variant] || variants.primary;
  const style = {
    padding: '10px 20px', borderRadius: '4px', fontFamily: "'Rajdhani', sans-serif",
    fontSize: '1rem', fontWeight: 600, cursor: disabled ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.5 : 1, transition: 'all 0.15s ease', ...v, ...customStyle,
  };
  return (
    <button style={style} onClick={onClick} disabled={disabled || loading}>
      {loading ? 'Processing...' : children}
    </button>
  );
};

export default Button;
