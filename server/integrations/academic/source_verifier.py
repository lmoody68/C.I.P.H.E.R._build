"""
C.I.P.H.E.R. v3.0 - Academic Source Layer
Source verification and reliability ranking for academic and technical sources.
"""

import asyncio
import time
from dataclasses import dataclass, field
from datetime import datetime, timezone
from typing import Optional
from urllib.parse import urlparse

import httpx


# ---------------------------------------------------------------------------
# Data model
# ---------------------------------------------------------------------------
@dataclass
class SourceVerification:
    """Result of verifying a single source URL."""
    url: str
    is_accessible: bool
    reliability_score: float           # 0.0 – 1.0
    source_type: str                   # 'academic', 'government', 'standards', 'news', 'community', 'unknown'
    last_verified: str                 # ISO-8601 timestamp
    domain: str = ""
    is_trusted_domain: bool = False
    notes: list[str] = field(default_factory=list)


# ---------------------------------------------------------------------------
# Trusted-domain registry
# ---------------------------------------------------------------------------
# Maps domain keywords to (source_type, base_reliability_score)
_TRUSTED_DOMAINS: dict[str, tuple[str, float]] = {
    # Standards bodies & government
    "nist.gov":             ("government",  0.95),
    "nvd.nist.gov":         ("government",  0.95),
    "rfc-editor.org":       ("standards",   0.95),
    "ietf.org":             ("standards",   0.95),
    "iso.org":              ("standards",   0.90),
    "w3.org":               ("standards",   0.92),
    # Academic publishers & repositories
    "ieee.org":             ("academic",    0.93),
    "ieeexplore.ieee.org":  ("academic",    0.93),
    "acm.org":              ("academic",    0.92),
    "dl.acm.org":           ("academic",    0.92),
    "arxiv.org":            ("academic",    0.85),
    "springer.com":         ("academic",    0.88),
    "link.springer.com":    ("academic",    0.88),
    "sciencedirect.com":    ("academic",    0.88),
    "nature.com":           ("academic",    0.92),
    "science.org":          ("academic",    0.92),
    "semanticscholar.org":  ("academic",    0.82),
    "scholar.google.com":   ("academic",    0.80),
    "pubmed.ncbi.nlm.nih.gov": ("academic", 0.90),
    "researchgate.net":     ("academic",    0.70),
    # Vendor documentation
    "docs.microsoft.com":   ("vendor",      0.85),
    "learn.microsoft.com":  ("vendor",      0.85),
    "docs.aws.amazon.com":  ("vendor",      0.85),
    "cloud.google.com":     ("vendor",      0.85),
    "developer.apple.com":  ("vendor",      0.85),
    "docs.oracle.com":      ("vendor",      0.83),
    "cisco.com":            ("vendor",      0.83),
    "redhat.com":           ("vendor",      0.82),
    "kernel.org":           ("vendor",      0.88),
    # Community / Q&A (lower but nonzero trust)
    "stackoverflow.com":    ("community",   0.65),
    "superuser.com":        ("community",   0.60),
    "serverfault.com":      ("community",   0.62),
    "github.com":           ("community",   0.60),
    "wikipedia.org":        ("community",   0.55),
    "en.wikipedia.org":     ("community",   0.55),
}


