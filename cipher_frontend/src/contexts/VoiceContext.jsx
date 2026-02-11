import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { useUserProfile } from './UserProfileContext';

const VoiceContext = createContext(null);

export const VoiceProvider = ({ children }) => {
  const { getActiveVoicePrefs } = useUserProfile();

  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [ttsEnabled, setTtsEnabled] = useState(true);
  const [ttsRate, setTtsRate] = useState(1.0);
  const [ttsPitch, setTtsPitch] = useState(1.0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [availableVoices, setAvailableVoices] = useState([]);

  // Populate available voices on mount and on voiceschanged
  useEffect(() => {
    const loadVoices = () => {
      if ('speechSynthesis' in window) {
        const voices = window.speechSynthesis.getVoices();
        if (voices.length > 0) {
          setAvailableVoices(voices);
        }
      }
    };

    loadVoices();

    if ('speechSynthesis' in window) {
      window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
      return () => {
        window.speechSynthesis.removeEventListener('voiceschanged', loadVoices);
      };
    }
  }, []);

  const toggleVoice = useCallback(() => setVoiceEnabled(prev => !prev), []);
  const toggleTts = useCallback(() => setTtsEnabled(prev => !prev), []);

  const speak = useCallback((text) => {
    if (!ttsEnabled || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();

    // Get active profile's voice preferences
    const profilePrefs = getActiveVoicePrefs();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = profilePrefs.ttsRate ?? ttsRate;
    utterance.pitch = profilePrefs.ttsPitch ?? ttsPitch;
    utterance.lang = 'en-US';

    // Find and apply the profile's preferred voice
    if (profilePrefs.ttsVoiceName) {
      const matchedVoice = availableVoices.find(v => v.name === profilePrefs.ttsVoiceName);
      if (matchedVoice) {
        utterance.voice = matchedVoice;
      }
    }

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  }, [ttsEnabled, ttsRate, ttsPitch, getActiveVoicePrefs, availableVoices]);

  const stopSpeaking = useCallback(() => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setIsSpeaking(false);
  }, []);

  const getAvailableVoices = useCallback(() => {
    return availableVoices;
  }, [availableVoices]);

  return (
    <VoiceContext.Provider value={{
      voiceEnabled, toggleVoice, setVoiceEnabled,
      ttsEnabled, toggleTts, setTtsEnabled,
      ttsRate, setTtsRate, ttsPitch, setTtsPitch,
      isSpeaking, speak, stopSpeaking,
      availableVoices, getAvailableVoices,
    }}>
      {children}
    </VoiceContext.Provider>
  );
};

export const useVoiceContext = () => {
  const context = useContext(VoiceContext);
  if (!context) throw new Error('useVoiceContext must be used within VoiceProvider');
  return context;
};
