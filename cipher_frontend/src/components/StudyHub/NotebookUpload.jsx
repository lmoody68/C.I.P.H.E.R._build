// C.I.P.H.E.R. v3.0 — NotebookUpload Component
// Agent H3 — Drag-and-drop .ipynb file upload
// N.O.R.M.A. Pattern: inline CSS-in-JS + companion .css

import React, { useState, useCallback, useRef } from 'react';
import THEME from '../../utils/theme';
import { useResponsive } from '../../hooks/useResponsive';
import Button from '../common/Button';
import Card from '../common/Card';

const NotebookUpload = ({ onUploadSuccess }) => {
  const { isMobile } = useResponsive();
  const fileInputRef = useRef(null);

  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);

  // Validate .ipynb extension
  const validateFile = useCallback((file) => {
    if (!file) return 'No file selected';
    if (!file.name.endsWith('.ipynb')) {
      return 'Invalid file type. Please upload a .ipynb (Jupyter Notebook) file.';
    }
    if (file.size > 50 * 1024 * 1024) {
      return 'File too large. Maximum size is 50MB.';
    }
    return null;
  }, []);

  // Read file and convert to base64
  const processFile = useCallback((file) => {
    const validationError = validateFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    setSelectedFile(file);
    setUploading(true);
    setUploadProgress(10);

    const reader = new FileReader();

    reader.onprogress = (e) => {
      if (e.lengthComputable) {
        const progress = Math.round((e.loaded / e.total) * 50) + 10;
        setUploadProgress(progress);
      }
    };

    reader.onload = async (e) => {
      setUploadProgress(60);
      try {
        // Convert ArrayBuffer to base64
        const arrayBuffer = e.target.result;
        const bytes = new Uint8Array(arrayBuffer);
        let binary = '';
        for (let i = 0; i < bytes.length; i++) {
          binary += String.fromCharCode(bytes[i]);
        }
        const base64Content = btoa(binary);

        setUploadProgress(75);

        // Send to API
        const response = await fetch('/api/notebook/upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            filename: file.name,
            content: base64Content,
          }),
        });

        setUploadProgress(90);

        if (!response.ok) {
          throw new Error(`Upload failed with status ${response.status}`);
        }

        const data = await response.json();
        setUploadProgress(100);

        // Brief delay to show 100%
        setTimeout(() => {
          setUploading(false);
          setUploadProgress(0);
          if (onUploadSuccess) {
            onUploadSuccess(data);
          }
        }, 400);
      } catch (err) {
        console.error('[NotebookUpload] upload error:', err);
        setError(err.message || 'Upload failed. Please try again.');
        setUploading(false);
        setUploadProgress(0);
      }
    };

    reader.onerror = () => {
      setError('Failed to read the file. Please try again.');
      setUploading(false);
      setUploadProgress(0);
    };

    reader.readAsArrayBuffer(file);
  }, [validateFile, onUploadSuccess]);

  // Drag handlers
  const handleDragEnter = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  }, []);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  }, [processFile]);

  // Click to browse
  const handleBrowseClick = useCallback(() => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  }, []);

  const handleFileInputChange = useCallback((e) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
    // Reset input so same file can be re-selected
    e.target.value = '';
  }, [processFile]);

  // ---- Inline Styles ----
  const wrapperStyle = {
    maxWidth: '680px',
    margin: '0 auto',
  };

  const headingStyle = {
    fontFamily: THEME.fonts.heading,
    fontSize: isMobile ? '1rem' : '1.15rem',
    color: THEME.colors.cyan,
    margin: '0 0 8px 0',
    letterSpacing: '1.5px',
    textAlign: 'center',
  };

  const descriptionStyle = {
    fontFamily: THEME.fonts.body,
    fontSize: '0.9rem',
    color: THEME.colors.textSecondary,
    textAlign: 'center',
    margin: '0 0 28px 0',
    lineHeight: 1.6,
  };

  const errorStyle = {
    marginTop: '16px',
    padding: '10px 16px',
    borderRadius: THEME.borderRadius.md,
    background: 'rgba(255, 68, 68, 0.1)',
    border: '1px solid rgba(255, 68, 68, 0.3)',
    fontFamily: THEME.fonts.body,
    fontSize: '0.85rem',
    color: THEME.colors.error,
    textAlign: 'center',
  };

  const fileInfoStyle = {
    marginTop: '16px',
    padding: '10px 16px',
    borderRadius: THEME.borderRadius.md,
    background: THEME.colors.bgSecondary,
    border: `1px solid ${THEME.colors.border}`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  };

  const fileNameStyle = {
    fontFamily: THEME.fonts.mono,
    fontSize: '0.82rem',
    color: THEME.colors.textPrimary,
  };

  const fileSizeStyle = {
    fontFamily: THEME.fonts.mono,
    fontSize: '0.72rem',
    color: THEME.colors.textMuted,
  };

  const progressLabelStyle = {
    fontFamily: THEME.fonts.mono,
    fontSize: '0.78rem',
    color: THEME.colors.textSecondary,
    textAlign: 'center',
    marginTop: '10px',
  };

  const tipsStyle = {
    marginTop: '32px',
    padding: '20px',
    borderRadius: THEME.borderRadius.md,
    background: THEME.colors.bgCard,
    border: `1px solid ${THEME.colors.border}`,
  };

  const tipsHeadingStyle = {
    fontFamily: THEME.fonts.heading,
    fontSize: '0.85rem',
    color: THEME.colors.cyan,
    margin: '0 0 10px 0',
    letterSpacing: '1px',
  };

  const tipItemStyle = {
    fontFamily: THEME.fonts.body,
    fontSize: '0.85rem',
    color: THEME.colors.textSecondary,
    margin: '6px 0',
    paddingLeft: '12px',
    borderLeft: `2px solid ${THEME.colors.border}`,
    lineHeight: 1.5,
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1048576).toFixed(1)} MB`;
  };

  return (
    <div style={wrapperStyle}>
      <h2 style={headingStyle}>Upload Jupyter Notebook</h2>
      <p style={descriptionStyle}>
        Drop your .ipynb file below to begin analysis. C.I.P.H.E.R. will parse
        cells, extract concepts, and generate study materials.
      </p>

      {/* ---- Drop Zone ---- */}
      <div
        className={`studyhub-dropzone${dragActive ? ' drag-active' : ''}`}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onClick={handleBrowseClick}
      >
        <span className="studyhub-dropzone-icon">
          {uploading ? '\u21BB' : '\u21E7'}
        </span>
        <p className="studyhub-dropzone-text">
          {uploading
            ? 'Processing notebook...'
            : dragActive
              ? 'Release to upload'
              : 'Drag & drop .ipynb file here'}
        </p>
        <p className="studyhub-dropzone-subtext">
          {uploading
            ? `${uploadProgress}% complete`
            : 'or click to browse files'}
        </p>

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept=".ipynb"
          onChange={handleFileInputChange}
          style={{ display: 'none' }}
        />

        {/* Upload progress bar */}
        {uploading && (
          <div className="studyhub-upload-progress">
            <div className="studyhub-upload-progress-bar">
              <div
                className="studyhub-upload-progress-fill"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
            <p style={progressLabelStyle}>
              {uploadProgress < 60
                ? 'Reading file...'
                : uploadProgress < 90
                  ? 'Uploading to server...'
                  : 'Finalizing...'}
            </p>
          </div>
        )}
      </div>

      {/* ---- Selected file info ---- */}
      {selectedFile && !uploading && (
        <div style={fileInfoStyle}>
          <span style={fileNameStyle}>{selectedFile.name}</span>
          <span style={fileSizeStyle}>{formatFileSize(selectedFile.size)}</span>
        </div>
      )}

      {/* ---- Error message ---- */}
      {error && <div style={errorStyle}>{error}</div>}

      {/* ---- Tips ---- */}
      <div style={tipsStyle}>
        <h3 style={tipsHeadingStyle}>// Tips</h3>
        <p style={tipItemStyle}>
          Supports standard Jupyter Notebook format (.ipynb)
        </p>
        <p style={tipItemStyle}>
          Code cells with outputs provide the richest analysis
        </p>
        <p style={tipItemStyle}>
          Markdown cells are used for study guide generation
        </p>
        <p style={tipItemStyle}>
          Maximum file size: 50MB
        </p>
      </div>
    </div>
  );
};

export default NotebookUpload;
