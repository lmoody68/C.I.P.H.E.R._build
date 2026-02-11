"""
C.I.P.H.E.R. v3.0 - Cost Optimizer
Tracks and optimizes LLM query costs across all providers.
Supports budget enforcement, per-provider breakdowns, and session/daily reporting.
"""

import logging
import time
from dataclasses import dataclass, field
from datetime import datetime, timezone
from typing import Any, Optional

logger = logging.getLogger("cipher.orchestration.cost_optimizer")


# ---------------------------------------------------------------------------
# Cost table: USD per 1 million tokens (input)
# Tier 1 = Free/very cheap, Tier 2 = Cheap, Tier 3 = Premium, Tier 4 = Specialized
# ---------------------------------------------------------------------------

PROVIDER_COSTS: dict[str, dict[str, Any]] = {
    "groq": {
        "cost_per_1m_input": 0.05,
        "cost_per_1m_output": 0.10,
        "tier": 1,
        "label": "Groq (Free Tier)",
    },
    "gemini-flash": {
        "cost_per_1m_input": 0.0,
        "cost_per_1m_output": 0.0,
        "tier": 1,
        "label": "Gemini Flash (Free)",
    },
    "together": {
        "cost_per_1m_input": 0.20,
        "cost_per_1m_output": 0.20,
        "tier": 1,
        "label": "Together AI",
    },
    "deepseek": {
        "cost_per_1m_input": 0.14,
        "cost_per_1m_output": 0.28,
        "tier": 1,
        "label": "DeepSeek",
    },
    "gemini": {
        "cost_per_1m_input": 0.50,
        "cost_per_1m_output": 1.50,
        "tier": 2,
        "label": "Gemini Pro",
    },
    "perplexity": {
        "cost_per_1m_input": 1.00,
        "cost_per_1m_output": 1.00,
        "tier": 2,
        "label": "Perplexity",
    },
    "gpt-4": {
        "cost_per_1m_input": 10.00,
        "cost_per_1m_output": 30.00,
        "tier": 3,
        "label": "OpenAI GPT-4",
    },
    "claude": {
        "cost_per_1m_input": 3.00,
        "cost_per_1m_output": 15.00,
        "tier": 3,
        "label": "Anthropic Claude",
    },
    "wolfram": {
        "cost_per_1m_input": 0.0,
        "cost_per_1m_output": 0.0,
        "tier": 4,
        "label": "Wolfram Alpha (API calls)",
    },
    "arxiv": {
        "cost_per_1m_input": 0.0,
        "cost_per_1m_output": 0.0,
        "tier": 4,
        "label": "arXiv Search (Free)",
    },
}


@dataclass
class CostRecord:
    """A single cost event for tracking."""
    provider: str
    input_tokens: int
    output_tokens: int
    cost_usd: float
    timestamp: float = field(default_factory=time.time)


@dataclass
class CostReport:
    """Aggregated cost report."""
    total_cost_usd: float
    provider_breakdown: dict[str, float]
    total_queries: int
    total_input_tokens: int
    total_output_tokens: int
    period_label: str
    budget_remaining: Optional[float] = None

    def to_dict(self) -> dict[str, Any]:
        return {
            "total_cost_usd": round(self.total_cost_usd, 6),
            "provider_breakdown": {
                k: round(v, 6) for k, v in self.provider_breakdown.items()
            },
            "total_queries": self.total_queries,
            "total_input_tokens": self.total_input_tokens,
            "total_output_tokens": self.total_output_tokens,
            "period_label": self.period_label,
            "budget_remaining": (
                round(self.budget_remaining, 6)
                if self.budget_remaining is not None
                else None
            ),
        }


