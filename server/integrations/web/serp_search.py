"""
C.I.P.H.E.R. v3.0 - Web Intelligence Layer
Search engine results page (SERP) search with Google Custom Search API
and DuckDuckGo HTML fallback.  Dict-based TTL cache (15 min).
"""

import os
import time
import asyncio
import hashlib
from dataclasses import dataclass
from typing import Optional
from urllib.parse import quote_plus

import httpx
from bs4 import BeautifulSoup


@dataclass
class SearchResult:
    """A single organic search result."""
    title: str
    url: str
    snippet: str
    position: int


# ---------------------------------------------------------------------------
# Simple TTL cache (dict-based, 15-minute default)
# ---------------------------------------------------------------------------
class _TTLCache:
    def __init__(self, ttl_seconds: int = 900):
        self._store: dict[str, tuple[float, list[SearchResult]]] = {}
        self._ttl = ttl_seconds

    def _key(self, query: str, num: int) -> str:
        raw = f"{query}||{num}"
        return hashlib.sha256(raw.encode()).hexdigest()

    def get(self, query: str, num: int) -> Optional[list[SearchResult]]:
        key = self._key(query, num)
        entry = self._store.get(key)
        if entry is None:
            return None
        ts, results = entry
        if time.time() - ts > self._ttl:
            del self._store[key]
            return None
        return results

    def set(self, query: str, num: int, results: list[SearchResult]) -> None:
        key = self._key(query, num)
        self._store[key] = (time.time(), results)

    def purge_expired(self) -> None:
        now = time.time()
        expired = [k for k, (ts, _) in self._store.items() if now - ts > self._ttl]
        for k in expired:
            del self._store[k]


# ---------------------------------------------------------------------------
# SerpSearch
# ---------------------------------------------------------------------------
class SerpSearch:
    """Unified search interface: Google Custom Search API (preferred) with
    DuckDuckGo HTML scraping fallback."""

    GOOGLE_ENDPOINT = "https://www.googleapis.com/customsearch/v1"
    DDG_ENDPOINT = "https://html.duckduckgo.com/html/"

    def __init__(
        self,
        google_api_key: Optional[str] = None,
        google_cx: Optional[str] = None,
        cache_ttl: int = 900,
        timeout: float = 12.0,
    ):
        self.google_api_key = google_api_key or os.getenv("GOOGLE_SEARCH_API_KEY")
        self.google_cx = google_cx or os.getenv("GOOGLE_SEARCH_CX")
        self.timeout = timeout
        self._cache = _TTLCache(ttl_seconds=cache_ttl)

    @property
    def _has_google(self) -> bool:
        return bool(self.google_api_key and self.google_cx)

    # ------------------------------------------------------------------
    # Google Custom Search API
    # ------------------------------------------------------------------
    async def _google_search(
        self, query: str, num_results: int, client: httpx.AsyncClient
    ) -> list[SearchResult]:
        params = {
            "key": self.google_api_key,
            "cx": self.google_cx,
            "q": query,
            "num": min(num_results, 10),  # Google caps at 10 per request
        }
        resp = await client.get(
            self.GOOGLE_ENDPOINT, params=params, timeout=self.timeout
        )
        resp.raise_for_status()
        data = resp.json()

        results: list[SearchResult] = []
        for idx, item in enumerate(data.get("items", []), start=1):
            results.append(
                SearchResult(
                    title=item.get("title", ""),
                    url=item.get("link", ""),
                    snippet=item.get("snippet", ""),
                    position=idx,
                )
            )
        return results

    # ------------------------------------------------------------------
    # DuckDuckGo HTML fallback
    # ------------------------------------------------------------------
    async def _ddg_search(
        self, query: str, num_results: int, client: httpx.AsyncClient
    ) -> list[SearchResult]:
        headers = {
            "User-Agent": (
                "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
                "AppleWebKit/537.36 (KHTML, like Gecko) "
                "Chrome/124.0.0.0 Safari/537.36"
            ),
        }
        resp = await client.post(
            self.DDG_ENDPOINT,
            data={"q": query, "b": ""},
            headers=headers,
            timeout=self.timeout,
            follow_redirects=True,
        )
        resp.raise_for_status()

        soup = BeautifulSoup(resp.text, "html.parser")
        results: list[SearchResult] = []

        for idx, result_div in enumerate(
            soup.select(".result__body, .results_links_deep"), start=1
        ):
            if idx > num_results:
                break
            title_tag = result_div.select_one(".result__a, .result__title a")
            snippet_tag = result_div.select_one(".result__snippet")
            if not title_tag:
                continue

            href = title_tag.get("href", "")
            # DuckDuckGo sometimes wraps URLs in a redirect
            if "uddg=" in str(href):
                from urllib.parse import parse_qs, urlparse as _urlparse
                qs = parse_qs(_urlparse(str(href)).query)
                href = qs.get("uddg", [str(href)])[0]

            results.append(
                SearchResult(
                    title=title_tag.get_text(strip=True),
                    url=str(href),
                    snippet=snippet_tag.get_text(strip=True) if snippet_tag else "",
                    position=idx,
                )
            )
        return results

    # ------------------------------------------------------------------
    # Public API
    # ------------------------------------------------------------------
    async def search(
        self, query: str, num_results: int = 10
    ) -> list[SearchResult]:
        """Return up to *num_results* search results for *query*.

        Uses Google Custom Search API when credentials are available,
        otherwise falls back to DuckDuckGo HTML scraping.
        Results are cached for 15 minutes.
        """
        # Check cache first
        cached = self._cache.get(query, num_results)
        if cached is not None:
            return cached

        # Periodically purge stale entries
        self._cache.purge_expired()

        async with httpx.AsyncClient() as client:
            try:
                if self._has_google:
                    results = await self._google_search(query, num_results, client)
                else:
                    results = await self._ddg_search(query, num_results, client)
            except Exception:
                # If primary fails and we had Google, try DDG fallback
                if self._has_google:
                    try:
                        results = await self._ddg_search(query, num_results, client)
                    except Exception:
                        results = []
                else:
                    results = []

        self._cache.set(query, num_results, results)
        return results
