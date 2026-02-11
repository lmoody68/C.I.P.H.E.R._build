"""
C.I.P.H.E.R. v3.0 - Token Bucket Rate Limiter
Thread-safe, async-compatible rate limiter for per-provider request/token throttling.
"""

import asyncio
import time
import logging
from dataclasses import dataclass, field
from typing import Optional

logger = logging.getLogger("cipher.llm_providers.rate_limiter")


@dataclass
class _Bucket:
    """Internal token-bucket state for a single provider."""
    requests_per_minute: int = 60
    tokens_per_minute: int = 100000
    # Current token counts (refill over time)
    request_tokens: float = 0.0
    token_tokens: float = 0.0
    last_refill: float = field(default_factory=time.monotonic)


class RateLimiter:
    """
    Per-provider token-bucket rate limiter.

    Each provider has two buckets:
      1. **request bucket** -- limits requests per minute.
      2. **token bucket** -- limits tokens per minute.

    Both refill linearly over time. ``acquire()`` returns True only when
    the provider has capacity in both buckets.

    Thread-safe via ``asyncio.Lock`` (one lock per provider).
    """

    def __init__(self) -> None:
        self._buckets: dict[str, _Bucket] = {}
        self._locks: dict[str, asyncio.Lock] = {}

    # ------------------------------------------------------------------
    # Configuration
    # ------------------------------------------------------------------

    def register(
        self,
        provider_name: str,
        requests_per_minute: int = 60,
        tokens_per_minute: int = 100000,
    ) -> None:
        """
        Register (or re-register) a provider with its rate-limit config.

        Args:
            provider_name:      Unique identifier for the provider.
            requests_per_minute: Max requests allowed per minute.
            tokens_per_minute:   Max tokens allowed per minute (0 = unlimited).
        """
        self._buckets[provider_name] = _Bucket(
            requests_per_minute=requests_per_minute,
            tokens_per_minute=tokens_per_minute,
            request_tokens=float(requests_per_minute),
            token_tokens=float(tokens_per_minute),
            last_refill=time.monotonic(),
        )
        if provider_name not in self._locks:
            self._locks[provider_name] = asyncio.Lock()
        logger.info(
            "Rate limiter registered: %s  (req/min=%d, tok/min=%d)",
            provider_name,
            requests_per_minute,
            tokens_per_minute,
        )

    # ------------------------------------------------------------------
    # Acquire
    # ------------------------------------------------------------------

    async def acquire(
        self,
        provider_name: str,
        token_cost: int = 1,
    ) -> bool:
        """
        Attempt to acquire capacity for one request with *token_cost* tokens.

        Returns True if within limits (and decrements buckets).
        Returns False if the provider would exceed its rate limit.

        Args:
            provider_name: The provider to check.
            token_cost:    Estimated token usage for this request.
        """
        if provider_name not in self._buckets:
            # Unknown provider -- allow by default (no limiter configured).
            return True

        lock = self._locks[provider_name]
        async with lock:
            bucket = self._buckets[provider_name]
            self._refill(bucket)

            # Check request capacity
            if bucket.request_tokens < 1.0:
                logger.debug(
                    "Rate limit hit (requests) for %s. Available: %.2f",
                    provider_name,
                    bucket.request_tokens,
                )
                return False

            # Check token capacity (skip if tokens_per_minute == 0 = unlimited)
            if bucket.tokens_per_minute > 0 and bucket.token_tokens < token_cost:
                logger.debug(
                    "Rate limit hit (tokens) for %s. Available: %.0f, Needed: %d",
                    provider_name,
                    bucket.token_tokens,
                    token_cost,
                )
                return False

            # Consume
            bucket.request_tokens -= 1.0
            if bucket.tokens_per_minute > 0:
                bucket.token_tokens -= token_cost

            return True

    # ------------------------------------------------------------------
    # Wait-based acquire (blocks until capacity is available)
    # ------------------------------------------------------------------

    async def acquire_wait(
        self,
        provider_name: str,
        token_cost: int = 1,
        timeout: float = 60.0,
        poll_interval: float = 0.1,
    ) -> bool:
        """
        Like ``acquire()``, but waits up to *timeout* seconds for capacity.

        Args:
            provider_name: The provider to check.
            token_cost:    Estimated token usage.
            timeout:       Max seconds to wait.
            poll_interval: Seconds between retry polls.

        Returns:
            True if acquired within the timeout, False otherwise.
        """
        deadline = time.monotonic() + timeout
        while time.monotonic() < deadline:
            if await self.acquire(provider_name, token_cost):
                return True
            await asyncio.sleep(poll_interval)
        return False

    # ------------------------------------------------------------------
    # Reset
    # ------------------------------------------------------------------

    def reset(self, provider_name: Optional[str] = None) -> None:
        """
        Reset bucket(s) to full capacity.

        Args:
            provider_name: Reset a single provider. If None, reset all.
        """
        targets = (
            [provider_name] if provider_name else list(self._buckets.keys())
        )
        for name in targets:
            bucket = self._buckets.get(name)
            if bucket:
                bucket.request_tokens = float(bucket.requests_per_minute)
                bucket.token_tokens = float(bucket.tokens_per_minute)
                bucket.last_refill = time.monotonic()
                logger.info("Rate limiter reset for %s", name)

    # ------------------------------------------------------------------
    # Status
    # ------------------------------------------------------------------

    def get_status(self, provider_name: str) -> dict:
        """Return current bucket status for a provider."""
        bucket = self._buckets.get(provider_name)
        if not bucket:
            return {"provider": provider_name, "registered": False}
        self._refill(bucket)
        return {
            "provider": provider_name,
            "registered": True,
            "requests_remaining": round(bucket.request_tokens, 2),
            "requests_per_minute": bucket.requests_per_minute,
            "tokens_remaining": round(bucket.token_tokens, 0),
            "tokens_per_minute": bucket.tokens_per_minute,
        }

    # ------------------------------------------------------------------
    # Internal
    # ------------------------------------------------------------------

    @staticmethod
    def _refill(bucket: _Bucket) -> None:
        """Linearly refill bucket tokens based on elapsed time."""
        now = time.monotonic()
        elapsed_minutes = (now - bucket.last_refill) / 60.0
        bucket.last_refill = now

        # Refill request tokens
        bucket.request_tokens = min(
            float(bucket.requests_per_minute),
            bucket.request_tokens + elapsed_minutes * bucket.requests_per_minute,
        )

        # Refill token tokens
        if bucket.tokens_per_minute > 0:
            bucket.token_tokens = min(
                float(bucket.tokens_per_minute),
                bucket.token_tokens + elapsed_minutes * bucket.tokens_per_minute,
            )


# ---------------------------------------------------------------------------
# Module-level singleton for convenience
# ---------------------------------------------------------------------------
rate_limiter = RateLimiter()
