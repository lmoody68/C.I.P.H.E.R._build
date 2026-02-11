# C.I.P.H.E.R. v3.0 -- System Architecture

## High-Level Architecture

```
+------------------------------------------------------------------+
|                        USER BROWSER                               |
|                                                                   |
|  +------------------------------------------------------------+  |
|  |               React 18.2.0 Frontend (CRA)                  |  |
|  |                                                             |  |
|  |  +----------+  +----------+  +-----------+  +----------+   |  |
|  |  | Career   |  | Multi-LLM|  | Notebook  |  | Help Desk|   |  |
|  |  | Dev Suite|  | Professor|  | Study Hub |  | Simulator|   |  |
|  |  +----------+  +----------+  +-----------+  +----------+   |  |
|  |  +----------+  +----------+  +-----------+  +----------+   |  |
|  |  | OJT AI   |  | Web Intel|  | IT Knowl- |  | Provider |   |  |
|  |  | Agent    |  | Layer    |  | edge Base |  | Dashboard|   |  |
|  |  +----------+  +----------+  +-----------+  +----------+   |  |
|  |  +---------------------+                                    |  |
|  |  | Session History &   |                                    |  |
|  |  | Settings            |                                    |  |
|  |  +---------------------+                                    |  |
|  |                                                             |  |
|  |  Context Providers: AppContext | SessionContext |            |  |
|  |                     VoiceContext | MultiLLMContext           |  |
|  +------------------------------------------------------------+  |
|               |            fetch() API calls            |         |
+---------------|---------------------------------------- |----------+
                |                                         |
                v                                         v
+------------------------------------------------------------------+
|                    FastAPI Backend (Python)                        |
|                                                                   |
|  +------------------------------------------------------------+  |
|  |                      API Routes                             |  |
|  |  /api/chat  /api/notebook  /api/career  /api/search  ...   |  |
|  +------------------------------------------------------------+  |
|               |                                                   |
|               v                                                   |
|  +------------------------------------------------------------+  |
|  |              Multi-LLM Orchestration Layer                  |  |
|  |                                                             |  |
|  |  provider_router --> consensus_builder --> response_synth.  |  |
|  +------------------------------------------------------------+  |
|               |                                                   |
|               v                                                   |
|  +------------------------------------------------------------+  |
|  |                  Integration Layer                          |  |
|  |                                                             |  |
|  |  +-------------+  +----------+  +-----------+              |  |
|  |  | LLM         |  | Web      |  | Academic  |              |  |
|  |  | Providers   |  | Search   |  | APIs      |              |  |
|  |  | (10+ models)|  | (Serp,   |  | (arXiv,   |              |  |
|  |  |             |  |  Perpl.) |  |  Semantic) |              |  |
|  |  +-------------+  +----------+  +-----------+              |  |
|  |  +-------------+  +----------+                              |  |
|  |  | Notebook    |  | OJT      |                              |  |
|  |  | Parser      |  | Agent    |                              |  |
|  |  +-------------+  +----------+                              |  |
|  +------------------------------------------------------------+  |
+------------------------------------------------------------------+
                |
                v
+------------------------------------------------------------------+
|                   External AI Providers                           |
|                                                                   |
|  Google Gemini | Groq | DeepSeek | Together.ai | OpenAI          |
|  Anthropic | Perplexity | Mistral | WolframAlpha | Cohere        |
|  HuggingFace | arXiv | Semantic Scholar | SerpAPI                |
+------------------------------------------------------------------+
```

---

## Frontend Structure

### Framework
- **React 18.2.0** bootstrapped with **Create React App (CRA)**.
- No ejection -- uses default CRA configuration.
- Development server on port 3000.

### Styling Approach -- N.O.R.M.A. Pattern
The project follows the N.O.R.M.A. styling pattern:
- **Inline CSS-in-JS** -- Styles are defined as JavaScript objects within components.
- **`useMemo` for styles** -- Style objects are memoized with `useMemo` to prevent unnecessary recalculations on re-render.
- **Companion `.css` files** -- Static styles, animations, keyframes, and pseudo-selectors that cannot be expressed inline are placed in companion CSS files alongside their components.

