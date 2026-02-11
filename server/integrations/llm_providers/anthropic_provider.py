"""
C.I.P.H.E.R. v3.0 - Anthropic Provider
Tier 3 (Premium) -- Claude Sonnet 4.5, Claude Haiku 4.5
"""

import logging
from typing import Any, Optional

import httpx

from .base_provider import BaseProvider, ProviderResponse

logger = logging.getLogger("cipher.llm_providers.anthropic")

_ANTHROPIC_API_VERSION = "2023-06-01"


class AnthropicProvider(BaseProvider):
    """Anthropic Messages API wrapper."""

    name = "anthropic"
    tier = 3
    cost_per_1m_tokens = 3.00
    models = ["claude-sonnet-4-5-20250929", "claude-haiku-4-5-20251001"]
    default_model = "claude-sonnet-4-5-20250929"
    base_endpoint = "https://api.anthropic.com/v1/messages"

    def __init__(self, api_key: Optional[str] = None) -> None:
        super().__init__(api_key=api_key, env_var="ANTHROPIC_API_KEY")

    def _build_headers(self, extra: Optional[dict[str, str]] = None) -> dict[str, str]:
        """Anthropic uses x-api-key rather than Bearer auth."""
        headers = {
            "Content-Type": "application/json",
            "x-api-key": self.api_key or "",
            "anthropic-version": _ANTHROPIC_API_VERSION,
        }
        if extra:
            headers.update(extra)
        return headers

    # ------------------------------------------------------------------
    # Query
    # ------------------------------------------------------------------

    async def query(self, prompt: str, **kwargs: Any) -> ProviderResponse:
        """Send a message to the Anthropic Messages API."""
        model = kwargs.get("model", self.default_model)
        temperature = kwargs.get("temperature", 0.7)
        max_tokens = kwargs.get("max_tokens", 4096)
        system_prompt = kwargs.get("system_prompt", "You are a helpful assistant.")

        headers = self._build_headers()
        payload: dict[str, Any] = {
            "model": model,
            "max_tokens": max_tokens,
            "temperature": temperature,
            "system": system_prompt,
            "messages": [
                {"role": "user", "content": prompt},
            ],
        }

        start = self._start_timer()
        async with httpx.AsyncClient(timeout=kwargs.get("timeout", 60.0)) as client:
            for attempt in range(kwargs.get("max_retries", 3)):
                response = await client.post(
                    self.base_endpoint, headers=headers, json=payload
                )
                if response.status_code == 429:
                    retry_after = float(
                        response.headers.get("retry-after", 1.0)
                    )
                    await self._handle_rate_limit(retry_after)
                    continue
                response.raise_for_status()
                break

        latency = self._elapsed_ms(start)
        data = response.json()

        # Anthropic returns content as a list of content blocks
        text_parts = [
            block["text"] for block in data.get("content", []) if block.get("type") == "text"
        ]
        text = "\n".join(text_parts)

        usage = data.get("usage", {})
        input_tokens = usage.get("input_tokens", 0)
        output_tokens = usage.get("output_tokens", 0)
        tokens_used = input_tokens + output_tokens

        self._log_query(model, tokens_used, latency)

        return ProviderResponse(
            text=text,
            model=data.get("model", model),
            tokens_used=tokens_used,
            latency_ms=latency,
            confidence=1.0,
            metadata={
                "stop_reason": data.get("stop_reason"),
                "input_tokens": input_tokens,
                "output_tokens": output_tokens,
                "provider": self.name,
            },
        )

    # ------------------------------------------------------------------
    # Health check
    # ------------------------------------------------------------------

    async def check_health(self) -> bool:
        """Verify Anthropic API reachability with a minimal request."""
        if not self.is_available:
            return False
        try:
            headers = self._build_headers()
            payload = {
                "model": "claude-haiku-4-5-20251001",
                "max_tokens": 1,
                "messages": [{"role": "user", "content": "ping"}],
            }
            async with httpx.AsyncClient(timeout=10.0) as client:
                resp = await client.post(
                    self.base_endpoint, headers=headers, json=payload
                )
                healthy = resp.status_code == 200
                self.is_available = healthy
                return healthy
        except Exception as exc:
            logger.warning("Anthropic health check failed: %s", exc)
            self.is_available = False
            return False
