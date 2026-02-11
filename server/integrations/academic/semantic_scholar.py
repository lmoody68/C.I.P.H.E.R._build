"""
C.I.P.H.E.R. v3.0 - Academic Source Layer
Semantic Scholar paper search and retrieval via the public Graph API.
"""

import asyncio
import os
import time
from dataclasses import dataclass, field
from typing import Optional

import httpx


@dataclass
class AcademicPaper:
    """Structured representation of a Semantic Scholar paper."""
    title: str
    authors: list[str] = field(default_factory=list)
    abstract: str = ""
    year: Optional[int] = None
    citation_count: int = 0
    url: str = ""
    venue: str = ""
    fields_of_study: list[str] = field(default_factory=list)
    paper_id: str = ""
    doi: Optional[str] = None
    influential_citation_count: int = 0
    is_open_access: bool = False
    citations: list["AcademicPaper"] = field(default_factory=list)
    references: list["AcademicPaper"] = field(default_factory=list)


class SemanticScholarSearch:
    """Async client for the Semantic Scholar Academic Graph API v1."""

    SEARCH_URL = "https://api.semanticscholar.org/graph/v1/paper/search"
    PAPER_URL = "https://api.semanticscholar.org/graph/v1/paper"

    # Fields to request when searching
    _SEARCH_FIELDS = (
        "title,authors,abstract,year,citationCount,url,venue,"
        "fieldsOfStudy,paperId,externalIds,isOpenAccess,influentialCitationCount"
    )
    # Additional fields for single-paper detail (includes citations/references)
    _DETAIL_FIELDS = (
        "title,authors,abstract,year,citationCount,url,venue,"
        "fieldsOfStudy,paperId,externalIds,isOpenAccess,influentialCitationCount,"
        "citations,citations.title,citations.authors,citations.year,"
        "citations.citationCount,citations.url,citations.paperId,"
        "references,references.title,references.authors,references.year,"
        "references.citationCount,references.url,references.paperId"
    )

    def __init__(
        self,
        api_key: Optional[str] = None,
        timeout: float = 15.0,
        rate_limit: float = 1.0,
    ):
        self.api_key = api_key or os.getenv("SEMANTIC_SCHOLAR_API_KEY")
        self.timeout = timeout
        self.rate_limit = rate_limit
        self._last_req: float = 0.0

    async def _rate_wait(self) -> None:
        elapsed = time.monotonic() - self._last_req
        if elapsed < self.rate_limit:
            await asyncio.sleep(self.rate_limit - elapsed)
        self._last_req = time.monotonic()

    def _headers(self) -> dict[str, str]:
        headers: dict[str, str] = {
            "User-Agent": "CIPHER/3.0 SemanticScholar-Client",
            "Accept": "application/json",
        }
        if self.api_key:
            headers["x-api-key"] = self.api_key
        return headers

    # ------------------------------------------------------------------
    # Parsing
    # ------------------------------------------------------------------
    @staticmethod
    def _parse_paper(data: dict, include_related: bool = False) -> AcademicPaper:
        authors = [
            a.get("name", "") for a in data.get("authors", []) if a.get("name")
        ]
        external_ids = data.get("externalIds", {}) or {}
        doi = external_ids.get("DOI")

        paper = AcademicPaper(
            title=data.get("title", ""),
            authors=authors,
            abstract=data.get("abstract") or "",
            year=data.get("year"),
            citation_count=data.get("citationCount", 0),
            url=data.get("url", ""),
            venue=data.get("venue") or "",
            fields_of_study=data.get("fieldsOfStudy") or [],
            paper_id=data.get("paperId", ""),
            doi=doi,
            influential_citation_count=data.get("influentialCitationCount", 0),
            is_open_access=data.get("isOpenAccess", False),
        )

        if include_related:
            paper.citations = [
                SemanticScholarSearch._parse_paper(c)
                for c in (data.get("citations") or [])
                if c and c.get("paperId")
            ]
            paper.references = [
                SemanticScholarSearch._parse_paper(r)
                for r in (data.get("references") or [])
                if r and r.get("paperId")
            ]

        return paper

    # ------------------------------------------------------------------
    # Public API
    # ------------------------------------------------------------------
    async def search(
        self,
        query: str,
        limit: int = 10,
        offset: int = 0,
        year: Optional[str] = None,
        fields_of_study: Optional[list[str]] = None,
    ) -> list[AcademicPaper]:
        """Search for papers matching *query*.

        Args:
            query: Free-text search query.
            limit: Maximum results (max 100).
            offset: Pagination offset.
            year: Optional year filter, e.g. '2023' or '2020-2024'.
            fields_of_study: Optional list like ['Computer Science'].
        """
        await self._rate_wait()

        params: dict = {
            "query": query,
            "limit": min(limit, 100),
            "offset": offset,
            "fields": self._SEARCH_FIELDS,
        }
        if year:
            params["year"] = year
        if fields_of_study:
            params["fieldsOfStudy"] = ",".join(fields_of_study)

        async with httpx.AsyncClient() as client:
            try:
                resp = await client.get(
                    self.SEARCH_URL,
                    params=params,
                    headers=self._headers(),
                    timeout=self.timeout,
                )
                resp.raise_for_status()
                data = resp.json()
                return [
                    self._parse_paper(item)
                    for item in data.get("data", [])
                ]
            except Exception:
                return []

    async def get_paper(self, paper_id: str) -> Optional[AcademicPaper]:
        """Get full details (including citations/references) for a paper.

        Args:
            paper_id: Semantic Scholar paper ID, DOI, arXiv ID, etc.
                      Examples: 'CorpusID:12345', 'DOI:10.xxx/yyy', 'arXiv:2401.12345'
        """
        await self._rate_wait()

        url = f"{self.PAPER_URL}/{paper_id}"
        params = {"fields": self._DETAIL_FIELDS}

        async with httpx.AsyncClient() as client:
            try:
                resp = await client.get(
                    url,
                    params=params,
                    headers=self._headers(),
                    timeout=self.timeout,
                )
                resp.raise_for_status()
                data = resp.json()
                return self._parse_paper(data, include_related=True)
            except Exception:
                return None
