"""
C.I.P.H.E.R. Job Intelligence Module

Provides intelligent job scraping across multiple boards with auto-discovery,
self-learning, and data normalization capabilities.

Classes:
    JobScraperOrchestrator: Main entry point for job scraping
    SiteLearner: Auto-discovery and learning system
    UniversalParser: Intelligent job data extraction
    StaticScraper: BeautifulSoup-based scraper
    DataNormalizer: Data standardization

Usage:
    from modules.job_intelligence import JobScraperOrchestrator
    
    scraper = JobScraperOrchestrator()
    jobs = scraper.scrape_jobs(
        site='indeed.com',
        job_title='Python Developer',
        location='Remote'
    )
"""

from .orchestrator import JobScraperOrchestrator
from .site_learner import SiteLearner
from .universal_parser import UniversalParser
from .static_scraper import StaticScraper
from .utils.data_normalizer import DataNormalizer
from .skills_gap_analyzer import SkillsGapAnalyzer

__all__ = [
    'JobScraperOrchestrator',
    'SiteLearner',
    'UniversalParser',
    'StaticScraper',
    'DataNormalizer',
    'SkillsGapAnalyzer',
]

__version__ = '1.0.0'
__author__ = 'C.I.P.H.E.R. Development Team'