Example:
```jsx
const styles = useMemo(() => ({
  container: {
    background: '#0a0a0f',
    color: '#00d4ff',
    fontFamily: "'Rajdhani', sans-serif",
  },
  heading: {
    fontFamily: "'Orbitron', sans-serif",
    fontSize: '1.5rem',
  },
}), []);
```

### Theme
- **Primary background**: `#0a0a0f` (deep navy/black)
- **Primary accent**: `#00d4ff` (cyan)
- **Heading font**: Orbitron
- **Body font**: Rajdhani
- **Code font**: Share Tech Mono

### Navigation
Tab-based navigation driven by `activeTab` state in `AppContext`. No React Router is used. The application manages 13 tabs:

| Tab Index | Module                  |
|-----------|-------------------------|
| 0         | Career Development      |
| 1         | Resume Lab              |
| 2         | Mock Interview          |
| 3         | Skills Gap Analyzer     |
| 4         | Job Intelligence        |
| 5         | Resolution Engine       |
| 6         | OJT AI Agent            |
| 7         | Multi-LLM Professor     |
| 8         | Web Intelligence        |
| 9         | Notebook Study Hub      |
| 10        | IT Knowledge Encyclopedia |
| 11        | Help Desk Simulator     |
| 12        | Provider Dashboard      |

Session History & Settings is accessible as an overlay or panel, independent of the tab system.

---

## State Management

React Context API provides global state across the application. No Redux or other external state library is used.

### Context Providers

| Context            | Purpose                                                  |
|--------------------|----------------------------------------------------------|
| `AppContext`       | Global app state: `activeTab`, user preferences, theme, notifications |
| `SessionContext`   | Session data: conversation history, current session ID, timestamps     |
| `VoiceContext`     | Voice interaction state: speech recognition, text-to-speech settings   |
| `MultiLLMContext`  | Multi-LLM state: provider status, active models, routing config        |

Contexts are nested in `App.js`:
```jsx
<AppProvider>
  <SessionProvider>
    <VoiceProvider>
      <MultiLLMProvider>
        <MainLayout />
      </MultiLLMProvider>
    </VoiceProvider>
  </SessionProvider>
</AppProvider>
```

---

## API Communication

All frontend-to-backend communication uses the native `fetch()` API. There is no axios dependency.

### Services Layer
API calls are organized into service modules under `src/services/`:

```
src/services/
|-- chatService.js          # Multi-LLM chat endpoints
|-- notebookService.js      # Notebook upload and analysis
|-- careerService.js        # Career development endpoints
|-- searchService.js        # Web intelligence queries
|-- providerService.js      # Provider status and configuration
+-- sessionService.js       # Session history management
```

Each service module exports async functions that wrap `fetch()` calls with error handling, request formatting, and response parsing.

---

## Backend Structure

### Framework
- **FastAPI** (Python) with async support.
- ASGI server: **Uvicorn**.
- Entry point: `server/app.py`.

### Backend Directory Layout

```
server/
|-- app.py                          # FastAPI app initialization, middleware, CORS
|
|-- routes/                         # API route definitions
|   |-- chat_routes.py              # /api/chat endpoints
|   |-- notebook_routes.py          # /api/notebook endpoints
|   |-- career_routes.py            # /api/career endpoints
|   |-- search_routes.py            # /api/search endpoints
|   |-- provider_routes.py          # /api/provider endpoints
|   +-- session_routes.py           # /api/session endpoints
|
|-- orchestration/                  # Multi-LLM orchestration logic
|   |-- provider_router.py          # Query analysis and provider selection
|   |-- consensus_builder.py        # Multi-model response aggregation
|   +-- response_synthesizer.py     # Final response composition
|
|-- integrations/
|   |-- llm_providers/              # Individual LLM API clients
|   |   |-- openai_provider.py
|   |   |-- anthropic_provider.py
|   |   |-- google_provider.py
|   |   |-- deepseek_provider.py
|   |   |-- groq_provider.py
|   |   |-- mistral_provider.py
|   |   |-- cohere_provider.py
|   |   |-- perplexity_provider.py
|   |   |-- together_provider.py
|   |   +-- huggingface_provider.py
|   |
|   |-- web/                        # Web search integrations
|   |   |-- serpapi_client.py
|   |   +-- web_scraper.py
|   |
|   |-- academic/                   # Academic research integrations
|   |   |-- arxiv_client.py
|   |   +-- semantic_scholar_client.py
|   |
|   +-- notebook/                   # Jupyter notebook processing
|       |-- notebook_parser.py       # nbformat v3/v4 parsing
|       +-- notebook_analyzer.py     # AI-powered content analysis
|
|-- agents/
|   +-- ojt_agent/                  # On-the-job training agent
|       |-- agent_core.py           # Agent loop and decision logic
|       |-- task_analyzer.py        # Task decomposition
|       +-- guidance_engine.py      # Step-by-step guidance generation
|
+-- requirements.txt                # Python dependencies
```

