import { useState, useEffect } from 'react';

export const useResponsive = () => {
  const [windowSize, setWindowSize] = useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 0,
    height: typeof window !== 'undefined' ? window.innerHeight : 0,
  });

  useEffect(() => {
    const handleResize = () => {
      setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const breakpoints = { xs: 320, sm: 576, md: 768, lg: 992, xl: 1200, xxl: 1400 };

  let currentBreakpoint = 'xs';
  if (windowSize.width >= breakpoints.xxl) currentBreakpoint = 'xxl';
  else if (windowSize.width >= breakpoints.xl) currentBreakpoint = 'xl';
  else if (windowSize.width >= breakpoints.lg) currentBreakpoint = 'lg';
  else if (windowSize.width >= breakpoints.md) currentBreakpoint = 'md';
  else if (windowSize.width >= breakpoints.sm) currentBreakpoint = 'sm';

  return {
    width: windowSize.width,
    height: windowSize.height,
    isMobile: windowSize.width < breakpoints.md,
    isSmallMobile: windowSize.width < breakpoints.sm,
    isTablet: windowSize.width >= breakpoints.md && windowSize.width < breakpoints.lg,
    isDesktop: windowSize.width >= breakpoints.lg,
    isLargeScreen: windowSize.width >= breakpoints.xl,
    breakpoint: currentBreakpoint,
    breakpoints,
    isPortrait: windowSize.height > windowSize.width,
    isLandscape: windowSize.width > windowSize.height,
  };
};

export const useResponsiveSpacing = () => {
  const { isMobile, isTablet } = useResponsive();
  if (isMobile) return { padding: '10px', gap: '8px', fontSize: '14px', borderRadius: '4px' };
  if (isTablet) return { padding: '15px', gap: '12px', fontSize: '16px', borderRadius: '6px' };
  return { padding: '20px', gap: '16px', fontSize: '18px', borderRadius: '8px' };
};

export const useResponsiveColumns = (maxColumns = 4) => {
  const { isMobile, isTablet, isDesktop } = useResponsive();
  if (isMobile) return 1;
  if (isTablet) return Math.min(2, maxColumns);
  if (isDesktop) return Math.min(3, maxColumns);
  return maxColumns;
};
