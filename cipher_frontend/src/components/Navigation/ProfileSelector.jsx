/**
 * ProfileSelector.jsx
 * C.I.P.H.E.R. v3.0 - Header Profile Avatar Row
 * Shows L, C, J, G circular avatar buttons. Active profile has cyan glow.
 * N.O.R.M.A. pattern: inline CSS-in-JS using THEME.
 */

import React, { useMemo, useState } from 'react';
import { useUserProfile } from '../../contexts/UserProfileContext';
import THEME from '../../utils/theme';
import { useResponsive } from '../../hooks/useResponsive';

const ProfileSelector = () => {
  const { profiles, activeProfileId, setActiveProfile, activeProfile } = useUserProfile();
  const { isMobile } = useResponsive();
  const [hoveredId, setHoveredId] = useState(null);

  const styles = useMemo(() => ({
    container: {
      display: 'flex',
      alignItems: 'center',
      gap: '6px',
    },
    avatarButton: (isActive, isHovered) => ({
      width: '32px',
      height: '32px',
      borderRadius: THEME.borderRadius.round,
      border: `2px solid ${isActive ? THEME.colors.cyan : isHovered ? THEME.colors.borderLight : '#2a2a3f'}`,
      background: isActive ? 'rgba(0, 212, 255, 0.15)' : 'transparent',
      color: isActive ? THEME.colors.cyan : isHovered ? THEME.colors.textSecondary : THEME.colors.textMuted,
      fontFamily: THEME.fonts.heading,
      fontSize: '0.75rem',
      fontWeight: 700,
      letterSpacing: '0.5px',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      transition: THEME.transitions.fast,
      boxShadow: isActive ? `0 0 10px rgba(0, 212, 255, 0.35), 0 0 4px rgba(0, 212, 255, 0.2)` : 'none',
      outline: 'none',
      padding: 0,
      flexShrink: 0,
    }),
    profileName: {
      fontFamily: THEME.fonts.body,
      fontSize: '0.85rem',
      fontWeight: 600,
      color: THEME.colors.cyan,
      marginLeft: '4px',
      whiteSpace: 'nowrap',
      letterSpacing: '0.3px',
    },
  }), []);

  return (
    <div style={styles.container}>
      {profiles.map(profile => (
        <button
          key={profile.id}
          style={styles.avatarButton(
            profile.id === activeProfileId,
            profile.id === hoveredId
          )}
          onClick={() => setActiveProfile(profile.id)}
          onMouseEnter={() => setHoveredId(profile.id)}
          onMouseLeave={() => setHoveredId(null)}
          aria-label={`Switch to ${profile.name} profile`}
          title={profile.name}
          type="button"
        >
          {profile.avatar}
        </button>
      ))}
      {!isMobile && activeProfile && (
        <span style={styles.profileName}>{activeProfile.name}</span>
      )}
    </div>
  );
};

export default ProfileSelector;
