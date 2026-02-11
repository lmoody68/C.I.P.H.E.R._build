"""
C.I.P.H.E.R. v3.0 - Academic Source Layer
arXiv paper search via the arXiv Atom feed API with XML parsing.
"""

import asyncio
import re
from dataclasses import dataclass, field
from typing import Optional
from xml.etree import ElementTree as ET

import httpx


# Atom / arXiv namespaces
_NS = {
    "atom": "http://www.w3.org/2005/Atom",
    "arxiv": "http://arxiv.org/schemas/atom",
    "opensearch": "http://a9.com/-/spec/opensearch/1.1/",
}


@dataclass
class Paper:
    """Structured representation of an arXiv paper."""
    title: str
    authors: list[str] = field(default_factory=list)
    abstract: str = ""
    published: str = ""
    updated: str = ""
    arxiv_id: str = ""
    pdf_url: str = ""
    categories: list[str] = field(default_factory=list)
    comment: str = ""
    doi: Optional[str] = None


class ArxivSearch:
    """Async client for the arXiv Atom feed API."""

    BASE_URL = "https://export.arxiv.org/api/query"

    def __init__(self, timeout: float = 20.0, rate_limit: float = 3.0):
        """
        Args:
            timeout: HTTP request timeout in seconds.
            rate_limit: Minimum seconds between requests (arXiv asks for ~3 s).
        """
        self.timeout = timeout
        self.rate_limit = rate_limit
        self._last_req: float = 0.0

    async def _rate_wait(self) -> None:
        import time
        elapsed = time.monotonic() - self._last_req
        if elapsed < self.rate_limit:
            await asyncio.sleep(self.rate_limit - elapsed)
        self._last_req = time.monotonic()

    # ------------------------------------------------------------------
    # XML parsing helpers
    # ------------------------------------------------------------------
    @staticmethod
    def _text(element: Optional[ET.Element]) -> str:
        if element is None:
            return ""
        return (element.text or "").strip()

    @classmethod
    def _parse_entry(cls, entry: ET.Element) -> Paper:
        title = cls._text(entry.find("atom:title", _NS))
        title = re.sub(r"\s+", " ", title)  # collapse whitespace

        authors = [
            cls._text(name)
            for author in entry.findall("atom:author", _NS)
            if (name := author.find("atom:name", _NS)) is not None
        ]

        abstract = cls._text(entry.find("atom:summary", _NS))
        abstract = re.sub(r"\s+", " ", abstract)

        published = cls._text(entry.find("atom:published", _NS))
        updated = cls._text(entry.find("atom:updated", _NS))

        # arXiv ID from <id> tag  (e.g. http://arxiv.org/abs/2401.12345v1)
        id_text = cls._text(entry.find("atom:id", _NS))
        arxiv_id = id_text.split("/abs/")[-1] if "/abs/" in id_text else id_text

        # PDF link
        pdf_url = ""
        for link in entry.findall("atom:link", _NS):
            if link.get("title") == "pdf":
                pdf_url = link.get("href", "")
                break
        if not pdf_url and arxiv_id:
            pdf_url = f"https://arxiv.org/pdf/{arxiv_id}"

        # Categories
        categories = [
            cat.get("term", "")
            for cat in entry.findall("atom:category", _NS)
            if cat.get("term")
        ]

        # Optional comment
        comment = cls._text(entry.find("arxiv:comment", _NS))

        # Optional DOI
        doi_el = entry.find("arxiv:doi", _NS)
        doi = cls._text(doi_el) if doi_el is not None else None

        return Paper(
            title=title,
            authors=authors,
            abstract=abstract,
            published=published,
            updated=updated,
            arxiv_id=arxiv_id,
            pdf_url=pdf_url,
            categories=categories,
            comment=comment,
            doi=doi,
        )

    # ------------------------------------------------------------------
    # Public API
    # ------------------------------------------------------------------
    async def search(
        self,
        query: str,
        max_results: int = 10,
        sort_by: str = "relevance",
        sort_order: str = "descending",
        start: int = 0,
    ) -> list[Paper]:
        """Search arXiv for papers matching *query*.

        Args:
            query: arXiv search query (supports arXiv query syntax).
            max_results: Maximum papers to return (capped at 100).
            sort_by: One of 'relevance', 'lastUpdatedDate', 'submittedDate'.
            sort_order: 'ascending' or 'descending'.
            start: Starting index for pagination.
        """
        await self._rate_wait()

        params = {
            "search_query": f"all:{query}",
            "start": start,
            "max_results": min(max_results, 100),
            "sortBy": sort_by,
            "sortOrder": sort_order,
        }

        async with httpx.AsyncClient() as client:
            try:
                resp = await client.get(
                    self.BASE_URL,
                    params=params,
                    timeout=self.timeout,
                )
                resp.raise_for_status()
            except Exception:
                return []

        try:
            root = ET.fromstring(resp.text)
        except ET.ParseError:
            return []

        entries = root.findall("atom:entry", _NS)
        papers: list[Paper] = []
        for entry in entries:
            # arXiv returns a "dummy" entry when there are zero results
            id_text = self._text(entry.find("atom:id", _NS))
            if not id_text or id_text.endswith("/api/errors"):
                continue
            papers.append(self._parse_entry(entry))
        return papers

    async def get_paper(self, arxiv_id: str) -> Optional[Paper]:
        """Retrieve details for a specific arXiv paper by ID.

        Args:
            arxiv_id: e.g. '2401.12345' or '2401.12345v2'
        """
        await self._rate_wait()

        params = {
            "id_list": arxiv_id,
            "max_results": 1,
        }

        async with httpx.AsyncClient() as client:
            try:
                resp = await client.get(
                    self.BASE_URL,
                    params=params,
                    timeout=self.timeout,
                )
                resp.raise_for_status()
            except Exception:
                return None

        try:
            root = ET.fromstring(resp.text)
        except ET.ParseError:
            return None

        entries = root.findall("atom:entry", _NS)
        if not entries:
            return None

        paper = self._parse_entry(entries[0])
        # Verify we didn't get the error sentinel
        if not paper.arxiv_id or paper.arxiv_id.endswith("/api/errors"):
            return None
        return paper
