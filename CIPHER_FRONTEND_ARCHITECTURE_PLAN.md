# C.I.P.H.E.R. FRONTEND ARCHITECTURE PLAN
## Building an Interactive Web Interface Based on N.O.R.M.A. Design Patterns

**Date:** January 17, 2026  
**Status:** PLAN (No Implementation Yet)  
**Based On:** N.O.R.M.A. project analysis

---

## EXECUTIVE SUMMARY

This plan proposes building a modern web frontend for C.I.P.H.E.R. that mirrors N.O.R.M.A.'s technology stack and design philosophy. The frontend will transform C.I.P.H.E.R.'s current CLI into an interactive, voice-enabled web application while maintaining all backend logic and functionality.

**Key Decision Points for Your Review:**
- Use React (same as N.O.R.M.A.) or alternative framework?
- Include avatar/animated character like N.O.R.M.A.? (Optional enhancement)
- Voice input/output support like N.O.R.M.A.? (TTS + speech recognition)
- Styling approach: CSS-in-JS, Tailwind CSS, or Material-UI?
- Animation and visual effects depth?

---

## PART 1: CURRENT STATE ANALYSIS

### N.O.R.M.A. Technology Stack (Reference Implementation)

#### Backend
- **Framework:** FastAPI (Python 3.11)
- **Server:** Uvicorn
- **Database:** PostgreSQL (via psycopg2)
- **Vector Search:** FAISS (CPU-based)
- **API Documentation:** OpenAPI/Swagger
- **AI/LLM:** OpenAI (GPT-4o-mini)
- **RAG:** LangChain + LangChain-core
- **Security:** Custom API key validation, rate limiting
- **Deployment:** Render.com (cloud-ready)

**Key API Endpoints:**
- `POST /ask` - Q&A with caching (public, rate-limited)
- `GET /flashcards` - Dynamic flashcard generation (public)
- `POST /tts` - Text-to-speech with voice selection (public)
- `POST /openai-chat` - Direct chat (admin-only)
- Multiple medical data APIs: pharmacology, research, public health

#### Frontend
- **Framework:** React 18.2.0
- **Build Tool:** React Scripts (CRA)
- **Node Version:** Managed via .nvmrc
- **Deployment:** Static hosting (build artifacts)
- **Styling:** Inline CSS + CSS-in-JS
- **Animation:** CSS animations + React hooks
- **Components:** Functional components with hooks

**Key Frontend Components:**
```
src/
├── App.jsx (main app container)
├── components/
│   ├── NORMAAvatar.jsx (animated character)
│   ├── WalkingSprite.jsx (entrance animation)
│   ├── VerbalQA.jsx (speech recognition + TTS)
│   ├── Flashcards.jsx (study mode)
│   ├── Whiteboard.jsx (visual learning)
│   ├── PatientAdvocacy.jsx (roleplay scenario)
│   ├── PatientCharting.jsx (documentation practice)
│   ├── ResumeAssistant.jsx (CV builder)
│   └── MouthOverlay.jsx (lip sync animation)
├── hooks/
│   └── useLipSync.js (speech animation sync)
├── utils/
│   └── spellcheck.js (text correction)
└── avatars/ (image assets)
```

**Key Features Observed:**
- Interactive animated avatar with mouth/lip sync
- Voice-based Q&A (speech-to-text + TTS)
- Tab-based navigation (ask, flashcards, etc.)
- Real-time feedback and speaking indicator
- Entrance animation sequence
- Animation state management (walking, speaking, thinking)
- "Click to Enter" gate to enable audio
- History tracking of Q&A interactions
- Pre-fetching of audio assets
- Responsive layout with gradient backgrounds

### C.I.P.H.E.R. Backend Current State

**Backend Framework:** FastAPI (same as N.O.R.M.A. - excellent compatibility!)

**Core Capabilities:**
1. **Resolution Engines** (3 types):
   - Technical Resolution Engine
   - Cybersecurity Resolution Engine
   - Resume Orchestrator

2. **Job Intelligence Module:**
   - Multi-board scraping (Indeed, Dice, ZipRecruiter)
   - Skills gap analysis
   - Market research

3. **LLM Integration:**
   - Multi-provider support (OpenAI, Gemini, Claude, etc.)
   - Local provider option (offline)

4. **Session Management:**
   - SQLite/PostgreSQL persistence
   - Session history tracking

5. **CLI Interface (Current):**
   - Interactive menu system
   - 9 menu options
   - Voice feedback (text-to-speech)
   - Text-based interaction

**Backend Data Models:**
- `ResolutionRequest` - Issue input
- `ResolutionResult` - Analysis output
- `ResolutionSession` - Session tracking
- Job data structures (from scraping)
- Skills gap analysis data

---

## PART 2: PROPOSED FRONTEND ARCHITECTURE

### 2.1 Tech Stack Recommendation

