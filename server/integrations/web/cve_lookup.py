"""
C.I.P.H.E.R. v3.0 - Web Intelligence Layer
CVE / NVD vulnerability lookup using the NVD 2.0 REST API.
Rate-limited to 5 requests per 30 seconds (public / no API key).
"""

import asyncio
import os
import time
from dataclasses import dataclass, field
from typing import Optional

import httpx


# ---------------------------------------------------------------------------
# Data model
# ---------------------------------------------------------------------------
@dataclass
class CVEResult:
    """Structured representation of a single CVE entry."""
    cve_id: str
    description: str
    severity: str                      # CRITICAL / HIGH / MEDIUM / LOW / UNKNOWN
    cvss_score: Optional[float]
    published_date: str
    last_modified: str = ""
    references: list[str] = field(default_factory=list)
    affected_products: list[str] = field(default_factory=list)
    vector_string: str = ""
    weaknesses: list[str] = field(default_factory=list)


# ---------------------------------------------------------------------------
# NVD rate-limiter (token-bucket, 5 tokens / 30 s)
# ---------------------------------------------------------------------------
class _NvdRateLimiter:
    """Simple sliding-window rate limiter for the NVD public API."""

    def __init__(self, max_requests: int = 5, window_seconds: int = 30):
        self._max = max_requests
        self._window = window_seconds
        self._timestamps: list[float] = []

    async def acquire(self) -> None:
        now = time.monotonic()
        # Drop timestamps outside the window
        self._timestamps = [t for t in self._timestamps if now - t < self._window]
        if len(self._timestamps) >= self._max:
            earliest = self._timestamps[0]
            sleep_for = self._window - (now - earliest) + 0.1
            if sleep_for > 0:
                await asyncio.sleep(sleep_for)
        self._timestamps.append(time.monotonic())


# ---------------------------------------------------------------------------
# CVELookup
# ---------------------------------------------------------------------------
class CVELookup:
    """Query the NVD 2.0 API for CVE vulnerability data."""

    BASE_URL = "https://services.nvd.nist.gov/rest/json/cves/2.0"

    def __init__(
        self,
        api_key: Optional[str] = None,
        timeout: float = 20.0,
    ):
        self.api_key = api_key or os.getenv("NVD_API_KEY")
        self.timeout = timeout
        # With an API key NVD allows 50 req/30 s; without, 5/30 s
        rate = 50 if self.api_key else 5
        self._limiter = _NvdRateLimiter(max_requests=rate, window_seconds=30)

    def _headers(self) -> dict[str, str]:
        headers: dict[str, str] = {
            "User-Agent": "CIPHER/3.0 NVD-Client",
            "Accept": "application/json",
        }
        if self.api_key:
            headers["apiKey"] = self.api_key
        return headers

    # ------------------------------------------------------------------
    # Parsing helpers
    # ------------------------------------------------------------------
    @staticmethod
    def _parse_cve(vuln: dict) -> CVEResult:
        """Parse a single vulnerability object from the NVD JSON response."""
        cve = vuln.get("cve", {})
        cve_id = cve.get("id", "UNKNOWN")

        # Description (prefer English)
        descriptions = cve.get("descriptions", [])
        description = ""
        for d in descriptions:
            if d.get("lang") == "en":
                description = d.get("value", "")
                break
        if not description and descriptions:
            description = descriptions[0].get("value", "")

        # CVSS metrics -- try v3.1 first, then v3.0, then v2.0
        severity = "UNKNOWN"
        cvss_score: Optional[float] = None
        vector_string = ""
        metrics = cve.get("metrics", {})
        for version_key in ("cvssMetricV31", "cvssMetricV30", "cvssMetricV2"):
            metric_list = metrics.get(version_key, [])
            if metric_list:
                primary = metric_list[0]
                cvss_data = primary.get("cvssData", {})
                cvss_score = cvss_data.get("baseScore")
                severity = cvss_data.get("baseSeverity", severity).upper()
                vector_string = cvss_data.get("vectorString", "")
                break

        # Dates
        published = cve.get("published", "")
        last_modified = cve.get("lastModified", "")

        # References
        references = [
            ref.get("url", "")
            for ref in cve.get("references", [])
            if ref.get("url")
        ]

        # Weaknesses
        weaknesses: list[str] = []
        for w in cve.get("weaknesses", []):
            for desc in w.get("description", []):
                val = desc.get("value", "")
                if val and val != "NVD-CWE-Other":
                    weaknesses.append(val)

        # Affected products (CPE match strings)
        affected: list[str] = []
        for config in cve.get("configurations", []):
            for node in config.get("nodes", []):
                for match in node.get("cpeMatch", []):
                    criteria = match.get("criteria", "")
                    if criteria:
                        affected.append(criteria)

        return CVEResult(
            cve_id=cve_id,
            description=description,
            severity=severity,
            cvss_score=cvss_score,
            published_date=published,
            last_modified=last_modified,
            references=references,
            affected_products=affected,
            vector_string=vector_string,
            weaknesses=weaknesses,
        )

    # ------------------------------------------------------------------
    # Public API
    # ------------------------------------------------------------------
    async def search_cve(
        self, keyword: str, results_per_page: int = 10
    ) -> list[CVEResult]:
        """Search NVD for CVEs matching *keyword*."""
        await self._limiter.acquire()
        params = {
            "keywordSearch": keyword,
            "resultsPerPage": results_per_page,
        }
        async with httpx.AsyncClient() as client:
            try:
                resp = await client.get(
                    self.BASE_URL,
                    params=params,
                    headers=self._headers(),
                    timeout=self.timeout,
                )
                resp.raise_for_status()
                data = resp.json()
                vulnerabilities = data.get("vulnerabilities", [])
                return [self._parse_cve(v) for v in vulnerabilities]
            except Exception:
                return []

    async def get_cve(self, cve_id: str) -> Optional[CVEResult]:
        """Retrieve full details for a specific CVE by ID (e.g. CVE-2024-1234)."""
        await self._limiter.acquire()
        params = {"cveId": cve_id}
        async with httpx.AsyncClient() as client:
            try:
                resp = await client.get(
                    self.BASE_URL,
                    params=params,
                    headers=self._headers(),
                    timeout=self.timeout,
                )
                resp.raise_for_status()
                data = resp.json()
                vulnerabilities = data.get("vulnerabilities", [])
                if not vulnerabilities:
                    return None
                return self._parse_cve(vulnerabilities[0])
            except Exception:
                return None
