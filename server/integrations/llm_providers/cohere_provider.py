"""
C.I.P.H.E.R. v3.0 - Cohere Provider
Tier 4 (Specialized) -- Command R+, Command R
"""

import logging
from typing import Any, Optional

import httpx

from .base_provider import BaseProvider, ProviderResponse

logger = logging.getLogger("cipher.llm_providers.cohere")


class CohereProvider(BaseProvider):
    """Cohere Chat API wrapper."""

    name = "cohere"
    tier = 4
    cost_per_1m_tokens = 3.00
    models = ["command-r-plus", "command-r"]
    default_model = "command-r-plus"
    base_endpoint = "https://api.cohere.ai/v1/chat"

    def __init__(self, api_key: Optional[str] = None) -> None:
        super().__init__(api_key=api_key, env_var="COHERE_API_KEY")

    def _build_headers(self, extra: Optional[dict[str, str]] = None) -> dict[str, str]:
        """Cohere uses Bearer token auth."""
        headers = {
            "Content-Type": "application/json",
            "Authorization": f"Bearer {self.api_key}",
            "Accept": "application/json",
        }
        if extra:
            headers.update(extra)
        return headers

    # ------------------------------------------------------------------
    # Query
    # ------------------------------------------------------------------

    async def query(self, prompt: str, **kwargs: Any) -> ProviderResponse:
        """Send a chat request to the Cohere API."""
        model = kwargs.get("model", self.default_model)
        temperature = kwargs.get("temperature", 0.7)
        max_tokens = kwargs.get("max_tokens", 4096)
        preamble = kwargs.get("system_prompt", "You are a helpful assistant.")

        headers = self._build_headers()
        payload: dict[str, Any] = {
            "model": model,
            "message": prompt,
            "temperature": temperature,
            "max_tokens": max_tokens,
            "preamble": preamble,
        }

        # Optional: conversation history
        chat_history = kwargs.get("chat_history")
        if chat_history:
            payload["chat_history"] = chat_history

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

        text = data.get("text", "")
        # Cohere provides token counts in meta
        meta = data.get("meta", {})
        billed_units = meta.get("billed_units", {})
        input_tokens = billed_units.get("input_tokens", 0)
        output_tokens = billed_units.get("output_tokens", 0)
        tokens_used = input_tokens + output_tokens

        self._log_query(model, tokens_used, latency)

        return ProviderResponse(
            text=text,
            model=model,
            tokens_used=tokens_used,
            latency_ms=latency,
            confidence=1.0,
            metadata={
                "finish_reason": data.get("finish_reason"),
                "input_tokens": input_tokens,
                "output_tokens": output_tokens,
                "citations": data.get("citations", []),
                "provider": self.name,
            },
        )

    # ------------------------------------------------------------------
    # Health check
    # ------------------------------------------------------------------

    async def check_health(self) -> bool:
        """Verify Cohere API reachability."""
        if not self.is_available:
            return False
        try:
            headers = self._build_headers()
            payload = {
                "model": "command-r",
                "message": "ping",
                "max_tokens": 1,
            }
            async with httpx.AsyncClient(timeout=10.0) as client:
                resp = await client.post(
                    self.base_endpoint, headers=headers, json=payload
                )
                healthy = resp.status_code == 200
                self.is_available = healthy
                return healthy
        except Exception as exc:
            logger.warning("Cohere health check failed: %s", exc)
            self.is_available = False
            return False
