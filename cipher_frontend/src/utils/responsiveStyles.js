// Responsive style helpers for inline CSS-in-JS pattern
import THEME from './theme';

export const getResponsiveValue = (isMobile, isTablet, mobileVal, tabletVal, desktopVal) => {
  if (isMobile) return mobileVal;
  if (isTablet) return tabletVal;
  return desktopVal;
};

export const containerStyle = (isMobile) => ({
  padding: isMobile ? '10px' : '20px',
  maxWidth: '1400px',
  margin: '0 auto',
  width: '100%',
});

export const cardStyle = (isMobile) => ({
  background: THEME.colors.bgCard,
  borderRadius: THEME.borderRadius.md,
  padding: isMobile ? '12px' : '20px',
  border: `1px solid ${THEME.colors.border}`,
  transition: `all ${THEME.transitions.normal}`,
});

export const headingStyle = (isMobile) => ({
  fontFamily: THEME.fonts.heading,
  fontSize: isMobile ? '1.2rem' : '1.5rem',
  color: THEME.colors.cyan,
  marginBottom: THEME.spacing.md,
});

export const inputStyle = () => ({
  width: '100%',
  padding: '10px 14px',
  background: THEME.colors.bgInput,
  border: `1px solid ${THEME.colors.border}`,
  borderRadius: THEME.borderRadius.sm,
  color: THEME.colors.textPrimary,
  fontFamily: THEME.fonts.body,
  fontSize: THEME.fontSizes.base,
  outline: 'none',
  transition: `border-color ${THEME.transitions.fast}`,
});

export const buttonStyle = (variant = 'primary') => {
  const base = {
    padding: '10px 20px',
    borderRadius: THEME.borderRadius.sm,
    fontFamily: THEME.fonts.body,
    fontSize: THEME.fontSizes.base,
    fontWeight: 600,
    cursor: 'pointer',
    border: 'none',
    transition: `all ${THEME.transitions.fast}`,
  };
  if (variant === 'primary') {
    return { ...base, background: THEME.colors.cyan, color: THEME.colors.bgPrimary };
  }
  if (variant === 'secondary') {
    return { ...base, background: 'transparent', color: THEME.colors.cyan, border: `1px solid ${THEME.colors.cyan}` };
  }
  if (variant === 'ghost') {
    return { ...base, background: 'transparent', color: THEME.colors.textSecondary };
  }
  return base;
};