#### Recommended Stack (Mirrors N.O.R.M.A. for Consistency)
```
Frontend:
  - React 18.2.0 (same as N.O.R.M.A.)
  - React Router v6 (for multi-page navigation)
  - Axios (HTTP client)
  - Optional: Tailwind CSS (modern styling)
  - CSS Modules or styled-components (component styling)
  - Zustand or Redux (state management - optional)

Build & Deployment:
  - Create React App or Vite (if upgrading)
  - Node.js 18+ (LTS)
  - npm or yarn
  - Environment variables (.env)
  - Render.com deployment (same as N.O.R.M.A.)

Optional Enhancements:
  - Web Speech API (speech recognition)
  - Web Audio API (audio visualization)
  - Three.js or Babylon.js (3D avatar - advanced)
  - Lottie (animation library)
  - React Query (server state management)
  - Jest + React Testing Library (testing)
```

#### Alternative Considerations
- **Vue 3:** More approachable but different from N.O.R.M.A.
- **Next.js:** Better for SSR/SEO if needed, more complex
- **TypeScript:** Recommended for C.I.P.H.E.R. (not in N.O.R.M.A. frontend, but good for larger project)

### 2.2 Directory Structure

**Proposed C.I.P.H.E.R. Frontend Structure:**

```
cipher_frontend/
├── public/
│   ├── index.html
│   ├── favicon.ico
│   └── manifest.json
│
├── src/
│   ├── index.js (entry point)
│   ├── App.jsx (main container)
│   ├── index.css (global styles)
│   │
│   ├── components/ (reusable UI components)
│   │   ├── Navigation/ (header/sidebar)
│   │   │   ├── Header.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   └── Navigation.module.css
│   │   │
│   │   ├── Dashboard/ (main landing)
│   │   │   ├── Dashboard.jsx
│   │   │   └── Dashboard.module.css
│   │   │
│   │   ├── ResolutionEngine/ (main feature)
│   │   │   ├── ResolutionInterface.jsx (container)
│   │   │   ├── IssueInput.jsx (form)
│   │   │   ├── ResolutionResults.jsx (output display)
│   │   │   ├── ResolutionPath.jsx (step-by-step)
│   │   │   ├── RootCauseAnalysis.jsx (details)
│   │   │   └── ResolutionEngine.module.css
│   │   │
│   │   ├── JobIntelligence/ (job features)
│   │   │   ├── JobSearch.jsx (search interface)
│   │   │   ├── JobResults.jsx (listing)
│   │   │   ├── SkillsGapAnalysis.jsx (main component)
│   │   │   ├── SkillsGapReport.jsx (detailed report)
│   │   │   ├── ResumeUpload.jsx (resume input)
│   │   │   └── JobIntelligence.module.css
│   │   │
│   │   ├── SessionHistory/ (history tracking)
│   │   │   ├── SessionHistory.jsx
│   │   │   ├── SessionDetail.jsx
│   │   │   └── SessionHistory.module.css
│   │   │
│   │   ├── Provider/ (LLM selection)
│   │   │   ├── ProviderSelector.jsx
│   │   │   ├── ProviderStatus.jsx
│   │   │   └── Provider.module.css
│   │   │
│   │   ├── Common/ (shared)
│   │   │   ├── Loading.jsx (spinner)
│   │   │   ├── ErrorBoundary.jsx (error handling)
│   │   │   ├── Modal.jsx (dialogs)
│   │   │   ├── Card.jsx (content container)
│   │   │   ├── Badge.jsx (labels/status)
│   │   │   ├── Button.jsx (button component)
│   │   │   └── Common.module.css
│   │   │
│   │   ├── Voice/ (optional voice features)
│   │   │   ├── SpeechRecognition.jsx
│   │   │   ├── TextToSpeech.jsx
│   │   │   └── Voice.module.css
│   │   │
│   │   └── Avatar/ (optional animated avatar)
│   │       ├── CipherAvatar.jsx (character)
│   │       ├── AvatarMouth.jsx (mouth animation)
│   │       └── Avatar.module.css
│   │
│   ├── pages/ (page-level containers)
│   │   ├── HomePage.jsx
│   │   ├── ResolutionPage.jsx
│   │   ├── JobIntelligencePage.jsx
│   │   ├── SessionHistoryPage.jsx
│   │   ├── SettingsPage.jsx
│   │   ├── NotFoundPage.jsx
│   │   └── pages.css
│   │
│   ├── hooks/ (custom React hooks)
│   │   ├── useApi.js (API calls)
│   │   ├── useSpeech.js (speech synthesis)
│   │   ├── useSessionStorage.js (persistence)
│   │   ├── useLipSync.js (mouth animation - from N.O.R.M.A.)
│   │   └── useResolutionEngine.js (resolution state)
│   │
│   ├── services/ (API communication)
│   │   ├── api.js (base configuration)
│   │   ├── resolutionApi.js (resolution endpoints)
│   │   ├── jobApi.js (job scraping endpoints)
│   │   ├── sessionApi.js (session endpoints)
│   │   └── providerApi.js (provider endpoints)
│   │
│   ├── utils/ (utility functions)
│   │   ├── formatters.js (data formatting)
│   │   ├── validators.js (form validation)
│   │   ├── constants.js (app constants)
│   │   ├── storage.js (localStorage helpers)
│   │   ├── spellcheck.js (from N.O.R.M.A.)
│   │   └── animations.js (animation utilities)
│   │
│   ├── styles/ (global styles)
│   │   ├── variables.css (color, fonts, spacing)
│   │   ├── reset.css (normalize)
│   │   ├── animations.css (keyframes)
│   │   └── responsive.css (media queries)
│   │
│   ├── assets/ (static files)
│   │   ├── images/ (logos, icons)
│   │   ├── icons/ (SVG icons)
│   │   └── avatars/ (character graphics - optional)
│   │
│   ├── context/ (React Context for state - optional)
│   │   ├── AppContext.js
│   │   ├── ResolutionContext.js
│   │   └── SessionContext.js
│   │
│   └── config/ (configuration)
│       └── config.js (API URL, feature flags)
│
├── .env.example (environment template)
├── .env (local development)
├── .gitignore
├── package.json
├── package-lock.json
├── README.md
├── build/ (production build output)
└── public/ (static assets)
```

