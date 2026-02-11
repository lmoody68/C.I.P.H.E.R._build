# Multi-LLM Professor Engine -- Setup Guide

## Overview

The Multi-LLM Professor Engine is the core intelligence layer of C.I.P.H.E.R. v3.0. It orchestrates 10+ AI models simultaneously to provide multi-perspective explanations, consensus-driven answers, and domain-specialized responses. Rather than relying on a single model, the engine routes queries to the most appropriate providers based on topic, synthesizes their responses, and presents a unified, high-quality answer.

The architecture follows a three-stage pipeline:

1. **Provider Router** -- Analyzes the query and selects the optimal set of models based on domain, complexity, and availability.
2. **Consensus Builder** -- Collects responses from multiple models and identifies areas of agreement and divergence.
3. **Response Synthesizer** -- Merges multi-model outputs into a coherent, comprehensive answer with attribution.

---

## Provider Tiers

### Tier 1 -- Free Providers

These providers offer generous free tiers and are always prioritized for cost efficiency.

| Provider            | Model              | Free Tier                     | Best For                    |
|---------------------|--------------------|-------------------------------|-----------------------------|
| Google Gemini       | Gemini Flash       | 60 requests/min free          | General knowledge, math, fast responses |
| Groq                | Llama 3.1 70B      | Free tier available           | Fast inference, code, general Q&A       |
| arXiv API           | N/A (search)       | Unlimited                     | Academic paper search and retrieval     |
| Semantic Scholar    | N/A (search)       | 100 req/sec                   | Citation data, paper metadata           |

