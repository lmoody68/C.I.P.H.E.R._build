import React from 'react';

const Card = ({ children, title, icon, onClick, hoverable = false, style: customStyle = {} }) => {
  const [hovered, setHovered] = React.useState(false);
  const style = {
    background: hovered && hoverable ? '#1e2a3a' : '#1a1a2e',
    borderRadius: '8px', padding: '20px',
    border: `1px solid ${hovered && hoverable ? '#00d4ff' : '#1a2a3a'}`,
    transition: 'all 0.25s ease',
    cursor: onClick ? 'pointer' : 'default',
    boxShadow: hovered && hoverable ? '0 4px 16px rgba(0,212,255,0.15)' : '0 2px 8px rgba(0,0,0,0.3)',
    ...customStyle,
  };
  return (
    <div style={style} onClick={onClick} onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
      {(title || icon) && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
          {icon && <span style={{ fontSize: '1.3rem' }}>{icon}</span>}
          {title && <h3 style={{ fontFamily: "'Orbitron', sans-serif", color: '#00d4ff', fontSize: '1rem', margin: 0 }}>{title}</h3>}
        </div>
      )}
      {children}
    </div>
  );
};

export default Card;