### 2.3 Component Architecture

#### Main Feature Components

**1. Resolution Engine Interface** (Core Feature)
```jsx
<ResolutionInterface>
  ├── <IssueInput> (form with fields)
  │   ├── Issue type selector
  │   ├── Raw description textarea
  │   ├── Environment context
  │   ├── Evidence/attachments
  │   ├── Urgency level
  │   └── Risk tolerance
  │
  ├── <LoadingIndicator> (while processing)
  │   └── Animated spinner with status
  │
  └── <ResolutionResults> (output display)
      ├── <SummaryCard>
      ├── <RootCauseAnalysisPanel>
      ├── <ResolutionPathsList>
      │   └── <ResolutionPath> (expandable)
      │       └── Steps with decision tree
      ├── <RecommendationsPanel>
      ├── <ExplainabilitySection>
      ├── <EthicalGuardrailsWarnings>
      └── <ExportActions> (PDF, JSON, etc.)
```

**2. Job Intelligence Dashboard** (Secondary Feature)
```jsx
<JobIntelligencePage>
  ├── <JobSearchCard>
  │   ├── Job title input
  │   ├── Location input
  │   ├── Board selector (Indeed, Dice, ZipRecruiter)
  │   └── Search button
  │
  ├── <JobResultsList>
  │   └── <JobCard> (repeating)
  │       ├── Job title & company
  │       ├── Location & salary
  │       ├── Skills tags
  │       └── View full details link
  │
  └── <SkillsGapAnalysisCard>
      ├── Resume upload/paste
      ├── Run analysis button
      │
      └── <SkillsGapReport>
          ├── Coverage percentage chart
          ├── Missing skills table (ranked)
          ├── Transferable skills table
          ├── Salary impact chart
          └── Recommendations list
```

**3. Session History** (Supporting Feature)
```jsx
<SessionHistory>
  ├── Filters/search
  ├── Date range picker
  │
  └── <SessionList>
      └── <SessionCard> (repeating)
          ├── Session ID & timestamp
          ├── Issue type
          ├── Quick summary
          ├── Action buttons (view, delete)
          │
          └── <SessionDetail> (expandable)
              └── Full resolution data
```

### 2.4 Styling Approach

#### Option A: Tailwind CSS (Recommended for N.O.R.M.A. parity)
```
Advantages:
- Utility-first approach (rapid development)
- Consistent design system
- Responsive by default
- Active community
- Works with CRA
- N.O.R.M.A. compatible patterns

Configuration:
- tailwind.config.js
- Custom theme colors (C.I.P.H.E.R. branding)
- Dark mode support
- Custom components
```

#### Option B: CSS Modules (Like N.O.R.M.A.)
```
Advantages:
- Scoped styles (no conflicts)
- Traditional CSS workflow
- Smaller bundle (no CSS framework)
- Easy refactoring
- Matches N.O.R.M.A.'s approach

Structure:
- Component.jsx + Component.module.css
- Global styles in index.css
- Shared variables in styles/variables.css
```

#### Option C: styled-components (Modern JS-in-CSS)
```
Advantages:
- Dynamic styling based on props
- Component encapsulation
- Automatic vendor prefixing
- Good for complex themes

Trade-off:
- Slightly larger bundle size
- Runtime performance consideration
```

#### Design System (Proposed)

**Color Palette:**
```
Primary:
  - C.I.P.H.E.R. Blue: #0066CC
  - Accent: #00D4FF (from N.O.R.M.A.)
  
Semantic:
  - Success: #10B981
  - Warning: #F59E0B
  - Error: #EF4444
  - Info: #3B82F6

Neutral:
  - Dark: #0F172A
  - Light: #F8FAFC
  - Text: #1E293B
```

**Typography:**
```
Headings: Segoe UI, Roboto (system fonts)
Body: -apple-system, BlinkMacSystemFont, sans-serif
Monospace: Menlo, Monaco, Courier New
```

**Spacing Scale:**
```
xs: 4px, sm: 8px, md: 16px, lg: 24px, xl: 32px
```

### 2.5 State Management Strategy

#### Option A: React Hooks + Context API (Simplest)
```
Advantages:
- No external dependencies
- Built into React
- Good for medium complexity
- Learning curve friendly

Structure:
- AppContext (global app state)
- ResolutionContext (resolution state)
- SessionContext (session state)
```

#### Option B: Zustand (Recommended for C.I.P.H.E.R. scale)
```
Advantages:
- Lightweight (~1KB)
- Simple API
- No provider hell
- Excellent TypeScript support
- Perfect for medium apps

Example:
```javascript
// stores/resolutionStore.js
import create from 'zustand';

