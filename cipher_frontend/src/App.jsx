// C.I.P.H.E.R. v3.0 - Main App Component
// N.O.R.M.A. pattern: inline CSS-in-JS + global.css companion
// Tab-based navigation via activeTab (no React Router)

import React, { useMemo, useCallback } from 'react';

// Context Providers
import { AppProvider, useApp } from './contexts/AppContext';
import { SessionProvider } from './contexts/SessionContext';
import { UserProfileProvider } from './contexts/UserProfileContext';
import { VoiceProvider } from './contexts/VoiceContext';
import { MultiLLMProvider } from './contexts/MultiLLMContext';
import { KnowledgeProvider } from './contexts/KnowledgeContext';

// Common Components
import ErrorBoundary from './components/common/ErrorBoundary';
import { ToastContainer } from './components/common/Toast';

// Navigation
import Header from './components/Navigation/Header';
import Sidebar from './components/Navigation/Sidebar';
import TabBar from './components/Navigation/TabBar';

// Pages — Career Development (Phase 3)
import HomePage from './components/HomePage/HomePage';
import ResolutionEngine from './components/ResolutionEngine/ResolutionEngine';
import JobIntelligence from './components/JobIntelligence/JobIntelligence';
import MockInterview from './components/MockInterview/MockInterview';
import ResumeLab from './components/ResumeLab/ResumeLab';
import SessionHistory from './components/SessionHistory/SessionHistory';
import Settings from './components/Settings/Settings';

// Pages — New Modules (Phase 8)
import OJTAgent from './components/OJTAgent/OJTAgent';
import ConsensusExplorer from './components/ConsensusExplorer/ConsensusExplorer';
import StudyHub from './components/StudyHub/StudyHub';
import ITKnowledge from './components/ITKnowledge/ITKnowledge';
import ProviderDashboard from './components/ProviderDashboard/ProviderDashboard';
import HelpDeskSimulator from './components/HelpDesk/HelpDeskSimulator';

// Floating Assistant
import CipherAssistant from './components/CipherAssistant/CipherAssistant';

// Utils
import { TABS, TAB_CONFIG } from './utils/constants';
import THEME from './utils/theme';
import { useResponsive } from './hooks/useResponsive';

// Global styles
import './styles/global.css';

