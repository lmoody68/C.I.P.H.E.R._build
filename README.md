# C.I.P.H.E.R. v3.0

**Cognitive Intelligence Platform for Holistic Education & Resolution**

AI-Powered IT Learning Ecosystem and On-the-Job Training Agent

---

## Description

C.I.P.H.E.R. v3.0 is a comprehensive AI-driven platform designed for IT professionals and learners. It combines multiple large language models, interactive study tools, career development resources, and real-world simulation environments into a single, unified dark-themed interface. The platform orchestrates 10+ AI models to deliver multi-perspective explanations, consensus-driven answers, and specialized assistance across every stage of an IT career.

---

## 9 Core Modules

### 1. Career Development Suite
- **Resume Lab** -- AI-assisted resume building, analysis, and optimization for IT roles.
- **Mock Interview** -- Simulated technical and behavioral interviews with AI-generated feedback.
- **Skills Gap Analyzer** -- Identifies gaps between current skills and target role requirements.
- **Job Intelligence** -- Real-time job market insights, salary data, and trending technologies.
- **Resolution Engine** -- Guided problem-solving workflows for career decisions and technical challenges.

### 2. OJT AI Agent
An on-the-job training agent that provides contextual guidance, step-by-step walkthroughs, and real-time mentoring for workplace IT tasks. Simulates senior engineer mentorship with adaptive difficulty.

### 3. Multi-LLM Professor Engine
Orchestrates 10+ AI models (GPT-4o, Claude, Gemini, DeepSeek, Llama, Mistral, Cohere, Perplexity, and more) to deliver multi-perspective explanations, consensus answers, and specialized routing based on topic domain. See [MULTI_LLM_SETUP.md](./MULTI_LLM_SETUP.md) for full details.

### 4. Web Intelligence Layer
Live web search and research capabilities powered by Perplexity Sonar, SerpAPI, and academic APIs. Retrieves current documentation, tutorials, and real-time technical information.

### 5. Jupyter Notebook Study Hub
Upload `.ipynb` notebooks for AI-powered study sessions including concept extraction, code walkthroughs, flashcard generation, practice problems, and exam prep. See [NOTEBOOK_GUIDE.md](./NOTEBOOK_GUIDE.md) for usage details.

### 6. IT Knowledge Encyclopedia
A structured, searchable knowledge base covering networking, security, cloud, DevOps, programming, databases, and more. AI-enhanced with multi-model explanations and real-world examples.

### 7. Help Desk Simulator
Realistic IT help desk ticket simulations with escalating difficulty. Practice troubleshooting, customer communication, and ticket resolution in a safe environment.

### 8. Provider Dashboard
Monitor and manage all connected AI providers, view usage statistics, check API key status, and configure provider preferences and routing rules.

### 9. Session History & Settings
Complete session logging, conversation history, preference management, theme customization, and export capabilities.

---

## Tech Stack

| Layer         | Technology                                    |
|---------------|-----------------------------------------------|
| Frontend      | React 18.2.0 (Create React App)              |
| Backend       | FastAPI (Python)                              |
| HTTP Client   | `fetch()` API (no axios)                      |
| State Mgmt    | React Context API (no Redux)                  |
| Navigation    | Tab-based via `activeTab` state (no React Router) |
| Styling       | Inline CSS-in-JS + companion `.css` files     |
| Theme         | Dark (navy `#0a0a0f`, cyan `#00d4ff`)         |
| Fonts         | Orbitron (headings), Rajdhani (body), Share Tech Mono (code) |

---

## Getting Started

### Prerequisites
- Node.js 16+ and npm
- Python 3.9+
- API keys for desired LLM providers (see [MULTI_LLM_SETUP.md](./MULTI_LLM_SETUP.md))

### Frontend Setup

```bash
cd cipher_frontend
npm install
npm start
```

The React app will start on `http://localhost:3000`.

### Backend Setup

```bash
cd server
pip install -r requirements.txt
uvicorn server.app:app --reload
```

The FastAPI server will start on `http://localhost:8000`.
API documentation is available at `http://localhost:8000/docs`.

---

## Environment Variables

Create a `.env` file in the project root with the following API keys:

```env
# Tier 1 - Free Providers
GOOGLE_API_KEY=your_google_gemini_key
GROQ_API_KEY=your_groq_key

# Tier 2 - Budget Providers
DEEPSEEK_API_KEY=your_deepseek_key
TOGETHER_API_KEY=your_together_ai_key

# Tier 3 - Premium Providers
OPENAI_API_KEY=your_openai_key
ANTHROPIC_API_KEY=your_anthropic_key
PERPLEXITY_API_KEY=your_perplexity_key
MISTRAL_API_KEY=your_mistral_key

# Tier 4 - Specialized Providers
WOLFRAM_APP_ID=your_wolfram_app_id
COHERE_API_KEY=your_cohere_key
HUGGINGFACE_API_KEY=your_huggingface_key

# Web Intelligence
SERPAPI_KEY=your_serpapi_key
```

Not all keys are required. The platform gracefully degrades when providers are unavailable, routing queries to available models.

---

## Project Structure

```
C.I.P.H.E.R._build/
|
|-- cipher_frontend/             # React 18.2.0 frontend (CRA)
|   |-- public/
|   |-- src/
|   |   |-- components/          # UI components per module
|   |   |-- contexts/            # AppContext, SessionContext, VoiceContext, MultiLLMContext
|   |   |-- services/            # fetch()-based API service layer
|   |   |-- styles/              # Companion CSS files
|   |   |-- App.js               # Main app with tab-based navigation
|   |   |-- index.js             # Entry point
|   |   +-- ...
|   |-- package.json
|   +-- ...
|
|-- server/                      # FastAPI backend
|   |-- app.py                   # Main FastAPI application
|   |-- integrations/
|   |   |-- llm_providers/       # Individual LLM provider clients
|   |   |-- web/                 # Web search and scraping integrations
|   |   |-- academic/            # arXiv, Semantic Scholar integrations
|   |   +-- notebook/            # Jupyter notebook parsing and analysis
|   |-- orchestration/           # Multi-LLM routing, consensus, synthesis
|   |-- agents/
|   |   +-- ojt_agent/           # On-the-job training agent logic
|   |-- routes/                  # API route definitions
|   |-- requirements.txt
|   +-- ...
|
|-- docs/                        # Documentation
|   +-- ARCHITECTURE.md          # System architecture details
|
|-- .env                         # API keys (not committed)
|-- README.md                    # This file
|-- MULTI_LLM_SETUP.md          # Multi-LLM provider setup guide
|-- NOTEBOOK_GUIDE.md           # Jupyter Notebook Study Hub guide
+-- LICENSE                      # MIT License
```

---

## License

This project is licensed under the **MIT License**. See the [LICENSE](./LICENSE) file for details.

---

*C.I.P.H.E.R. v3.0 -- Built by Agent I3*
