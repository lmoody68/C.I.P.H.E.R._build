// C.I.P.H.E.R. v3.0 -- Job Description Input Component
// N.O.R.M.A. Pattern: inline CSS-in-JS, toggle paste/upload modes

import React, { useState, useMemo } from 'react';
import THEME from '../../utils/theme';
import { useResponsive } from '../../hooks/useResponsive';
import FileUpload from '../common/FileUpload';
import {
  fileToBase64,
  validateJobDescriptionFile,
  getFileExtension,
  ACCEPTED_JD_TYPES,
} from '../../utils/fileHelpers';
import { uploadResumeFile } from '../../services/api';

const INPUT_MODES = [
  { key: 'paste', label: 'Paste Text' },
  { key: 'upload', label: 'Upload File' },
];

const JobDescriptionInput = ({ jobDescription, setJobDescription }) => {
  const { isMobile } = useResponsive();
  const [inputMode, setInputMode] = useState('paste');
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [uploadLoading, setUploadLoading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const charCount = jobDescription.length;

  const handleFileSelect = async (file) => {
    setUploadError('');

    const validation = validateJobDescriptionFile(file);
    if (!validation.valid) {
      setUploadError(validation.error);
      return;
    }

    setUploadLoading(true);
    try {
      const base64 = await fileToBase64(file);
      const ext = getFileExtension(file.name);
      const result = await uploadResumeFile(base64, file.name, ext);
      const extractedText = result.extracted_text || result.text || '';
      setJobDescription(extractedText);
      setUploadedFileName(file.name);
    } catch (err) {
      setUploadError(err.message || 'Failed to upload file');
    } finally {
      setUploadLoading(false);
    }
  };

  const handleClearFile = () => {
    setUploadedFileName('');
    setJobDescription('');
    setUploadError('');
  };

  // -- Inline Styles (N.O.R.M.A. pattern) --
  const styles = useMemo(() => ({
    wrapper: {
      display: 'flex',
      flexDirection: 'column',
      gap: THEME.spacing.lg,
      marginTop: THEME.spacing.xxl,
    },
    label: {
      fontFamily: THEME.fonts.heading,
      fontSize: THEME.fontSizes.sm,
      fontWeight: 700,
      color: THEME.colors.cyan,
      letterSpacing: '1px',
      textTransform: 'uppercase',
      margin: 0,
    },
    toggleRow: {
      display: 'flex',
      gap: THEME.spacing.sm,
    },
    textarea: {
      width: '100%',
      minHeight: isMobile ? '180px' : '220px',
      padding: THEME.spacing.lg,
      background: THEME.colors.bgInput,
      color: THEME.colors.textPrimary,
      border: `1px solid ${THEME.colors.border}`,
      borderRadius: THEME.borderRadius.md,
      fontFamily: THEME.fonts.mono,
      fontSize: THEME.fontSizes.sm,
      lineHeight: 1.7,
      resize: 'vertical',
      outline: 'none',
      transition: `border-color ${THEME.transitions.fast}`,
      boxSizing: 'border-box',
    },
    charCount: {
      fontFamily: THEME.fonts.mono,
      fontSize: THEME.fontSizes.xs,
      color: charCount > 10000 ? THEME.colors.error : THEME.colors.textMuted,
      marginTop: THEME.spacing.xs,
    },
    fileInfo: {
      display: 'flex',
      alignItems: 'center',
      gap: THEME.spacing.md,
      padding: THEME.spacing.md,
      background: `rgba(0, 212, 255, 0.08)`,
      border: `1px solid ${THEME.colors.cyan}`,
      borderRadius: THEME.borderRadius.md,
    },
    fileName: {
      fontFamily: THEME.fonts.mono,
      fontSize: THEME.fontSizes.sm,
      color: THEME.colors.textPrimary,
      flex: 1,
    },
    removeBtn: {
      background: 'none',
      border: `1px solid ${THEME.colors.error}`,
      color: THEME.colors.error,
      borderRadius: THEME.borderRadius.sm,
      padding: `${THEME.spacing.xs} ${THEME.spacing.sm}`,
      cursor: 'pointer',
      fontFamily: THEME.fonts.mono,
      fontSize: THEME.fontSizes.xs,
      transition: `all ${THEME.transitions.fast}`,
    },
    errorText: {
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.sm,
      color: THEME.colors.error,
      margin: 0,
    },
    loadingText: {
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.sm,
      color: THEME.colors.cyan,
      margin: 0,
    },
  }), [isMobile, charCount]);

  const getToggleBtnStyle = (key) => ({
    padding: `${THEME.spacing.sm} ${THEME.spacing.lg}`,
    fontFamily: THEME.fonts.heading,
    fontSize: THEME.fontSizes.xs,
    fontWeight: 700,
    letterSpacing: '1px',
    textTransform: 'uppercase',
    background: inputMode === key
      ? `linear-gradient(135deg, ${THEME.colors.cyanGlow}, transparent)`
      : 'transparent',
    color: inputMode === key ? THEME.colors.cyan : THEME.colors.textMuted,
    border: inputMode === key
      ? `1px solid ${THEME.colors.cyan}`
      : `1px solid ${THEME.colors.border}`,
    borderRadius: THEME.borderRadius.md,
    cursor: 'pointer',
    transition: `all ${THEME.transitions.fast}`,
    boxShadow: inputMode === key ? `0 0 8px ${THEME.colors.cyanGlow}` : 'none',
  });

  return (
    <div style={styles.wrapper}>
      <label style={styles.label}>Job Description</label>

      {/* Mode Toggle */}
      <div style={styles.toggleRow}>
        {INPUT_MODES.map((mode) => (
          <button
            key={mode.key}
            style={getToggleBtnStyle(mode.key)}
            onClick={() => setInputMode(mode.key)}
          >
            {mode.label}
          </button>
        ))}
      </div>

      {/* Paste Mode */}
      {inputMode === 'paste' && (
        <div>
          <textarea
            className="resume-lab__textarea"
            style={styles.textarea}
            value={jobDescription}
            onChange={(e) => {
              if (e.target.value.length <= 10000) {
                setJobDescription(e.target.value);
              }
            }}
            placeholder="Paste the job description here..."
            spellCheck={false}
          />
          <div style={styles.charCount}>
            {charCount.toLocaleString()} / 10,000 characters
          </div>
        </div>
      )}

      {/* Upload Mode */}
      {inputMode === 'upload' && (
        <div>
          {uploadLoading && (
            <p style={styles.loadingText}>Processing file...</p>
          )}

          {!uploadedFileName && !uploadLoading && (
            <FileUpload
              onFileSelect={handleFileSelect}
              accept={ACCEPTED_JD_TYPES}
              maxSizeMB={5}
              label="Upload Job Description"
              description="PDF, DOCX, DOC, TXT, RTF"
              disabled={uploadLoading}
            />
          )}

          {uploadedFileName && (
            <div style={styles.fileInfo}>
              <span style={styles.fileName}>{uploadedFileName}</span>
              <button
                style={styles.removeBtn}
                onClick={handleClearFile}
              >
                X Remove
              </button>
            </div>
          )}

          {uploadError && (
            <p style={styles.errorText}>{uploadError}</p>
          )}
        </div>
      )}
    </div>
  );
};

export default JobDescriptionInput;
