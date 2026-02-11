"""
Knowledge Router - Routes OJT questions to the optimal knowledge source.

Uses keyword-based heuristics to determine whether a question should be
answered via LLM consensus, web search, documentation lookup, academic
paper search, RFC lookup, or CVE lookup.
"""

import re
from dataclasses import dataclass, field
from typing import List, Optional


# ---------------------------------------------------------------------------
# Data classes
# ---------------------------------------------------------------------------
@dataclass
class RoutingResult:
    """Result of knowledge routing — tells the orchestrator where to look."""

    source_type: str = "llm_consensus"   # llm_consensus | web_search | documentation | academic_paper | rfc_lookup | cve_lookup
    providers: List[str] = field(default_factory=list)
    search_queries: List[str] = field(default_factory=list)
    confidence: float = 0.8


# ---------------------------------------------------------------------------
# Source types
# ---------------------------------------------------------------------------
SOURCE_TYPES = [
    "llm_consensus",
    "web_search",
    "documentation",
    "academic_paper",
    "rfc_lookup",
    "cve_lookup",
]

# ---------------------------------------------------------------------------
# Keyword pattern banks for routing decisions
# ---------------------------------------------------------------------------

# CVE / vulnerability lookups
_CVE_PATTERNS = [
    re.compile(r"CVE-\d{4}-\d{4,}", re.IGNORECASE),
    re.compile(r"\bvulnerability\b.*\b(specific|CVE|patch|advisory)\b", re.IGNORECASE),
    re.compile(r"\bexploit\b.*\b(code|poc|proof of concept)\b", re.IGNORECASE),
    re.compile(r"\bzero[- ]?day\b", re.IGNORECASE),
]

_CVE_KEYWORDS = [
    "cve", "nvd", "vulnerability database", "security advisory",
    "patch tuesday", "exploit db", "cwe-",
]

# RFC lookups
_RFC_PATTERNS = [
    re.compile(r"RFC[\s-]?\d{3,}", re.IGNORECASE),
    re.compile(r"\bietf\b", re.IGNORECASE),
]

_RFC_KEYWORDS = [
    "rfc", "ietf", "internet standard", "protocol specification",
    "request for comments",
]

# Academic / research papers
_ACADEMIC_KEYWORDS = [
    "research paper", "academic", "arxiv", "journal", "peer-reviewed",
    "study shows", "literature review", "state of the art",
    "algorithm complexity", "formal proof", "theorem", "novel approach",
    "machine learning paper", "deep learning architecture",
    "published in", "conference paper",
]

# Documentation lookups
_DOC_KEYWORDS = [
    "official documentation", "docs", "man page", "manual",
    "how to configure", "setup guide", "installation guide",
    "reference manual", "api reference", "cli reference",
    "best practices guide", "microsoft docs", "aws docs",
    "kubernetes docs", "linux man",
]

# Web search triggers (current events, product-specific, comparisons)
_WEB_KEYWORDS = [
    "latest", "newest", "current version", "released",
    "comparison", "vs", "alternative", "pricing",
    "tutorial", "step by step", "walkthrough",
    "download", "github", "stack overflow",
    "community", "forum", "blog post",
    "2024", "2025", "2026", "this year", "recently",
]

# ---------------------------------------------------------------------------
# Domain-specific search query generators
# ---------------------------------------------------------------------------
_DOMAIN_QUERY_TEMPLATES: dict[str, List[str]] = {
    "networking": [
        "{question} networking",
        "{question} TCP/IP",
        "{question} network troubleshooting",
    ],
    "cybersecurity": [
        "{question} cybersecurity",
        "{question} security best practices",
        "{question} NIST framework",
    ],
    "help_desk": [
        "{question} IT support",
        "{question} troubleshooting guide",
        "{question} help desk resolution",
    ],
    "data_analytics": [
        "{question} data analysis",
        "{question} SQL analytics",
        "{question} data visualization",
    ],
    "ai_ml": [
        "{question} machine learning",
        "{question} deep learning",
        "{question} AI research",
    ],
    "cloud_computing": [
        "{question} cloud architecture",
        "{question} AWS Azure GCP",
        "{question} cloud best practices",
    ],
    "system_administration": [
        "{question} sysadmin",
        "{question} Linux Windows administration",
        "{question} server management",
    ],
    "devops": [
        "{question} DevOps",
        "{question} CI/CD pipeline",
        "{question} infrastructure as code",
    ],
    "programming": [
        "{question} programming",
        "{question} software development",
        "{question} coding best practices",
    ],
    "databases": [
        "{question} database",
        "{question} SQL optimization",
        "{question} database administration",
    ],
}

