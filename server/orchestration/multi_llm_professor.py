"""
C.I.P.H.E.R. v3.0 - Multi-LLM Professor
Main orchestrator that coordinates all orchestration modules to deliver
consensus-driven, multi-provider answers to user questions.

Workflow:
  1. Classify the topic
  2. Route to optimal providers
  3. Query providers in parallel
  4. Build consensus from responses
  5. Synthesize a final response
  6. Verify and fact-check
"""

import asyncio
import logging
import time
from dataclasses import dataclass, field
from typing import Any, Optional

from server.integrations.llm_providers.base_provider import BaseProvider, ProviderResponse
from server.orchestration.specializations import classify_topic, ClassificationResult
from server.orchestration.provider_router import ProviderRouter, RoutingDecision
from server.orchestration.consensus_builder import ConsensusBuilder, ConsensusResult
from server.orchestration.response_synthesizer import ResponseSynthesizer, SynthesizedResponse
from server.orchestration.verification_engine import VerificationEngine, VerificationResult
from server.orchestration.cost_optimizer import CostOptimizer

logger = logging.getLogger("cipher.orchestration.multi_llm_professor")


# ---------------------------------------------------------------------------
# Consensus modes
# ---------------------------------------------------------------------------

CONSENSUS_MODES = {
    "fast": {
        "description": "Minimal providers, fastest response",
        "max_providers": 2,
        "verify": False,
    },
    "balanced": {
        "description": "Good coverage with reasonable cost",
        "max_providers": 3,
        "verify": True,
    },
    "thorough": {
        "description": "Maximum providers, full verification",
        "max_providers": 5,
        "verify": True,
    },
    "budget": {
        "description": "Free/cheap providers only",
        "max_providers": 3,
        "verify": False,
    },
}


@dataclass
class OrchestratedResponse:
    """Complete response from the Multi-LLM Professor."""
    consensus: dict[str, Any]
    individual_responses: list[dict[str, Any]]
    agreement_score: float
    dissenting_views: list[dict[str, Any]]
    sources: list[dict[str, Any]]
    cost: float
    latency: float
    topic: str
    classification: dict[str, Any]
    routing: dict[str, Any]
    verification: Optional[dict[str, Any]]
    consensus_mode: str

    def to_dict(self) -> dict[str, Any]:
        return {
            "consensus": self.consensus,
            "individual_responses": self.individual_responses,
            "agreement_score": self.agreement_score,
            "dissenting_views": self.dissenting_views,
            "sources": self.sources,
            "cost": round(self.cost, 6),
            "latency": round(self.latency, 2),
            "topic": self.topic,
            "classification": self.classification,
            "routing": self.routing,
            "verification": self.verification,
            "consensus_mode": self.consensus_mode,
        }


