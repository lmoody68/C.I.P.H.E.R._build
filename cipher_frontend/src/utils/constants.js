// C.I.P.H.E.R. v3.0 — Constants

export const TABS = {
  HOME: 'home',
  RESOLUTION: 'resolution',
  JOB_INTEL: 'job-intelligence',
  INTERVIEW: 'mock-interview',
  RESUME: 'resume-lab',
  OJT: 'ojt-agent',
  CONSENSUS: 'consensus-explorer',
  STUDY_HUB: 'study-hub',
  IT_KNOWLEDGE: 'it-knowledge',
  HELP_DESK: 'help-desk',
  DASHBOARD: 'provider-dashboard',
  HISTORY: 'session-history',
  SETTINGS: 'settings',
};

export const TAB_CONFIG = [
  { id: TABS.HOME, label: 'Home', icon: 'H', description: 'Dashboard & Overview' },
  { id: TABS.OJT, label: 'OJT Agent', icon: 'Q', description: 'Ask Any IT Question' },
  { id: TABS.CONSENSUS, label: 'Multi-LLM', icon: 'M', description: 'Consensus Explorer' },
  { id: TABS.STUDY_HUB, label: 'Study Hub', icon: 'J', description: 'Jupyter Notebook Study' },
  { id: TABS.IT_KNOWLEDGE, label: 'IT Knowledge', icon: 'K', description: 'Encyclopedia & Cert Prep' },
  { id: TABS.RESOLUTION, label: 'Resolution', icon: 'R', description: 'Issue Resolution Engine' },
  { id: TABS.JOB_INTEL, label: 'Job Intel', icon: 'J', description: 'Job Search & Skills Gap' },
  { id: TABS.INTERVIEW, label: 'Interview', icon: 'I', description: 'Mock Interview Simulator' },
  { id: TABS.RESUME, label: 'Resume Lab', icon: 'L', description: 'Resume Analysis & Builder' },
  { id: TABS.HELP_DESK, label: 'Help Desk', icon: 'D', description: 'Help Desk Simulator' },
  { id: TABS.DASHBOARD, label: 'Dashboard', icon: 'P', description: 'Provider Status & Costs' },
  { id: TABS.HISTORY, label: 'History', icon: 'S', description: 'Session History' },
  { id: TABS.SETTINGS, label: 'Settings', icon: 'G', description: 'Configuration' },
];

export const IT_DOMAINS = [
  'Networking', 'Cybersecurity', 'Help Desk', 'Data Analytics',
  'AI / Machine Learning', 'Cloud Computing', 'System Administration',
  'DevOps', 'Programming', 'Databases', 'Web Development',
];

export const EXPERIENCE_LEVELS = [
  { id: 'beginner', label: 'Beginner (ELI5)', description: 'Simple, no jargon' },
  { id: 'intermediate', label: 'Intermediate', description: 'Some technical detail' },
  { id: 'expert', label: 'Expert', description: 'Full technical depth' },
];

export const ISSUE_TYPES = [
  { id: 'technical', label: 'Technical', description: 'Hardware, software, OS, networking' },
  { id: 'cybersecurity', label: 'Cybersecurity', description: 'Security incidents, vulnerabilities' },
];

export const INTERVIEW_DOMAINS = [
  'Software Engineering', 'DevOps Engineering', 'Cloud Architecture',
  'Cybersecurity', 'Data Engineering', 'Network Engineering',
  'Help Desk / IT Support', 'System Administration', 'Project Management',
];

export const URGENCY_LEVELS = [
  { id: 'low', label: 'Low', color: '#00ff88' },
  { id: 'medium', label: 'Medium', color: '#ffaa00' },
  { id: 'high', label: 'High', color: '#ff6644' },
  { id: 'critical', label: 'Critical', color: '#ff4444' },
];

export default { TABS, TAB_CONFIG, IT_DOMAINS, EXPERIENCE_LEVELS, ISSUE_TYPES, INTERVIEW_DOMAINS, URGENCY_LEVELS };
