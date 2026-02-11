"""
C.I.P.H.E.R. v3.0 - Web Intelligence Integration Layer

Provides general-purpose web scraping, search engine result parsing,
IT documentation scraping, and CVE/NVD vulnerability lookup.
"""

from .web_scraper import WebScraper, ScrapeResult
from .serp_search import SerpSearch, SearchResult
from .it_doc_scraper import ITDocScraper, DocContent, StackOverflowQA
from .cve_lookup import CVELookup, CVEResult

__all__ = [
    "WebScraper",
    "ScrapeResult",
    "SerpSearch",
    "SearchResult",
    "ITDocScraper",
    "DocContent",
    "StackOverflowQA",
    "CVELookup",
    "CVEResult",
]
