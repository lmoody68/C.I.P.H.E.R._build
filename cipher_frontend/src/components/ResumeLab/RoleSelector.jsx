// C.I.P.H.E.R. v3.0 -- Role Selector Component
// N.O.R.M.A. Pattern: inline CSS-in-JS + companion .css

import React from 'react';
import THEME from '../../utils/theme';
import { useResponsive } from '../../hooks/useResponsive';

const ROLE_GROUPS = [
  {
    label: 'General IT',
    roles: [
      'IT Support Specialist',
      'Help Desk Technician',
      'System Administrator',
    ],
  },
  {
    label: 'Networking',
    roles: [
      'Network Engineer',
      'Network Administrator',
      'Network Architect',
    ],
  },
  {
    label: 'Security',
    roles: [
      'SOC Analyst',
      'Cybersecurity Analyst',
      'Security Engineer',
      'Penetration Tester',
    ],
  },
  {
    label: 'Cloud',
    roles: [
      'Cloud Engineer',
      'Cloud Architect',
      'DevOps Engineer',
      'SRE',
    ],
  },
  {
    label: 'Development',
    roles: [
      'Software Engineer',
      'Full Stack Developer',
      'Backend Developer',
      'Frontend Developer',
    ],
  },
  {
    label: 'Data',
    roles: [
      'Data Engineer',
      'Data Analyst',
      'ML Engineer',
      'Database Administrator',
    ],
  },
  {
    label: 'Management',
    roles: [
      'IT Project Manager',
      'IT Director',
      'Engineering Manager',
    ],
  },
];

const RoleSelector = ({ value, onChange, label = 'Target Role' }) => {
  const { isMobile } = useResponsive();

  // -- Inline Styles (N.O.R.M.A. pattern) --
  const styles = {
    wrapper: {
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
    select: {
      padding: `${THEME.spacing.md} ${THEME.spacing.lg}`,
      background: THEME.colors.bgInput,
      color: THEME.colors.textPrimary,
      border: `1px solid ${THEME.colors.border}`,
      borderRadius: THEME.borderRadius.md,
      fontFamily: THEME.fonts.body,
      fontSize: THEME.fontSizes.base,
      outline: 'none',
      cursor: 'pointer',
      transition: `border-color ${THEME.transitions.fast}`,
      width: isMobile ? '100%' : 'auto',
      minWidth: '260px',
      appearance: 'none',
      WebkitAppearance: 'none',
      MozAppearance: 'none',
      backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%2300d4ff' d='M6 8L1 3h10z'/%3E%3C/svg%3E")`,
      backgroundRepeat: 'no-repeat',
      backgroundPosition: `right ${THEME.spacing.lg} center`,
      paddingRight: '40px',
    },
  };

  return (
    <div style={styles.wrapper} className="role-selector">
      <label style={styles.label}>{label}</label>
      <select
        className="resume-lab__role-input role-selector__select"
        style={styles.select}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="">-- Select a Role --</option>
        {ROLE_GROUPS.map((group) => (
          <optgroup key={group.label} label={group.label}>
            {group.roles.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
    </div>
  );
};

export default RoleSelector;
