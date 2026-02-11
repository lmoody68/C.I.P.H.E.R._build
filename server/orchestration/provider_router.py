"""
C.I.P.H.E.R. v3.0 - Provider Router
Smart routing of queries to optimal LLM providers based on topic,
cost, availability, and specialization.
"""

import logging
from dataclasses import dataclass, field
from typing import Any, Optional

from server.orchestration.specializations import (
    classify_topic,
    get_expert_providers,
    ClassificationResult,
    SPECIALIZATIONS,
    TOPIC_GENERAL,
)
from server.orchestration.cost_optimizer import CostOptimizer

logger = logging.getLogger("cipher.orchestration.provider_router")


# ---------------------------------------------------------------------------
# Fallback chains: if a primary provider is unavailable, try these instead
# ---------------------------------------------------------------------------

FALLBACK_CHAINS: dict[str, list[str]] = {
    "deepseek": ["groq", "together", "gemini"],
    "groq": ["together", "deepseek", "gemini-flash"],
    "together": ["groq", "deepseek", "gemini"],
    "gemini": ["gemini-flash", "claude", "gpt-4"],
    "gemini-flash": ["gemini", "groq", "together"],
    "claude": ["gpt-4", "gemini", "deepseek"],
    "gpt-4": ["claude", "gemini", "deepseek"],
    "perplexity": ["gemini", "claude", "gpt-4"],
    "wolfram": ["deepseek", "gemini", "gpt-4"],
    "arxiv": ["perplexity", "gemini", "claude"],
}


@dataclass
class RoutingDecision:
    """The result of the provider routing process."""
    providers: list[str]
    topic: str
    classification: ClassificationResult
    fallbacks_used: list[str] = field(default_factory=list)
    cost_filtered: list[str] = field(default_factory=list)
    estimated_cost: float = 0.0

    def to_dict(self) -> dict[str, Any]:
        return {
            "providers": self.providers,
            "topic": self.topic,
            "classification": self.classification.to_dict(),
            "fallbacks_used": self.fallbacks_used,
            "cost_filtered": self.cost_filtered,
            "estimated_cost": round(self.estimated_cost, 6),
        }


class ProviderRouter:
    """
    Routes queries to the optimal set of LLM providers based on topic
    classification, cost constraints, and provider availability.

    Args:
        cost_optimizer:      CostOptimizer instance for budget-aware selection.
        available_providers: Set of provider names that are currently online.
                             If None, all providers are assumed available.
        max_providers:       Maximum number of providers to return per query.
    """

    def __init__(
        self,
        cost_optimizer: Optional[CostOptimizer] = None,
        available_providers: Optional[set[str]] = None,
        max_providers: int = 3,
    ):
        self.cost_optimizer = cost_optimizer or CostOptimizer()
        self.available_providers = available_providers
        self.max_providers = max_providers

        logger.info(
            "ProviderRouter initialized  max_providers=%d  available=%s",
            max_providers,
            available_providers or "all",
        )

    # ------------------------------------------------------------------
    # Main routing entry point
    # ------------------------------------------------------------------

    def route(
        self,
        topic: Optional[str] = None,
        query: Optional[str] = None,
        query_type: Optional[str] = None,
        budget: Optional[float] = None,
        prompt_tokens: int = 1000,
    ) -> RoutingDecision:
        """
        Determine the best providers for a query.

        Args:
            topic:         Pre-classified topic (skips classification if provided).
            query:         Raw query text (used for classification if topic is None).
            query_type:    Alias for topic (for backward compatibility).
            budget:        Maximum USD to spend on this query.
            prompt_tokens: Estimated input tokens for cost calculation.

        Returns:
            RoutingDecision with ordered provider list and metadata.
        """
        # Step 1: Classify topic
        if topic:
            classification = ClassificationResult(
                topic=topic, confidence=1.0, scores={}, matched_keywords=[]
            )
        elif query:
            classification = classify_topic(query)
        elif query_type:
            classification = ClassificationResult(
                topic=query_type, confidence=1.0, scores={}, matched_keywords=[]
            )
        else:
            classification = ClassificationResult(
                topic=TOPIC_GENERAL, confidence=0.5, scores={}, matched_keywords=[]
            )

        resolved_topic = classification.topic

        # Step 2: Get expert providers for topic
        expert_providers = get_expert_providers(resolved_topic)

        # Step 3: Check availability and apply fallbacks
        providers, fallbacks_used = self._apply_availability_fallbacks(
            expert_providers
        )

        # Step 4: Cost-aware filtering
        cost_filtered: list[str] = []
        if budget is not None or not self.cost_optimizer.is_within_budget():
            effective_budget = budget
            if effective_budget is None and self.cost_optimizer.session_budget:
                effective_budget = max(
                    self.cost_optimizer.session_budget
                    - self.cost_optimizer.get_session_total(),
                    0.0,
                )

            before = set(providers)
            providers = self.cost_optimizer.optimize_provider_selection(
                providers,
                budget=effective_budget,
                prompt_tokens=prompt_tokens,
            )
            cost_filtered = list(before - set(providers))

        # Step 5: Enforce max_providers limit
        providers = providers[: self.max_providers]

        # Step 6: Estimate cost
        estimated_cost = self.cost_optimizer.estimate_cost(providers, prompt_tokens)

        decision = RoutingDecision(
            providers=providers,
            topic=resolved_topic,
            classification=classification,
            fallbacks_used=fallbacks_used,
            cost_filtered=cost_filtered,
            estimated_cost=estimated_cost,
        )

        logger.info(
            "Routed query: topic=%s  providers=%s  est_cost=$%.6f",
            resolved_topic,
            providers,
            estimated_cost,
        )

        return decision

    # ------------------------------------------------------------------
    # Availability & fallback logic
    # ------------------------------------------------------------------

    def _apply_availability_fallbacks(
        self,
        providers: list[str],
    ) -> tuple[list[str], list[str]]:
        """
        Replace unavailable providers with fallback alternatives.

        Returns:
            (final_providers, list_of_fallbacks_used)
        """
        if self.available_providers is None:
            # All providers assumed available
            return list(providers), []

        result: list[str] = []
        fallbacks_used: list[str] = []
        seen: set[str] = set()

        for provider in providers:
            if provider in self.available_providers and provider not in seen:
                result.append(provider)
                seen.add(provider)
            else:
                # Try fallback chain
                replacement = self._find_fallback(provider, seen)
                if replacement:
                    result.append(replacement)
                    seen.add(replacement)
                    fallbacks_used.append(f"{provider}->{replacement}")
                    logger.debug(
                        "Provider '%s' unavailable; falling back to '%s'.",
                        provider,
                        replacement,
                    )
                else:
                    logger.warning(
                        "Provider '%s' unavailable and no fallback found.", provider
                    )

        return result, fallbacks_used

    def _find_fallback(self, provider: str, exclude: set[str]) -> Optional[str]:
        """Find the first available fallback for a provider."""
        chain = FALLBACK_CHAINS.get(provider, [])
        for fallback in chain:
            if (
                fallback not in exclude
                and self.available_providers is not None
                and fallback in self.available_providers
            ):
                return fallback
        return None

    # ------------------------------------------------------------------
    # Utility
    # ------------------------------------------------------------------

    def update_availability(self, available: set[str]) -> None:
        """Update the set of available providers at runtime."""
        self.available_providers = available
        logger.info("Provider availability updated: %s", available)

    def get_all_routes(self) -> dict[str, list[str]]:
        """Return all topic-to-provider mappings (for admin/debug)."""
        return dict(SPECIALIZATIONS)
