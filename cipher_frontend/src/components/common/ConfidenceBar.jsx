import React from 'react';

const ConfidenceBar = ({ value = 0, label = 'Confidence', showPercentage = true }) => {
  const color = value >= 80 ? '#00ff88' : value >= 50 ? '#ffaa00' : '#ff4444';
  return (
    <div style={{ width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', fontSize: '0.8rem' }}>
        <span style={{ color: '#a0a0b0' }}>{label}</span>
        {showPercentage && <span style={{ color, fontWeight: 600 }}>{Math.round(value)}%</span>}
      </div>
      <div style={{ width: '100%', height: '6px', background: '#1a2a3a', borderRadius: '3px', overflow: 'hidden' }}>
        <div style={{ width: `${Math.min(100, Math.max(0, value))}%`, height: '100%', background: color, borderRadius: '3px', transition: 'width 0.6s ease', boxShadow: `0 0 8px ${color}40` }} />
      </div>
    </div>
  );
};

export default ConfidenceBar;