const useResolutionStore = create((set) => ({
  issues: [],
  loading: false,
  addIssue: (issue) => set((state) => ({ 
    issues: [...state.issues, issue]
  })),
  setLoading: (loading) => set({ loading })
}));
```

#### Option C: Redux Toolkit (If more complex)
```
Advantages:
- Battle-tested
- Time-travel debugging
- Large ecosystem
- Good for large apps

Trade-off:
- More boilerplate
- Steeper learning curve
- May be overkill for C.I.P.H.E.R.
```

---

## PART 3: FEATURE BREAKDOWN

### 3.1 Page Structure (Proposed Navigation)

```
Main Dashboard
├── Home Page (landing with feature overview)
├── Resolution Engine (main feature)
│   ├── New Resolution
│   ├── View Results
│   └── Export Results
├── Job Intelligence (secondary feature)
│   ├── Search Jobs
│   ├── Skills Gap Analysis
│   └── Market Insights
├── Session History (supporting)
│   ├── All Sessions
│   ├── Session Details
│   └── Export History
├── Settings
│   ├── Provider Selection
│   ├── Voice Settings (optional)
│   ├── Theme (light/dark)
│   └── Preferences
└── About/Help
    ├── Documentation
    ├── FAQ
    └── Contact
```

### 3.2 Core Features to Implement

#### Feature 1: Resolution Engine Interface

**UI Requirements:**
1. **Input Form:**
   - Issue type dropdown (Technical, Cybersecurity, General)
   - Raw description textarea (character counter)
   - Environment context (optional JSON editor)
   - Evidence upload (files/images)
   - Urgency selector (radio buttons)
   - Risk tolerance selector (slider)
   - Submit button

2. **Processing State:**
   - Loading spinner with status messages
   - Estimated time remaining
   - Cancelable request option

3. **Results Display:**
   - Summary card (at top)
   - Root cause analysis (expandable panel)
   - Resolution paths (cards with steps)
   - Recommended path highlight
   - Justification explanation
   - Prevention analysis
   - Ethical guardrails warnings
   - Explainability hooks

4. **Actions:**
   - Copy to clipboard
   - Export as PDF/JSON
   - Save to session
   - Share (generate link)
   - Print

**Data Flow:**
```
Input Form → Validation → API Call → Loading State → 
Results Display → User Actions → Session Save
```

#### Feature 2: Job Intelligence

**UI Requirements:**

**2a. Job Search:**
1. Search form
   - Job title input (autocomplete suggestion)
   - Location input
   - Board selector checkboxes (Indeed, Dice, ZipRecruiter)
   - Search radius (optional)
   - Job type filters (Full-time, Part-time, Contract)

2. Results display
   - Grid or list view toggle
   - Sorting options (relevance, salary, date)
   - Filtering sidebar
   - Pagination or infinite scroll

3. Job card
   - Title, company, location
   - Salary range
   - Skills tags (color-coded by category)
   - Quick apply button
   - Save for later
   - View full details modal

**2b. Skills Gap Analysis:**
1. Resume input
   - Text area (paste)
   - File upload (PDF - future enhancement)
   - Sample resume option

2. Analysis trigger
   - Analyze button
   - Progress bar

3. Report display
   - Coverage percentage (circular progress chart)
   - Missing skills table
     * Skill name
     * Market demand count
     * Average salary
     * Priority ranking
   - Transferable skills table
     * Same columns
     * Highlight in green
   - Salary impact chart
   - Recommendations list

4. Export options
   - Download report as PDF
   - Export skills list as CSV
   - Share report (generate link)

#### Feature 3: Session History & Persistence

**UI Requirements:**
1. Session list view
   - Table with columns: Date, Type, Summary, Status
   - Search by text
   - Filter by type
   - Date range picker
   - Sort options

2. Session detail view
   - Full resolution data
   - Timeline of events
   - Copy/export actions
   - Delete session

3. Local storage
   - Session auto-save
   - Offline access
   - Cloud sync (optional future)

#### Feature 4: Provider Selection

**UI Requirements:**
1. Provider card list
   - Provider name & logo
   - Status (configured/not configured)
   - Tier (free/paid)
   - Description

2. Selection UI
   - Radio button select
   - Configuration link
   - Test connection button

3. Status display
   - ✅ Configured
   - ❌ Not configured
   - ⚠️ Configuration error

#### Feature 5: Settings & Preferences (Optional)

**UI Requirements:**
1. Theme selector
   - Light mode
   - Dark mode
   - Auto (system preference)

2. Voice settings (if voice enabled)
   - Enable/disable TTS
   - Voice selection
   - Speed/volume controls
   - Language

3. Preferences
   - Notifications
   - Auto-save
   - Keyboard shortcuts
   - Default privacy level

### 3.3 Optional Enhancements (Like N.O.R.M.A.)

#### Enhancement 1: Voice Features (Recommended)
```
Components:
- SpeechRecognition.jsx (voice input)
- TextToSpeech.jsx (voice output)
- VoiceIndicator.jsx (microphone status)

Features:
- Speech-to-text for issue description
- Text-to-speech for results
- Voice commands (optional)
- Microphone permission handling
- Audio visualization