**Setup:**
- **Google Gemini**: Visit [ai.google.dev](https://ai.google.dev/), create a project, enable the Gemini API, and generate an API key.
- **Groq**: Sign up at [console.groq.com](https://console.groq.com/), navigate to API Keys, and create a new key.
- **arXiv API**: No key required. Access is open.
- **Semantic Scholar**: No key required for basic access. Optional key available at [api.semanticscholar.org](https://api.semanticscholar.org/).

---

### Tier 2 -- Budget Providers

Extremely low cost with high capability. Ideal for heavy usage without breaking the budget.

| Provider      | Model        | Cost                  | Best For                          |
|---------------|--------------|-----------------------|-----------------------------------|
| DeepSeek      | DeepSeek-V3  | $0.27 / 1M tokens     | Math, reasoning, code, analysis   |
| Together.ai   | Various      | $25 free credits      | Open-source model access, Llama, Mixtral |

**Setup:**
- **DeepSeek**: Sign up at [platform.deepseek.com](https://platform.deepseek.com/), add credits (minimum $5), and generate an API key from the dashboard.
- **Together.ai**: Register at [api.together.xyz](https://api.together.xyz/), claim the $25 free credit, and create an API key under Settings.

---

### Tier 3 -- Premium Providers

High-quality, state-of-the-art models for complex queries and critical accuracy.

| Provider    | Model            | Cost             | Best For                              |
|-------------|------------------|------------------|---------------------------------------|
| Anthropic   | Claude Sonnet    | ~$3 / 1M tokens  | Nuanced explanations, safety, analysis |
| OpenAI      | GPT-4o-mini      | ~$0.15 / 1M tokens | General purpose, broad knowledge     |
| Perplexity  | Sonar            | Usage-based       | Real-time web search, current info    |
| Mistral     | Mistral Large    | Usage-based       | European AI, multilingual, reasoning  |

**Setup:**
- **Anthropic (Claude)**: Sign up at [console.anthropic.com](https://console.anthropic.com/), add billing, and create an API key.
- **OpenAI**: Visit [platform.openai.com](https://platform.openai.com/), add billing, and generate a key under API Keys.
- **Perplexity**: Register at [perplexity.ai](https://docs.perplexity.ai/), subscribe to API access, and generate a key.
- **Mistral**: Sign up at [console.mistral.ai](https://console.mistral.ai/), add billing, and create an API key.

---

### Tier 4 -- Specialized Providers

Purpose-built tools for specific domains.

| Provider      | Type              | Free Tier            | Best For                         |
|---------------|-------------------|----------------------|----------------------------------|
| WolframAlpha  | Computation API   | 2,000 calls/month    | Math verification, formulas, data |
| Cohere        | NLP / Embeddings  | Free trial available | Semantic search, embeddings, RAG  |
| HuggingFace   | Model Hub / API   | Free inference API   | Specialized models, embeddings    |

**Setup:**
- **WolframAlpha**: Create an account at [developer.wolframalpha.com](https://developer.wolframalpha.com/), create an App, and copy the App ID.
- **Cohere**: Sign up at [dashboard.cohere.com](https://dashboard.cohere.com/), generate a trial API key.
- **HuggingFace**: Register at [huggingface.co](https://huggingface.co/), go to Settings > Access Tokens, and create a token.

---

## Provider Routing Logic

The Provider Router intelligently selects models based on the detected domain of each query. Multiple providers are queried in parallel for consensus.

| Domain               | Primary Providers                        | Fallback Providers        |
|----------------------|------------------------------------------|---------------------------|
| **Mathematics**      | DeepSeek-V3, Gemini Flash, WolframAlpha  | Claude Sonnet, GPT-4o-mini |
| **Programming/Code** | CodeLlama (via Groq), DeepSeek-V3, Groq  | GPT-4o-mini, Claude Sonnet |
| **Networking/IT**    | Claude Sonnet, GPT-4o-mini, Gemini Flash | DeepSeek-V3, Mistral Large |
| **Security**         | Claude Sonnet, GPT-4o-mini, Perplexity   | Mistral Large, Gemini Flash |
| **Cloud/DevOps**     | GPT-4o-mini, Claude Sonnet, Perplexity   | DeepSeek-V3, Gemini Flash |
| **Research/Academic** | Perplexity Sonar, arXiv, Semantic Scholar | Gemini Flash, Claude Sonnet |
| **General IT**       | Gemini Flash, GPT-4o-mini, Groq Llama    | DeepSeek-V3, Claude Sonnet |
| **Data Science**     | DeepSeek-V3, Gemini Flash, Claude Sonnet | Cohere, GPT-4o-mini       |
| **Troubleshooting**  | Claude Sonnet, GPT-4o-mini, Groq Llama   | Perplexity, DeepSeek-V3   |

The router also considers:
- **Provider availability**: Checks API key presence and health status before routing.
- **Rate limits**: Tracks usage and shifts to alternatives when limits approach.
- **Response latency**: Prioritizes faster providers for interactive sessions.
- **Cost optimization**: Prefers Tier 1/2 providers when quality is comparable.

---

## Cost Estimates

### Conservative Usage (~$6/month)
- Primarily uses Tier 1 (free) and Tier 2 (budget) providers.
- Occasional Tier 3 calls for complex queries.
- Estimated breakdown:
  - DeepSeek-V3: ~$2/month
  - GPT-4o-mini: ~$2/month
  - Claude Sonnet: ~$2/month
  - All others: Free tier

### Active Usage (~$45/month)
- Heavy daily use across all modules.
- Frequent multi-model consensus queries.
- Regular web intelligence and research queries.
- Estimated breakdown:
  - DeepSeek-V3: ~$5/month
  - GPT-4o-mini: ~$8/month
  - Claude Sonnet: ~$12/month
  - Perplexity Sonar: ~$10/month
  - Mistral Large: ~$5/month
  - WolframAlpha: Free (within 2,000/month)
  - Together.ai: ~$5/month
  - All others: Free tier

---

## Configuration

Add the following to your `.env` file in the project root:

```env
# ======================
# TIER 1 - FREE
# ======================
GOOGLE_API_KEY=your_google_gemini_api_key
GROQ_API_KEY=your_groq_api_key
# arXiv and Semantic Scholar require no keys

# ======================
# TIER 2 - BUDGET
# ======================
DEEPSEEK_API_KEY=your_deepseek_api_key
TOGETHER_API_KEY=your_together_ai_api_key

# ======================
# TIER 3 - PREMIUM
# ======================
OPENAI_API_KEY=your_openai_api_key
ANTHROPIC_API_KEY=your_anthropic_api_key
PERPLEXITY_API_KEY=your_perplexity_api_key
MISTRAL_API_KEY=your_mistral_api_key

# ======================
# TIER 4 - SPECIALIZED
# ======================
WOLFRAM_APP_ID=your_wolfram_app_id
COHERE_API_KEY=your_cohere_api_key
HUGGINGFACE_API_KEY=your_huggingface_api_key

# ======================
# WEB INTELLIGENCE
# ======================
SERPAPI_KEY=your_serpapi_key
```

### Minimum Viable Setup

To get started with zero cost, you only need:

```env
GOOGLE_API_KEY=your_google_gemini_api_key
GROQ_API_KEY=your_groq_api_key
```

These two free-tier providers cover general-purpose queries. Add more providers incrementally as needed.

---

*C.I.P.H.E.R. v3.0 -- Multi-LLM Professor Engine -- Agent I3*
