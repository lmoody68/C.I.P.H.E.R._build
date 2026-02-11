"""
C.I.P.H.E.R. v3.0 - Provider Specializations
Defines topic-to-provider mapping and keyword-based query classification.
Used by ProviderRouter to select the optimal LLM providers for each query.
"""

import logging
import re
from dataclasses import dataclass, field
from typing import Any

logger = logging.getLogger("cipher.orchestration.specializations")


# ---------------------------------------------------------------------------
# Topic categories
# ---------------------------------------------------------------------------

TOPIC_MATH = "math"
TOPIC_CODE = "code"
TOPIC_CONCEPT = "concept"
TOPIC_RESEARCH = "research"
TOPIC_TROUBLESHOOTING = "troubleshooting"
TOPIC_QUICK = "quick"
TOPIC_GENERAL = "general"

ALL_TOPICS = [
    TOPIC_MATH,
    TOPIC_CODE,
    TOPIC_CONCEPT,
    TOPIC_RESEARCH,
    TOPIC_TROUBLESHOOTING,
    TOPIC_QUICK,
    TOPIC_GENERAL,
]


# ---------------------------------------------------------------------------
# Provider specialization map
# ---------------------------------------------------------------------------

SPECIALIZATIONS: dict[str, list[str]] = {
    TOPIC_MATH: ["deepseek", "gemini", "wolfram"],
    TOPIC_CODE: ["deepseek", "groq", "together"],
    TOPIC_CONCEPT: ["claude", "gemini", "gpt-4"],
    TOPIC_RESEARCH: ["perplexity", "gemini", "arxiv"],
    TOPIC_TROUBLESHOOTING: ["claude", "gpt-4", "gemini"],
    TOPIC_QUICK: ["groq", "gemini-flash"],
    TOPIC_GENERAL: ["claude", "gemini", "gpt-4"],
}


# ---------------------------------------------------------------------------
# Keyword banks for classification
# ---------------------------------------------------------------------------

_KEYWORD_BANKS: dict[str, list[str]] = {
    TOPIC_MATH: [
        "calculate", "equation", "formula", "integral", "derivative",
        "algebra", "calculus", "trigonometry", "matrix", "statistics",
        "probability", "proof", "theorem", "solve", "graph",
        "logarithm", "exponent", "factorial", "polynomial", "fraction",
        "geometry", "vector", "eigenvalue", "linear algebra", "differential",
        "summation", "sigma", "pi", "sqrt", "square root",
    ],
    TOPIC_CODE: [
        "code", "debug", "function", "class", "error", "exception",
        "syntax", "compile", "runtime", "algorithm", "data structure",
        "python", "javascript", "typescript", "java", "rust", "golang",
        "api", "endpoint", "refactor", "optimize", "performance",
        "git", "docker", "kubernetes", "ci/cd", "pipeline",
        "bug", "fix", "implement", "snippet", "script",
        "regex", "import", "module", "package", "library",
    ],
    TOPIC_CONCEPT: [
        "explain", "what is", "how does", "concept", "theory",
        "principle", "definition", "meaning", "difference between",
        "compare", "contrast", "analogy", "example", "teach",
        "understand", "overview", "introduction", "fundamentals",
        "basics", "advanced", "in-depth", "describe", "elaborate",
        "why does", "how come", "significance", "importance",
    ],
    TOPIC_RESEARCH: [
        "research", "paper", "study", "citation", "reference",
        "journal", "peer-reviewed", "literature", "survey", "review",
        "published", "findings", "evidence", "source", "academic",
        "arxiv", "doi", "abstract", "methodology", "hypothesis",
        "experiment", "data analysis", "statistical", "meta-analysis",
        "bibliography", "conference", "proceedings",
    ],
    TOPIC_TROUBLESHOOTING: [
        "troubleshoot", "not working", "error message", "fix",
        "diagnose", "issue", "problem", "broken", "crash",
        "blue screen", "bsod", "network issue", "connectivity",
        "slow", "timeout", "permission denied", "access denied",
        "firewall", "dns", "dhcp", "ip address", "subnet",
        "active directory", "group policy", "registry", "driver",
        "service", "daemon", "log", "event viewer", "syslog",
        "port", "ping", "traceroute", "latency", "packet loss",
        "windows", "linux", "server", "workstation",
    ],
    TOPIC_QUICK: [
        "quick", "brief", "short", "one-liner", "tldr",
        "summary", "yes or no", "true or false", "simple",
        "fast", "quick answer", "in a word", "define",
    ],
}


@dataclass
class ClassificationResult:
    """Result of topic classification for a query."""
    topic: str
    confidence: float
    scores: dict[str, float] = field(default_factory=dict)
    matched_keywords: list[str] = field(default_factory=list)

    def to_dict(self) -> dict[str, Any]:
        return {
            "topic": self.topic,
            "confidence": round(self.confidence, 3),
            "scores": {k: round(v, 3) for k, v in self.scores.items()},
            "matched_keywords": self.matched_keywords,
        }


def classify_topic(query: str) -> ClassificationResult:
    """
    Classify a query into a topic category using keyword matching
    with confidence scoring.

    Args:
        query: The user's question or prompt text.

    Returns:
        ClassificationResult with the best-matching topic and confidence.
    """
    query_lower = query.lower().strip()
    scores: dict[str, float] = {}
    all_matched: dict[str, list[str]] = {}

    for topic, keywords in _KEYWORD_BANKS.items():
        matched = []
        for kw in keywords:
            # Use word-boundary-aware matching for multi-word keywords,
            # simple containment for single words.
            if " " in kw:
                if kw in query_lower:
                    matched.append(kw)
            else:
                pattern = rf"\b{re.escape(kw)}\b"
                if re.search(pattern, query_lower):
                    matched.append(kw)

        # Score = fraction of keyword bank matched, weighted by match count
        if keywords:
            coverage = len(matched) / len(keywords)
            # Boost: more absolute matches = higher confidence
            density = min(len(matched) / 3.0, 1.0)
            scores[topic] = (coverage * 0.4) + (density * 0.6)
        else:
            scores[topic] = 0.0

        all_matched[topic] = matched

    # Find best topic
    if not scores or max(scores.values()) == 0.0:
        return ClassificationResult(
            topic=TOPIC_GENERAL,
            confidence=0.3,
            scores=scores,
            matched_keywords=[],
        )

    best_topic = max(scores, key=scores.get)  # type: ignore[arg-type]
    best_score = scores[best_topic]

    # Normalize confidence to 0-1 range
    confidence = min(best_score, 1.0)

    # If confidence is very low, fall back to general
    if confidence < 0.15:
        return ClassificationResult(
            topic=TOPIC_GENERAL,
            confidence=0.3,
            scores=scores,
            matched_keywords=[],
        )

    return ClassificationResult(
        topic=best_topic,
        confidence=confidence,
        scores=scores,
        matched_keywords=all_matched.get(best_topic, []),
    )


def get_expert_providers(topic: str) -> list[str]:
    """
    Return the list of provider names best suited for a given topic.

    Args:
        topic: One of the recognized topic categories.

    Returns:
        Ordered list of provider names (best first).
    """
    providers = SPECIALIZATIONS.get(topic)
    if providers:
        return list(providers)

    logger.debug("No specialization found for topic '%s'; using general.", topic)
    return list(SPECIALIZATIONS[TOPIC_GENERAL])
