# C.I.P.H.E.R. v3.0 — Master Build Plan

**Date:** February 9, 2026
**Author:** Les (with Claude AI architecture assistance)
**Project Root:** C:\Users\lesli\Documents\C.I.P.H.E.R._build\
**Frontend Target:** C:\Users\lesli\Documents\C.I.P.H.E.R._build\cipher_frontend\
**Backend Reference:** C:\Users\lesli\Documents\C.I.P.H.E.R._build\server\app.py
**N.O.R.M.A. Reference:** C:\Users\lesli\Documents\N.O.R.M.A._backend\norma_frontend\
**Session Notes:** C:\Users\lesli\Documents\C.I.P.H.E.R._build\CIPHER_v2_Demo\cipher_sessions_notes.py

---

## Vision Statement

C.I.P.H.E.R. v3.0 is an **AI-Powered IT Learning Ecosystem and On-the-Job Training Agent**. It answers ANY IT question — from TCP/IP to neural networks to help desk troubleshooting — pulling consensus-based answers from 10+ AI models and live web sources. It is your digital senior engineer, personal professor, and study companion in one platform.

---

## Design Decisions (Matching N.O.R.M.A.)

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Framework | React 18.2.0 + CRA (react-scripts 5.0.1) | Matches N.O.R.M.A. |
| Styling | Inline CSS-in-JS + companion .css files | N.O.R.M.A. hybrid pattern |
| HTTP Client | Direct fetch() — NO axios | N.O.R.M.A. pattern |
| State Mgmt | React Context API + local useState — No Redux/Zustand | N.O.R.M.A. pattern |
| Navigation | Tab-based via activeTab — NO React Router | N.O.R.M.A. pattern |
| Dependencies | Minimal: react, react-dom, react-scripts, jszip, prismjs | Keep lean |
| Theme | Dark (navy #0a0a0f, cyan #00d4ff accents) | N.O.R.M.A. aesthetic |
| Backend | FastAPI + Python | Matches existing backend |
| Deployment | Render.com | Matches N.O.R.M.A. production |

---

## 9 Core Modules

1. **Career Development** (Existing) — Resume Lab, Mock Interview, Skills Gap, Job Intelligence, Resolution Engine
2. **OJT AI Agent** (NEW) — Answer any IT question with real-world context and step-by-step walkthroughs
3. **Multi-LLM Professor Engine** (NEW) — Query 10+ AI models, build consensus, identify dissent, verify sources
4. **Web Intelligence Layer** (NEW) — Real-time web search, IT doc scraping, CVE/NVD, RFC lookup, StackOverflow
5. **Jupyter Notebook Study Hub** (NEW - CRITICAL) — Upload .ipynb, get explanations, flashcards, practice problems, debug help
6. **IT Knowledge Encyclopedia** (NEW) — Any IT concept at beginner/intermediate/expert levels, cert prep
7. **Help Desk Simulator** (NEW) — Ticket triage, documentation writing, escalation training, ITIL workflows
8. **Provider Dashboard** (NEW) — Live LLM status, cost tracker, usage analytics, query history
9. **Session History & Settings** (Enhanced) — Full history, voice, provider config, display, API key management

---

## PRE-STEP: Update Session Notes

Before building:
1. Update `cipher_sessions_notes.py` with this v3 plan and subagent strategy
2. Save this plan as `CIPHER_v3_MASTER_BUILD_PLAN.md` in the project root
3. Create the build checkpoint tracker (see Resume System below)

---

## RESUME SYSTEM — Never Lose Progress

A JSON checkpoint file at `C:\Users\lesli\Documents\C.I.P.H.E.R._build\BUILD_CHECKPOINT.json` tracks every phase, agent, and file. Any new Claude session reads this file FIRST and resumes from the exact point where work stopped.

**Checkpoint File Structure:**
```json
{
  "project": "C.I.P.H.E.R. v3.0",
  "last_updated": "2026-02-09T12:00:00Z",
  "current_phase": 0,
  "current_agent": "B0-A",
  "overall_progress": "0/185 files",
  "phases": {
    "pre": { "status": "pending", "notes": "" },
    "0": {
      "status": "pending",
      "agents": {
        "B0-A": { "status": "pending", "files_completed": [], "files_remaining": ["server/app.py"] },
        "B0-B": { "status": "pending", "files_completed": [], "files_remaining": ["server/docs/api_spec.md"] }
      }
    },
    "1": {
      "status": "pending",
      "agents": {
        "A1": { "status": "pending", "files_completed": [], "files_remaining": ["package.json", "public/index.html", "public/manifest.json", "src/index.js", "src/config/config.js", ".env", ".gitignore"] },
        "A2": { "status": "pending", "files_completed": [], "files_remaining": ["src/styles/global.css", "src/styles/responsive.css", "src/styles/animations.css", "src/utils/theme.js"] },
        "A3": { "status": "pending", "files_completed": [], "files_remaining": ["src/hooks/useResponsive.js", "src/hooks/useVoice.js", "src/hooks/useLipSync.js", "src/utils/responsiveStyles.js"] },
        "A4": { "status": "pending", "files_completed": [], "files_remaining": ["src/contexts/AppContext.jsx", "src/contexts/SessionContext.jsx", "src/contexts/VoiceContext.jsx", "src/contexts/MultiLLMContext.jsx"] },
        "A5": { "status": "pending", "files_completed": [], "files_remaining": ["Loading.jsx", "ErrorBoundary.jsx", "Modal.jsx", "Card.jsx", "Badge.jsx", "Button.jsx", "ProgressBar.jsx", "Toast.jsx", "ConfidenceBar.jsx", "SourceCitation.jsx", "CodeBlock.jsx"] },
        "A6": { "status": "pending", "files_completed": [], "files_remaining": ["src/services/api.js", "src/services/multiLLMService.js", "src/utils/errorHandler.js"] },
        "A7": { "status": "pending", "files_completed": [], "files_remaining": ["src/utils/validation.js", "src/utils/constants.js", "src/utils/formatters.js"] }
      }
    },
    "2": { "status": "pending", "agents": { "B1": { "status": "pending", "files_completed": [], "files_remaining": [] }, "B2": { "status": "pending", "files_completed": [], "files_remaining": [] } } },
    "3": { "status": "pending", "agents": { "C1": { "status": "pending" }, "C2": { "status": "pending" }, "C3": { "status": "pending" }, "C4": { "status": "pending" }, "C5": { "status": "pending" } } },
    "4": { "status": "pending", "agents": { "D1": { "status": "pending" }, "D2": { "status": "pending" } } },
    "5": { "status": "pending", "agents": { "E1": { "status": "pending" }, "E2": { "status": "pending" }, "E3": { "status": "pending" } } },
    "6": { "status": "pending", "agents": { "F1": { "status": "pending" }, "F2": { "status": "pending" } } },
    "7": { "status": "pending", "agents": { "G1": { "status": "pending" }, "G2": { "status": "pending" } } },
    "8": { "status": "pending", "agents": { "H1": { "status": "pending" }, "H2": { "status": "pending" }, "H3": { "status": "pending" }, "H4": { "status": "pending" }, "H5": { "status": "pending" }, "H6": { "status": "pending" } } },
    "9": { "status": "pending", "agents": { "I1": { "status": "pending" }, "I2": { "status": "pending" }, "I3": { "status": "pending" } } }
  },
  "errors": [],
  "session_log": []
}
```

**Resume Protocol (for any new Claude session):**
1. READ `BUILD_CHECKPOINT.json` first — this tells you exactly where the build stands
2. READ this plan file (`fluffy-crafting-lake.md` or `CIPHER_v3_MASTER_BUILD_PLAN.md`) for full context
3. READ `cipher_sessions_notes.py` for project history
4. Find `current_phase` and `current_agent` — resume from there
5. After completing each agent, UPDATE the checkpoint: move files from `files_remaining` to `files_completed`, set agent status to `"complete"`, advance `current_agent`/`current_phase`
6. After completing each phase, set phase status to `"complete"` and advance `current_phase`
7. Log any errors in the `errors` array with timestamp and description
8. Append session start/end to `session_log` array

**How to use:** Start any new session with "continue building C.I.P.H.E.R." or "/resume" and Claude will:
- Read the checkpoint file
- Report current progress (e.g., "Phase 1 complete, Phase 2 agent B1 in progress — 42/185 files done")
- Continue building from exactly where it stopped

---

## SUBAGENT STRATEGY — 30 Agents Across 9 Phases

### Phase 0: Backend Foundation (2 agents, sequential)

**Agent B0-A — Backend API + CORS Setup**
- Modifies: `server/app.py`
- Adds CORS middleware + career endpoints:
  - POST /interview/start, /interview/answer, GET /interview/{session_id}/grade
  - POST /resume/analyze, POST /skills-gap/analyze
  - GET /llm/providers, POST /llm/query
  - GET /sessions/history

**Agent B0-B — API Contract Documentation**
- Creates: `server/docs/api_spec.md`
- Documents all endpoint request/response schemas
- Error response format standardization

---

### Phase 1: Foundation (7 agents, ALL parallel)

**Agent A1 — Project Scaffolding** (7 files)
- `package.json` (with prismjs), `public/index.html`, `public/manifest.json`
- `src/index.js`, `src/config/config.js`, `.env`, `.gitignore`

**Agent A2 — Theme & Styles** (4 files)
- `src/styles/global.css`, `src/styles/responsive.css`, `src/styles/animations.css`
- `src/utils/theme.js` — THEME constant with colors, fonts, spacing, shadows

**Agent A3 — Custom Hooks** (4 files)
- `src/hooks/useResponsive.js`, `src/hooks/useVoice.js`, `src/hooks/useLipSync.js`
- `src/utils/responsiveStyles.js`

**Agent A4 — Context Providers** (4 files)
- `src/contexts/AppContext.jsx` — activeTab, darkMode, globalLoading, sidebar
- `src/contexts/SessionContext.jsx` — session history, localStorage
- `src/contexts/VoiceContext.jsx` — voice/TTS settings
- `src/contexts/MultiLLMContext.jsx` — provider state, consensus settings, cost tracking (NEW)

**Agent A5 — Common UI Components** (11 files)
- Loading.jsx, ErrorBoundary.jsx, Modal.jsx, Card.jsx, Badge.jsx, Button.jsx, ProgressBar.jsx
- **Toast.jsx** — notification system (NEW)
- **ConfidenceBar.jsx** — consensus percentage visual (NEW)
- **SourceCitation.jsx** — academic source display with link (NEW)
- **CodeBlock.jsx** — syntax-highlighted code display via prismjs (NEW)

**Agent A6 — API Services Layer** (3 files) (NEW)
- `src/services/api.js` — centralized fetch client with error handling
- `src/services/multiLLMService.js` — consensus query methods
- `src/utils/errorHandler.js` — unified error handling

**Agent A7 — Utilities** (3 files) (NEW)
- `src/utils/validation.js` — form validation helpers
- `src/utils/constants.js` — magic strings, domain types, urgency levels, IT categories
- `src/utils/formatters.js` — date, token count, cost formatters

---

### Phase 2: App Shell & Navigation (2 agents, parallel, depends on Phase 1)

**Agent B1 — App Shell & Navigation** (5 files)
- `src/App.jsx` — entrance screen + 9-module tab rendering
- `src/components/Navigation/Header.jsx`, `Sidebar.jsx`, `TabBar.jsx`, `Navigation.css`

**Agent B2 — Home Page** (3 files)
- `src/components/HomePage/HomePage.jsx` — hero + 9-module feature grid
- `src/components/HomePage/FeatureCard.jsx`, `HomePage.css`

---

### Phase 3: Career Development Features (5 agents, ALL parallel, depends on Phase 1+2)

**Agent C1 — Resolution Engine** (6 files)
- ResolutionEngine.jsx, IssueInputForm.jsx, ResolutionResults.jsx, ResolutionPath.jsx, RootCausePanel.jsx, ResolutionEngine.css

**Agent C2 — Job Intelligence** (6 files)
- JobIntelligence.jsx, JobSearchForm.jsx, JobResultsList.jsx, JobCard.jsx, SkillsGapAnalysis.jsx, JobIntelligence.css

**Agent C3 — Mock Interview** (5 files)
- MockInterview.jsx, DomainSelector.jsx, InterviewSession.jsx, GradeResults.jsx, MockInterview.css

**Agent C4 — Resume Lab** (5 files)
- ResumeLab.jsx, ResumeInput.jsx, ResumeResults.jsx, BulletRewriter.jsx, ResumeLab.css

**Agent C5 — Session History & Settings** (5 files)
- SessionHistory.jsx, SessionCard.jsx, Settings.jsx, ProviderStatus.jsx, Settings.css

---

### Phase 4: Voice & Initial Assembly (2 agents, parallel, depends on Phase 1-3)

**Agent D1 — Voice Components** (3 files)
- VoiceInput.jsx, TTSOutput.jsx, VoiceIndicator.jsx

**Agent D2 — Initial App Assembly** (2 files)
- src/App.jsx — wiring career modules (Phases 3-4)
- src/index.js — wrap with Phase 1 context providers

---

### Phase 5: Multi-LLM Backend Infrastructure (3 agents, ALL parallel) (NEW)

**Agent E1 — LLM Provider Integrations** (15 files)
- `server/integrations/llm_providers/` — base_provider.py + 11 provider files (OpenAI, Anthropic, Google, DeepSeek, Mistral, Cohere, Perplexity, Together, Groq, HuggingFace, Wolfram) + rate_limiter.py + provider_config.json

**Agent E2 — Multi-LLM Orchestrator** (8 files)
- `server/orchestration/` — multi_llm_professor.py, provider_router.py, consensus_builder.py, response_synthesizer.py, cost_optimizer.py, specializations.py, verification_engine.py

**Agent E3 — Web Intelligence + Academic Sources** (8 files)
- `server/integrations/web/` — web_scraper.py, serp_search.py, it_doc_scraper.py, cve_lookup.py
- `server/integrations/academic/` — arxiv_search.py, semantic_scholar.py, source_verifier.py

---

### Phase 6: OJT AI Agent Backend (2 agents, parallel, depends on Phase 5) (NEW)

**Agent F1 — OJT Agent Core** (8 files)
- `server/agents/ojt_agent/` — ojt_orchestrator.py, concept_teacher.py, scenario_generator.py, helpdesk_simulator.py, knowledge_router.py, skill_assessor.py, learning_path.py

**IT Domains Covered:** Networking, Cybersecurity, Help Desk, Data Analytics, AI/ML, Cloud, SysAdmin, DevOps, Programming, Databases

**Agent F2 — OJT Routes** (1 file)
- `server/routes/ojt_routes.py` — POST /api/ojt/ask, /explain-concept, /simulate-ticket, /real-world-scenario, /learning-path, /knowledge-check, GET /api/ojt/it-domains

---

### Phase 7: Jupyter Notebook Study Hub Backend (2 agents, parallel) (NEW - CRITICAL)

**Agent G1 — Notebook Analysis Engine** (9 files)
- `server/integrations/notebook/` — notebook_parser.py (nbformat), concept_extractor.py, code_explainer.py, study_guide_generator.py, practice_problem_creator.py, debug_helper.py, multi_perspective_explainer.py, formula_verifier.py (WolframAlpha)

**Agent G2 — Notebook Routes** (1 file)
- `server/routes/notebook_routes.py` — POST /api/notebook/upload, /analyze, /explain-cell, /study-guide, /flashcards, /practice-problems, /debug-code, /multi-perspective, /verify-formula, /compare, /exam-prep, GET /api/notebook/history

---

### Phase 8: Frontend — OJT + Multi-LLM + Study Hub (6 agents, ALL parallel) (NEW)

**Agent H1 — OJT AI Agent Frontend** (10 files)
- OJTAgent.jsx, QuestionInput.jsx, ConceptExplanation.jsx (ELI5/Technical/Expert toggle), RealWorldScenario.jsx, HelpdeskSimulator.jsx, LearningPath.jsx, KnowledgeCheck.jsx, DomainSelector.jsx, ExpertPanel.jsx, OJTAgent.css

**Agent H2 — Multi-LLM Consensus Explorer** (8 files)
- ConsensusExplorer.jsx, QueryInput.jsx, ConsensusResults.jsx, AgreementMeter.jsx, IndividualResponses.jsx, ModelCard.jsx, DissentingViews.jsx, ConsensusExplorer.css

**Agent H3 — Jupyter Notebook Study Hub Frontend** (13 files - CRITICAL)
- StudyHub.jsx (7 sub-tabs), NotebookUpload.jsx (drag-and-drop .ipynb), NotebookOverview.jsx, ConceptExplorer.jsx, CodeWalkthrough.jsx (cell-by-cell with syntax highlighting), StudyGuide.jsx, FlashcardViewer.jsx (flip animation, progress, shuffle), PracticeProblems.jsx, DebugHelper.jsx (guided hints, not answers), MultiPerspective.jsx (5 views: Math/Code/Practical/Visual/Research), FormulaVerifier.jsx, ExamPrep.jsx, StudyHub.css

**Agent H4 — IT Knowledge Encyclopedia Frontend** (6 files)
- ITKnowledge.jsx, ConceptSearch.jsx, ConceptDetail.jsx (beginner/intermediate/expert toggle), ProtocolReference.jsx, CertificationPrep.jsx, ITKnowledge.css

**Agent H5 — Provider Dashboard Frontend** (5 files)
- ProviderDashboard.jsx, ModelStatusCard.jsx, CostTracker.jsx, QueryHistory.jsx, Dashboard.css

**Agent H6 — Help Desk Simulator Frontend** (5 files)
- HelpDeskSimulator.jsx, TicketQueue.jsx, TicketDetail.jsx, DocumentationWriter.jsx, HelpDesk.css

---

### Phase 9: Final Integration & Documentation (3 agents, sequential)

**Agent I1 — Final Common Components** (3 files)
- Tabs.jsx — reusable sub-tab component
- FileUpload.jsx — reusable upload component (Study Hub + Resume Lab)
- Review/finalize all common components

**Agent I2 — Final App Integration** (2 files, after I1)
- src/App.jsx — FINAL: wires ALL 9 modules
- src/index.js — FINAL: all 4 context providers

**Agent I3 — Documentation** (4 files, after I2)
- README.md, MULTI_LLM_SETUP.md, NOTEBOOK_GUIDE.md, docs/ARCHITECTURE.md

---

## Execution Summary

| Phase | Agents | Files | Parallel? | Purpose |
|-------|--------|-------|-----------|---------|
| Pre | Session notes | 1 | — | Documentation |
| 0 | B0-A, B0-B | 2 | Sequential | Backend foundation |
| 1 | A1-A7 | 36 | All 7 parallel | Foundation + services |
| 2 | B1, B2 | 8 | Both parallel | App shell |
| 3 | C1-C5 | 27 | All 5 parallel | Career features |
| 4 | D1, D2 | 5 | Both parallel | Voice + assembly |
| 5 | E1, E2, E3 | 31 | All 3 parallel | Multi-LLM backend |
| 6 | F1, F2 | 9 | Both parallel | OJT agent backend |
| 7 | G1, G2 | 10 | Both parallel | Notebook backend |
| 8 | H1-H6 | 47 | All 6 parallel | All new frontend modules |
| 9 | I1, I2, I3 | 9 | Sequential | Integration + docs |
| **Total** | **30 agents** | **~185 files** | **9 phases** | **Complete System** |

---

## Multi-LLM Provider Tiers

**Tier 1 - Free (Always Query First):** Google Gemini Flash, Groq Llama, arXiv API, Semantic Scholar
**Tier 2 - Cheap:** DeepSeek-V3 ($0.27/1M tokens), Together.ai ($25 free credits)
**Tier 3 - Premium:** Claude Sonnet ($3/1M), GPT-4o-mini ($0.15/1M), Perplexity sonar, Mistral Large
**Tier 4 - Specialized:** WolframAlpha (2000/mo free), Cohere, HuggingFace

**Provider Routing:**
- Math/formulas → DeepSeek + Gemini + Wolfram
- Code/debugging → CodeLlama + DeepSeek + Groq
- Concept teaching → Claude + Gemini + GPT-4
- Research/citations → Perplexity + Gemini + arXiv
- IT troubleshooting → Claude + GPT-4 + Gemini
- Quick Q&A → Groq + Gemini Flash

---

## Cost Estimates

- **Conservative (~100 queries/day):** ~$6/month
- **Active Study (~500 queries/day + notebooks):** ~$45/month

---

## Verification Plan (30 Tests)

**Career Features (1-9):** npm install, npm start, heartbeat animation, 9 tabs navigate, Resolution Engine, Job Search, Mock Interview, Resume Lab, mobile responsive

**Multi-LLM Backend (10-16):** Provider keys load, GET /api/llm/providers works, single + multi-provider queries, agreement scoring, arXiv search, WolframAlpha verification

**Notebook Study Hub (17-25 - CRITICAL):** .ipynb upload works, validation rejects non-.ipynb, parser extracts cells, concept extraction, code walkthrough, flashcard generation, practice problems, debug helper, formula verification

**OJT Agent (26-30):** "Explain TCP/IP" works, troubleshooting guide works, neural network explanation works, help desk simulation, learning path recommendation

---

## Development Timeline

- **Week 1:** Foundation + Career Features (Phases 0-4) — deploy to Render.com
- **Week 2:** Multi-LLM Backend (Phase 5) — 5 core providers, consensus engine
- **Week 3:** OJT Agent + Notebook Backend (Phases 6-7) — test with real course notebooks
- **Week 4:** Frontend Modules (Phase 8) — all new UI modules
- **Week 5:** Polish + Deploy (Phase 9) — all 30 tests passing

---

## Key Reference Files

| File | Location |
|------|----------|
| N.O.R.M.A. App.jsx | `C:\Users\lesli\Documents\N.O.R.M.A._backend\norma_frontend\src\App.jsx` |
| N.O.R.M.A. MockInterview | `...\norma_frontend\src\components\MockInterview.jsx` |
| N.O.R.M.A. useResponsive | `...\norma_frontend\src\hooks\useResponsive.js` |
| N.O.R.M.A. LanguageContext | `...\norma_frontend\src\contexts\LanguageContext.jsx` |
| C.I.P.H.E.R. Backend | `C:\Users\lesli\Documents\C.I.P.H.E.R._build\server\app.py` |
| Frontend Architecture | `...\CIPHER_FRONTEND_ARCHITECTURE_PLAN.md` |
| Session Notes | `...\CIPHER_v2_Demo\cipher_sessions_notes.py` |
| This Plan (PDF) | `C:\Users\lesli\.claude\plans\C.I.P.H.E.R. v3.0_Master Build Plan.pdf` |

---

## Future Phases (Post v3.0)

- **Phase 10:** Tool Assistant — Wireshark .pcap analysis, Nmap results, system log analysis, network diagrams
- **Phase 11:** Advanced Learning — AR/VR visualization, collaborative study, instructor feedback, cert roadmaps
- **Phase 12:** Community — shared answers, community ratings, study groups, mentorship matching
