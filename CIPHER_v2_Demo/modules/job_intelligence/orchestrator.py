"""
Job Scraper Orchestrator - Main entry point for job scraping

Coordinates all components: scraper selection, learning, parsing, normalization.
Provides high-level API for scraping jobs across multiple sites.
"""

from typing import Dict, List, Any, Optional
import logging
from .static_scraper import StaticScraper, IndeedScraper, DiceScraper, ZipRecruiterScraper
from .universal_parser import UniversalParser
from .site_learner import SiteLearner
from .utils.data_normalizer import DataNormalizer
from .skills_gap_analyzer import SkillsGapAnalyzer

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class JobScraperOrchestrator:
    """Main interface for job scraping operations."""
    
    def __init__(self, profiles_dir: str = 'data/jobs/profiles'):
        """
        Initialize the scraper orchestrator.
        
        Args:
            profiles_dir: Directory for storing learned site profiles
        """
        self.scraper = StaticScraper()
        self.parser = UniversalParser()
        self.normalizer = DataNormalizer()
        self.learner = SiteLearner(profiles_dir)
        
        # Specialized scrapers
        self.specialized_scrapers = {
            'indeed.com': IndeedScraper(),
            'dice.com': DiceScraper(),
            'ziprecruiter.com': ZipRecruiterScraper(),
        }
        
        # Skills gap analyzer
        self.skills_gap_analyzer = SkillsGapAnalyzer()
    
    def scrape_jobs(
        self,
        site: str,
        job_title: str,
        location: str,
        max_results: int = 25
    ) -> List[Dict[str, Any]]:
        """
        Scrape jobs from a specific site.
        
        Args:
            site: Website domain (e.g., 'indeed.com')
            job_title: Job title to search for
            location: Location to search in
            max_results: Maximum number of results to return
            
        Returns:
            List of normalized job dictionaries
        """
        logger.info(f"Scraping {site} for '{job_title}' in '{location}'")
        
        # Get specialized scraper if available
        scraper = self.specialized_scrapers.get(site, self.scraper)
        
        # Scrape
        try:
            raw_jobs = scraper.search(job_title, location, max_results)
            logger.info(f"Found {len(raw_jobs)} jobs from {site}")
            
            # Record in learning system
            self.learner.record_scrape(
                site=site,
                method='static',
                results_count=len(raw_jobs),
                success=len(raw_jobs) > 0
            )
        except Exception as e:
            logger.error(f"Error scraping {site}: {e}")
            self.learner.record_scrape(site=site, method='static', results_count=0, success=False)
            return []
        
        # Parse, normalize, and deduplicate
        jobs = []
        for raw_job in raw_jobs:
            # Parse
            parsed = self.parser.parse_job(raw_job)
            
            # Validate
            if not self.parser.validate_job(parsed):
                continue
            
            # Normalize
            normalized = self.normalizer.normalize_job(parsed)
            jobs.append(normalized)
        
        # Remove duplicates
        jobs = self.normalizer.deduplicate_jobs(jobs)
        
        logger.info(f"After normalization: {len(jobs)} valid jobs")
        return jobs[:max_results]
    
    def scrape_multiple_sites(
        self,
        sites: List[str],
        job_title: str,
        location: str,
        max_results_per_site: int = 25
    ) -> List[Dict[str, Any]]:
        """
        Scrape jobs from multiple sites.
        
        Args:
            sites: List of website domains
            job_title: Job title to search for
            location: Location to search in
            max_results_per_site: Maximum results per site
            
        Returns:
            Combined and deduplicated list of jobs
        """
        all_jobs = []
        
        for site in sites:
            jobs = self.scrape_jobs(site, job_title, location, max_results_per_site)
            all_jobs.extend(jobs)
        
        # Final deduplication across all sites
        all_jobs = self.normalizer.deduplicate_jobs(all_jobs)
        
        logger.info(f"Total jobs from {len(sites)} sites: {len(all_jobs)}")
        return all_jobs
    
    def get_statistics(self) -> Dict[str, Any]:
        """Get scraping statistics and learning data."""
        return self.learner.get_statistics()
    
    def get_best_method_for_site(self, site: str) -> Optional[str]:
        """Get the best scraping method for a site based on history."""
        return self.learner.get_best_method(site)
    
    def list_learned_sites(self) -> List[str]:
        """List all sites the system has learned about."""
        return self.learner.list_learned_sites()
    
    def analyze_skills_gap(self, resume_text: str, jobs: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Analyze skills gap between resume and job market.
        
        Args:
            resume_text: User's resume text
            jobs: List of job postings from market
            
        Returns:
            Skills gap analysis results
        """
        # Extract resume skills
        self.skills_gap_analyzer.extract_resume_skills(resume_text)
        
        # Analyze job market
        self.skills_gap_analyzer.analyze_job_market(jobs)
        
        # Calculate salary impact
        self.skills_gap_analyzer.calculate_salary_impact(jobs)
        
        # Perform gap analysis
        results = self.skills_gap_analyzer.analyze_gaps()
        
        logger.info(f"Skills gap analysis complete: {len(results['missing_skills'])} gaps identified")
        return results
    
    def get_skills_gap_report(self) -> str:
        """Get formatted skills gap report."""
        return self.skills_gap_analyzer.generate_report()
    
    def get_skills_recommendations(self) -> List[str]:
        """Get recommendations based on skills gap analysis."""
        return self.skills_gap_analyzer.get_recommendations()
    
    def export_profiles(self) -> Dict[str, Dict[str, Any]]:
        """Export all learned site profiles."""
        return self.learner.export_profiles()