# Domain-to-provider mapping
_DOMAIN_PROVIDERS: dict[str, List[str]] = {
    "networking": ["cisco_docs", "ietf", "network_vendors"],
    "cybersecurity": ["nvd", "mitre", "owasp", "nist"],
    "help_desk": ["microsoft_support", "vendor_kb", "community_forums"],
    "data_analytics": ["documentation", "kaggle", "towards_data_science"],
    "ai_ml": ["arxiv", "papers_with_code", "huggingface_docs"],
    "cloud_computing": ["aws_docs", "azure_docs", "gcp_docs"],
    "system_administration": ["man_pages", "microsoft_docs", "redhat_docs"],
    "devops": ["kubernetes_docs", "terraform_docs", "github_docs"],
    "programming": ["mdn_docs", "python_docs", "stack_overflow"],
    "databases": ["postgresql_docs", "mysql_docs", "mongodb_docs"],
}


# ---------------------------------------------------------------------------
# KnowledgeRouter
# ---------------------------------------------------------------------------
class KnowledgeRouter:
    """Routes OJT questions to the most appropriate knowledge source."""

    def route(self, question: str, domain: str) -> RoutingResult:
        """
        Analyze *question* in the context of *domain* and return a
        RoutingResult indicating the best source type, providers, and
        pre-built search queries.
        """
        question_lower = question.lower()

        # --- Priority 1: CVE lookup ---
        if self._match_cve(question, question_lower):
            return RoutingResult(
                source_type="cve_lookup",
                providers=["nvd", "mitre", "exploit_db"],
                search_queries=self._build_queries(question, domain),
                confidence=0.95,
            )

        # --- Priority 2: RFC lookup ---
        if self._match_rfc(question, question_lower):
            return RoutingResult(
                source_type="rfc_lookup",
                providers=["ietf", "rfc_editor"],
                search_queries=self._build_queries(question, domain),
                confidence=0.92,
            )

        # --- Priority 3: Academic paper ---
        if self._match_academic(question_lower):
            return RoutingResult(
                source_type="academic_paper",
                providers=["arxiv", "semantic_scholar"],
                search_queries=self._build_queries(question, domain),
                confidence=0.85,
            )

        # --- Priority 4: Documentation ---
        if self._match_documentation(question_lower):
            return RoutingResult(
                source_type="documentation",
                providers=_DOMAIN_PROVIDERS.get(domain, ["general_docs"]),
                search_queries=self._build_queries(question, domain),
                confidence=0.88,
            )

        # --- Priority 5: Web search (current events, tutorials, comparisons) ---
        if self._match_web(question_lower):
            return RoutingResult(
                source_type="web_search",
                providers=_DOMAIN_PROVIDERS.get(domain, ["google", "bing"]),
                search_queries=self._build_queries(question, domain),
                confidence=0.80,
            )

        # --- Default: LLM consensus ---
        return RoutingResult(
            source_type="llm_consensus",
            providers=["openai", "anthropic", "google"],
            search_queries=self._build_queries(question, domain),
            confidence=0.75,
        )

    # ------------------------------------------------------------------
    # Pattern matchers
    # ------------------------------------------------------------------
    @staticmethod
    def _match_cve(question: str, question_lower: str) -> bool:
        """Check if the question is about a specific CVE or vulnerability lookup."""
        for pattern in _CVE_PATTERNS:
            if pattern.search(question):
                return True
        return any(kw in question_lower for kw in _CVE_KEYWORDS)

    @staticmethod
    def _match_rfc(question: str, question_lower: str) -> bool:
        """Check if the question references an RFC or IETF standard."""
        for pattern in _RFC_PATTERNS:
            if pattern.search(question):
                return True
        return any(kw in question_lower for kw in _RFC_KEYWORDS)

    @staticmethod
    def _match_academic(question_lower: str) -> bool:
        """Check if the question asks for academic or research content."""
        return any(kw in question_lower for kw in _ACADEMIC_KEYWORDS)

    @staticmethod
    def _match_documentation(question_lower: str) -> bool:
        """Check if the question asks for official documentation or guides."""
        return any(kw in question_lower for kw in _DOC_KEYWORDS)

    @staticmethod
    def _match_web(question_lower: str) -> bool:
        """Check if the question benefits from a live web search."""
        return any(kw in question_lower for kw in _WEB_KEYWORDS)

    # ------------------------------------------------------------------
    # Query builder
    # ------------------------------------------------------------------
    @staticmethod
    def _build_queries(question: str, domain: str) -> List[str]:
        """Build a list of search queries tailored to the domain."""
        # Truncate the question for search-friendly length
        q = question.strip()
        if len(q) > 120:
            q = q[:120].rsplit(" ", 1)[0]

        templates = _DOMAIN_QUERY_TEMPLATES.get(domain, ["{question}"])
        queries = [t.format(question=q) for t in templates]

        # Always include the raw question as the first query
        queries.insert(0, q)

        # Deduplicate while preserving order
        seen: set[str] = set()
        unique: List[str] = []
        for query in queries:
            if query not in seen:
                seen.add(query)
                unique.append(query)

        return unique[:4]