Implementation:
- Web Speech API (browser native)
- Alternative: OpenAI Whisper API (for accuracy)
```

#### Enhancement 2: Animated Avatar (Advanced - Like N.O.R.M.A.)
```
Components:
- CipherAvatar.jsx (main character)
- AvatarMouth.jsx (lip sync)
- AvatarExpression.jsx (emotion display)

Features:
- Entrance animation
- Mouth/lip sync with speech
- Expression changes (thinking, happy, confused)
- Idle animations

Implementation:
- SVG or Canvas
- CSS animations
- useLipSync hook (from N.O.R.M.A.)
- Framer Motion (animation library)

Note: This is high effort/nice-to-have
```

#### Enhancement 3: Dark Mode
```
Implementation:
- Context API + localStorage
- CSS variables for theme
- Tailwind dark mode support
- Respects system preference
```

#### Enhancement 4: Real-time Notifications
```
Implementation:
- Toast notifications (react-toastify)
- In-app notification center
- Desktop notifications (optional)
```

---

## PART 4: API Integration Strategy

### 4.1 Backend API Endpoints (From C.I.P.H.E.R. Backend)

**Proposed RESTful API (C.I.P.H.E.R. needs to expose):**

#### Resolution Engines
```
POST /api/analyze
  Input: ResolutionRequest
  Output: ResolutionResult
  
GET /api/resolution/:sessionId
  Output: Full resolution data
  
GET /api/sessions
  Output: List of sessions
  
DELETE /api/sessions/:sessionId
  Output: Success/error
```

#### Job Intelligence
```
GET /api/jobs/search
  Params: title, location, board, max_results
  Output: JobList
  
POST /api/skills-gap-analysis
  Input: resume_text, job_list
  Output: SkillsGapResult
  
GET /api/market-insights
  Params: job_title, location
  Output: MarketData
```

#### Providers
```
GET /api/providers
  Output: Available providers + status
  
POST /api/providers/test
  Input: provider_name
  Output: Success/error
  
GET /api/providers/:name/status
  Output: Provider status details
```

### 4.2 Frontend API Service Layer

**Structure:**

```javascript
// services/api.js
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

const client = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
});

// Add request/response interceptors for auth, errors, etc.

export default client;

// services/resolutionApi.js
import client from './api';

export const analyzeIssue = async (request) => {
  const response = await client.post('/api/analyze', request);
  return response.data;
};

export const getSession = async (sessionId) => {
  const response = await client.get(`/api/resolution/${sessionId}`);
  return response.data;
};

// services/jobApi.js
export const searchJobs = async (params) => {
  const response = await client.get('/api/jobs/search', { params });
  return response.data;
};

export const analyzeSkillsGap = async (resumeText, jobs) => {
  const response = await client.post('/api/skills-gap-analysis', {
    resume_text: resumeText,
    job_list: jobs
  });
  return response.data;
};
```

### 4.3 Data Models (Frontend)

```typescript
// For TypeScript (recommended)

interface ResolutionRequest {
  issue_type: string; // 'technical' | 'cybersecurity' | 'general'
  raw_description: string;
  environment_context?: Record<string, any>;
  evidence?: string[];
  urgency_level: string; // 'low' | 'medium' | 'high'
  risk_tolerance: string; // 'low' | 'medium' | 'high'
}

interface ResolutionResult {
  summary: string;
  root_cause_analysis: Record<string, any>;
  resolution_paths: ResolutionPath[];
  recommended_path_id: string;
  justification: Record<string, any>;
  prevention_analysis: Record<string, any>;
}

interface Job {
  title: string;
  company: string;
  location: string;
  salary: SalaryRange;
  skills: string[];
  employment_type: string;
  url: string;
}

interface SkillsGapResult {
  resume_skill_count: number;
  market_skill_count: number;
  user_covered_percentage: number;
  missing_skills: SkillInfo[];
  transferable_skills: SkillInfo[];
}
```

---

## PART 5: DEVELOPMENT ROADMAP

### Phase 1: Foundation (Week 1-2)
```
1. Project Setup
   - Create React app (CRA or Vite)
   - Install dependencies
   - Configure environment
   - Setup git/deployment

2. Basic Structure
   - App.jsx structure
   - Routing (React Router)
   - Layout components (header, sidebar, footer)
   - CSS foundation

3. API Layer
   - Configure axios client
   - Create service layer
   - Mock API responses (for testing)

4. Basic Pages
   - Dashboard page (empty)
   - 404 page
```

### Phase 2: Resolution Engine (Week 2-3)
```
1. Resolution Input Form
   - Issue type selector
   - Description textarea
   - Optional context fields
   - Form validation

2. API Integration
   - Connect to C.I.P.H.E.R. backend
   - Handle loading states
   - Error handling

3. Results Display
   - Summary card
   - Root cause panel
   - Resolution paths
   - Export functionality

4. Session Persistence
   - Save to localStorage
   - Session history page
```

### Phase 3: Job Intelligence (Week 3-4)
```
1. Job Search
   - Search form
   - API integration
   - Results display
   - Job detail modal

2. Skills Gap Analysis
   - Resume input (text)
   - Analysis trigger
   - Report display
   - Export options

3. Market Insights
   - Skill demand charts
   - Salary data visualization
```

### Phase 4: Polish & Enhancement (Week 4+)
```
1. UI/UX Refinement
   - Visual design system
   - Responsive design
   - Dark mode support