class MultiLLMProfessor:
    """
    Main orchestrator for C.I.P.H.E.R.'s Multi-LLM system.

    Coordinates topic classification, provider routing, parallel querying,
    consensus building, response synthesis, and verification to produce
    high-quality, cross-validated answers.

    Args:
        providers:            Dict mapping provider names to BaseProvider instances.
        router:               ProviderRouter instance for intelligent routing.
        consensus_builder:    ConsensusBuilder for building agreement.
        synthesizer:          ResponseSynthesizer for final output.
        verification_engine:  VerificationEngine for fact-checking.
        cost_optimizer:       CostOptimizer for budget management.
        default_mode:         Default consensus mode ("fast", "balanced", "thorough", "budget").
        query_timeout:        Maximum seconds to wait for a single provider query.
    """

    def __init__(
        self,
        providers: Optional[dict[str, BaseProvider]] = None,
        router: Optional[ProviderRouter] = None,
        consensus_builder: Optional[ConsensusBuilder] = None,
        synthesizer: Optional[ResponseSynthesizer] = None,
        verification_engine: Optional[VerificationEngine] = None,
        cost_optimizer: Optional[CostOptimizer] = None,
        default_mode: str = "balanced",
        query_timeout: float = 30.0,
    ):
        self.providers = providers or {}
        self.cost_optimizer = cost_optimizer or CostOptimizer()
        self.router = router or ProviderRouter(
            cost_optimizer=self.cost_optimizer,
            available_providers=set(self.providers.keys()) if self.providers else None,
        )
        self.consensus_builder = consensus_builder or ConsensusBuilder()
        self.synthesizer = synthesizer or ResponseSynthesizer()
        self.verification_engine = verification_engine or VerificationEngine()
        self.default_mode = default_mode
        self.query_timeout = query_timeout

        # Stats
        self._total_queries = 0
        self._total_cost = 0.0
        self._total_latency_ms = 0.0

        logger.info(
            "MultiLLMProfessor initialized: %d providers, default_mode=%s, timeout=%.1fs",
            len(self.providers),
            default_mode,
            query_timeout,
        )

    # ------------------------------------------------------------------
    # Main entry point
    # ------------------------------------------------------------------

    async def ask(
        self,
        question: str,
        topic: Optional[str] = None,
        providers: Optional[list[str]] = None,
        consensus_mode: str = "balanced",
    ) -> OrchestratedResponse:
        """
        Ask a question and get a consensus-driven multi-provider answer.

        Args:
            question:       The user's question or prompt.
            topic:          Pre-classified topic (auto-classified if None).
            providers:      Explicit list of provider names (auto-routed if None).
            consensus_mode: One of "fast", "balanced", "thorough", "budget".

        Returns:
            OrchestratedResponse with full results from the orchestration pipeline.
        """
        start_time = time.perf_counter()
        mode_config = CONSENSUS_MODES.get(consensus_mode, CONSENSUS_MODES["balanced"])

        logger.info(
            "Professor.ask(): question=%s...  mode=%s",
            question[:60],
            consensus_mode,
        )

        # --- Step 1: Classify topic ---
        if topic:
            classification = ClassificationResult(
                topic=topic, confidence=1.0, scores={}, matched_keywords=[]
            )
        else:
            classification = classify_topic(question)
        resolved_topic = classification.topic

        logger.debug("Topic classified: %s (confidence=%.2f)", resolved_topic, classification.confidence)

        # --- Step 2: Route to providers ---
        if providers:
            # Use explicit provider list; still build a routing decision for metadata
            routing_decision = RoutingDecision(
                providers=providers[:mode_config["max_providers"]],
                topic=resolved_topic,
                classification=classification,
            )
        else:
            budget = self._get_mode_budget(consensus_mode)
            self.router.max_providers = mode_config["max_providers"]
            routing_decision = self.router.route(
                topic=resolved_topic,
                query=question,
                budget=budget,
                prompt_tokens=self._estimate_tokens(question),
            )

        selected_providers = routing_decision.providers
        logger.debug("Routed to providers: %s", selected_providers)

        # --- Step 3: Query providers in parallel ---
        individual_responses = await self._query_providers_parallel(
            question, selected_providers
        )

        # --- Step 4: Build consensus ---
        consensus_result = self.consensus_builder.build_consensus(individual_responses)

        # --- Step 5: Synthesize response ---
        synthesized = self.synthesizer.synthesize(
            consensus=consensus_result,
            individual_responses=individual_responses,
            topic=resolved_topic,
        )

        # --- Step 6: Verify (if mode requires it) ---
        verification: Optional[VerificationResult] = None
        if mode_config["verify"] and len(individual_responses) >= 2:
            verification = self.verification_engine.verify(
                response=consensus_result.consensus_text,
                topic=resolved_topic,
                individual_responses=individual_responses,
                consensus=consensus_result,
            )

        # --- Step 7: Record costs ---
        total_cost = 0.0
        for resp in individual_responses:
            provider_name = resp.metadata.get("provider", "unknown")
            # Estimate output tokens as half of total tokens_used for cost split
            input_tokens = max(resp.tokens_used // 2, 1)
            output_tokens = resp.tokens_used - input_tokens
            self.cost_optimizer.record_cost(provider_name, input_tokens, output_tokens)
            total_cost += self.cost_optimizer.estimate_single(
                provider_name, input_tokens, output_tokens
            )

        # --- Step 8: Compute latency ---
        elapsed_ms = (time.perf_counter() - start_time) * 1000.0

        # Update stats
        self._total_queries += 1
        self._total_cost += total_cost
        self._total_latency_ms += elapsed_ms

        # --- Build final response ---
        result = OrchestratedResponse(
            consensus=synthesized.to_dict(),
            individual_responses=[r.to_dict() for r in individual_responses],
            agreement_score=consensus_result.agreement_score,
            dissenting_views=[d.to_dict() for d in consensus_result.dissenting_views],
            sources=[s.to_dict() for s in synthesized.sources],
            cost=total_cost,
            latency=elapsed_ms,
            topic=resolved_topic,
            classification=classification.to_dict(),
            routing=routing_decision.to_dict(),
            verification=verification.to_dict() if verification else None,
            consensus_mode=consensus_mode,
        )

        logger.info(
            "Professor.ask() complete: topic=%s  providers=%d  agreement=%.1f%%  cost=$%.4f  latency=%.0fms",
            resolved_topic,
            len(individual_responses),
            consensus_result.agreement_score,
            total_cost,
            elapsed_ms,
        )

        return result

    # ------------------------------------------------------------------
    # Parallel provider querying
    # ------------------------------------------------------------------

    async def _query_providers_parallel(
        self,
        question: str,
        provider_names: list[str],
    ) -> list[ProviderResponse]:
        """
        Query multiple providers in parallel with timeout handling.

        Args:
            question:       The prompt to send.
            provider_names: Names of providers to query.

        Returns:
            List of successful ProviderResponse objects (failed queries are excluded).
        """
        tasks = []
        for name in provider_names:
            provider = self.providers.get(name)
            if provider and provider.is_available:
                tasks.append(self._query_single_provider(name, provider, question))
            else:
                logger.warning("Provider '%s' not available; skipping.", name)

        if not tasks:
            logger.warning("No providers available for querying.")
            return []

        # Run all queries concurrently with timeout
        results = await asyncio.gather(*tasks, return_exceptions=True)

        responses: list[ProviderResponse] = []
        for i, result in enumerate(results):
            if isinstance(result, Exception):
                logger.error(
                    "Provider query failed: %s",
                    str(result),
                )
            elif isinstance(result, ProviderResponse):
                responses.append(result)

        logger.debug(
            "Parallel query: %d/%d providers responded successfully.",
            len(responses),
            len(tasks),
        )

        return responses

    async def _query_single_provider(
        self,
        name: str,
        provider: BaseProvider,
        question: str,
    ) -> ProviderResponse:
        """
        Query a single provider with timeout.

        Args:
            name:     Provider name (for metadata tagging).
            provider: The BaseProvider instance.
            question: The prompt.

        Returns:
            ProviderResponse with provider metadata attached.
        """
        try:
            response = await asyncio.wait_for(
                provider.query(question),
                timeout=self.query_timeout,
            )

            # Tag response with provider name for downstream processing
            response.metadata["provider"] = name

            logger.debug(
                "Provider '%s' responded: %d tokens, %.1fms",
                name,
                response.tokens_used,
                response.latency_ms,
            )

            return response

        except asyncio.TimeoutError:
            logger.warning("Provider '%s' timed out after %.1fs.", name, self.query_timeout)
            raise
        except Exception as exc:
            logger.error("Provider '%s' query error: %s", name, exc)
            raise

    # ------------------------------------------------------------------
    # Utility helpers
    # ------------------------------------------------------------------

    @staticmethod
    def _estimate_tokens(text: str) -> int:
        """Rough token estimate (~4 chars per token)."""
        return max(len(text) // 4, 1)

    @staticmethod
    def _get_mode_budget(mode: str) -> Optional[float]:
        """Return per-query budget hint for the given consensus mode."""
        budgets = {
            "fast": 0.01,
            "balanced": 0.05,
            "thorough": 0.20,
            "budget": 0.005,
        }
        return budgets.get(mode)

    # ------------------------------------------------------------------
    # Provider management
    # ------------------------------------------------------------------

    def register_provider(self, name: str, provider: BaseProvider) -> None:
        """Register a new provider at runtime."""
        self.providers[name] = provider
        if self.router.available_providers is not None:
            if provider.is_available:
                self.router.available_providers.add(name)
        logger.info("Provider registered: %s (available=%s)", name, provider.is_available)

    def remove_provider(self, name: str) -> None:
        """Remove a provider at runtime."""
        self.providers.pop(name, None)
        if self.router.available_providers is not None:
            self.router.available_providers.discard(name)
        logger.info("Provider removed: %s", name)

    def get_available_providers(self) -> list[str]:
        """Return names of all currently available providers."""
        return [
            name for name, p in self.providers.items() if p.is_available
        ]

    # ------------------------------------------------------------------
    # Stats / reporting
    # ------------------------------------------------------------------

    def get_stats(self) -> dict[str, Any]:
        """Return orchestrator statistics."""
        avg_latency = (
            self._total_latency_ms / self._total_queries
            if self._total_queries > 0
            else 0.0
        )
        return {
            "total_queries": self._total_queries,
            "total_cost_usd": round(self._total_cost, 6),
            "total_latency_ms": round(self._total_latency_ms, 2),
            "avg_latency_ms": round(avg_latency, 2),
            "registered_providers": list(self.providers.keys()),
            "available_providers": self.get_available_providers(),
            "default_mode": self.default_mode,
            "cost_report": self.cost_optimizer.get_session_report().to_dict(),
        }