class CostOptimizer:
    """
    Tracks LLM query costs across providers and enforces budgets.

    Attributes:
        session_budget:  Maximum USD spend per session (None = unlimited).
        daily_budget:    Maximum USD spend per calendar day (None = unlimited).
    """

    def __init__(
        self,
        session_budget: Optional[float] = None,
        daily_budget: Optional[float] = None,
    ):
        self.session_budget = session_budget
        self.daily_budget = daily_budget
        self._records: list[CostRecord] = []
        self._session_start = time.time()

        logger.info(
            "CostOptimizer initialized  session_budget=%s  daily_budget=%s",
            session_budget,
            daily_budget,
        )

    # ------------------------------------------------------------------
    # Cost estimation
    # ------------------------------------------------------------------

    def estimate_cost(
        self,
        providers: list[str],
        prompt_tokens: int,
        estimated_output_tokens: Optional[int] = None,
    ) -> float:
        """
        Estimate the total cost for querying a set of providers.

        Args:
            providers:               List of provider names.
            prompt_tokens:           Number of input tokens per provider.
            estimated_output_tokens: Expected output tokens. Defaults to prompt_tokens.

        Returns:
            Estimated total cost in USD.
        """
        output_tokens = estimated_output_tokens or prompt_tokens
        total = 0.0

        for name in providers:
            info = PROVIDER_COSTS.get(name)
            if info is None:
                logger.warning("No cost data for provider '%s'; assuming $0.", name)
                continue

            input_cost = (prompt_tokens / 1_000_000) * info["cost_per_1m_input"]
            output_cost = (output_tokens / 1_000_000) * info["cost_per_1m_output"]
            total += input_cost + output_cost

        return total

    def estimate_single(
        self,
        provider: str,
        input_tokens: int,
        output_tokens: Optional[int] = None,
    ) -> float:
        """Estimate cost for a single provider query."""
        return self.estimate_cost(
            [provider], input_tokens, output_tokens
        )

    # ------------------------------------------------------------------
    # Provider selection within budget
    # ------------------------------------------------------------------

    def optimize_provider_selection(
        self,
        providers: list[str],
        budget: Optional[float] = None,
        prompt_tokens: int = 1000,
        estimated_output_tokens: Optional[int] = None,
    ) -> list[str]:
        """
        Filter and reorder providers to fit within a budget.
        Prefers cheaper (lower tier) providers first.

        Args:
            providers:               Candidate provider names.
            budget:                  Maximum USD to spend. None = no limit.
            prompt_tokens:           Estimated input tokens.
            estimated_output_tokens: Estimated output tokens.

        Returns:
            Filtered list of providers sorted by cost (cheapest first),
            all fitting within the budget.
        """
        output_tokens = estimated_output_tokens or prompt_tokens

        # Build (provider, cost) pairs
        costed: list[tuple[str, float]] = []
        for name in providers:
            cost = self.estimate_single(name, prompt_tokens, output_tokens)
            costed.append((name, cost))

        # Sort by cost ascending (cheapest first)
        costed.sort(key=lambda x: x[1])

        if budget is None:
            return [name for name, _ in costed]

        selected: list[str] = []
        remaining = budget
        for name, cost in costed:
            if cost <= remaining:
                selected.append(name)
                remaining -= cost
            else:
                logger.debug(
                    "Provider '%s' (est $%.6f) exceeds remaining budget $%.6f; skipped.",
                    name,
                    cost,
                    remaining,
                )

        return selected

    # ------------------------------------------------------------------
    # Cost tracking
    # ------------------------------------------------------------------

    def record_cost(
        self,
        provider: str,
        input_tokens: int,
        output_tokens: int,
    ) -> CostRecord:
        """
        Record the cost of a completed query.

        Args:
            provider:      Provider name.
            input_tokens:  Actual input token count.
            output_tokens: Actual output token count.

        Returns:
            The CostRecord that was created.
        """
        info = PROVIDER_COSTS.get(provider, {})
        input_rate = info.get("cost_per_1m_input", 0.0)
        output_rate = info.get("cost_per_1m_output", 0.0)

        cost = (
            (input_tokens / 1_000_000) * input_rate
            + (output_tokens / 1_000_000) * output_rate
        )

        record = CostRecord(
            provider=provider,
            input_tokens=input_tokens,
            output_tokens=output_tokens,
            cost_usd=cost,
        )
        self._records.append(record)

        logger.debug(
            "Recorded cost: provider=%s  in=%d  out=%d  cost=$%.6f",
            provider,
            input_tokens,
            output_tokens,
            cost,
        )

        # Check budget alerts
        self._check_budget_alerts()

        return record

    # ------------------------------------------------------------------
    # Budget alerts
    # ------------------------------------------------------------------

    def _check_budget_alerts(self) -> None:
        """Emit warnings if approaching or exceeding budget thresholds."""
        session_total = self.get_session_total()

        if self.session_budget is not None:
            ratio = session_total / self.session_budget if self.session_budget > 0 else 0
            if ratio >= 1.0:
                logger.warning(
                    "SESSION BUDGET EXCEEDED: $%.4f / $%.4f (%.0f%%)",
                    session_total,
                    self.session_budget,
                    ratio * 100,
                )
            elif ratio >= 0.8:
                logger.warning(
                    "Session budget alert: $%.4f / $%.4f (%.0f%%)",
                    session_total,
                    self.session_budget,
                    ratio * 100,
                )

        if self.daily_budget is not None:
            daily_total = self._get_daily_total()
            ratio = daily_total / self.daily_budget if self.daily_budget > 0 else 0
            if ratio >= 1.0:
                logger.warning(
                    "DAILY BUDGET EXCEEDED: $%.4f / $%.4f (%.0f%%)",
                    daily_total,
                    self.daily_budget,
                    ratio * 100,
                )
            elif ratio >= 0.8:
                logger.warning(
                    "Daily budget alert: $%.4f / $%.4f (%.0f%%)",
                    daily_total,
                    self.daily_budget,
                    ratio * 100,
                )

    def is_within_budget(self, additional_cost: float = 0.0) -> bool:
        """
        Check whether an additional spend would stay within budgets.

        Args:
            additional_cost: The projected cost to add.

        Returns:
            True if both session and daily budgets allow the spend.
        """
        if self.session_budget is not None:
            if self.get_session_total() + additional_cost > self.session_budget:
                return False

        if self.daily_budget is not None:
            if self._get_daily_total() + additional_cost > self.daily_budget:
                return False

        return True

    # ------------------------------------------------------------------
    # Reporting
    # ------------------------------------------------------------------

    def get_session_total(self) -> float:
        """Return total USD spent in the current session."""
        return sum(r.cost_usd for r in self._records if r.timestamp >= self._session_start)

    def _get_daily_total(self) -> float:
        """Return total USD spent today (UTC)."""
        today_start = datetime.now(timezone.utc).replace(
            hour=0, minute=0, second=0, microsecond=0
        ).timestamp()
        return sum(r.cost_usd for r in self._records if r.timestamp >= today_start)

    def get_session_report(self) -> CostReport:
        """Generate a cost report for the current session."""
        session_records = [
            r for r in self._records if r.timestamp >= self._session_start
        ]
        return self._build_report(session_records, "session")

    def get_daily_report(self) -> CostReport:
        """Generate a cost report for the current calendar day (UTC)."""
        today_start = datetime.now(timezone.utc).replace(
            hour=0, minute=0, second=0, microsecond=0
        ).timestamp()
        daily_records = [r for r in self._records if r.timestamp >= today_start]
        today_label = datetime.now(timezone.utc).strftime("%Y-%m-%d")
        return self._build_report(daily_records, f"daily ({today_label})")

    def _build_report(self, records: list[CostRecord], period_label: str) -> CostReport:
        """Build a CostReport from a list of records."""
        breakdown: dict[str, float] = {}
        total_input = 0
        total_output = 0

        for r in records:
            breakdown[r.provider] = breakdown.get(r.provider, 0.0) + r.cost_usd
            total_input += r.input_tokens
            total_output += r.output_tokens

        total_cost = sum(breakdown.values())

        budget_remaining = None
        if "session" in period_label and self.session_budget is not None:
            budget_remaining = max(self.session_budget - total_cost, 0.0)
        elif "daily" in period_label and self.daily_budget is not None:
            budget_remaining = max(self.daily_budget - total_cost, 0.0)

        return CostReport(
            total_cost_usd=total_cost,
            provider_breakdown=breakdown,
            total_queries=len(records),
            total_input_tokens=total_input,
            total_output_tokens=total_output,
            period_label=period_label,
            budget_remaining=budget_remaining,
        )

    def get_provider_cost_info(self, provider: str) -> dict[str, Any]:
        """Return the cost table entry for a provider."""
        info = PROVIDER_COSTS.get(provider)
        if info is None:
            return {"provider": provider, "known": False}
        return {"provider": provider, "known": True, **info}

    def reset_session(self) -> None:
        """Reset the session start time (e.g. for a new conversation)."""
        self._session_start = time.time()
        logger.info("Cost optimizer session reset.")
