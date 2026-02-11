"""
C.I.P.H.E.R. v3.0 - HuggingFace Inference Provider
Tier 4 (Specialized) -- Llama 3 8B and other hosted models
"""

import logging
from typing import Any, Optional

import httpx

from .base_provider import BaseProvider, ProviderResponse

logger = logging.getLogger("cipher.llm_providers.huggingface")


class HuggingFaceProvider(BaseProvider):
    """HuggingFace Inference API wrapper."""

    name = "huggingface"
    tier = 4
    cost_per_1m_tokens = 0.0
    models = ["meta-llama/Llama-3-8b-chat-hf"]
    default_model = "meta-llama/Llama-3-8b-chat-hf"
    base_endpoint = "https://api-inference.huggingface.co/models"

    def __init__(self, api_key: Optional[str] = None) -> None:
        super().__init__(api_key=api_key, env_var="HUGGINGFACE_API_KEY")

    def _endpoint_for(self, model: str) -> str:
        """Build the full inference endpoint for a given model."""
        return f"{self.base_endpoint}/{model}"

    # ------------------------------------------------------------------
    # Query
    # ------------------------------------------------------------------

    async def query(self, prompt: str, **kwargs: Any) -> ProviderResponse:
        """Send an inference request to the HuggingFace Inference API."""
        model = kwargs.get("model", self.default_model)
        temperature = kwargs.get("temperature", 0.7)
        max_tokens = kwargs.get("max_tokens", 4096)
        system_prompt = kwargs.get("system_prompt", "You are a helpful assistant.")

        headers = self._build_headers()

        # HuggingFace Inference API uses a different payload format
        full_prompt = f"<|system|>\n{system_prompt}\n<|user|>\n{prompt}\n<|assistant|>\n"
        payload: dict[str, Any] = {
            "inputs": full_prompt,
            "parameters": {
                "max_new_tokens": max_tokens,
                "temperature": temperature,
                "return_full_text": False,
                "do_sample": True,
            },
        }

        url = self._endpoint_for(model)
        start = self._start_timer()
        async with httpx.AsyncClient(timeout=kwargs.get("timeout", 60.0)) as client:
            for attempt in range(kwargs.get("max_retries", 3)):
                response = await client.post(url, headers=headers, json=payload)

                # Model may be loading (503)
                if response.status_code == 503:
                    estimated_time = response.json().get("estimated_time", 20.0)
                    logger.info(
                        "HuggingFace model '%s' is loading. ETA: %.1fs",
                        model,
                        estimated_time,
                    )
                    import asyncio
                    await asyncio.sleep(min(estimated_time, 30.0))
                    continue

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

        # HuggingFace returns a list of generated text objects
        if isinstance(data, list) and len(data) > 0:
            text = data[0].get("generated_text", "")
        elif isinstance(data, dict):
            text = data.get("generated_text", "")
        else:
            text = str(data)

        # HuggingFace Inference API does not always return token counts
        estimated_tokens = len(prompt.split()) + len(text.split())

        self._log_query(model, estimated_tokens, latency)

        return ProviderResponse(
            text=text,
            model=model,
            tokens_used=estimated_tokens,
            latency_ms=latency,
            confidence=0.8,
            metadata={
                "provider": self.name,
                "estimated_tokens": True,
            },
        )

    # ------------------------------------------------------------------
    # Health check
    # ------------------------------------------------------------------

    async def check_health(self) -> bool:
        """Verify HuggingFace Inference API reachability."""
        if not self.is_available:
            return False
        try:
            headers = self._build_headers()
            url = self._endpoint_for(self.default_model)
            payload = {"inputs": "ping", "parameters": {"max_new_tokens": 1}}
            async with httpx.AsyncClient(timeout=15.0) as client:
                resp = await client.post(url, headers=headers, json=payload)
                # 200 = ready, 503 = model loading (still reachable)
                healthy = resp.status_code in (200, 503)
                self.is_available = healthy
                return healthy
        except Exception as exc:
            logger.warning("HuggingFace health check failed: %s", exc)
            self.is_available = False
            return False
