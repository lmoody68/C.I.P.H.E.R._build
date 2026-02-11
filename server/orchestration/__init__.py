"""
C.I.P.H.E.R. v3.0 - Multi-LLM Orchestration Engine
====================================================

Coordinates multiple LLM providers to deliver consensus-driven,
cross-validated answers with cost optimization and smart routing.

Modules:
    multi_llm_professor  - Main orchestrator (MultiLLMProfessor)
    provider_router      - Smart topic-based provider routing
    consensus_builder    - Multi-response consensus with agreement scoring
    response_synthesizer - Final response formatting and merging
    verification_engine  - Cross-reference fact-checking
    cost_optimizer       - Budget tracking and cost-aware selection
    specializations      - Topic classification and provider mappings
"""

from server.orchestration.multi_llm_professor import (
    MultiLLMProfessor,
    OrchestratedResponse,
    CONSENSUS_MODES,
)
from server.orchestration.provider_router import (
    ProviderRouter,
    RoutingDecision,
    FALLBACK_CHAINS,
)
from server.orchestration.consensus_builder import (
    ConsensusBuilder,
    ConsensusResult,
    Dissent,
)
from server.orchestration.response_synthesizer import (
    ResponseSynthesizer,
    SynthesizedResponse,
    SourceCitation,
)
from server.orchestration.verification_engine import (
    VerificationEngine,
    VerificationResult,
    Claim,
    Contradiction,
)
from server.orchestration.cost_optimizer import (
    CostOptimizer,
    CostReport,
    CostRecord,
    PROVIDER_COSTS,
)
from server.orchestration.specializations import (
    classify_topic,
    get_expert_providers,
    ClassificationResult,
    SPECIALIZATIONS,
    TOPIC_MATH,
    TOPIC_CODE,
    TOPIC_CONCEPT,
    TOPIC_RESEARCH,
    TOPIC_TROUBLESHOOTING,
    TOPIC_QUICK,
    TOPIC_GENERAL,
    ALL_TOPICS,
)


def create_professor(
    providers: dict | None = None,
    session_budget: float | None = None,
    daily_budget: float | None = None,
    default_mode: str = "balanced",
    query_timeout: float = 30.0,
) -> MultiLLMProfessor:
    """
    Factory function that wires all orchestration components together
    and returns a fully configured MultiLLMProfessor.

    Args:
        providers:      Dict mapping provider names to BaseProvider instances.
                        Pass None to create an orchestrator with no providers
                        (providers can be registered later).
        session_budget: Maximum USD spend per session (None = unlimited).
        daily_budget:   Maximum USD spend per calendar day (None = unlimited).
        default_mode:   Default consensus mode ("fast", "balanced", "thorough", "budget").
        query_timeout:  Maximum seconds to wait for a single provider query.

    Returns:
        A fully assembled MultiLLMProfessor instance.

    Example::

        from server.orchestration import create_professor

        professor = create_professor(
            providers={"claude": claude_provider, "gemini": gemini_provider},
            session_budget=1.00,
            default_mode="balanced",
        )

        result = await professor.ask("Explain TCP/IP", consensus_mode="balanced")
        print(result.to_dict())
    """
    providers = providers or {}

    # 1. Cost optimizer
    cost_optimizer = CostOptimizer(
        session_budget=session_budget,
        daily_budget=daily_budget,
    )

    # 2. Provider router
    available = set(
        name for name, p in providers.items() if p.is_available
    ) if providers else None

    router = ProviderRouter(
        cost_optimizer=cost_optimizer,
        available_providers=available,
        max_providers=CONSENSUS_MODES.get(default_mode, {}).get("max_providers", 3),
    )

    # 3. Consensus builder
    consensus_builder = ConsensusBuilder()

    # 4. Response synthesizer
    synthesizer = ResponseSynthesizer()

    # 5. Verification engine
    verification_engine = VerificationEngine()

    # 6. Assemble the professor
    professor = MultiLLMProfessor(
        providers=providers,
        router=router,
        consensus_builder=consensus_builder,
        synthesizer=synthesizer,
        verification_engine=verification_engine,
        cost_optimizer=cost_optimizer,
        default_mode=default_mode,
        query_timeout=query_timeout,
    )

    return professor


__all__ = [
    # Main orchestrator
    "MultiLLMProfessor",
    "OrchestratedResponse",
    "CONSENSUS_MODES",
    # Router
    "ProviderRouter",
    "RoutingDecision",
    "FALLBACK_CHAINS",
    # Consensus
    "ConsensusBuilder",
    "ConsensusResult",
    "Dissent",
    # Synthesizer
    "ResponseSynthesizer",
    "SynthesizedResponse",
    "SourceCitation",
    # Verification
    "VerificationEngine",
    "VerificationResult",
    "Claim",
    "Contradiction",
    # Cost
    "CostOptimizer",
    "CostReport",
    "CostRecord",
    "PROVIDER_COSTS",
    # Specializations
    "classify_topic",
    "get_expert_providers",
    "ClassificationResult",
    "SPECIALIZATIONS",
    "TOPIC_MATH",
    "TOPIC_CODE",
    "TOPIC_CONCEPT",
    "TOPIC_RESEARCH",
    "TOPIC_TROUBLESHOOTING",
    "TOPIC_QUICK",
    "TOPIC_GENERAL",
    "ALL_TOPICS",
    # Factory
    "create_professor",
]
