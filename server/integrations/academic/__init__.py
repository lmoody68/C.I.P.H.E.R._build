"""
C.I.P.H.E.R. v3.0 - Academic Source Integration Layer

Provides arXiv paper search, Semantic Scholar lookup, and
source verification / reliability ranking.
"""

from .arxiv_search import ArxivSearch, Paper
from .semantic_scholar import SemanticScholarSearch, AcademicPaper
from .source_verifier import SourceVerifier, SourceVerification

__all__ = [
    "ArxivSearch",
    "Paper",
    "SemanticScholarSearch",
    "AcademicPaper",
    "SourceVerifier",
    "SourceVerification",
]
