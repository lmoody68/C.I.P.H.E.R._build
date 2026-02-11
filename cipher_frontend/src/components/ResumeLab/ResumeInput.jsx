// C.I.P.H.E.R. v3.0 -- Resume Input Component
// N.O.R.M.A. Pattern: inline CSS-in-JS + companion .css

import React, { useState, useMemo } from 'react';
import THEME from '../../utils/theme';
import { useResponsive } from '../../hooks/useResponsive';
import { validateResumeText } from '../../utils/validation';
import Button from '../common/Button';
import Card from '../common/Card';
import FileUpload from '../common/FileUpload';
import {
  fileToBase64,
  validateResumeFile,
  getFileExtension,
  ACCEPTED_RESUME_TYPES,
} from '../../utils/fileHelpers';
import { uploadResumeFile } from '../../services/api';
import { showToast } from '../common/Toast';

const INPUT_MODES = [
  { key: 'paste', label: 'Paste Text' },
  { key: 'upload', label: 'Upload File' },
];

const ResumeInput = ({ onAnalyze, loading }) => {
  const { isMobile } = useResponsive();
  const [resumeText, setResumeText] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [inputMode, setInputMode] = useState('paste');
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [uploadLoading, setUploadLoading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const charCount = resumeText.length;
  const validation = useMemo(() => validateResumeText(resumeText), [resumeText]);

  const getCharCountColor = () => {
    if (charCount === 0) return THEME.colors.textMuted;
    if (charCount < 50) return THEME.colors.error;
    if (charCount > 20000) return THEME.colors.error;
    if (charCount > 18000) return THEME.colors.warning;
    return THEME.colors.success;
  };

  const canSubmit = validation.valid && targetRole.trim().length >= 2 && !loading;

  const handleSubmit = () => {
    if (canSubmit) {
      onAnalyze(resumeText, targetRole);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && e.ctrlKey && canSubmit) {
      handleSubmit();
    }
  };

  const handleFileSelect = async (file) => {
    setUploadError('');

    const fileValidation = validateResumeFile(file);
    if (!fileValidation.valid) {
      setUploadError(fileValidation.error);
      return;
    }

    setUploadLoading(true);
    try {
      const base64 = await fileToBase64(file);
      const ext = getFileExtension(file.name);
      const result = await uploadResumeFile(base64, file.name, ext);
      const extractedText = result.extracted_text || result.text || '';
      setResumeText(extractedText);
      setUploadedFileName(file.name);
      showToast(`Resume file "${file.name}" processed successfully!`, 'success');
    } catch (err) {
      setUploadError(err.message || 'Failed to upload file');
      showToast('Failed to process resume file.', 'error');
    } finally {
      setUploadLoading(false);
    }
  };

  const handleClearFile = () => {
    setUploadedFileName('');
    setResumeText('');
    setUploadError('');
  };

  // -- Inline Styles (N.O.R.M.A. pattern) --
  const styles = {
    wrapper: {
      display: 'flex',
      flexDirection: 'column',
      gap: THEME.spacing.xxl,
    },
    toggleRow: {
      display: 'flex',
      gap: THEME.spacing.sm,
      marginBottom: THEME.spacing.sm,
    },
    textareaContainer: {
      position: 'relative',
    },
    textarea: {
      width: '100%',
      minHeight: isMobile ? '250px' : '350px',
      padding: THEME.spacing.lg,
      background: THEME.colors.bgInput,
      color: THEME.colors.textPrimary,
      border: `1px solid ${validation.valid || charCount === 0 ? THEME.colors.border : THEME.colors.error}`,
      borderRadius: THEME.borderRadius.md,
      fontFamily: THEME.fonts.mono,
      fontSize: THEME.fontSizes.sm,
      lineHeight: 1.7,
      resize: 'vertical',
      outline: 'none',
      transition: `border-color ${THEME.transitions.fast}`,
      boxSizing: 'border-box',
    },
    readOnlyTextarea: {
      width: '100%',
      minHeight: isMobile ? '200px' : '280px',
      padding: THEME.spacing.lg,
      background: `rgba(0, 212, 255, 0.03)`,
      color: THEME.colors.textSecondary,
      border: `1px solid ${THEME.colors.border}`,
      borderRadius: THEME.borderRadius.md,
      fontFamily: THEME.fonts.mono,
      fontSize: THEME.fontSizes.sm,
      lineHeight: 1.7,
      resize: 'vertical',
      outline: 'none',
      boxSizing: 'border-box',
      marginTop: THEME.spacing.md,
    },
    charCountRow: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: THEME.spacing.sm,
    },
    charCount: {
      fontFamily: THEME.fonts.mono,
      fontSize: THEME.fontSizes.xs,
      color: getCharCountColor(),
    },
    validationMsg: {
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.xs,
      color: THEME.colors.error,
    },
    roleSection: {
      display: 'flex',
      flexDirection: isMobile ? 'column' : 'row',
      gap: THEME.spacing.lg,
      alignItems: isMobile ? 'stretch' : 'flex-end',
    },
    roleInputGroup: {
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      gap: THEME.spacing.sm,
    },
    label: {
      fontFamily: THEME.fonts.heading,
      fontSize: THEME.fontSizes.sm,
      fontWeight: 700,
      color: THEME.colors.cyan,
      letterSpacing: '1px',
      textTransform: 'uppercase',
    },
    roleInput: {
      padding: `${THEME.spacing.md} ${THEME.spacing.lg}`,
      background: THEME.colors.bgInput,
      color: THEME.colors.textPrimary,
      border: `1px solid ${THEME.colors.border}`,
      borderRadius: THEME.borderRadius.md,
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.base,
      outline: 'none',
      transition: `border-color ${THEME.transitions.fast}`,
    },
    submitRow: {
      display: 'flex',
      flexDirection: isMobile ? 'column' : 'row',
      alignItems: isMobile ? 'stretch' : 'center',
      gap: THEME.spacing.lg,
    },
    tipCard: {
      display: 'flex',
      alignItems: 'flex-start',
      gap: THEME.spacing.md,
      padding: THEME.spacing.lg,
      background: `linear-gradient(135deg, ${THEME.colors.cyanGlow}, transparent)`,
      border: `1px solid ${THEME.colors.border}`,
      borderRadius: THEME.borderRadius.md,
    },
    tipIcon: {
      fontFamily: THEME.fonts.heading,
      fontSize: THEME.fontSizes.lg,
      color: THEME.colors.cyan,
      flexShrink: 0,
    },
    tipText: {
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.sm,
      color: THEME.colors.textSecondary,
      lineHeight: 1.5,
      margin: 0,
    },
    shortcutHint: {
      fontFamily: THEME.fonts.mono,
      fontSize: THEME.fontSizes.xs,
      color: THEME.colors.textMuted,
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
      margin: `${THEME.spacing.sm} 0 0 0`,
    },
    loadingText: {
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.sm,
      color: THEME.colors.cyan,
      margin: 0,
    },
    reviewLabel: {
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.xs,
      color: THEME.colors.textMuted,
      marginTop: THEME.spacing.md,
    },
  };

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
      {/* Input Mode Toggle */}
      <div>
        <label style={styles.label}>Resume Text</label>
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
          <>
            <div style={styles.textareaContainer}>
              <textarea
                className="resume-lab__textarea"
                style={styles.textarea}
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Paste your resume text here..."
                spellCheck={false}
              />
            </div>
            <div style={styles.charCountRow}>
              <span style={styles.charCount}>
                {charCount.toLocaleString()} / 20,000 characters
              </span>
              {charCount > 0 && !validation.valid && (
                <span style={styles.validationMsg}>{validation.error}</span>
              )}
            </div>
          </>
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
                accept={ACCEPTED_RESUME_TYPES}
                maxSizeMB={10}
                label="Upload Resume"
                description="PDF, DOCX, DOC, TXT, RTF -- up to 10MB"
                disabled={uploadLoading}
              />
            )}

            {uploadedFileName && (
              <>
                <div style={styles.fileInfo}>
                  <span style={styles.fileName}>{uploadedFileName}</span>
                  <button
                    style={styles.removeBtn}
                    onClick={handleClearFile}
                  >
                    X Remove
                  </button>
                </div>
                <div style={styles.reviewLabel}>Extracted text (review below):</div>
                <textarea
                  className="resume-lab__textarea"
                  style={styles.readOnlyTextarea}
                  value={resumeText}
                  readOnly
                  spellCheck={false}
                />
                <div style={styles.charCountRow}>
                  <span style={styles.charCount}>
                    {charCount.toLocaleString()} characters extracted
                  </span>
                </div>
              </>
            )}

            {uploadError && (
              <p style={styles.errorText}>{uploadError}</p>
            )}
          </div>
        )}
      </div>

      {/* Target Role Input */}
      <div style={styles.roleSection}>
        <div style={styles.roleInputGroup}>
          <label style={styles.label}>Target Role</label>
          <input
            className="resume-lab__role-input"
            style={styles.roleInput}
            type="text"
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder='e.g., "Network Engineer", "Cloud Architect", "SOC Analyst"'
          />
        </div>
      </div>

      {/* Submit Row */}
      <div style={styles.submitRow}>
        <Button
          onClick={handleSubmit}
          disabled={!canSubmit}
          loading={loading}
          style={{
            padding: '14px 32px',
            fontSize: THEME.fontSizes.lg,
            fontWeight: 700,
            letterSpacing: '1px',
          }}
        >
          Analyze Resume
        </Button>
        <span style={styles.shortcutHint}>Ctrl + Enter to submit</span>
      </div>

      {/* Tip Section */}
      <Card>
        <div style={styles.tipCard}>
          <span style={styles.tipIcon}>[i]</span>
          <div>
            <p style={styles.tipText}>
              <strong style={{ color: THEME.colors.textPrimary }}>Tip:</strong>{' '}
              Paste plain text or upload a file (PDF, DOCX, DOC, TXT, RTF) for
              best results. When pasting, copy from your resume document
              directly -- avoid formatted text or PDF artifacts. When uploading,
              the system will extract text automatically. The analyzer works
              best with 200-5,000 characters of core resume content including
              your experience, skills, and education sections.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default ResumeInput;
