import React, { useEffect, useRef } from 'react';
import Prism from 'prismjs';
import 'prismjs/themes/prism-tomorrow.css';
import 'prismjs/components/prism-python';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-bash';
import 'prismjs/components/prism-json';
import 'prismjs/components/prism-sql';
import 'prismjs/components/prism-yaml';

const CodeBlock = ({ code, language = 'javascript', title, showLineNumbers = true }) => {
  const codeRef = useRef(null);
  useEffect(() => {
    if (codeRef.current) Prism.highlightElement(codeRef.current);
  }, [code, language]);
  return (
    <div style={{ background: '#0d1117', borderRadius: '8px', border: '1px solid #1a2a3a', overflow: 'hidden', marginBottom: '12px' }}>
      {title && (
        <div style={{ padding: '8px 14px', background: '#161b22', borderBottom: '1px solid #1a2a3a', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ color: '#a0a0b0', fontSize: '0.8rem', fontFamily: "'Share Tech Mono', monospace" }}>{title}</span>
          <span style={{ color: '#00d4ff', fontSize: '0.7rem', textTransform: 'uppercase' }}>{language}</span>
        </div>
      )}
      <pre style={{ margin: 0, padding: '14px', overflow: 'auto', fontSize: '0.85rem', lineHeight: 1.6 }}>
        <code ref={codeRef} className={`language-${language}`}>{code}</code>
      </pre>
    </div>
  );
};

export default CodeBlock;
