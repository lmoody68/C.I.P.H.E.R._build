import React from 'react';

const ProgressBar = ({ value = 0, max = 100, label, color = '#00d4ff', height = 8 }) => {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <div style={{ width: '100%' }}>
      {label && <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', fontSize: '0.8rem', color: '#a0a0b0' }}>
        <span>{label}</span><span>{Math.round(pct)}%</span>
      </div>}
      <div style={{ width: '100%', height, background: '#1a2a3a', borderRadius: height / 2, overflow: 'hidden' }}>
        <div style={{ width: `${pct}%`, height: '100%', background: color, borderRadius: height / 2, transition: 'width 0.4s ease' }} />
      </div>
    </div>
  );
};

export default ProgressBar;
