"""
C.I.P.H.E.R. v3.0 - Multi-LLM Provider Integration Layer
===========================================================

Unified interface for 11 LLM providers across 4 tiers:

  Tier 1 (Free):        Google Gemini Flash, Groq Llama
  Tier 2 (Cheap):       DeepSeek-V3, Together.ai
  Tier 3 (Premium):     Anthropic Claude, OpenAI GPT-4, Perplexity, Mistral
  Tier 4 (Specialized): WolframAlpha, Cohere, HuggingFace

Usage::

    from server.integrations.llm_providers import get_provider, get_available_providers

    provider = get_provider("openai")
    response = await provider.query("Explain quantum computing")

    available = get_available_providers()
"""

import json
import logging
from pathlib import Path
from typing import Optional

from .base_provider import BaseProvider, ProviderResponse

# --- Provider imports ---
from .openai_provider import OpenAIProvider
from .anthropic_provider import AnthropicProvider
from .google_provider import GoogleProvider
from .deepseek_provider import DeepSeekProvider
from .mistral_provider import MistralProvider
from .cohere_provider import CohereProvider
from .perplexity_provider import PerplexityProvider
from .together_provider import TogetherProvider
from .groq_provider import GroqProvider
from .huggingface_provider import HuggingFaceProvider
from .wolfram_provider import WolframProvider

# --- Rate limiter ---
from .rate_limiter import RateLimiter, rate_limiter

logger = logging.getLogger("cipher.llm_providers")

# ---------------------------------------------------------------------------
# Provider registry: name -> class
# ---------------------------------------------------------------------------
PROVIDER_REGISTRY: dict[str, type[BaseProvider]] = {
    "openai": OpenAIProvider,
    "anthropic": AnthropicProvider,
    "google": GoogleProvider,
    "deepseek": DeepSeekProvider,
    "mistral": MistralProvider,
    "cohere": CohereProvider,
    "perplexity": PerplexityProvider,
    "together": TogetherProvider,
    "groq": GroqProvider,
    "huggingface": HuggingFaceProvider,
    "wolfram": WolframProvider,
}

# ---------------------------------------------------------------------------
# Tier groupings
# ---------------------------------------------------------------------------
TIER_1_FREE: list[str] = ["google", "groq"]
TIER_2_CHEAP: list[str] = ["deepseek", "together"]
TIER_3_PREMIUM: list[str] = ["anthropic", "openai", "perplexity", "mistral"]
TIER_4_SPECIALIZED: list[str] = ["wolfram", "cohere", "huggingface"]

# ---------------------------------------------------------------------------
# Singleton cache (lazily instantiated)
# ---------------------------------------------------------------------------
_provider_instances: dict[str, BaseProvider] = {}


def _load_config() -> dict:
    """Load provider_config.json from the same directory."""
    config_path = Path(__file__).parent / "provider_config.json"
    if config_path.exists():
        with open(config_path, "r", encoding="utf-8") as fh:
            return json.load(fh)
    logger.warning("provider_config.json not found at %s", config_path)
    return {}


def _init_rate_limiter() -> None:
    """Register all providers with the global rate limiter using config values."""
    config = _load_config()
    providers_cfg = config.get("providers", {})
    for name, cfg in providers_cfg.items():
        limits = cfg.get("rate_limits", {})
        rate_limiter.register(
            provider_name=name,
            requests_per_minute=limits.get("requests_per_minute", 60),
            tokens_per_minute=limits.get("tokens_per_minute", 100000),
        )


# ---------------------------------------------------------------------------
# Public API
# ---------------------------------------------------------------------------

def get_provider(name: str, api_key: Optional[str] = None) -> BaseProvider:
    """
    Retrieve a provider instance by name (singleton per name).

    Args:
        name:    Provider identifier (e.g., ``"openai"``, ``"anthropic"``).
        api_key: Optional explicit API key. If omitted, the provider will
                 read from its environment variable.

    Returns:
        An initialized ``BaseProvider`` subclass.

    Raises:
        ValueError: If the provider name is not in the registry.
    """
    name = name.lower().strip()
    if name not in PROVIDER_REGISTRY:
        raise ValueError(
            f"Unknown provider '{name}'. Available: {list(PROVIDER_REGISTRY.keys())}"
        )

    # Return cached instance if already created (and no explicit key override)
    if name in _provider_instances and api_key is None:
        return _provider_instances[name]

    provider_cls = PROVIDER_REGISTRY[name]
    instance = provider_cls(api_key=api_key) if api_key else provider_cls()
    _provider_instances[name] = instance

    logger.info(
        "Initialized provider: %s (tier=%d, available=%s)",
        instance.name,
        instance.tier,
        instance.is_available,
    )
    return instance


def get_available_providers() -> list[BaseProvider]:
    """
    Return a list of all providers that currently have valid API keys configured.

    Providers are instantiated on first access and cached.
    """
    available: list[BaseProvider] = []
    for name in PROVIDER_REGISTRY:
        try:
            provider = get_provider(name)
            if provider.is_available:
                available.append(provider)
        except Exception as exc:
            logger.warning("Failed to initialize provider '%s': %s", name, exc)
    return available


def get_providers_by_tier(tier: int) -> list[BaseProvider]:
    """Return all available providers in a given tier (1-4)."""
    tier_map = {
        1: TIER_1_FREE,
        2: TIER_2_CHEAP,
        3: TIER_3_PREMIUM,
        4: TIER_4_SPECIALIZED,
    }
    names = tier_map.get(tier, [])
    providers: list[BaseProvider] = []
    for name in names:
        try:
            provider = get_provider(name)
            if provider.is_available:
                providers.append(provider)
        except Exception:
            pass
    return providers


def list_all_providers() -> list[dict]:
    """Return summary info for every registered provider (available or not)."""
    summaries: list[dict] = []
    for name in PROVIDER_REGISTRY:
        try:
            provider = get_provider(name)
            summaries.append({
                "name": provider.name,
                "tier": provider.tier,
                "is_available": provider.is_available,
                "models": provider.models,
                "default_model": provider.default_model,
                "cost_per_1m_tokens": provider.cost_per_1m_tokens,
            })
        except Exception as exc:
            summaries.append({
                "name": name,
                "error": str(exc),
                "is_available": False,
            })
    return summaries


# ---------------------------------------------------------------------------
# Initialize rate limiter on import
# ---------------------------------------------------------------------------
_init_rate_limiter()

# ---------------------------------------------------------------------------
# Public exports
# ---------------------------------------------------------------------------
__all__ = [
    # Base
    "BaseProvider",
    "ProviderResponse",
    # Providers
    "OpenAIProvider",
    "AnthropicProvider",
    "GoogleProvider",
    "DeepSeekProvider",
    "MistralProvider",
    "CohereProvider",
    "PerplexityProvider",
    "TogetherProvider",
    "GroqProvider",
    "HuggingFaceProvider",
    "WolframProvider",
    # Registry & helpers
    "PROVIDER_REGISTRY",
    "get_provider",
    "get_available_providers",
    "get_providers_by_tier",
    "list_all_providers",
    # Rate limiter
    "RateLimiter",
    "rate_limiter",
    # Tier constants
    "TIER_1_FREE",
    "TIER_2_CHEAP",
    "TIER_3_PREMIUM",
    "TIER_4_SPECIALIZED",
]