---

## Multi-LLM Orchestration

The orchestration layer is the backbone of the platform's intelligence. It follows a three-stage pipeline:

### Stage 1: Provider Router (`provider_router.py`)
1. Receives the user query and context.
2. Analyzes the query to determine the domain (math, code, networking, security, etc.).
3. Checks provider availability (API key present, health status, rate limits).
4. Selects 2-4 optimal providers based on domain routing rules and tier preference.
5. Dispatches parallel requests to selected providers.

### Stage 2: Consensus Builder (`consensus_builder.py`)
1. Collects responses from all queried providers.
2. Identifies areas of agreement (high-confidence facts).
3. Flags areas of disagreement or unique insights.
4. Scores each response on relevance, completeness, and consistency.
5. Handles timeouts and partial failures gracefully.

### Stage 3: Response Synthesizer (`response_synthesizer.py`)
1. Merges the best elements from all provider responses.
2. Resolves contradictions using majority consensus and source reliability.
3. Formats the final response with proper structure, code blocks, and citations.
4. Includes attribution to contributing models when relevant.
5. Returns the synthesized response to the frontend.

```
User Query
    |
    v
[Provider Router] ---> Selects providers based on domain
    |
    +--> Provider A (async) --+
    +--> Provider B (async) --+--> [Consensus Builder] --> [Response Synthesizer] --> Response
    +--> Provider C (async) --+
```

---

## Module Architecture

Each frontend module follows a consistent folder structure:

```
src/components/ModuleName/
|-- ModuleName.js           # Main component (entry point)
|-- ModuleName.css          # Companion CSS (animations, pseudo-selectors)
|-- SubComponentA.js        # Sub-component
|-- SubComponentB.js        # Sub-component
+-- utils.js                # Module-specific utility functions (if needed)
```

Key conventions:
- The main component manages module-level state and layout.
- Sub-components handle individual features or sections.
- Styles use the N.O.R.M.A. pattern: inline CSS-in-JS objects memoized with `useMemo`, complemented by companion `.css` files for animations and pseudo-selectors.
- Each module communicates with the backend through the services layer (`src/services/`).
- Module state is local unless it needs to be shared, in which case it is lifted to the appropriate Context.

---

## Design Patterns Summary

| Pattern                  | Implementation                                              |
|--------------------------|-------------------------------------------------------------|
| Styling                  | N.O.R.M.A. -- inline CSS-in-JS + `useMemo` + companion CSS |
| State Management         | React Context API (4 contexts)                              |
| Navigation               | Tab-based via `activeTab` state (13 tabs)                  |
| API Communication        | `fetch()` based services layer (no axios)                  |
| Multi-LLM Orchestration  | provider_router -> consensus_builder -> response_synthesizer |
| Component Structure      | Main component + sub-components + companion CSS per module  |
| Backend Architecture     | FastAPI with routes, orchestration, integrations, and agents |
| Provider Integration     | Individual client modules per provider in `llm_providers/`  |
| Error Handling           | Graceful degradation -- unavailable providers are skipped   |
| Cost Optimization        | Tier-based routing -- free/budget providers preferred       |

---

*C.I.P.H.E.R. v3.0 -- System Architecture -- Agent I3*
