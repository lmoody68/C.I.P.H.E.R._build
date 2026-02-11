// C.I.P.H.E.R. v3.0 — Reusable File Upload Component
// Drag-and-drop + click-to-browse file uploader
// Used by StudyHub (notebooks), ResumeLab (resumes), etc.

import React, { useState, useRef, useMemo, useCallback } from 'react';
import THEME from '../../utils/theme';

const FileUpload = ({
  onFileSelect,
  accept = '*',
  maxSizeMB = 10,
  label = 'Upload File',
  description = 'Drag & drop or click to browse',
  icon = null,
  multiple = false,
  disabled = false,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const validateFile = useCallback((file) => {
    const maxBytes = maxSizeMB * 1024 * 1024;
    if (file.size > maxBytes) {
      return `File exceeds ${maxSizeMB}MB limit`;
    }
    if (accept !== '*') {
      const acceptedTypes = accept.split(',').map(t => t.trim());
      const ext = '.' + file.name.split('.').pop().toLowerCase();
      const matchesType = acceptedTypes.some(t =>
        t === ext || file.type.match(new RegExp(t.replace('*', '.*')))
      );
      if (!matchesType) {
        return `Invalid file type. Accepted: ${accept}`;
      }
    }
    return null;
  }, [accept, maxSizeMB]);

  const handleFiles = useCallback((files) => {
    setError('');
    const fileList = Array.from(files);

    for (const file of fileList) {
      const validationError = validateFile(file);
      if (validationError) {
        setError(validationError);
        return;
      }
    }

    if (onFileSelect) {
      onFileSelect(multiple ? fileList : fileList[0]);
    }
  }, [multiple, onFileSelect, validateFile]);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) setIsDragging(true);
  }, [disabled]);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (!disabled && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  }, [disabled, handleFiles]);

  const handleClick = useCallback(() => {
    if (!disabled && fileInputRef.current) {
      fileInputRef.current.click();
    }
  }, [disabled]);

  const handleInputChange = useCallback((e) => {
    if (e.target.files.length > 0) {
      handleFiles(e.target.files);
    }
  }, [handleFiles]);

  const styles = useMemo(() => ({
    container: {
      border: `2px dashed ${isDragging ? THEME.colors.cyan : THEME.colors.border}`,
      borderRadius: THEME.borderRadius.lg,
      padding: '32px 24px',
      textAlign: 'center',
      cursor: disabled ? 'not-allowed' : 'pointer',
      background: isDragging
        ? `rgba(0, 212, 255, 0.05)`
        : THEME.colors.bgSecondary,
      transition: `all ${THEME.transitions.normal}`,
      opacity: disabled ? 0.5 : 1,
      boxShadow: isDragging ? THEME.shadows.glow : 'none',
    },
    icon: {
      fontSize: '2.5rem',
      marginBottom: '12px',
      color: isDragging ? THEME.colors.cyan : THEME.colors.textMuted,
      transition: `color ${THEME.transitions.fast}`,
    },
    label: {
      fontFamily: THEME.fonts.heading,
      fontSize: THEME.fontSizes.lg,
      fontWeight: 700,
      color: THEME.colors.textPrimary,
      marginBottom: '8px',
      letterSpacing: '1px',
    },
    description: {
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.sm,
      color: THEME.colors.textSecondary,
      marginBottom: '4px',
    },
    acceptText: {
      fontFamily: THEME.fonts.mono,
      fontSize: THEME.fontSizes.xs,
      color: THEME.colors.textMuted,
      marginTop: '8px',
    },
    error: {
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.sm,
      color: THEME.colors.error,
      marginTop: '8px',
    },
    hiddenInput: {
      display: 'none',
    },
  }), [isDragging, disabled]);

  return (
    <div
      style={styles.container}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={handleClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && handleClick()}
      aria-label={label}
    >
      <div style={styles.icon}>{icon || '\u2191'}</div>
      <div style={styles.label}>{label}</div>
      <div style={styles.description}>{description}</div>
      {accept !== '*' && (
        <div style={styles.acceptText}>Accepts: {accept}</div>
      )}
      {error && <div style={styles.error}>{error}</div>}
      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={handleInputChange}
        style={styles.hiddenInput}
        disabled={disabled}
      />
    </div>
  );
};

export default FileUpload;
