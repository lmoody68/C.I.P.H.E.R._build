"""
C.I.P.H.E.R. v3.0 - Google Gemini Provider
Tier 1 (Free) -- Gemini 2.0 Flash, Gemini 1.5 Pro
"""

import logging
from typing import Any, Optional

import httpx

from .base_provider import BaseProvider, ProviderResponse

logger = logging.getLogger("cipher.llm_providers.google")


class GoogleProvider(BaseProvider):
    """Google Generative Language (Gemini) API wrapper."""

    name = "google"
    tier = 1
    cost_per_1m_tokens = 0.0
    models = ["gemini-2.0-flash", "gemini-1.5-pro"]
    default_model = "gemini-2.0-flash"
    base_endpoint = "https://generativelanguage.googleapis.com/v1beta/models"

    def __init__(self, api_key: Optional[str] = None) -> None:
        super().__init__(api_key=api_key, env_var="GOOGLE_API_KEY")

    def _endpoint_for(self, model: str) -> str:
        """Build the full endpoint URL for a given model."""
        return f"{self.base_endpoint}/{model}:generateContent?key={self.api_key}"

    def _build_headers(self, extra: Optional[dict[str, str]] = None) -> dict[str, str]:
        """Google Gemini uses API-key in the query string, not Bearer."""
        headers = {"Content-Type": "application/json"}
        if extra:
            headers.update(extra)
        return headers

    # ------------------------------------------------------------------
    # Query
    # ------------------------------------------------------------------

    async def query(self, prompt: str, **kwargs: Any) -> ProviderResponse:
        """Send a generateContent request to Google Gemini."""
        model = kwargs.get("model", self.default_model)
        temperature = kwargs.get("temperature", 0.7)
        max_tokens = kwargs.get("max_tokens", 4096)

        headers = self._build_headers()
        payload: dict[str, Any] = {
            "contents": [
                {
                    "parts": [{"text": prompt}],
                }
            ],
            "generationConfig": {
                "temperature": temperature,
                "maxOutputTokens": max_tokens,
            },
        }

        url = self._endpoint_for(model)
        start = self._start_timer()
        async with httpx.AsyncClient(timeout=kwargs.get("timeout", 30.0)) as client:
            for attempt in range(kwargs.get("max_retries", 3)):
                response = await client.post(url, headers=headers, json=payload)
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

        # Extract text from Gemini response
        candidates = data.get("candidates", [])
        text = ""
        if candidates:
            parts = candidates[0].get("content", {}).get("parts", [])
            text = "".join(part.get("text", "") for part in parts)

        # Gemini provides usage metadata
        usage_meta = data.get("usageMetadata", {})
        prompt_tokens = usage_meta.get("promptTokenCount", 0)
        completion_tokens = usage_meta.get("candidatesTokenCount", 0)
        tokens_used = prompt_tokens + completion_tokens

        self._log_query(model, tokens_used, latency)

        return ProviderResponse(
            text=text,
            model=model,
            tokens_used=tokens_used,
            latency_ms=latency,
            confidence=1.0,
            metadata={
                "finish_reason": candidates[0].get("finishReason") if candidates else None,
                "prompt_tokens": prompt_tokens,
                "completion_tokens": completion_tokens,
                "safety_ratings": candidates[0].get("safetyRatings", []) if candidates else [],
                "provider": self.name,
            },
        )

    # ------------------------------------------------------------------
    # Health check
    # ------------------------------------------------------------------

    async def check_health(self) -> bool:
        """Verify Google Gemini API reachability."""
        if not self.is_available:
            return False
        try:
            url = f"{self.base_endpoint}?key={self.api_key}"
            async with httpx.AsyncClient(timeout=10.0) as client:
                resp = await client.get(url)
                healthy = resp.status_code == 200
                self.is_available = healthy
                return healthy
        except Exception as exc:
            logger.warning("Google health check failed: %s", exc)
            self.is_available = False
            return False
