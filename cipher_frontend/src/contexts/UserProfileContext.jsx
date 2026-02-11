/**
 * UserProfileContext.jsx
 * C.I.P.H.E.R. v3.0 - User Profile System
 * Per-profile voice settings with localStorage persistence.
 * Pre-seeded profiles: Leslie, Chris, Justin, Guest.
 * N.O.R.M.A. pattern context provider.
 */

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';

const UserProfileContext = createContext(null);
const STORAGE_KEY = 'cipher_user_profiles';
const ACTIVE_KEY = 'cipher_active_profile';

const DEFAULT_PROFILES = [
  {
    id: 'leslie',
    name: 'Leslie',
    avatar: 'L',
    voicePrefs: { ttsVoiceName: '', ttsRate: 1.0, ttsPitch: 1.0 },
    createdAt: new Date().toISOString(),
  },
  {
    id: 'chris',
    name: 'Chris',
    avatar: 'C',
    voicePrefs: { ttsVoiceName: '', ttsRate: 1.0, ttsPitch: 1.0 },
    createdAt: new Date().toISOString(),
  },
  {
    id: 'justin',
    name: 'Justin',
    avatar: 'J',
    voicePrefs: { ttsVoiceName: '', ttsRate: 1.0, ttsPitch: 1.0 },
    createdAt: new Date().toISOString(),
  },
  {
    id: 'guest',
    name: 'Guest',
    avatar: 'G',
    voicePrefs: { ttsVoiceName: '', ttsRate: 1.0, ttsPitch: 1.0 },
    createdAt: new Date().toISOString(),
  },
];

export const UserProfileProvider = ({ children }) => {
  const [profiles, setProfiles] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        // Ensure all default profiles exist (merge missing ones)
        const existingIds = parsed.map(p => p.id);
        const merged = [...parsed];
        DEFAULT_PROFILES.forEach(dp => {
          if (!existingIds.includes(dp.id)) merged.push(dp);
        });
        return merged;
      }
    } catch {
      // Fall through to defaults on parse error
    }
    return DEFAULT_PROFILES;
  });

  const [activeProfileId, setActiveProfileId] = useState(() => {
    try {
      return localStorage.getItem(ACTIVE_KEY) || 'leslie';
    } catch {
      return 'leslie';
    }
  });

  // Persist profiles to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profiles));
    } catch {
      // Silently fail if localStorage is full or unavailable
    }
  }, [profiles]);

  // Persist active profile ID to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(ACTIVE_KEY, activeProfileId);
    } catch {
      // Silently fail
    }
  }, [activeProfileId]);

  const activeProfile = profiles.find(p => p.id === activeProfileId) || profiles[0];

  const setActiveProfile = useCallback((profileId) => {
    setActiveProfileId(profileId);
  }, []);

  const updateProfileVoicePrefs = useCallback((profileId, newPrefs) => {
    setProfiles(prev => prev.map(p =>
      p.id === profileId
        ? { ...p, voicePrefs: { ...p.voicePrefs, ...newPrefs } }
        : p
    ));
  }, []);

  const getActiveVoicePrefs = useCallback(() => {
    return activeProfile?.voicePrefs || { ttsVoiceName: '', ttsRate: 1.0, ttsPitch: 1.0 };
  }, [activeProfile]);

  return (
    <UserProfileContext.Provider value={{
      profiles,
      activeProfile,
      activeProfileId,
      setActiveProfile,
      updateProfileVoicePrefs,
      getActiveVoicePrefs,
    }}>
      {children}
    </UserProfileContext.Provider>
  );
};

export const useUserProfile = () => {
  const context = useContext(UserProfileContext);
  if (!context) throw new Error('useUserProfile must be used within UserProfileProvider');
  return context;
};