2. Optional Features
   - Voice features (speech-to-text, TTS)
   - Avatar animation
   - Real-time notifications

3. Performance
   - Code splitting
   - Lazy loading
   - Caching strategy

4. Testing
   - Unit tests
   - Integration tests
   - E2E tests

5. Deployment
   - Build optimization
   - Render.com setup
   - Environment configuration
   - CI/CD pipeline
```

---

## PART 6: DESIGN DECISIONS & CONSIDERATIONS

### 6.1 Key Design Patterns

#### Pattern 1: Component Composition
- Small, focused components
- Props-based configuration
- Custom hooks for logic reuse
- Context for global state

#### Pattern 2: API Abstraction
- Service layer separates concerns
- Axios interceptors for auth/errors
- Automatic retry logic
- Request/response normalization

#### Pattern 3: Error Handling
- ErrorBoundary component for UI crashes
- Try-catch in API calls
- User-friendly error messages
- Error logging/monitoring

#### Pattern 4: Loading States
- Skeleton screens for faster perceived performance
- Progress indicators
- Cancellable long-running requests
- Optimistic updates where appropriate

### 6.2 Styling Considerations

**Decision Points:**
1. Utility-first (Tailwind) vs Component-first (CSS Modules)?
   - **Recommendation:** Tailwind (faster development, N.O.R.M.A. compatible)

2. Dark mode support?
   - **Recommendation:** Yes (Tailwind has native support)

3. Responsive design approach?
   - **Recommendation:** Mobile-first, Tailwind responsive classes

4. Animation complexity?
   - **Recommendation:** CSS animations for simple, Framer Motion for complex

### 6.3 State Management Decision

**Recommended:** Zustand (best balance of simplicity + power)

**Why not Redux?** C.I.P.H.E.R. complexity doesn't justify Redux overhead.

**Why not Context only?** Zustand is cleaner and avoids provider nesting.

### 6.4 Voice Features Decision

**Recommended:** Include (N.O.R.M.A. has this, adds value)

**Implementation:**
- Web Speech API for browser native support
- Fallback: UI without voice support
- Optional OpenAI Whisper for accuracy

### 6.5 Avatar Features Decision

**Recommended:** Phase 2 enhancement (not required for MVP)

**Considerations:**
- High effort (animation, illustration)
- Nice-to-have (improves UX, not critical)
- Can be added later without breaking changes

---

## PART 7: INFRASTRUCTURE & DEPLOYMENT

### 7.1 Development Environment

```bash
# Node & npm versions
Node: 18.x or 20.x (LTS)
npm: 9.x or 10.x

# Local development
npm install              # Install dependencies
npm start               # Start dev server (port 3000)
npm test                # Run tests
npm build               # Build for production
npm run lint            # Code quality check
```

### 7.2 Environment Configuration

```env
# .env file (development)
REACT_APP_API_URL=http://localhost:8000
REACT_APP_ENV=development
REACT_APP_VERSION=1.0.0

# .env.production (Render.com)
REACT_APP_API_URL=https://cipher-api.onrender.com
REACT_APP_ENV=production
```

### 7.3 Deployment Strategy

**Option 1: Render Static Site (Recommended - like N.O.R.M.A.)**
```
1. Build static frontend: npm run build
2. Deploy build/ folder to Render
3. Configure backend API URL as env variable
4. Enable auto-deployments from git
```

**Option 2: Full Stack Render**
```
1. Single Render service for frontend + backend
2. Frontend serves from /static
3. Backend handles API routes
4. Shared PostgreSQL database
```

**Option 3: Separate Services (Advanced)**
```
1. Frontend: Render/Vercel (static)
2. Backend: Render/Railway (API)
3. Database: Managed PostgreSQL
4. CDN: Optional Cloudflare
```

### 7.4 CI/CD Pipeline (Optional but Recommended)

```yaml
# .github/workflows/deploy.yml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  build-deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
      - run: npm install
      - run: npm test
      - run: npm run build
      - deploy to Render
```

---

## PART 8: SECURITY CONSIDERATIONS

### 8.1 Frontend Security

1. **API Security:**
   - Use HTTPS only
   - API key not stored in frontend
   - CORS properly configured

2. **Data Security:**
   - Don't store sensitive data in localStorage
   - Clear sensitive data on logout
   - Sanitize user input

3. **Code Security:**
   - Keep dependencies updated
   - Use npm audit to check vulnerabilities
   - Implement Content Security Policy (CSP)

### 8.2 Environment Variables

```
DO store in env:
- API URL
- Public keys
- Feature flags

DON'T store in env:
- API keys
- Secrets
- Authentication tokens
```

---

## PART 9: PERFORMANCE OPTIMIZATION

### 9.1 Code Splitting

```javascript
// Dynamic imports for route-based splitting
const ResolutionPage = lazy(() => import('./pages/ResolutionPage'));
const JobIntelligencePage = lazy(() => import('./pages/JobIntelligencePage'));

<Routes>
  <Route path="/resolution" element={<Suspense><ResolutionPage/></Suspense>} />
