import React from 'react';

const SourceCitation = ({ source, index }) => {
  const { title, url, author, date, type = 'web' } = source;
  const typeColors = { web: '#00d4ff', academic: '#00ff88', api: '#ffaa00', book: '#cc88ff' };
  const color = typeColors[type] || typeColors.web;
  return (
    <div style={{ display: 'flex', gap: '10px', padding: '8px 12px', background: '#0d1117', borderRadius: '6px', borderLeft: `3px solid ${color}`, marginBottom: '6px' }}>
      <span style={{ color, fontWeight: 700, fontSize: '0.8rem', minWidth: '20px' }}>[{index}]</span>
      <div style={{ flex: 1 }}>
        {url ? (
          <a href={url} target="_blank" rel="noopener noreferrer" style={{ color: '#e0e0e0', textDecoration: 'none', fontSize: '0.85rem', fontWeight: 500 }}>{title}</a>
        ) : (
          <span style={{ color: '#e0e0e0', fontSize: '0.85rem' }}>{title}</span>
        )}
        <div style={{ fontSize: '0.75rem', color: '#6a6a7a', marginTop: '2px' }}>
          {author && <span>{author}</span>}
          {author && date && <span> &middot; </span>}
          {date && <span>{date}</span>}
          <span style={{ marginLeft: '8px', color, fontSize: '0.7rem', textTransform: 'uppercase' }}>{type}</span>
        </div>
      </div>
    </div>
  );
};

export default SourceCitation;