// ────────────────────────────────────────────
// Entrance Screen
// ────────────────────────────────────────────
const EntranceScreen = ({ onEnter }) => {
  const styles = useMemo(() => ({
    container: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: THEME.colors.bgPrimary,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer',
      zIndex: 9999,
      overflow: 'hidden',
      userSelect: 'none',
    },
    orbOuter: {
      width: '160px',
      height: '160px',
      borderRadius: '50%',
      background: `radial-gradient(circle at 40% 40%, ${THEME.colors.cyanLight}, ${THEME.colors.cyan}, ${THEME.colors.cyanDark}, transparent 70%)`,
      boxShadow: `
        0 0 40px ${THEME.colors.cyanGlow},
        0 0 80px ${THEME.colors.cyanGlow},
        0 0 120px rgba(0, 212, 255, 0.15),
        inset 0 0 40px rgba(0, 212, 255, 0.2)
      `,
      animation: 'orbPulse 3s ease-in-out infinite, orbFloat 6s ease-in-out infinite',
      marginBottom: '48px',
      position: 'relative',
    },
    orbInner: {
      position: 'absolute',
      top: '20%',
      left: '20%',
      width: '60%',
      height: '60%',
      borderRadius: '50%',
      background: `radial-gradient(circle at 35% 35%, rgba(255,255,255,0.4), ${THEME.colors.cyan}, transparent 70%)`,
      filter: 'blur(2px)',
    },
    orbRing: {
      position: 'absolute',
      top: '-15px',
      left: '-15px',
      right: '-15px',
      bottom: '-15px',
      borderRadius: '50%',
      border: `1px solid rgba(0, 212, 255, 0.2)`,
      animation: 'orbRingSpin 8s linear infinite',
    },
    title: {
      fontFamily: THEME.fonts.heading,
      fontSize: 'clamp(2rem, 5vw, 3.5rem)',
      fontWeight: 900,
      letterSpacing: '8px',
      background: `linear-gradient(135deg, ${THEME.colors.cyan} 0%, ${THEME.colors.cyanLight} 30%, ${THEME.colors.textWhite} 50%, ${THEME.colors.cyanLight} 70%, ${THEME.colors.cyan} 100%)`,
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
      backgroundClip: 'text',
      marginBottom: '16px',
      textAlign: 'center',
      animation: 'entranceFadeIn 1.5s ease-out',
    },
    subtitle: {
      fontFamily: THEME.fonts.body,
      fontSize: 'clamp(0.85rem, 2vw, 1.15rem)',
      fontWeight: 400,
      color: THEME.colors.textSecondary,
      textAlign: 'center',
      maxWidth: '600px',
      padding: '0 24px',
      letterSpacing: '1px',
      lineHeight: 1.6,
      marginBottom: '48px',
      animation: 'entranceFadeIn 2s ease-out',
    },
    prompt: {
      fontFamily: THEME.fonts.mono,
      fontSize: '0.85rem',
      color: THEME.colors.textMuted,
      letterSpacing: '2px',
      animation: 'promptPulse 2s ease-in-out infinite',
    },
    // Ambient particles background
    particleField: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      overflow: 'hidden',
      pointerEvents: 'none',
    },
    scanLine: {
      position: 'absolute',
      left: 0,
      right: 0,
      height: '1px',
      background: `linear-gradient(90deg, transparent, ${THEME.colors.cyanGlow}, transparent)`,
      animation: 'scanLine 4s linear infinite',
      opacity: 0.3,
    },
  }), []);

  return (
    <div style={styles.container} onClick={onEnter} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && onEnter()} aria-label="Click to enter C.I.P.H.E.R.">
      {/* Ambient scan line */}
      <div style={styles.particleField}>
        <div style={styles.scanLine} />
      </div>

      {/* Glowing Orb */}
      <div style={styles.orbOuter}>
        <div style={styles.orbInner} />
        <div style={styles.orbRing} />
      </div>

      {/* Title */}
      <h1 style={styles.title}>C.I.P.H.E.R.</h1>

      {/* Subtitle */}
      <p style={styles.subtitle}>
        Cognitive Intelligence Platform for Holistic Education &amp; Resolution
      </p>

      {/* Prompt */}
      <span style={styles.prompt}>[ Click anywhere to begin ]</span>

      {/* Inline keyframes for entrance-only animations */}
      <style>{`
        @keyframes orbPulse {
          0%, 100% {
            transform: scale(1);
            box-shadow:
              0 0 40px rgba(0, 212, 255, 0.3),
              0 0 80px rgba(0, 212, 255, 0.15),
              0 0 120px rgba(0, 212, 255, 0.08);
          }
          50% {
            transform: scale(1.08);
            box-shadow:
              0 0 60px rgba(0, 212, 255, 0.5),
              0 0 100px rgba(0, 212, 255, 0.25),
              0 0 160px rgba(0, 212, 255, 0.12);
          }
        }
        @keyframes orbFloat {
          0%, 100% { transform: translateY(0) scale(1); }
          25% { transform: translateY(-8px) scale(1.04); }
          50% { transform: translateY(0) scale(1.08); }
          75% { transform: translateY(8px) scale(1.04); }
        }
        @keyframes orbRingSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes promptPulse {
          0%, 100% { opacity: 0.4; }
          50% { opacity: 1; }
        }
        @keyframes entranceFadeIn {
          0% { opacity: 0; filter: blur(10px); transform: translateY(20px); }
          100% { opacity: 1; filter: blur(0); transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};

// ────────────────────────────────────────────
// Tab Content Placeholder
// ────────────────────────────────────────────
const TabPlaceholder = ({ tabId }) => {
  const tabConfig = TAB_CONFIG.find((t) => t.id === tabId);
  const label = tabConfig ? tabConfig.label : tabId;
  const description = tabConfig ? tabConfig.description : '';

  const styles = useMemo(() => ({
    container: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '60vh',
      padding: '40px 24px',
      textAlign: 'center',
    },
    icon: {
      width: '80px',
      height: '80px',
      borderRadius: '20px',
      background: `rgba(0, 212, 255, 0.08)`,
      border: `1px solid ${THEME.colors.border}`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: THEME.fonts.heading,
      fontSize: '1.5rem',
      fontWeight: 700,
      color: THEME.colors.cyan,
      marginBottom: '24px',
      boxShadow: THEME.shadows.glow,
    },
    title: {
      fontFamily: THEME.fonts.heading,
      fontSize: '1.5rem',
      fontWeight: 700,
      color: THEME.colors.textPrimary,
      marginBottom: '8px',
      letterSpacing: '2px',
    },
    subtitle: {
      fontFamily: THEME.fonts.body,
      fontSize: '1rem',
      color: THEME.colors.textSecondary,
      marginBottom: '24px',
    },
    badge: {
      fontFamily: THEME.fonts.mono,
      fontSize: '0.75rem',
      color: THEME.colors.textMuted,
      padding: '6px 16px',
      border: `1px solid ${THEME.colors.border}`,
      borderRadius: THEME.borderRadius.pill,
      background: THEME.colors.bgTertiary,
      letterSpacing: '1px',
    },
  }), []);

  return (
    <div style={styles.container}>
      <div style={styles.icon}>
        {tabConfig ? tabConfig.icon : '?'}
      </div>
      <h2 style={styles.title}>Coming Soon: {label}</h2>
      <p style={styles.subtitle}>{description}</p>
      <span style={styles.badge}>MODULE LOADING...</span>
    </div>
  );
};

// ────────────────────────────────────────────
// Main App Content (inside providers)
// ────────────────────────────────────────────
const AppContent = () => {
  const { activeTab, entranceComplete, setEntranceComplete, sidebarOpen } = useApp();
  const { isMobile, isDesktop } = useResponsive();

  const handleEnter = useCallback(() => {
    setEntranceComplete(true);
  }, [setEntranceComplete]);

  // ── Inline styles (N.O.R.M.A. pattern) ──
  const styles = useMemo(() => {
    const sidebarWidth = sidebarOpen && !isMobile ? '260px' : '0px';

    return {
      appWrapper: {
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
        background: THEME.colors.bgPrimary,
      },
      mainArea: {
        display: 'flex',
        flex: 1,
        paddingTop: '60px', // header height
        transition: 'margin-left 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        marginLeft: sidebarWidth,
      },
      content: {
        flex: 1,
        padding: isMobile ? '16px 12px 72px 12px' : '24px 32px 24px 32px', // extra bottom on mobile for TabBar
        minHeight: 'calc(100vh - 60px)',
        width: '100%',
        maxWidth: '1400px',
        margin: '0 auto',
      },
    };
  }, [sidebarOpen, isMobile]);

  // ── Entrance screen ──
  if (!entranceComplete) {
    return <EntranceScreen onEnter={handleEnter} />;
  }

  // ── Render active tab content ──
  const renderTabContent = () => {
    switch (activeTab) {
      case TABS.HOME:
        return <HomePage />;
      case TABS.OJT:
        return <OJTAgent />;
      case TABS.CONSENSUS:
        return <ConsensusExplorer />;
      case TABS.STUDY_HUB:
        return <StudyHub />;
      case TABS.IT_KNOWLEDGE:
        return <ITKnowledge />;
      case TABS.RESOLUTION:
        return <ResolutionEngine />;
      case TABS.JOB_INTEL:
        return <JobIntelligence />;
      case TABS.INTERVIEW:
        return <MockInterview />;
      case TABS.RESUME:
        return <ResumeLab />;
      case TABS.HELP_DESK:
        return <HelpDeskSimulator />;
      case TABS.DASHBOARD:
        return <ProviderDashboard />;
      case TABS.HISTORY:
        return <SessionHistory />;
      case TABS.SETTINGS:
        return <Settings />;
      default:
        return <TabPlaceholder tabId={activeTab} />;
    }
  };

  return (
    <div style={styles.appWrapper}>
      {/* Fixed Header */}
      <Header />

      {/* Sidebar Navigation */}
      <Sidebar />

      {/* Main Content Area */}
      <main style={styles.mainArea}>
        <div style={styles.content}>
          {renderTabContent()}
        </div>
      </main>

      {/* Mobile Bottom Tab Bar */}
      <TabBar />

      {/* Floating C.I.P.H.E.R. Assistant */}
      <CipherAssistant />

      {/* Toast Notifications */}
      <ToastContainer />
    </div>
  );
};

// ────────────────────────────────────────────
// App Root (Provider Hierarchy)
// ────────────────────────────────────────────
const App = () => {
  return (
    <AppProvider>
      <SessionProvider>
        <UserProfileProvider>
          <VoiceProvider>
            <MultiLLMProvider>
              <KnowledgeProvider>
                <ErrorBoundary>
                  <AppContent />
                </ErrorBoundary>
              </KnowledgeProvider>
            </MultiLLMProvider>
          </VoiceProvider>
        </UserProfileProvider>
      </SessionProvider>
    </AppProvider>
  );
};

export default App;
