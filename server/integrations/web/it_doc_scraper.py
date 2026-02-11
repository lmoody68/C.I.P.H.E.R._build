"""
C.I.P.H.E.R. v3.0 - Web Intelligence Layer
Specialized IT documentation scraper for Cisco, Microsoft Learn, AWS,
RFC Editor, and StackOverflow.
"""

import asyncio
import re
import time
from dataclasses import dataclass, field
from typing import Optional

import httpx
from bs4 import BeautifulSoup


# ---------------------------------------------------------------------------
# Data models
# ---------------------------------------------------------------------------
@dataclass
class DocContent:
    """Structured content from an IT documentation source."""
    source: str
    title: str
    url: str
    content: str
    sections: list[dict] = field(default_factory=list)   # [{heading, text}]
    last_updated: Optional[str] = None
    error: Optional[str] = None
    success: bool = True


@dataclass
class StackOverflowQA:
    """Single StackOverflow question + top answers."""
    question_id: int
    title: str
    url: str
    question_body: str
    tags: list[str] = field(default_factory=list)
    score: int = 0
    answers: list[dict] = field(default_factory=list)  # [{body, score, is_accepted}]


# ---------------------------------------------------------------------------
# ITDocScraper
# ---------------------------------------------------------------------------
class ITDocScraper:
    """Knows how to scrape and parse content from major IT documentation
    sources with custom per-source parsing logic."""

    _UA = (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/124.0.0.0 Safari/537.36"
    )

    def __init__(self, timeout: float = 15.0, rate_limit: float = 1.0):
        self.timeout = timeout
        self.rate_limit = rate_limit
        self._last_req: float = 0.0

    async def _rate_wait(self) -> None:
        elapsed = time.monotonic() - self._last_req
        if elapsed < self.rate_limit:
            await asyncio.sleep(self.rate_limit - elapsed)
        self._last_req = time.monotonic()

    async def _get(self, url: str, client: httpx.AsyncClient) -> httpx.Response:
        await self._rate_wait()
        resp = await client.get(
            url,
            headers={"User-Agent": self._UA},
            timeout=self.timeout,
            follow_redirects=True,
        )
        resp.raise_for_status()
        return resp

    # ------------------------------------------------------------------
    # Cisco Docs
    # ------------------------------------------------------------------
    async def get_cisco_doc(self, topic: str) -> DocContent:
        """Search Cisco documentation for *topic* and return structured content."""
        search_url = (
            f"https://search.cisco.com/search?query={topic}"
            f"&locale=enUS&tab=Cisco"
        )
        async with httpx.AsyncClient() as client:
            try:
                resp = await self._get(search_url, client)
                soup = BeautifulSoup(resp.text, "html.parser")

                # Try to grab the first documentation link
                first_link = None
                for a_tag in soup.select("a.result-link, h3 a, a[href*='cisco.com']"):
                    href = a_tag.get("href", "")
                    if href and "cisco.com" in href:
                        first_link = href
                        break

                if not first_link:
                    return DocContent(
                        source="cisco", title=topic, url=search_url,
                        content="", success=False,
                        error="No Cisco documentation found for this topic.",
                    )

                # Fetch the actual doc page
                doc_resp = await self._get(first_link, client)
                doc_soup = BeautifulSoup(doc_resp.text, "html.parser")

                for tag in doc_soup(["script", "style", "nav", "footer", "header"]):
                    tag.decompose()

                title_tag = doc_soup.find("title")
                title = title_tag.get_text(strip=True) if title_tag else topic

                # Extract sections by heading tags
                sections: list[dict] = []
                article = doc_soup.find("article") or doc_soup.find("main") or doc_soup
                for heading in article.find_all(re.compile(r"^h[1-4]$")):
                    heading_text = heading.get_text(strip=True)
                    content_parts: list[str] = []
                    for sib in heading.find_next_siblings():
                        if sib.name and re.match(r"^h[1-4]$", sib.name):
                            break
                        content_parts.append(sib.get_text(separator=" ", strip=True))
                    sections.append({
                        "heading": heading_text,
                        "text": "\n".join(content_parts),
                    })

                full_text = article.get_text(separator="\n", strip=True)

                return DocContent(
                    source="cisco",
                    title=title,
                    url=str(doc_resp.url),
                    content=full_text,
                    sections=sections,
                )
            except Exception as exc:
                return DocContent(
                    source="cisco", title=topic, url=search_url,
                    content="", success=False, error=str(exc),
                )

    # ------------------------------------------------------------------
    # Microsoft Learn
    # ------------------------------------------------------------------
    async def get_microsoft_doc(self, topic: str) -> DocContent:
        """Search Microsoft Learn for *topic*."""
        search_url = (
            f"https://learn.microsoft.com/en-us/search/?terms={topic}"
        )
        async with httpx.AsyncClient() as client:
            try:
                api_url = (
                    f"https://learn.microsoft.com/api/search?search={topic}"
                    f"&locale=en-us&$top=1"
                )
                resp = await self._get(api_url, client)
                data = resp.json()
                results = data.get("results", [])

                if not results:
                    return DocContent(
                        source="microsoft", title=topic, url=search_url,
                        content="", success=False,
                        error="No Microsoft Learn results found.",
                    )

                first = results[0]
                doc_url = first.get("url", search_url)
                doc_title = first.get("title", topic)

                # Fetch the actual page
                doc_resp = await self._get(doc_url, client)
                doc_soup = BeautifulSoup(doc_resp.text, "html.parser")

                for tag in doc_soup(["script", "style", "nav", "footer", "header"]):
                    tag.decompose()

                main = doc_soup.find("main") or doc_soup
                sections: list[dict] = []
                for heading in main.find_all(re.compile(r"^h[1-4]$")):
                    heading_text = heading.get_text(strip=True)
                    parts: list[str] = []
                    for sib in heading.find_next_siblings():
                        if sib.name and re.match(r"^h[1-4]$", sib.name):
                            break
                        parts.append(sib.get_text(separator=" ", strip=True))
                    sections.append({"heading": heading_text, "text": "\n".join(parts)})

                return DocContent(
                    source="microsoft",
                    title=doc_title,
                    url=str(doc_resp.url),
                    content=main.get_text(separator="\n", strip=True),
                    sections=sections,
                )
            except Exception as exc:
                return DocContent(
                    source="microsoft", title=topic, url=search_url,
                    content="", success=False, error=str(exc),
                )

    # ------------------------------------------------------------------
    # AWS Docs
    # ------------------------------------------------------------------
    async def get_aws_doc(self, topic: str) -> DocContent:
        """Search AWS documentation for *topic*."""
        search_url = (
            f"https://docs.aws.amazon.com/search/doc-search.html"
            f"?searchPath=documentation&searchQuery={topic}"
        )
        async with httpx.AsyncClient() as client:
            try:
                api_url = (
                    f"https://docs.aws.amazon.com/search/searchindex?"
                    f"searchQuery={topic}&this_doc_guide=&doc_locale=en_us&size=1"
                )
                resp = await self._get(api_url, client)
                data = resp.json()
                items = data.get("items", [])

                if not items:
                    return DocContent(
                        source="aws", title=topic, url=search_url,
                        content="", success=False,
                        error="No AWS documentation results found.",
                    )

                first = items[0]
                doc_url = first.get("href", "")
                if doc_url and not doc_url.startswith("http"):
                    doc_url = f"https://docs.aws.amazon.com{doc_url}"

                doc_resp = await self._get(doc_url, client)
                doc_soup = BeautifulSoup(doc_resp.text, "html.parser")

                for tag in doc_soup(["script", "style", "nav", "footer", "header"]):
                    tag.decompose()

                main = doc_soup.find("main") or doc_soup.find(id="main-content") or doc_soup
                title_tag = doc_soup.find("title")
                title = title_tag.get_text(strip=True) if title_tag else topic

                sections: list[dict] = []
                for heading in main.find_all(re.compile(r"^h[1-4]$")):
                    heading_text = heading.get_text(strip=True)
                    parts: list[str] = []
                    for sib in heading.find_next_siblings():
                        if sib.name and re.match(r"^h[1-4]$", sib.name):
                            break
                        parts.append(sib.get_text(separator=" ", strip=True))
                    sections.append({"heading": heading_text, "text": "\n".join(parts)})

                return DocContent(
                    source="aws",
                    title=title,
                    url=str(doc_resp.url),
                    content=main.get_text(separator="\n", strip=True),
                    sections=sections,
                )
            except Exception as exc:
                return DocContent(
                    source="aws", title=topic, url=search_url,
                    content="", success=False, error=str(exc),
                )

    # ------------------------------------------------------------------
    # RFC Editor
    # ------------------------------------------------------------------
    async def get_rfc(self, rfc_number: int) -> DocContent:
        """Fetch the plain-text version of an RFC by number."""
        text_url = f"https://www.rfc-editor.org/rfc/rfc{rfc_number}.txt"
        info_url = f"https://www.rfc-editor.org/rfc/rfc{rfc_number}"
        async with httpx.AsyncClient() as client:
            try:
                resp = await self._get(text_url, client)
                raw_text = resp.text

                # Extract title from first non-blank lines
                lines = raw_text.splitlines()
                title = ""
                for line in lines:
                    stripped = line.strip()
                    if stripped and not stripped.startswith(("Network", "Request", "RFC", "Category", "ISSN", "Internet")):
                        title = stripped
                        break
                if not title:
                    title = f"RFC {rfc_number}"

                # Split into rough sections on lines that are all-caps or section numbered
                sections: list[dict] = []
                current_heading = "Preamble"
                current_text: list[str] = []
                section_re = re.compile(r"^(\d+\.?\s+.+|[A-Z][A-Z\s]{4,})$")
                for line in lines:
                    stripped = line.strip()
                    if section_re.match(stripped) and len(stripped) < 120:
                        if current_text:
                            sections.append({
                                "heading": current_heading,
                                "text": "\n".join(current_text).strip(),
                            })
                        current_heading = stripped
                        current_text = []
                    else:
                        current_text.append(line)
                if current_text:
                    sections.append({
                        "heading": current_heading,
                        "text": "\n".join(current_text).strip(),
                    })

                return DocContent(
                    source="rfc",
                    title=title,
                    url=info_url,
                    content=raw_text,
                    sections=sections,
                )
            except Exception as exc:
                return DocContent(
                    source="rfc", title=f"RFC {rfc_number}", url=info_url,
                    content="", success=False, error=str(exc),
                )

    # ------------------------------------------------------------------
    # StackOverflow
    # ------------------------------------------------------------------
    async def get_stackoverflow(
        self, query: str, tag: Optional[str] = None
    ) -> list[StackOverflowQA]:
        """Search StackOverflow via the public API (v2.3) and return Q&A results."""
        base = "https://api.stackexchange.com/2.3"
        params: dict = {
            "order": "desc",
            "sort": "relevance",
            "intitle": query,
            "site": "stackoverflow",
            "filter": "withbody",
            "pagesize": 5,
        }
        if tag:
            params["tagged"] = tag

        async with httpx.AsyncClient() as client:
            try:
                resp = await self._get(
                    f"{base}/search/advanced?{self._encode_params(params)}",
                    client,
                )
                data = resp.json()
                questions = data.get("items", [])

                results: list[StackOverflowQA] = []
                for q in questions:
                    qid = q["question_id"]

                    # Fetch answers for this question
                    ans_resp = await self._get(
                        f"{base}/questions/{qid}/answers"
                        f"?order=desc&sort=votes&site=stackoverflow&filter=withbody",
                        client,
                    )
                    ans_data = ans_resp.json()
                    answers = [
                        {
                            "body": self._strip_html(a.get("body", "")),
                            "score": a.get("score", 0),
                            "is_accepted": a.get("is_accepted", False),
                        }
                        for a in ans_data.get("items", [])[:3]
                    ]

                    results.append(
                        StackOverflowQA(
                            question_id=qid,
                            title=q.get("title", ""),
                            url=q.get("link", f"https://stackoverflow.com/q/{qid}"),
                            question_body=self._strip_html(q.get("body", "")),
                            tags=q.get("tags", []),
                            score=q.get("score", 0),
                            answers=answers,
                        )
                    )
                return results
            except Exception:
                return []

    # ------------------------------------------------------------------
    # Helpers
    # ------------------------------------------------------------------
    @staticmethod
    def _encode_params(params: dict) -> str:
        from urllib.parse import urlencode
        return urlencode(params)

    @staticmethod
    def _strip_html(html: str) -> str:
        soup = BeautifulSoup(html, "html.parser")
        return soup.get_text(separator="\n", strip=True)