# ---------------------------------------------------------------------------
# SourceVerifier
# ---------------------------------------------------------------------------
class SourceVerifier:
    """Verify accessibility and compute reliability scores for source URLs."""

    def __init__(self, timeout: float = 10.0):
        self.timeout = timeout

    # ------------------------------------------------------------------
    # Domain classification
    # ------------------------------------------------------------------
    @staticmethod
    def _classify_domain(domain: str) -> tuple[str, float, bool]:
        """Return (source_type, base_score, is_trusted) for a domain."""
        domain_lower = domain.lower()

        # Exact match first
        if domain_lower in _TRUSTED_DOMAINS:
            stype, score = _TRUSTED_DOMAINS[domain_lower]
            return stype, score, True

        # Suffix / partial match (e.g. 'learn.microsoft.com' matches 'microsoft.com')
        for trusted, (stype, score) in _TRUSTED_DOMAINS.items():
            if domain_lower.endswith(f".{trusted}") or domain_lower == trusted:
                return stype, score, True

        # Heuristic: .gov and .edu domains
        if domain_lower.endswith(".gov"):
            return "government", 0.85, True
        if domain_lower.endswith(".edu"):
            return "academic", 0.80, True
        if domain_lower.endswith(".mil"):
            return "government", 0.85, True

        return "unknown", 0.30, False

    # ------------------------------------------------------------------
    # Accessibility check
    # ------------------------------------------------------------------
    async def _check_accessible(
        self, url: str, client: httpx.AsyncClient
    ) -> tuple[bool, list[str]]:
        notes: list[str] = []
        try:
            resp = await client.head(
                url,
                headers={
                    "User-Agent": (
                        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
                        "AppleWebKit/537.36 Chrome/124.0.0.0"
                    )
                },
                timeout=self.timeout,
                follow_redirects=True,
            )
            if resp.status_code < 400:
                return True, notes
            notes.append(f"HTTP {resp.status_code}")
            return False, notes
        except httpx.TimeoutException:
            notes.append("Timeout during accessibility check")
            return False, notes
        except Exception as exc:
            notes.append(f"Connection error: {exc}")
            return False, notes

    # ------------------------------------------------------------------
    # Score adjustments
    # ------------------------------------------------------------------
    @staticmethod
    def _adjust_score(
        base_score: float,
        *,
        is_accessible: bool,
        citation_count: Optional[int] = None,
        publication_date: Optional[str] = None,
        is_peer_reviewed: bool = False,
    ) -> float:
        score = base_score

        # Inaccessible sources get a penalty
        if not is_accessible:
            score *= 0.6

        # Citation bonus (logarithmic scale, max +0.10)
        if citation_count is not None and citation_count > 0:
            import math
            bonus = min(0.10, math.log10(citation_count + 1) * 0.03)
            score += bonus

        # Peer review bonus
        if is_peer_reviewed:
            score += 0.05

        # Freshness: penalise if older than 5 years
        if publication_date:
            try:
                pub_dt = datetime.fromisoformat(publication_date.replace("Z", "+00:00"))
                age_years = (datetime.now(timezone.utc) - pub_dt).days / 365.25
                if age_years > 5:
                    score -= min(0.10, (age_years - 5) * 0.02)
            except (ValueError, TypeError):
                pass

        return max(0.0, min(1.0, round(score, 4)))

    # ------------------------------------------------------------------
    # Public API
    # ------------------------------------------------------------------
    async def verify_source(
        self,
        url: str,
        *,
        citation_count: Optional[int] = None,
        publication_date: Optional[str] = None,
        is_peer_reviewed: bool = False,
    ) -> SourceVerification:
        """Verify a source URL and compute a reliability score.

        Args:
            url: The source URL to verify.
            citation_count: Optional known citation count (improves scoring).
            publication_date: Optional ISO date string.
            is_peer_reviewed: Whether the source is known to be peer-reviewed.
        """
        parsed = urlparse(url)
        domain = parsed.netloc.lower()

        source_type, base_score, is_trusted = self._classify_domain(domain)

        async with httpx.AsyncClient() as client:
            is_accessible, notes = await self._check_accessible(url, client)

        final_score = self._adjust_score(
            base_score,
            is_accessible=is_accessible,
            citation_count=citation_count,
            publication_date=publication_date,
            is_peer_reviewed=is_peer_reviewed,
        )

        if is_trusted:
            notes.append(f"Trusted domain: {domain}")
        if is_peer_reviewed:
            notes.append("Peer-reviewed source")

        return SourceVerification(
            url=url,
            is_accessible=is_accessible,
            reliability_score=final_score,
            source_type=source_type,
            last_verified=datetime.now(timezone.utc).isoformat(),
            domain=domain,
            is_trusted_domain=is_trusted,
            notes=notes,
        )

    async def rank_sources(
        self,
        sources: list[dict],
    ) -> list[SourceVerification]:
        """Verify and rank a list of sources by reliability.

        Args:
            sources: List of dicts, each with at minimum a 'url' key.
                     Optional keys: 'citation_count', 'publication_date',
                     'is_peer_reviewed'.

        Returns:
            List of SourceVerification objects sorted descending by reliability_score.
        """
        tasks = [
            self.verify_source(
                s["url"],
                citation_count=s.get("citation_count"),
                publication_date=s.get("publication_date"),
                is_peer_reviewed=s.get("is_peer_reviewed", False),
            )
            for s in sources
            if s.get("url")
        ]
        results = await asyncio.gather(*tasks, return_exceptions=True)

        verified: list[SourceVerification] = []
        for r in results:
            if isinstance(r, SourceVerification):
                verified.append(r)
            # Exceptions are silently dropped (source treated as unverifiable)

        verified.sort(key=lambda v: v.reliability_score, reverse=True)
        return verified
