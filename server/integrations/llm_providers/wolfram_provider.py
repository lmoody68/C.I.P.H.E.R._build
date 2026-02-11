"""
C.I.P.H.E.R. v3.0 - WolframAlpha Provider
Tier 4 (Specialized) -- Short Answers API + Full Results API
"""

import logging
import urllib.parse
from typing import Any, Optional

import httpx

from .base_provider import BaseProvider, ProviderResponse

logger = logging.getLogger("cipher.llm_providers.wolfram")


class WolframProvider(BaseProvider):
    """
    WolframAlpha API wrapper.

    Supports two modes:
      - **short-answers**: Simple one-line answer via ``/v1/result``
      - **full-results**: Structured pod-based response via ``/v2/query``
    """

    name = "wolfram"
    tier = 4
    cost_per_1m_tokens = 0.0  # Billed per API call, not tokens
    models = ["short-answers", "full-results"]
    default_model = "short-answers"
    base_endpoint = "https://api.wolframalpha.com"

    SHORT_ANSWERS_URL = "https://api.wolframalpha.com/v1/result"
    FULL_RESULTS_URL = "https://api.wolframalpha.com/v2/query"

    def __init__(self, api_key: Optional[str] = None) -> None:
        super().__init__(api_key=api_key, env_var="WOLFRAM_APP_ID")

    def _build_headers(self, extra: Optional[dict[str, str]] = None) -> dict[str, str]:
        """WolframAlpha uses query-param auth, minimal headers needed."""
        headers = {"Accept": "application/json"}
        if extra:
            headers.update(extra)
        return headers

    # ------------------------------------------------------------------
    # Query
    # ------------------------------------------------------------------

    async def query(self, prompt: str, **kwargs: Any) -> ProviderResponse:
        """
        Query WolframAlpha.

        Use ``model='short-answers'`` for a quick one-liner.
        Use ``model='full-results'`` for detailed pod-based output.
        """
        model = kwargs.get("model", self.default_model)

        if model == "full-results":
            return await self._query_full(prompt, **kwargs)
        return await self._query_short(prompt, **kwargs)

    # ------------------------------------------------------------------
    # Short Answers API
    # ------------------------------------------------------------------

    async def _query_short(self, prompt: str, **kwargs: Any) -> ProviderResponse:
        """Query the WolframAlpha Short Answers API (v1/result)."""
        params = {
            "appid": self.api_key,
            "i": prompt,
        }

        start = self._start_timer()
        async with httpx.AsyncClient(timeout=kwargs.get("timeout", 15.0)) as client:
            response = await client.get(self.SHORT_ANSWERS_URL, params=params)
            response.raise_for_status()

        latency = self._elapsed_ms(start)
        text = response.text.strip()

        self._log_query("short-answers", 0, latency)

        return ProviderResponse(
            text=text,
            model="short-answers",
            tokens_used=0,
            latency_ms=latency,
            confidence=0.95,
            metadata={
                "provider": self.name,
                "api": "short-answers",
                "query": prompt,
            },
        )

    # ------------------------------------------------------------------
    # Full Results API
    # ------------------------------------------------------------------

    async def _query_full(self, prompt: str, **kwargs: Any) -> ProviderResponse:
        """Query the WolframAlpha Full Results API (v2/query)."""
        params = {
            "appid": self.api_key,
            "input": prompt,
            "format": "plaintext",
            "output": "json",
        }

        start = self._start_timer()
        async with httpx.AsyncClient(timeout=kwargs.get("timeout", 20.0)) as client:
            response = await client.get(self.FULL_RESULTS_URL, params=params)
            response.raise_for_status()

        latency = self._elapsed_ms(start)
        data = response.json()

        query_result = data.get("queryresult", {})
        success = query_result.get("success", False)
        pods = query_result.get("pods", [])

        # Extract text from all pods
        sections: list[str] = []
        for pod in pods:
            title = pod.get("title", "")
            subpods = pod.get("subpods", [])
            for subpod in subpods:
                plaintext = subpod.get("plaintext", "")
                if plaintext:
                    sections.append(f"[{title}] {plaintext}")

        text = "\n".join(sections) if sections else "No results found."

        self._log_query("full-results", 0, latency)

        return ProviderResponse(
            text=text,
            model="full-results",
            tokens_used=0,
            latency_ms=latency,
            confidence=0.95 if success else 0.3,
            metadata={
                "provider": self.name,
                "api": "full-results",
                "success": success,
                "num_pods": len(pods),
                "query": prompt,
                "datatypes": query_result.get("datatypes", ""),
            },
        )

    # ------------------------------------------------------------------
    # Health check
    # ------------------------------------------------------------------

    async def check_health(self) -> bool:
        """Verify WolframAlpha API reachability with a simple query."""
        if not self.is_available:
            return False
        try:
            params = {"appid": self.api_key, "i": "1+1"}
            async with httpx.AsyncClient(timeout=10.0) as client:
                resp = await client.get(self.SHORT_ANSWERS_URL, params=params)
                healthy = resp.status_code == 200 and resp.text.strip() == "2"
                self.is_available = healthy
                return healthy
        except Exception as exc:
            logger.warning("WolframAlpha health check failed: %s", exc)
            self.is_available = False
            return False
