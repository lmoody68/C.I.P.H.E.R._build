"""
C.I.P.H.E.R. v3.0 - Mistral AI Provider
Tier 3 (Premium) -- Mistral Large, Mistral Small
"""

import logging
from typing import Any, Optional

import httpx

from .base_provider import BaseProvider, ProviderResponse

logger = logging.getLogger("cipher.llm_providers.mistral")


class MistralProvider(BaseProvider):
    """Mistral AI Chat Completions API wrapper."""

    name = "mistral"
    tier = 3
    cost_per_1m_tokens = 2.00
    models = ["mistral-large-latest", "mistral-small-latest"]
    default_model = "mistral-large-latest"
    base_endpoint = "https://api.mistral.ai/v1/chat/completions"

    def __init__(self, api_key: Optional[str] = None) -> None:
        super().__init__(api_key=api_key, env_var="MISTRAL_API_KEY")

    # ------------------------------------------------------------------
    # Query
    # ------------------------------------------------------------------

    async def query(self, prompt: str, **kwargs: Any) -> ProviderResponse:
        """Send a chat completion request to Mistral AI."""
        model = kwargs.get("model", self.default_model)
        temperature = kwargs.get("temperature", 0.7)
        max_tokens = kwargs.get("max_tokens", 4096)
        system_prompt = kwargs.get("system_prompt", "You are a helpful assistant.")

        headers = self._build_headers()
        payload = {
            "model": model,
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": prompt},
            ],
            "temperature": temperature,
            "max_tokens": max_tokens,
        }

        start = self._start_timer()
        async with httpx.AsyncClient(timeout=kwargs.get("timeout", 30.0)) as client:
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

        choice = data["choices"][0]
        usage = data.get("usage", {})
        tokens_used = usage.get("total_tokens", 0)

        self._log_query(model, tokens_used, latency)

        return ProviderResponse(
            text=choice["message"]["content"],
            model=data.get("model", model),
            tokens_used=tokens_used,
            latency_ms=latency,
            confidence=1.0,
            metadata={
                "finish_reason": choice.get("finish_reason"),
                "prompt_tokens": usage.get("prompt_tokens", 0),
                "completion_tokens": usage.get("completion_tokens", 0),
                "provider": self.name,
            },
        )

    # ------------------------------------------------------------------
    # Health check
    # ------------------------------------------------------------------

    async def check_health(self) -> bool:
        """Verify Mistral API reachability."""
        if not self.is_available:
            return False
        try:
            headers = self._build_headers()
            async with httpx.AsyncClient(timeout=10.0) as client:
                resp = await client.get(
                    "https://api.mistral.ai/v1/models", headers=headers
                )
                healthy = resp.status_code == 200
                self.is_available = healthy
                return healthy
        except Exception as exc:
            logger.warning("Mistral health check failed: %s", exc)
            self.is_available = False
            return False
