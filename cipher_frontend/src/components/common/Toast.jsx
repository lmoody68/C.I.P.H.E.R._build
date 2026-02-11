import React, { useEffect, useState, useCallback } from 'react';

const TYPES = {
  success: { bg: 'rgba(0,255,136,0.15)', border: '#00ff88', icon: 'OK' },
  error: { bg: 'rgba(255,68,68,0.15)', border: '#ff4444', icon: '!!' },
  warning: { bg: 'rgba(255,170,0,0.15)', border: '#ffaa00', icon: '!!' },
  info: { bg: 'rgba(0,212,255,0.15)', border: '#00d4ff', icon: 'i' },
};

let toastId = 0;
let addToastFn = null;

export const showToast = (message, type = 'info', duration = 4000) => {
  if (addToastFn) addToastFn({ id: ++toastId, message, type, duration });
};

const Toast = ({ toast, onRemove }) => {
  const t = TYPES[toast.type] || TYPES.info;
  useEffect(() => {
    const timer = setTimeout(() => onRemove(toast.id), toast.duration);
    return () => clearTimeout(timer);
  }, [toast, onRemove]);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', background: t.bg, border: `1px solid ${t.border}`, borderRadius: '8px', marginBottom: '8px', animation: 'toastSlideIn 0.3s ease-out', minWidth: '280px' }}>
      <span style={{ fontWeight: 700, color: t.border }}>[{t.icon}]</span>
      <span style={{ color: '#e0e0e0', fontSize: '0.9rem', flex: 1 }}>{toast.message}</span>
      <button onClick={() => onRemove(toast.id)} style={{ background: 'none', border: 'none', color: '#6a6a7a', cursor: 'pointer', fontSize: '1.2rem' }}>&times;</button>
    </div>
  );
};

export const ToastContainer = () => {
  const [toasts, setToasts] = useState([]);
  const removeToast = useCallback((id) => setToasts(prev => prev.filter(t => t.id !== id)), []);
  useEffect(() => { addToastFn = (toast) => setToasts(prev => [...prev, toast]); return () => { addToastFn = null; }; }, []);
  if (toasts.length === 0) return null;
  return (
    <div style={{ position: 'fixed', top: '20px', right: '20px', zIndex: 400, maxWidth: '400px' }}>
      {toasts.map(t => <Toast key={t.id} toast={t} onRemove={removeToast} />)}
    </div>
  );
};

export default ToastContainer;
