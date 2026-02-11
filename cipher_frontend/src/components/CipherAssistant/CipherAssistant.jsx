// C.I.P.H.E.R. v3.0 — Floating Conversational Assistant
// Voice + Text Q&A with personalized responses per profile
// N.O.R.M.A. Pattern: inline CSS-in-JS + companion .css

import React, { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import THEME from '../../utils/theme';
import { useUserProfile } from '../../contexts/UserProfileContext';
import { useVoiceContext } from '../../contexts/VoiceContext';
import { useResponsive } from '../../hooks/useResponsive';
import { askCipher } from '../../services/api';
import './CipherAssistant.css';

// ── SVG Icons ─────────────────────────────────────────────────────
const MicIcon = ({ size = 20, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
    <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
    <line x1="12" y1="19" x2="12" y2="23" />
    <line x1="8" y1="23" x2="16" y2="23" />
  </svg>
);

const SendIcon = ({ size = 20, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="22" y1="2" x2="11" y2="13" />
    <polygon points="22 2 15 22 11 13 2 9 22 2" />
  </svg>
);

const SpeakerIcon = ({ size = 18, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
    <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
  </svg>
);

const SpeakerOffIcon = ({ size = 18, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
    <line x1="23" y1="9" x2="17" y2="15" />
    <line x1="17" y1="9" x2="23" y2="15" />
  </svg>
);

const CloseIcon = ({ size = 20, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

const BrainIcon = ({ size = 28, color = '#00d4ff' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2a4 4 0 0 0-4 4c0 .5.1 1 .3 1.4A3.5 3.5 0 0 0 5 11c0 1.3.7 2.4 1.7 3A3.5 3.5 0 0 0 5 17.5 3.5 3.5 0 0 0 8.5 21c.8 0 1.5-.3 2.1-.7.4.4 1 .7 1.4.7s1-.3 1.4-.7c.6.4 1.3.7 2.1.7a3.5 3.5 0 0 0 3.5-3.5A3.5 3.5 0 0 0 17.3 14c1-.6 1.7-1.7 1.7-3a3.5 3.5 0 0 0-3.3-3.5c.2-.5.3-1 .3-1.5a4 4 0 0 0-4-4z" />
    <path d="M12 2v20" />
    <path d="M8 6c1 .5 2 1.5 2 3" />
    <path d="M16 6c-1 .5-2 1.5-2 3" />
  </svg>
);

// ── Typing Indicator ──────────────────────────────────────────────
const TypingIndicator = () => (
  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '8px 0' }}>
    <span className="cipher-typing-dot" />
    <span className="cipher-typing-dot" />
    <span className="cipher-typing-dot" />
  </div>
);

// ── Component ─────────────────────────────────────────────────────
const CipherAssistant = () => {
  const { activeProfile } = useUserProfile();
  const { speak, stopSpeaking, isSpeaking } = useVoiceContext();
  const { isMobile } = useResponsive();

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [voiceResponseEnabled, setVoiceResponseEnabled] = useState(false);
  const [isListening, setIsListening] = useState(false);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const recognitionRef = useRef(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading]);

  // Focus input when panel opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [isOpen]);

  // Cleanup speech recognition on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) recognitionRef.current.abort();
      stopSpeaking();
    };
  }, [stopSpeaking]);

  // Add welcome message when first opened
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      const name = activeProfile?.name || 'there';
      setMessages([{
        id: 'welcome',
        role: 'cipher',
        text: `Hey ${name}! I'm C.I.P.H.E.R., your AI learning assistant. Ask me anything about IT — networking, cybersecurity, cloud, sysadmin, DevOps, or help desk. You can type or use the mic button to speak your question.`,
        timestamp: new Date().toISOString(),
      }]);
    }
  }, [isOpen, messages.length, activeProfile]);

  // ── Speech Recognition ──────────────────────────────────────────
  const startListening = useCallback(() => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) return;

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);
    recognition.onresult = (event) => {
      const current = event.resultIndex;
      const result = event.results[current][0].transcript;
      setInputText(result);

      // Auto-send on final result
      if (event.results[current].isFinal) {
        setTimeout(() => {
          setIsListening(false);
        }, 200);
      }
    };

    recognitionRef.current = recognition;
    recognition.start();
  }, []);

  const stopListeningFn = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  }, []);

  const toggleMic = useCallback(() => {
    if (isListening) {
      stopListeningFn();
    } else {
      startListening();
    }
  }, [isListening, startListening, stopListeningFn]);

  // ── Send Message ────────────────────────────────────────────────
  const sendMessage = useCallback(async () => {
    const question = inputText.trim();
    if (!question || isLoading) return;

    const userMsg = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: question,
      timestamp: new Date().toISOString(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsLoading(true);

    try {
      const profileName = activeProfile?.name || 'Guest';
      const data = await askCipher(question, profileName);

      const cipherMsg = {
        id: `cipher-${Date.now()}`,
        role: 'cipher',
        text: data.answer,
        domain: data.domain,
        timestamp: data.timestamp,
      };

      setMessages(prev => [...prev, cipherMsg]);

      // Auto-speak if voice responses are enabled
      if (voiceResponseEnabled && data.answer) {
        speak(data.answer);
      }
    } catch (err) {
      const errorMsg = {
        id: `error-${Date.now()}`,
        role: 'cipher',
        text: `Sorry ${activeProfile?.name || ''}, I had trouble processing that. Please try again.`,
        timestamp: new Date().toISOString(),
        isError: true,
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  }, [inputText, isLoading, activeProfile, voiceResponseEnabled, speak]);

  // ── Handle Key Press ────────────────────────────────────────────
  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }, [sendMessage]);

  // ── Toggle voice responses ─────────────────────────────────────
  const toggleVoiceResponse = useCallback(() => {
    setVoiceResponseEnabled(prev => {
      if (prev) stopSpeaking(); // Stop any current speech when disabling
      return !prev;
    });
  }, [stopSpeaking]);

  // ── Speak individual message ───────────────────────────────────
  const speakMessage = useCallback((text) => {
    if (isSpeaking) {
      stopSpeaking();
    } else {
      speak(text);
    }
  }, [speak, stopSpeaking, isSpeaking]);

  // ── Styles ──────────────────────────────────────────────────────
  const styles = useMemo(() => ({
    // Floating trigger button
    trigger: {
      position: 'fixed',
      bottom: isMobile ? '80px' : '32px',
      right: isMobile ? '16px' : '32px',
      width: '56px',
      height: '56px',
      borderRadius: '50%',
      background: `radial-gradient(circle at 40% 40%, ${THEME.colors.cyanLight || '#66e5ff'}, ${THEME.colors.cyan}, ${THEME.colors.cyanDark || '#0099cc'})`,
      border: 'none',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9990,
      animation: 'cipherAssistantPulse 3s ease-in-out infinite',
      transition: 'transform 0.2s ease',
    },
    triggerHover: {
      transform: 'scale(1.1)',
    },

    // Backdrop
    backdrop: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0, 0, 0, 0.4)',
      zIndex: 9991,
    },

    // Chat panel
    panel: {
      position: 'fixed',
      bottom: isMobile ? '0' : '32px',
      right: isMobile ? '0' : '32px',
      width: isMobile ? '100%' : '420px',
      height: isMobile ? '100%' : '600px',
      maxHeight: isMobile ? '100vh' : '80vh',
      background: THEME.colors.bgPrimary,
      border: `1px solid ${THEME.colors.border}`,
      borderRadius: isMobile ? '0' : THEME.borderRadius.xl,
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
      zIndex: 9992,
      boxShadow: `0 8px 32px rgba(0, 0, 0, 0.4), 0 0 20px ${THEME.colors.cyanGlow}`,
    },

    // Header
    header: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '14px 16px',
      borderBottom: `1px solid ${THEME.colors.border}`,
      background: THEME.colors.bgSecondary,
      flexShrink: 0,
    },
    headerLeft: {
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
    },
    headerTitle: {
      fontFamily: THEME.fonts.heading,
      fontSize: '0.9rem',
      fontWeight: 700,
      color: THEME.colors.textPrimary,
      letterSpacing: '1px',
    },
    headerProfile: {
      fontFamily: THEME.fonts.mono,
      fontSize: '0.7rem',
      color: THEME.colors.cyan,
      letterSpacing: '0.5px',
    },
    headerControls: {
      display: 'flex',
      alignItems: 'center',
      gap: '6px',
    },
    controlBtn: (active) => ({
      width: '34px',
      height: '34px',
      borderRadius: '50%',
      border: `1px solid ${active ? THEME.colors.cyan : THEME.colors.border}`,
      background: active ? 'rgba(0, 212, 255, 0.12)' : 'transparent',
      color: active ? THEME.colors.cyan : THEME.colors.textMuted,
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      transition: THEME.transitions.fast,
      outline: 'none',
    }),

    // Messages area
    messagesArea: {
      flex: 1,
      overflowY: 'auto',
      padding: '16px',
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
    },

    // Message bubbles
    userBubble: {
      alignSelf: 'flex-end',
      maxWidth: '85%',
      padding: '10px 14px',
      background: `linear-gradient(135deg, rgba(0, 212, 255, 0.15), rgba(0, 212, 255, 0.08))`,
      border: `1px solid rgba(0, 212, 255, 0.25)`,
      borderRadius: '16px 16px 4px 16px',
      fontFamily: THEME.fonts.body,
      fontSize: '0.9rem',
      color: THEME.colors.textPrimary,
      lineHeight: 1.5,
    },
    cipherBubble: (isError) => ({
      alignSelf: 'flex-start',
      maxWidth: '85%',
      padding: '10px 14px',
      background: isError
        ? 'rgba(255, 85, 85, 0.08)'
        : THEME.colors.bgSecondary,
      border: `1px solid ${isError ? 'rgba(255, 85, 85, 0.2)' : THEME.colors.border}`,
      borderRadius: '16px 16px 16px 4px',
      fontFamily: THEME.fonts.body,
      fontSize: '0.9rem',
      color: THEME.colors.textPrimary,
      lineHeight: 1.5,
    }),
    cipherBubbleHeader: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: '6px',
    },
    cipherLabel: {
      fontFamily: THEME.fonts.mono,
      fontSize: '0.7rem',
      color: THEME.colors.cyan,
      fontWeight: 700,
      letterSpacing: '1px',
      textTransform: 'uppercase',
    },
    domainTag: {
      fontFamily: THEME.fonts.mono,
      fontSize: '0.65rem',
      color: THEME.colors.textMuted,
      background: THEME.colors.bgTertiary,
      padding: '2px 8px',
      borderRadius: THEME.borderRadius.pill,
      border: `1px solid ${THEME.colors.border}`,
    },
    speakBtn: {
      background: 'none',
      border: 'none',
      color: THEME.colors.textMuted,
      cursor: 'pointer',
      padding: '4px',
      display: 'flex',
      alignItems: 'center',
      transition: THEME.transitions.fast,
      borderRadius: '50%',
      outline: 'none',
    },
    userLabel: {
      fontFamily: THEME.fonts.mono,
      fontSize: '0.7rem',
      color: THEME.colors.textSecondary,
      marginBottom: '4px',
      textAlign: 'right',
      letterSpacing: '0.5px',
    },

    // Input area
    inputArea: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      padding: '12px 16px',
      borderTop: `1px solid ${THEME.colors.border}`,
      background: THEME.colors.bgSecondary,
      flexShrink: 0,
    },
    textInput: {
      flex: 1,
      padding: '10px 14px',
      fontFamily: THEME.fonts.body,
      fontSize: '0.9rem',
      color: THEME.colors.textPrimary,
      background: THEME.colors.bgPrimary,
      border: `1px solid ${THEME.colors.border}`,
      borderRadius: THEME.borderRadius.md,
      outline: 'none',
      resize: 'none',
      transition: THEME.transitions.fast,
      lineHeight: 1.4,
    },
    actionBtn: (active) => ({
      width: '40px',
      height: '40px',
      borderRadius: '50%',
      border: `1px solid ${active ? THEME.colors.cyan : THEME.colors.border}`,
      background: active
        ? `linear-gradient(135deg, ${THEME.colors.cyan}, ${THEME.colors.cyanDark || '#0099cc'})`
        : THEME.colors.bgTertiary,
      color: active ? THEME.colors.bgPrimary : THEME.colors.textMuted,
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      transition: THEME.transitions.fast,
      outline: 'none',
      flexShrink: 0,
    }),

    // Voice response toggle label
    voiceLabel: {
      fontFamily: THEME.fonts.mono,
      fontSize: '0.65rem',
      color: THEME.colors.textMuted,
      textAlign: 'center',
      padding: '4px 12px',
      background: THEME.colors.bgSecondary,
      borderBottom: `1px solid ${THEME.colors.border}`,
    },
  }), [isMobile]);

  // ── Render ──────────────────────────────────────────────────────
  if (!isOpen) {
    return (
      <button
        style={styles.trigger}
        onClick={() => setIsOpen(true)}
        onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
        onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
        aria-label="Open C.I.P.H.E.R. Assistant"
        title="Ask C.I.P.H.E.R."
        type="button"
      >
        <BrainIcon size={28} color="#0a0a0f" />
      </button>
    );
  }

  return (
    <>
      {/* Backdrop */}
      {isMobile && (
        <div
          className="cipher-assistant-backdrop"
          style={styles.backdrop}
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Chat Panel */}
      <div className="cipher-assistant-panel" style={styles.panel}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.headerLeft}>
            <BrainIcon size={22} color={THEME.colors.cyan} />
            <div>
              <div style={styles.headerTitle}>C.I.P.H.E.R.</div>
              <div style={styles.headerProfile}>
                Speaking with {activeProfile?.name || 'Guest'}
              </div>
            </div>
          </div>
          <div style={styles.headerControls}>
            {/* Voice Response Toggle */}
            <button
              style={styles.controlBtn(voiceResponseEnabled)}
              onClick={toggleVoiceResponse}
              title={voiceResponseEnabled ? 'Voice responses ON — click to disable' : 'Voice responses OFF — click to enable'}
              aria-label={voiceResponseEnabled ? 'Disable voice responses' : 'Enable voice responses'}
              aria-pressed={voiceResponseEnabled}
              type="button"
            >
              {voiceResponseEnabled
                ? <SpeakerIcon size={16} color={THEME.colors.cyan} />
                : <SpeakerOffIcon size={16} />
              }
            </button>
            {/* Close */}
            <button
              style={styles.controlBtn(false)}
              onClick={() => { setIsOpen(false); stopSpeaking(); }}
              title="Close assistant"
              aria-label="Close assistant"
              type="button"
            >
              <CloseIcon size={16} />
            </button>
          </div>
        </div>

        {/* Voice response status bar */}
        {voiceResponseEnabled && (
          <div style={styles.voiceLabel}>
            VOICE RESPONSES ENABLED — C.I.P.H.E.R. will speak answers aloud
          </div>
        )}

        {/* Messages */}
        <div className="cipher-assistant-messages" style={styles.messagesArea}>
          {messages.map((msg) => (
            <div key={msg.id} className="cipher-assistant-msg">
              {msg.role === 'user' ? (
                <div>
                  <div style={styles.userLabel}>{activeProfile?.name || 'You'}</div>
                  <div style={styles.userBubble}>{msg.text}</div>
                </div>
              ) : (
                <div style={styles.cipherBubble(msg.isError)}>
                  <div style={styles.cipherBubbleHeader}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={styles.cipherLabel}>C.I.P.H.E.R.</span>
                      {msg.domain && msg.domain !== 'general' && (
                        <span style={styles.domainTag}>{msg.domain}</span>
                      )}
                    </div>
                    {!msg.isError && (
                      <button
                        style={styles.speakBtn}
                        onClick={() => speakMessage(msg.text)}
                        title="Read aloud"
                        aria-label="Read this message aloud"
                        type="button"
                        className={isSpeaking ? 'cipher-speaker-active' : ''}
                      >
                        <SpeakerIcon size={14} color={THEME.colors.textMuted} />
                      </button>
                    )}
                  </div>
                  {msg.text}
                </div>
              )}
            </div>
          ))}

          {/* Typing indicator */}
          {isLoading && (
            <div style={styles.cipherBubble(false)}>
              <span style={styles.cipherLabel}>C.I.P.H.E.R.</span>
              <TypingIndicator />
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div style={styles.inputArea}>
          {/* Mic Button */}
          <button
            className={isListening ? 'cipher-assistant-mic-active' : ''}
            style={styles.actionBtn(isListening)}
            onClick={toggleMic}
            title={isListening ? 'Stop listening' : 'Speak your question'}
            aria-label={isListening ? 'Stop voice input' : 'Start voice input'}
            type="button"
          >
            <MicIcon size={18} color={isListening ? '#0a0a0f' : 'currentColor'} />
          </button>

          {/* Text Input */}
          <input
            ref={inputRef}
            className="cipher-assistant-input"
            style={styles.textInput}
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={isListening ? 'Listening...' : `Ask C.I.P.H.E.R. anything...`}
            disabled={isLoading}
            aria-label="Type your question"
          />

          {/* Send Button */}
          <button
            style={styles.actionBtn(inputText.trim().length > 0)}
            onClick={sendMessage}
            disabled={!inputText.trim() || isLoading}
            title="Send message"
            aria-label="Send message"
            type="button"
          >
            <SendIcon size={18} color={inputText.trim() ? '#0a0a0f' : 'currentColor'} />
          </button>
        </div>
      </div>
    </>
  );
};

export default CipherAssistant;
