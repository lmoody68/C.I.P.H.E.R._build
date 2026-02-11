"""
C.I.P.H.E.R. v3.0 - Base LLM Provider
Abstract base class for all LLM provider integrations.
All providers inherit from BaseProvider and implement async query/health methods.
"""

import os
import time
import logging
from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from typing import Any, Optional

logger = logging.getLogger("cipher.llm_providers")


@dataclass
class ProviderResponse:
    """Standardized response from any LLM provider."""
    text: str
    model: str
    tokens_used: int
    latency_ms: float
    confidence: float = 0.0
    metadata: dict[str, Any] = field(default_factory=dict)

    def to_dict(self) -> dict[str, Any]:
        return {
            "text": self.text,
            "model": self.model,
            "tokens_used": self.tokens_used,
            "latency_ms": round(self.latency_ms, 2),
            "confidence": self.confidence,
            "metadata": self.metadata,
        }


class BaseProvider(ABC):
    """
    Abstract base class for all C.I.P.H.E.R. LLM provider integrations.

    Attributes:
        name:               Human-readable provider name.
        tier:               Provider tier (1=Free, 2=Cheap, 3=Premium, 4=Specialized).
        cost_per_1m_tokens: USD cost per 1 million tokens.
        is_available:       Whether the provider is currently usable (key set, healthy).
        api_key:            API key loaded from environment variables.
        models:             List of supported model identifiers.
        default_model:      The default model to use when none is specified.
        base_endpoint:      The root API endpoint URL.
    """

    name: str = "base"
    tier: int = 0
    cost_per_1m_tokens: float = 0.0
    is_available: bool = False
    api_key: Optional[str] = None
    models: list[str] = []
    default_model: str = ""
    base_endpoint: str = ""

    def __init__(self, api_key: Optional[str] = None, env_var: str = ""):
        """
        Initialize the provider.

        Args:
            api_key:  Explicit API key. If None, loaded from the environment variable.
            env_var:  Name of the environment variable holding the API key.
        """
        self.api_key = api_key or os.environ.get(env_var, "")
        self.is_available = bool(self.api_key)
        self._request_count: int = 0
        self._total_tokens: int = 0
        self._total_latency_ms: float = 0.0

        if not self.is_available:
            logger.warning(
                "Provider '%s' is unavailable: API key not set (env var: %s)",
                self.name,
                env_var,
            )

    # ------------------------------------------------------------------
    # Abstract interface
    # ------------------------------------------------------------------

    @abstractmethod
    async def query(self, prompt: str, **kwargs: Any) -> ProviderResponse:
        """
        Send a prompt to the provider and return a standardized response.

        Args:
            prompt: The user prompt / message content.
            **kwargs: Provider-specific options (model, temperature, max_tokens, etc.).

        Returns:
            ProviderResponse with the generated text and metadata.
        """
        ...

    @abstractmethod
    async def check_health(self) -> bool:
        """
        Verify that the provider API is reachable and the key is valid.

        Returns:
            True if the provider is healthy and ready.
        """
        ...

    # ------------------------------------------------------------------
    # Common helpers
    # ------------------------------------------------------------------

    def _build_headers(self, extra: Optional[dict[str, str]] = None) -> dict[str, str]:
        """Build standard HTTP headers including authorization."""
        headers: dict[str, str] = {
            "Content-Type": "application/json",
            "Authorization": f"Bearer {self.api_key}",
        }
        if extra:
            headers.update(extra)
        return headers

    async def _handle_rate_limit(self, retry_after: Optional[float] = None) -> None:
        """
        Handle a rate-limit (HTTP 429) response by sleeping.

        Args:
            retry_after: Seconds to wait. Defaults to 1.0 if not provided.
        """
        import asyncio

        wait = retry_after if retry_after and retry_after > 0 else 1.0
        logger.info(
            "Provider '%s' rate-limited. Retrying after %.1fs ...",
            self.name,
            wait,
        )
        await asyncio.sleep(wait)

    def _log_query(self, model: str, tokens: int, latency_ms: float) -> None:
        """Record metrics for observability."""
        self._request_count += 1
        self._total_tokens += tokens
        self._total_latency_ms += latency_ms
        logger.debug(
            "[%s] model=%s  tokens=%d  latency=%.1fms  total_requests=%d",
            self.name,
            model,
            tokens,
            latency_ms,
            self._request_count,
        )

    @staticmethod
    def _start_timer() -> float:
        """Return a high-resolution timestamp for latency measurement."""
        return time.perf_counter()

    @staticmethod
    def _elapsed_ms(start: float) -> float:
        """Return elapsed milliseconds since *start*."""
        return (time.perf_counter() - start) * 1000.0

    def get_stats(self) -> dict[str, Any]:
        """Return cumulative usage statistics for this provider."""
        avg_latency = (
            self._total_latency_ms / self._request_count
            if self._request_count
            else 0.0
        )
        return {
            "provider": self.name,
            "tier": self.tier,
            "is_available": self.is_available,
            "request_count": self._request_count,
            "total_tokens": self._total_tokens,
            "total_latency_ms": round(self._total_latency_ms, 2),
            "avg_latency_ms": round(avg_latency, 2),
        }

    def __repr__(self) -> str:
        return (
            f"<{self.__class__.__name__} name={self.name!r} tier={self.tier} "
            f"available={self.is_available}>"
        )
