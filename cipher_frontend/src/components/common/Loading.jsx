import React from 'react';

const Loading = ({ size = 40, message = 'Processing...' }) => {
  const style = {
    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
    padding: '40px', gap: '16px',
  };
  const spinnerStyle = {
    width: size, height: size, border: '3px solid #1a2a3a',
    borderTop: '3px solid #00d4ff', borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  };
  return (
    <div style={style}>
      <div style={spinnerStyle} />
      {message && <p style={{ color: '#a0a0b0', fontFamily: "'Rajdhani', sans-serif", fontSize: '0.9rem' }}>{message}</p>}
    </div>
  );
};

export default Loading;
