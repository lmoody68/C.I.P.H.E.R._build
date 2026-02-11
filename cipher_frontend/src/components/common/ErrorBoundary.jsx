import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('C.I.P.H.E.R. Error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '40px', textAlign: 'center', background: '#0d1117', borderRadius: '8px', border: '1px solid #ff4444', margin: '20px' }}>
          <h2 style={{ color: '#ff4444', fontFamily: "'Orbitron', sans-serif", marginBottom: '12px' }}>System Error</h2>
          <p style={{ color: '#a0a0b0', marginBottom: '16px' }}>{this.state.error?.message || 'An unexpected error occurred'}</p>
          <button onClick={() => this.setState({ hasError: false, error: null })}
            style={{ padding: '10px 20px', background: '#00d4ff', color: '#0a0a0f', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 600 }}>
            Retry
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
