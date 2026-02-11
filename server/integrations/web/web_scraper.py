"""
C.I.P.H.E.R. v3.0 - Web Intelligence Layer
General-purpose web scraper with rate limiting, retry logic, and robots.txt compliance.
"""

import asyncio
import hashlib
import time
import re
from dataclasses import dataclass, field
from typing import Optional
from urllib.parse import urlparse, urljoin
from urllib.robotparser import RobotFileParser

import httpx
from bs4 import BeautifulSoup

# Rotating user-agent pool to reduce fingerprinting / blocking
_USER_AGENTS = [
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_4) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15",
    "Mozilla/5.0 (X11; Linux x86_64; rv:125.0) Gecko/20100101 Firefox/125.0",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.0.0 Safari/537.36 Edg/123.0.0.0",
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_4) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
]


@dataclass
class ScrapeResult:
    """Structured output from a single page scrape."""
    url: str
    title: str
    text: str
    links: list[str] = field(default_factory=list)
    metadata: dict = field(default_factory=dict)
    success: bool = True
    error: Optional[str] = None


class WebScraper:
    """Async web scraper with user-agent rotation, robots.txt compliance,
    rate limiting, and retry logic."""

    def __init__(
        self,
        rate_limit: float = 1.0,
        max_retries: int = 3,
        timeout: float = 15.0,
        respect_robots: bool = True,
    ):
        self.rate_limit = rate_limit  # minimum seconds between requests
        self.max_retries = max_retries
        self.timeout = timeout
        self.respect_robots = respect_robots

        self._ua_index = 0
        self._last_request_time: float = 0.0
        self._robots_cache: dict[str, RobotFileParser] = {}

    # ------------------------------------------------------------------
    # User-agent rotation
    # ------------------------------------------------------------------
    def _next_user_agent(self) -> str:
        ua = _USER_AGENTS[self._ua_index % len(_USER_AGENTS)]
        self._ua_index += 1
        return ua

    # ------------------------------------------------------------------
    # Rate limiting
    # ------------------------------------------------------------------
    async def _rate_limit_wait(self) -> None:
        elapsed = time.monotonic() - self._last_request_time
        if elapsed < self.rate_limit:
            await asyncio.sleep(self.rate_limit - elapsed)
        self._last_request_time = time.monotonic()

    # ------------------------------------------------------------------
    # Robots.txt
    # ------------------------------------------------------------------
    async def _is_allowed(self, url: str, client: httpx.AsyncClient) -> bool:
        if not self.respect_robots:
            return True
        parsed = urlparse(url)
        origin = f"{parsed.scheme}://{parsed.netloc}"
        if origin not in self._robots_cache:
            rp = RobotFileParser()
            robots_url = f"{origin}/robots.txt"
            try:
                resp = await client.get(robots_url, timeout=5.0)
                rp.parse(resp.text.splitlines())
            except Exception:
                # If we cannot fetch robots.txt, assume allowed
                rp.allow_all = True  # type: ignore[attr-defined]
                rp.parse([])
            self._robots_cache[origin] = rp
        return self._robots_cache[origin].can_fetch("*", url)

    # ------------------------------------------------------------------
    # Internal HTTP fetch with retries
    # ------------------------------------------------------------------
    async def _fetch(self, url: str, client: httpx.AsyncClient) -> httpx.Response:
        last_exc: Optional[Exception] = None
        for attempt in range(1, self.max_retries + 1):
            await self._rate_limit_wait()
            try:
                response = await client.get(
                    url,
                    headers={"User-Agent": self._next_user_agent()},
                    timeout=self.timeout,
                    follow_redirects=True,
                )
                response.raise_for_status()
                return response
            except (httpx.HTTPStatusError, httpx.RequestError, httpx.TimeoutException) as exc:
                last_exc = exc
                if attempt < self.max_retries:
                    backoff = 2 ** (attempt - 1)
                    await asyncio.sleep(backoff)
        raise last_exc  # type: ignore[misc]

    # ------------------------------------------------------------------
    # HTML → clean text
    # ------------------------------------------------------------------
    @staticmethod
    def _html_to_text(html: str, base_url: str) -> ScrapeResult:
        soup = BeautifulSoup(html, "html.parser")

        # Remove script / style tags
        for tag in soup(["script", "style", "noscript", "iframe"]):
            tag.decompose()

        # Title
        title_tag = soup.find("title")
        title = title_tag.get_text(strip=True) if title_tag else ""

        # Body text
        body = soup.find("body") or soup
        text = body.get_text(separator="\n", strip=True)
        # Collapse excessive blank lines
        text = re.sub(r"\n{3,}", "\n\n", text)

        # Links
        links: list[str] = []
        for a_tag in soup.find_all("a", href=True):
            href = a_tag["href"]
            full_url = urljoin(base_url, href)
            if full_url.startswith(("http://", "https://")):
                links.append(full_url)

        # Metadata
        metadata: dict = {}
        for meta in soup.find_all("meta"):
            name = meta.get("name") or meta.get("property", "")
            content = meta.get("content", "")
            if name and content:
                metadata[name] = content

        return ScrapeResult(
            url=base_url,
            title=title,
            text=text,
            links=links,
            metadata=metadata,
        )

    # ------------------------------------------------------------------
    # Public API
    # ------------------------------------------------------------------
    async def scrape(self, url: str) -> ScrapeResult:
        """Scrape a single URL and return structured content."""
        async with httpx.AsyncClient() as client:
            try:
                if not await self._is_allowed(url, client):
                    return ScrapeResult(
                        url=url, title="", text="",
                        success=False, error="Blocked by robots.txt",
                    )
                response = await self._fetch(url, client)
                result = self._html_to_text(response.text, str(response.url))
                return result
            except Exception as exc:
                return ScrapeResult(
                    url=url, title="", text="",
                    success=False, error=str(exc),
                )

    async def search_and_scrape(
        self, query: str, num_results: int = 5
    ) -> list[ScrapeResult]:
        """Use DuckDuckGo HTML to find URLs, then scrape each result page."""
        from .serp_search import SerpSearch

        serp = SerpSearch()
        search_results = await serp.search(query, num_results=num_results)
        results: list[ScrapeResult] = []
        for sr in search_results:
            result = await self.scrape(sr.url)
            results.append(result)
        return results