</Routes>
```

### 9.2 Caching Strategy

```
1. Browser caching (HTTP headers)
2. React Query caching (API responses)
3. localStorage (session data)
4. Service Worker (offline support - advanced)
```

### 9.3 Bundle Optimization

```
- Minify CSS/JS
- Tree-shaking for unused code
- Lazy load images
- Compress assets
```

---

## PART 10: TESTING STRATEGY

### 10.1 Unit Tests

```javascript
// Example with Jest + React Testing Library
import { render, screen } from '@testing-library/react';
import ResolutionForm from './ResolutionForm';

test('renders form fields', () => {
  render(<ResolutionForm />);
  expect(screen.getByLabelText(/issue type/i)).toBeInTheDocument();
});
```

### 10.2 Integration Tests

```javascript
// Test API integration
test('submits form and displays results', async () => {
  render(<ResolutionPage />);
  await userEvent.type(screen.getByRole('textbox'), 'Test issue');
  await userEvent.click(screen.getByRole('button', { name: /submit/i }));
  await waitFor(() => {
    expect(screen.getByText(/results/i)).toBeInTheDocument();
  });
});
```

### 10.3 E2E Tests (Optional)

```javascript
// Example with Cypress
describe('Resolution workflow', () => {
  it('completes full resolution process', () => {
    cy.visit('/');
    cy.contains('Resolution Engine').click();
    cy.get('[data-testid="issue-input"]').type('CPU overheating');
    cy.contains('Analyze').click();
    cy.contains('Root Cause Analysis').should('be.visible');
  });
});
```

---

## PART 11: COMPARISON WITH N.O.R.M.A.

### Similarities
✅ React-based frontend
✅ FastAPI backend
✅ Same deployment target (Render.com)
✅ Voice features (TTS, optional speech-to-text)
✅ Interactive multi-feature UI
✅ Real-time processing
✅ Session management
✅ Component-based architecture

### Differences
| Aspect | N.O.R.M.A. | C.I.P.H.E.R. (Proposed) |
|--------|-----------|------------------------|
| Domain | Medical/Nursing | IT/Technical/Career |
| Avatar | Yes (animated) | Optional (can add later) |
| Tab Navigation | Ask/Flashcards/etc. | Resolution/Jobs/History |
| Voice Integration | Heavy (speech-to-text + TTS) | Optional (TTS + optional speech) |
| Data Source | RAG + Medical APIs | Resolution engines + Job scraping |
| UI Theme | Medical (cyan/blue) | Technical (blue/darker) |
| Animations | Elaborate (walking, lip-sync) | Moderate (loading, transitions) |

---

## PART 12: COST & RESOURCE ESTIMATION

### Development Resources
```
Frontend Developer: 3-4 weeks
Backend Integration: 1 week (minimal - already API-ready)
Design/UX: 1-2 weeks (can be parallel)
QA/Testing: 1 week
Total: 6-8 weeks for production-ready app
```

### Infrastructure Costs (Monthly)
```
Render.com Frontend: $7-20
Render.com Backend: $7-20 (already budgeted for C.I.P.H.E.R.)
Database: Included in backend plan
Total: ~$14-40/month
```

### Dependency Costs
```
React: Free (open source)
Tailwind CSS: Free
Render.com: Freemium
OpenAI API: Usage-based (not frontend cost)
Optional Framer Motion: Free
```

---

## PART 13: RISK MITIGATION

### Risk 1: API Changes
**Mitigation:** Versioned APIs, comprehensive testing, documentation

### Risk 2: Performance Issues
**Mitigation:** Code splitting, caching, monitoring, load testing

### Risk 3: Browser Compatibility
**Mitigation:** Polyfills, testing on multiple browsers, graceful degradation

### Risk 4: Voice API Limitations
**Mitigation:** Make voice optional, fallback to text-only UI

### Risk 5: Deployment Issues
**Mitigation:** Staging environment, rollback strategy, CI/CD

---

## PART 14: RECOMMENDED TECH STACK DECISION MATRIX

| Technology | Recommendation | Rationale |
|------------|---|---|
| **Frontend Framework** | React 18 | Mature, N.O.R.M.A. parity, large ecosystem |
| **Build Tool** | Vite (upgrade from CRA) | Faster builds, better DX, modern tooling |
| **Styling** | Tailwind CSS | Rapid development, consistent, dark mode built-in |
| **State Management** | Zustand | Lightweight, simple API, perfect for this scale |
| **UI Components** | Custom (Headless UI) | Tailored to design, lightweight, flexible |
| **HTTP Client** | Axios | Reliable, interceptors, request cancellation |
| **Testing** | Jest + React Testing Library | Standard, good coverage tools |
| **Routing** | React Router v6 | Modern, declarative, well-documented |
| **Voice** | Web Speech API + OpenAI Whisper | Browser native + high accuracy option |
| **Animations** | Framer Motion (optional) | Smooth, declarative, flexible |
| **Deployment** | Render.com | Same as backend, simple, cost-effective |
| **Monitoring** | Sentry (optional) | Error tracking, performance monitoring |
| **Analytics** | Plausible or Fathom | Privacy-focused, optional user tracking |

---

## SUMMARY OF DECISIONS NEEDED

Before implementation, please decide on:

1. **Use Tailwind CSS or CSS Modules?**
   - Recommendation: Tailwind (faster development)

2. **Include voice features?**
   - Recommendation: Yes (adds significant value)

3. **Include animated avatar?**
   - Recommendation: Phase 2 (nice-to-have, high effort)

4. **Use Zustand or Redux?**
   - Recommendation: Zustand (simpler)

5. **Target for voice recognition (speech-to-text)?**
   - Recommendation: Optional Web Speech API (not required)

6. **Styling theme preference?**
   - Recommendation: Dark mode by default (like N.O.R.M.A.), with light mode option

7. **Animation depth?**
   - Recommendation: Moderate (CSS animations + optional Framer Motion)

8. **How to handle resume parsing in Skills Gap?**
   - Recommendation: Text input MVP, PDF parsing Phase 2

9. **Real-time vs. page-based results?**
   - Recommendation: Page-based with progress indicator (streaming for streaming responses optional)

10. **Mobile-first responsive design?**
    - Recommendation: Yes (critical for modern web apps)

---

## PART 15: J.A.R.V.I.S.-LEVEL UI/UX SUGGESTIONS

### Visual Identity
- Neon-cyan on deep navy theme with subtle scan-line texture.
- Animated title pulse (heartbeat) for "C.I.P.H.E.R." on load.
- Ambient glow rings reacting to user input and system responses.

### Voice and Presence (Optional Enhancements)
- Soft TTS with spatialized reverb, transcript panel synced to speech.
- Contextual tones for errors, success, and advisories.

### Interaction Patterns
- Command palette (Ctrl/Cmd+K) for quick navigation and actions.
- Inline coach tips that fade in when fields are empty or ambiguous.
- Streaming output panels with progress indicators and explainability badges.

### Information Design
- Split-view: input left, live analysis right with tabs (Summary, Root Cause, Paths, Prevention).
- Cards with iconography (network, security, system) and status chips.
- Expandable steps with micro-animations to reflect decision-making.

### Accessibility
- High-contrast mode toggle.
- Full keyboard navigation and ARIA landmarks.
- Prefers-reduced-motion respects system settings.

---

## PART 16: FUNCTIONALITY IMPROVEMENTS

- Global, autonomous spell-check for user inputs with technical dictionary.
- Session autosave and quick recall; pin sessions to favorites.
- Export bundles: PDF (summary), JSON (raw), and sharable links.
- Provider health status with latency and quota indicators.
- Offline cache of recent analyses with diff view between runs.
- Observability panel: throughput, token usage, and model selection rationale.
- Error recovery wizard: capture context and suggest retry with adjusted parameters.

---

## PART 17: FRONTEND HEARTBEAT ANIMATION GUIDELINES

- Pulse letters of "C.I.P.H.E.R." sequentially with soft glow.
- Use CSS keyframes with `text-shadow` for glow and `transform: scale()` for beat.
- Respect `prefers-reduced-motion`; provide static fallback.
- Keep cycles short (120–160ms per letter) to feel responsive, not distracting.

---

## NEXT STEPS

1. **Review this plan** and provide feedback on decisions above
2. **Make tech stack choices** (if differing from recommendations)
3. **Confirm design preferences** (colors, animations, avatar)
4. **Approve development roadmap** (timeline, phases)
5. **Setup C.I.P.H.E.R. backend** to expose required REST endpoints
6. **Create frontend repository** and project structure
7. **Begin Phase 1 implementation** (foundation and setup)

---

## APPENDICES

### A. N.O.R.M.A. Frontend Component Reference

**Core Components to Adapt:**
- `NORMAAvatar.jsx` → `CipherAvatar.jsx` (optional, customized)
- `VerbalQA.jsx` → `ResolutionInterface.jsx` (with modifications)
- `Flashcards.jsx` → Can be adapted for job skills
- `useLipSync.js` → Reusable if avatar added

### B. C.I.P.H.E.R. Backend Endpoint Checklist

**Endpoints needed (must be implemented in backend):**
- [ ] `POST /api/analyze` - Resolution analysis
- [ ] `GET /api/resolution/:sessionId` - Get session
- [ ] `GET /api/sessions` - List sessions
- [ ] `DELETE /api/sessions/:sessionId` - Delete session
- [ ] `GET /api/jobs/search` - Job search
- [ ] `POST /api/skills-gap-analysis` - Skills gap
- [ ] `GET /api/providers` - Provider status
- [ ] `POST /api/providers/test` - Test provider

### C. File Structure Checklist

```
[✓ if completed, - if pending]
- [ ] package.json created
- [ ] Tailwind configured
- [ ] React Router setup
- [ ] Service layer created
- [ ] Global styles
- [ ] Common components
- [ ] Page layouts
- [ ] API integration
- [ ] State management
- [ ] Tests configured
- [ ] Environment setup
- [ ] Deployment configured
```

### D. Helpful Resources

**React & Frameworks:**
- https://react.dev (React docs)
- https://tailwindcss.com (Tailwind CSS)
- https://reactrouter.com (React Router)

**N.O.R.M.A. Reference:**
- Review norma_frontend/src/App.jsx
- Check norma_frontend/src/components/ for patterns
- Reference useLipSync hook for animations

**Testing:**
- https://testing-library.com (React Testing Library)
- https://jestjs.io (Jest)

**Deployment:**
- https://render.com (Render docs)
- https://vitejs.dev (Vite documentation)

---

**Document Status:** PROPOSAL - Ready for Review & Feedback  
**Last Updated:** January 17, 2026  
**Owner:** Design Review  
