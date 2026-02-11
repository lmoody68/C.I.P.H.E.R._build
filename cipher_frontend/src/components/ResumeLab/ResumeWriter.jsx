// C.I.P.H.E.R. v3.0 -- AI Resume Writer Component
// N.O.R.M.A. Pattern: inline CSS-in-JS + companion .css

import React, { useState, useCallback } from 'react';
import THEME from '../../utils/theme';
import { useResponsive } from '../../hooks/useResponsive';
import RoleSelector from './RoleSelector';
import ResumePreview from './ResumePreview';
import FileUpload from '../common/FileUpload';
import Button from '../common/Button';
import Loading from '../common/Loading';
import Card from '../common/Card';
import Badge from '../common/Badge';
import { rewriteResume } from '../../services/api';
import {
  fileToBase64,
  validateResumeFile,
  ACCEPTED_RESUME_TYPES,
} from '../../utils/fileHelpers';
import { uploadResumeFile } from '../../services/api';
import { showToast } from '../common/Toast';

const WRITER_MODES = [
  { key: 'role_based', label: 'Role-Based', icon: '[R]' },
  { key: 'jd_match', label: 'JD Match', icon: '[JD]' },
  { key: 'analysis', label: 'Analysis Rewrite', icon: '[A]' },
];

const ResumeWriter = () => {
  const { isMobile } = useResponsive();

  // Core state
  const [writerMode, setWriterMode] = useState('role_based');
  const [resumeText, setResumeText] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [generatedResume, setGeneratedResume] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showCompare, setShowCompare] = useState(false);

  // File upload state
  const [resumeUploadLoading, setResumeUploadLoading] = useState(false);
  const [jdUploadLoading, setJdUploadLoading] = useState(false);

  // -- Handlers --

  const handleResumeFileSelect = useCallback(async (file) => {
    const validation = validateResumeFile(file);
    if (!validation.valid) {
      showToast(validation.error, 'warning');
      return;
    }
    setResumeUploadLoading(true);
    try {
      const base64 = await fileToBase64(file);
      const ext = file.name.split('.').pop().toLowerCase();
      const result = await uploadResumeFile(base64, file.name, ext);
      const extracted = result.extracted_text || result.text || '';
      setResumeText(extracted);
      showToast(`Resume "${file.name}" processed.`, 'success');
    } catch (err) {
      showToast(err.message || 'Failed to process resume file.', 'error');
    } finally {
      setResumeUploadLoading(false);
    }
  }, []);

  const handleJdFileSelect = useCallback(async (file) => {
    const validation = validateResumeFile(file);
    if (!validation.valid) {
      showToast(validation.error, 'warning');
      return;
    }
    setJdUploadLoading(true);
    try {
      const base64 = await fileToBase64(file);
      const ext = file.name.split('.').pop().toLowerCase();
      const result = await uploadResumeFile(base64, file.name, ext);
      const extracted = result.extracted_text || result.text || '';
      setJobDescription(extracted);
      showToast(`JD "${file.name}" processed.`, 'success');
    } catch (err) {
      showToast(err.message || 'Failed to process JD file.', 'error');
    } finally {
      setJdUploadLoading(false);
    }
  }, []);

  const handleGenerate = useCallback(async () => {
    // Validate inputs based on mode
    if (!targetRole) {
      showToast('Please select a target role.', 'warning');
      return;
    }

    if (writerMode === 'jd_match') {
      if (!resumeText.trim()) {
        showToast('Please provide your resume text.', 'warning');
        return;
      }
      if (!jobDescription.trim()) {
        showToast('Please provide a job description.', 'warning');
        return;
      }
    }

    if (writerMode === 'analysis' && !resumeText.trim()) {
      showToast('Please provide your resume text.', 'warning');
      return;
    }

    setIsGenerating(true);
    try {
      const data = await rewriteResume(
        resumeText.trim(),
        jobDescription.trim(),
        targetRole,
        writerMode
      );
      setGeneratedResume(data);
      setShowCompare(writerMode === 'jd_match');
      showToast('Resume generated successfully!', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to generate resume.', 'error');
    } finally {
      setIsGenerating(false);
    }
  }, [writerMode, resumeText, jobDescription, targetRole]);

  const handleStartOver = useCallback(() => {
    setGeneratedResume(null);
    setShowCompare(false);
  }, []);

  const handleModeSwitch = useCallback((mode) => {
    setWriterMode(mode);
    setGeneratedResume(null);
    setShowCompare(false);
  }, []);

  // -- Inline Styles (N.O.R.M.A. pattern) --
  const styles = {
    container: {
      display: 'flex',
      flexDirection: 'column',
      gap: THEME.spacing.xxl,
      animation: 'resumeLabFadeIn 0.4s ease-out',
    },
    modeSelector: {
      display: 'flex',
      gap: THEME.spacing.sm,
      flexWrap: 'wrap',
    },
    inputGroup: {
      display: 'flex',
      flexDirection: 'column',
      gap: THEME.spacing.md,
      marginBottom: THEME.spacing.lg,
    },
    label: {
      fontFamily: THEME.fonts.heading,
      fontSize: THEME.fontSizes.sm,
      fontWeight: 700,
      color: THEME.colors.cyan,
      letterSpacing: '1px',
      textTransform: 'uppercase',
    },
    textarea: {
      width: '100%',
      minHeight: isMobile ? '200px' : '260px',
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
    uploadRow: {
      display: 'flex',
      alignItems: 'center',
      gap: THEME.spacing.md,
      marginBottom: THEME.spacing.sm,
    },
    uploadLink: {
      fontFamily: THEME.fonts.heading,
      fontSize: THEME.fontSizes.xs,
      fontWeight: 700,
      letterSpacing: '1px',
      textTransform: 'uppercase',
      color: THEME.colors.cyan,
      background: 'transparent',
      border: `1px solid ${THEME.colors.border}`,
      borderRadius: THEME.borderRadius.sm,
      padding: `${THEME.spacing.xs} ${THEME.spacing.md}`,
      cursor: 'pointer',
      transition: `all ${THEME.transitions.fast}`,
    },
    charCount: {
      fontFamily: THEME.fonts.mono,
      fontSize: THEME.fontSizes.xs,
      color: THEME.colors.textMuted,
      marginTop: THEME.spacing.xs,
    },
    submitRow: {
      display: 'flex',
      flexDirection: isMobile ? 'column' : 'row',
      alignItems: isMobile ? 'stretch' : 'center',
      gap: THEME.spacing.lg,
    },
    startOverBtn: {
      padding: `${THEME.spacing.md} ${THEME.spacing.xxl}`,
      fontFamily: THEME.fonts.heading,
      fontSize: THEME.fontSizes.sm,
      fontWeight: 700,
      letterSpacing: '1px',
      textTransform: 'uppercase',
      background: 'transparent',
      color: THEME.colors.textMuted,
      border: `1px solid ${THEME.colors.border}`,
      borderRadius: THEME.borderRadius.md,
      cursor: 'pointer',
      transition: `all ${THEME.transitions.fast}`,
    },
    modeDescription: {
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.sm,
      color: THEME.colors.textSecondary,
      lineHeight: 1.5,
      margin: 0,
    },
    hiddenInput: {
      display: 'none',
    },
  };

  const getModeButtonStyle = (key) => ({
    padding: `${THEME.spacing.md} ${THEME.spacing.xl}`,
    fontFamily: THEME.fonts.heading,
    fontSize: THEME.fontSizes.xs,
    fontWeight: 700,
    letterSpacing: '1px',
    textTransform: 'uppercase',
    background: writerMode === key
      ? `linear-gradient(135deg, ${THEME.colors.cyanGlow}, transparent)`
      : 'transparent',
    color: writerMode === key ? THEME.colors.cyan : THEME.colors.textMuted,
    border: writerMode === key
      ? `1px solid ${THEME.colors.cyan}`
      : `1px solid ${THEME.colors.border}`,
    borderRadius: THEME.borderRadius.md,
    cursor: 'pointer',
    transition: `all ${THEME.transitions.fast}`,
    boxShadow: writerMode === key ? `0 0 8px ${THEME.colors.cyanGlow}` : 'none',
  });

  // Hidden file inputs (triggered by upload links)
  const resumeFileRef = React.useRef(null);
  const jdFileRef = React.useRef(null);

  const triggerResumeUpload = () => {
    if (resumeFileRef.current) resumeFileRef.current.click();
  };

  const triggerJdUpload = () => {
    if (jdFileRef.current) jdFileRef.current.click();
  };

  const onResumeFileChange = async (e) => {
    if (e.target.files && e.target.files[0]) {
      await handleResumeFileSelect(e.target.files[0]);
    }
    e.target.value = '';
  };

  const onJdFileChange = async (e) => {
    if (e.target.files && e.target.files[0]) {
      await handleJdFileSelect(e.target.files[0]);
    }
    e.target.value = '';
  };

  // -- Mode descriptions --
  const modeDescriptions = {
    role_based: 'Generate a tailored resume template for your target IT role. No existing resume needed -- we build one from scratch.',
    jd_match: 'Provide your current resume and a job description. We rewrite your resume to match the JD keywords and requirements.',
    analysis: 'Provide your current resume. We analyze it for weaknesses and generate an improved version with stronger action verbs and metrics.',
  };

  // -- Determine submit button text --
  const getSubmitLabel = () => {
    switch (writerMode) {
      case 'role_based': return 'Generate Resume';
      case 'jd_match': return 'Rewrite for This Job';
      case 'analysis': return 'Analyze & Rewrite';
      default: return 'Generate';
    }
  };

  // If we have a generated result, show the preview
  if (generatedResume) {
    return (
      <div style={styles.container}>
        <div style={styles.submitRow}>
          <button style={styles.startOverBtn} onClick={handleStartOver}>
            &larr; Start Over
          </button>
          <Badge variant="info" style={{ fontSize: THEME.fontSizes.sm, padding: '6px 16px' }}>
            {WRITER_MODES.find((m) => m.key === writerMode)?.label || writerMode}
          </Badge>
        </div>
        <ResumePreview
          resumeData={generatedResume}
          mode={showCompare ? 'compare' : 'preview'}
          originalText={showCompare ? resumeText : ''}
        />
      </div>
    );
  }

  return (
    <div style={styles.container} className="resume-writer">
      {/* Mode Selector */}
      <div className="resume-writer__mode-selector" style={styles.modeSelector}>
        {WRITER_MODES.map((m) => (
          <button
            key={m.key}
            style={getModeButtonStyle(m.key)}
            onClick={() => handleModeSwitch(m.key)}
            className="resume-lab__tab"
          >
            <span style={{ marginRight: THEME.spacing.sm }}>{m.icon}</span>
            {m.label}
          </button>
        ))}
      </div>

      {/* Mode Description */}
      <Card>
        <p style={styles.modeDescription}>{modeDescriptions[writerMode]}</p>
      </Card>

      {/* Loading State */}
      {isGenerating && (
        <Loading size={48} message="Generating your resume..." />
      )}

      {/* Mode-specific inputs */}
      {!isGenerating && (
        <>
          {/* --- ROLE-BASED MODE --- */}
          {writerMode === 'role_based' && (
            <div className="resume-writer__input-group" style={styles.inputGroup}>
              <RoleSelector
                value={targetRole}
                onChange={setTargetRole}
                label="Select Target IT Role"
              />
            </div>
          )}

          {/* --- JD MATCH MODE --- */}
          {writerMode === 'jd_match' && (
            <>
              {/* Resume Input */}
              <div className="resume-writer__input-group" style={styles.inputGroup}>
                <div style={styles.uploadRow}>
                  <label style={styles.label}>Your Resume</label>
                  <button
                    style={styles.uploadLink}
                    onClick={triggerResumeUpload}
                    disabled={resumeUploadLoading}
                  >
                    {resumeUploadLoading ? 'Processing...' : 'Upload File'}
                  </button>
                  <input
                    ref={resumeFileRef}
                    type="file"
                    accept={ACCEPTED_RESUME_TYPES}
                    onChange={onResumeFileChange}
                    style={styles.hiddenInput}
                  />
                </div>
                <textarea
                  className="resume-lab__textarea"
                  style={styles.textarea}
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                  placeholder="Paste your current resume text here, or use Upload File above..."
                  spellCheck={false}
                />
                <span style={styles.charCount}>
                  {resumeText.length.toLocaleString()} characters
                </span>
              </div>

              {/* Job Description Input */}
              <div className="resume-writer__input-group" style={styles.inputGroup}>
                <div style={styles.uploadRow}>
                  <label style={styles.label}>Job Description</label>
                  <button
                    style={styles.uploadLink}
                    onClick={triggerJdUpload}
                    disabled={jdUploadLoading}
                  >
                    {jdUploadLoading ? 'Processing...' : 'Upload File'}
                  </button>
                  <input
                    ref={jdFileRef}
                    type="file"
                    accept={ACCEPTED_RESUME_TYPES}
                    onChange={onJdFileChange}
                    style={styles.hiddenInput}
                  />
                </div>
                <textarea
                  className="resume-lab__textarea"
                  style={styles.textarea}
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste the job description here, or use Upload File above..."
                  spellCheck={false}
                />
                <span style={styles.charCount}>
                  {jobDescription.length.toLocaleString()} characters
                </span>
              </div>

              {/* Target Role */}
              <div className="resume-writer__input-group" style={styles.inputGroup}>
                <RoleSelector
                  value={targetRole}
                  onChange={setTargetRole}
                  label="Target Role"
                />
              </div>
            </>
          )}

          {/* --- ANALYSIS REWRITE MODE --- */}
          {writerMode === 'analysis' && (
            <>
              {/* Resume Input */}
              <div className="resume-writer__input-group" style={styles.inputGroup}>
                <div style={styles.uploadRow}>
                  <label style={styles.label}>Your Resume</label>
                  <button
                    style={styles.uploadLink}
                    onClick={triggerResumeUpload}
                    disabled={resumeUploadLoading}
                  >
                    {resumeUploadLoading ? 'Processing...' : 'Upload File'}
                  </button>
                  <input
                    ref={resumeFileRef}
                    type="file"
                    accept={ACCEPTED_RESUME_TYPES}
                    onChange={onResumeFileChange}
                    style={styles.hiddenInput}
                  />
                </div>
                <textarea
                  className="resume-lab__textarea"
                  style={styles.textarea}
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                  placeholder="Paste your current resume text here, or use Upload File above..."
                  spellCheck={false}
                />
                <span style={styles.charCount}>
                  {resumeText.length.toLocaleString()} characters
                </span>
              </div>

              {/* Target Role */}
              <div className="resume-writer__input-group" style={styles.inputGroup}>
                <RoleSelector
                  value={targetRole}
                  onChange={setTargetRole}
                  label="Target Role"
                />
              </div>
            </>
          )}

          {/* Submit Row */}
          <div style={styles.submitRow}>
            <Button
              onClick={handleGenerate}
              disabled={!targetRole || isGenerating}
              loading={isGenerating}
              style={{
                padding: '14px 32px',
                fontSize: THEME.fontSizes.lg,
                fontWeight: 700,
                letterSpacing: '1px',
              }}
            >
              {getSubmitLabel()}
            </Button>
          </div>
        </>
      )}
    </div>
  );
};

export default ResumeWriter;
