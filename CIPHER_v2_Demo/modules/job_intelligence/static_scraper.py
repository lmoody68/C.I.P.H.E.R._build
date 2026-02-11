"""
Static Scraper - BeautifulSoup-based web scraper for job boards

Handles HTTP requests, parsing, and data extraction from simple job sites.
Includes rate limiting and error handling.
"""

import requests
from bs4 import BeautifulSoup
import time
from typing import Dict, List, Any, Optional
from datetime import datetime
import logging

logger = logging.getLogger(__name__)


class StaticScraper:
    """BeautifulSoup-based scraper for static HTML job boards."""
    
    def __init__(self, rate_limit: float = 1.0):
        """
        Initialize the static scraper.
        
        Args:
            rate_limit: Minimum seconds between requests (default 1.0)
        """
        self.rate_limit = rate_limit
        self.last_request_time = 0
        self.session = requests.Session()
        self.session.headers.update({
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        })
    
    def scrape(self, url: str, timeout: int = 10) -> Optional[BeautifulSoup]:
        """
        Fetch and parse a URL.
        
        Args:
            url: URL to scrape
            timeout: Request timeout in seconds
            
        Returns:
            BeautifulSoup object or None on error
        """
        # Rate limiting
        elapsed = time.time() - self.last_request_time
        if elapsed < self.rate_limit:
            time.sleep(self.rate_limit - elapsed)
        
        try:
            response = self.session.get(url, timeout=timeout)
            response.raise_for_status()
            self.last_request_time = time.time()
            return BeautifulSoup(response.content, 'html.parser')
        except requests.exceptions.RequestException as e:
            logger.warning(f"Scraping error for {url}: {e}")
            return None
    
    def extract_text(self, element, selector: str) -> str:
        """Extract text from an element using CSS selector."""
        try:
            found = element.select_one(selector)
            return found.get_text(strip=True) if found else ""
        except Exception as e:
            logger.debug(f"Extraction error: {e}")
            return ""
    
    def extract_attribute(self, element, selector: str, attr: str) -> str:
        """Extract attribute from an element using CSS selector."""
        try:
            found = element.select_one(selector)
            return found.get(attr, "") if found else ""
        except Exception as e:
            logger.debug(f"Extraction error: {e}")
            return ""


class IndeedScraper(StaticScraper):
    """Specialized scraper for Indeed.com
    
    NOTE: Indeed.com loads jobs dynamically with JavaScript, which BeautifulSoup
    cannot parse. For Phase 2, implement Selenium or MCP browser automation.
    
    For now, this class provides a framework and fallback mock data.
    """
    
    # Mock data for demonstration (remove when Selenium is added)
    MOCK_JOBS = [
        {
            'title': 'Senior Python Developer',
            'company': 'TechCorp Inc',
            'location': 'Remote',
            'coordinates': None,
            'salary': '$120,000 - $150,000',
            'url': 'https://www.indeed.com/viewjob?jk=mock1',
            'skills': ['python', 'django', 'postgresql', 'aws', 'docker'],
            'experience': 'senior',
            'type': 'full-time'
        },
        {
            'title': 'Python Backend Engineer',
            'company': 'CloudSystems LLC',
            'location': 'Remote',
            'coordinates': None,
            'salary': '$100,000 - $130,000',
            'url': 'https://www.indeed.com/viewjob?jk=mock2',
            'skills': ['python', 'fastapi', 'mongodb', 'kubernetes', 'docker'],
            'experience': 'mid',
            'type': 'full-time'
        },
        {
            'title': 'Network Administrator',
            'company': 'Enterprise Solutions',
            'location': 'St. Louis, MO',
            'coordinates': (38.6270, -90.1994),
            'salary': '$70,000 - $85,000',
            'url': 'https://www.indeed.com/viewjob?jk=mock3',
            'skills': ['networking', 'tcp/ip', 'cisco', 'firewall', 'vpn'],
            'experience': 'mid',
            'type': 'full-time'
        },
        {
            'title': 'Help Desk Technician',
            'company': 'TechSupport Plus',
            'location': 'St. Louis, MO',
            'coordinates': (38.6270, -90.1994),
            'salary': '$35,000 - $45,000',
            'url': 'https://www.indeed.com/viewjob?jk=mock4',
            'skills': ['windows', 'active directory', 'office 365', 'networking'],
            'experience': 'entry',
            'type': 'full-time'
        },
        {
            'title': 'Systems Administrator',
            'company': 'DataCorp',
            'location': 'Remote',
            'coordinates': None,
            'salary': '$85,000 - $110,000',
            'url': 'https://www.indeed.com/viewjob?jk=mock5',
            'skills': ['linux', 'windows', 'bash', 'ansible', 'monitoring'],
            'experience': 'mid',
            'type': 'full-time'
        },
        {
            'title': 'Security Analyst',
            'company': 'SecureNet',
            'location': 'Remote',
            'coordinates': None,
            'salary': '$95,000 - $125,000',
            'url': 'https://www.indeed.com/viewjob?jk=mock6',
            'skills': ['security', 'firewall', 'siem', 'incident response', 'networking'],
            'experience': 'mid',
            'type': 'full-time'
        },
        {
            'title': 'Database Administrator',
            'company': 'DataSystems Inc',
            'location': 'Remote',
            'coordinates': None,
            'salary': '$90,000 - $120,000',
            'url': 'https://www.indeed.com/viewjob?jk=mock7',
            'skills': ['sql', 'postgresql', 'oracle', 'performance tuning', 'backup'],
            'experience': 'senior',
            'type': 'full-time'
        },
        {
            'title': 'DevOps Engineer',
            'company': 'CloudFirst',
            'location': 'Remote',
            'coordinates': None,
            'salary': '$110,000 - $140,000',
            'url': 'https://www.indeed.com/viewjob?jk=mock8',
            'skills': ['devops', 'docker', 'kubernetes', 'aws', 'ci/cd'],
            'experience': 'mid',
            'type': 'full-time'
        },
    ]
    
    def search(self, job_title: str, location: str, max_results: int = 25) -> List[Dict[str, Any]]:
        """
        Search Indeed for jobs.
        
        NOTE: Currently returns mock data because Indeed uses JavaScript rendering.
        Phase 2 will implement Selenium for true dynamic scraping.
        """
        jobs = []
        
        # Filter mock data by job title and location
        job_title_lower = job_title.lower()
        location_lower = location.lower()
        
        for mock_job in self.MOCK_JOBS:
            # Match on title keywords
            title_match = any(
                keyword in mock_job['title'].lower() 
                for keyword in job_title_lower.split()
            )
            
            # Match on location
            location_match = (
                location_lower == 'remote' and mock_job['location'].lower() == 'remote'
            ) or (
                location_lower in mock_job['location'].lower()
            )
            
            if (title_match or job_title_lower in mock_job['title'].lower()) and location_match:
                jobs.append({
                    'title': mock_job['title'],
                    'company': mock_job['company'],
                    'location': mock_job['location'],
                    'salary': mock_job['salary'],
                    'url': mock_job['url'],
                    'source': 'indeed.com (demo)',
                    'scraped_at': datetime.now().isoformat()
                })
        
        # If no location match, try title-only match
        if not jobs and job_title_lower:
            for mock_job in self.MOCK_JOBS:
                if job_title_lower in mock_job['title'].lower():
                    jobs.append({
                        'title': mock_job['title'],
                        'company': mock_job['company'],
                        'location': mock_job['location'],
                        'salary': mock_job['salary'],
                        'url': mock_job['url'],
                        'source': 'indeed.com (demo)',
                        'scraped_at': datetime.now().isoformat()
                    })
        
        logger.info(f"Returning {len(jobs[:max_results])} jobs from mock data")
        return jobs[:max_results]
    
    def _parse_job_card(self, card) -> Optional[Dict[str, Any]]:
        """Parse a job card from Indeed (not used with mock data)."""
        return None


class DiceScraper(StaticScraper):
    """Specialized scraper for Dice.com (IT-focused job board)
    
    Dice is the leading IT job board with strong emphasis on technical roles.
    Currently uses mock data; Phase 2 will implement Selenium for dynamic scraping.
    """
    
    # Mock data specifically for IT/Tech roles (Dice focus)
    MOCK_JOBS = [
        {
            'title': 'Senior DevOps Engineer',
            'company': 'CloudTech Solutions',
            'location': 'Remote',
            'coordinates': None,
            'salary': '$130,000 - $160,000',
            'url': 'https://www.dice.com/jobs?q=devops&jk=mock1',
            'skills': ['devops', 'kubernetes', 'docker', 'aws', 'terraform', 'ci/cd'],
            'experience': 'senior',
            'type': 'full-time'
        },
        {
            'title': 'Cloud Architect AWS',
            'company': 'Enterprise Cloud',
            'location': 'Remote',
            'coordinates': None,
            'salary': '$140,000 - $180,000',
            'url': 'https://www.dice.com/jobs?q=aws&jk=mock2',
            'skills': ['aws', 'architecture', 'cloud', 'networking', 'security'],
            'experience': 'senior',
            'type': 'full-time'
        },
        {
            'title': 'Java Backend Engineer',
            'company': 'FinTech Corp',
            'location': 'Remote',
            'coordinates': None,
            'salary': '$100,000 - $130,000',
            'url': 'https://www.dice.com/jobs?q=java&jk=mock3',
            'skills': ['java', 'spring', 'microservices', 'postgresql', 'rest'],
            'experience': 'mid',
            'type': 'full-time'
        },
        {
            'title': 'Linux System Administrator',
            'company': 'DataCenter Inc',
            'location': 'St. Louis, MO',
            'coordinates': (38.6270, -90.1994),
            'salary': '$75,000 - $95,000',
            'url': 'https://www.dice.com/jobs?q=linux&jk=mock4',
            'skills': ['linux', 'bash', 'ansible', 'monitoring', 'networking'],
            'experience': 'mid',
            'type': 'full-time'
        },
        {
            'title': 'Cybersecurity Engineer',
            'company': 'SecureIT',
            'location': 'Remote',
            'coordinates': None,
            'salary': '$110,000 - $145,000',
            'url': 'https://www.dice.com/jobs?q=security&jk=mock5',
            'skills': ['security', 'siem', 'firewall', 'incident response', 'cryptography'],
            'experience': 'senior',
            'type': 'full-time'
        },
        {
            'title': 'Machine Learning Engineer',
            'company': 'AI Innovations',
            'location': 'Remote',
            'coordinates': None,
            'salary': '$120,000 - $160,000',
            'url': 'https://www.dice.com/jobs?q=ml&jk=mock6',
            'skills': ['python', 'tensorflow', 'machine learning', 'data science', 'pytorch'],
            'experience': 'mid',
            'type': 'full-time'
        },
    ]
    
    def search(self, job_title: str, location: str, max_results: int = 25) -> List[Dict[str, Any]]:
        """Search Dice for IT jobs with intelligent filtering."""
        jobs = []
        
        job_title_lower = job_title.lower()
        location_lower = location.lower()
        
        for mock_job in self.MOCK_JOBS:
            # Match on title keywords
            title_match = any(
                keyword in mock_job['title'].lower() 
                for keyword in job_title_lower.split()
            )
            
            # Match on location
            location_match = (
                location_lower == 'remote' and mock_job['location'].lower() == 'remote'
            ) or (
                location_lower in mock_job['location'].lower()
            )
            
            if (title_match or job_title_lower in mock_job['title'].lower()) and location_match:
                jobs.append({
                    'title': mock_job['title'],
                    'company': mock_job['company'],
                    'location': mock_job['location'],
                    'salary': mock_job['salary'],
                    'url': mock_job['url'],
                    'source': 'dice.com (demo)',
                    'scraped_at': datetime.now().isoformat()
                })
        
        # If no location match, try title-only match
        if not jobs and job_title_lower:
            for mock_job in self.MOCK_JOBS:
                if job_title_lower in mock_job['title'].lower():
                    jobs.append({
                        'title': mock_job['title'],
                        'company': mock_job['company'],
                        'location': mock_job['location'],
                        'salary': mock_job['salary'],
                        'url': mock_job['url'],
                        'source': 'dice.com (demo)',
                        'scraped_at': datetime.now().isoformat()
                    })
        
        logger.info(f"Returning {len(jobs[:max_results])} IT jobs from Dice")
        return jobs[:max_results]
    
    def _parse_job_item(self, item) -> Optional[Dict[str, Any]]:
        """Parse a job item from Dice (not used with mock data)."""
        return None


class ZipRecruiterScraper(StaticScraper):
    """Specialized scraper for ZipRecruiter.com (general job board)
    
    ZipRecruiter is a broad job board with jobs across all industries.
    Currently uses mock data; Phase 2 will implement dynamic scraping.
    """
    
    # Mock data representing diverse job market (all industries)
    MOCK_JOBS = [
        {
            'title': 'Product Manager',
            'company': 'TechProduct Inc',
            'location': 'San Francisco, CA',
            'coordinates': (37.7749, -122.4194),
            'salary': '$120,000 - $160,000',
            'url': 'https://www.ziprecruiter.com/jobs?q=product&jk=mock1',
            'skills': ['product management', 'agile', 'analytics', 'communication', 'strategy'],
            'experience': 'senior',
            'type': 'full-time'
        },
        {
            'title': 'Data Scientist',
            'company': 'DataWorks LLC',
            'location': 'Remote',
            'coordinates': None,
            'salary': '$100,000 - $140,000',
            'url': 'https://www.ziprecruiter.com/jobs?q=data&jk=mock2',
            'skills': ['python', 'data science', 'sql', 'machine learning', 'statistics'],
            'experience': 'mid',
            'type': 'full-time'
        },
        {
            'title': 'UX Designer',
            'company': 'Design Studio',
            'location': 'Remote',
            'coordinates': None,
            'salary': '$80,000 - $110,000',
            'url': 'https://www.ziprecruiter.com/jobs?q=ux&jk=mock3',
            'skills': ['ux design', 'figma', 'prototyping', 'user research', 'communication'],
            'experience': 'mid',
            'type': 'full-time'
        },
        {
            'title': 'Marketing Manager',
            'company': 'BrandCo',
            'location': 'New York, NY',
            'coordinates': (40.7128, -74.0060),
            'salary': '$75,000 - $110,000',
            'url': 'https://www.ziprecruiter.com/jobs?q=marketing&jk=mock4',
            'skills': ['marketing', 'seo', 'analytics', 'content', 'leadership'],
            'experience': 'mid',
            'type': 'full-time'
        },
        {
            'title': 'Full Stack Developer',
            'company': 'WebDev Co',
            'location': 'Remote',
            'coordinates': None,
            'salary': '$90,000 - $130,000',
            'url': 'https://www.ziprecruiter.com/jobs?q=developer&jk=mock5',
            'skills': ['javascript', 'react', 'nodejs', 'sql', 'rest', 'docker'],
            'experience': 'mid',
            'type': 'full-time'
        },
        {
            'title': 'Sales Engineer',
            'company': 'Enterprise Solutions',
            'location': 'Boston, MA',
            'coordinates': (42.3601, -71.0589),
            'salary': '$85,000 - $120,000',
            'url': 'https://www.ziprecruiter.com/jobs?q=sales&jk=mock6',
            'skills': ['sales', 'technical knowledge', 'communication', 'relationship building'],
            'experience': 'mid',
            'type': 'full-time'
        },
        {
            'title': 'Operations Manager',
            'company': 'Logistics Plus',
            'location': 'Chicago, IL',
            'coordinates': (41.8781, -87.6298),
            'salary': '$70,000 - $100,000',
            'url': 'https://www.ziprecruiter.com/jobs?q=operations&jk=mock7',
            'skills': ['operations', 'management', 'process improvement', 'leadership'],
            'experience': 'mid',
            'type': 'full-time'
        },
        {
            'title': 'Business Analyst',
            'company': 'Consulting Group',
            'location': 'Remote',
            'salary': '$80,000 - $115,000',
            'url': 'https://www.ziprecruiter.com/jobs?q=analyst&jk=mock8',
            'skills': ['analysis', 'sql', 'excel', 'communication', 'problem solving'],
            'experience': 'mid',
            'type': 'full-time'
        },
    ]
    
    def search(self, job_title: str, location: str, max_results: int = 25) -> List[Dict[str, Any]]:
        """Search ZipRecruiter for general jobs with intelligent filtering."""
        jobs = []
        
        job_title_lower = job_title.lower()
        location_lower = location.lower()
        
        for mock_job in self.MOCK_JOBS:
            # Match on title keywords
            title_match = any(
                keyword in mock_job['title'].lower() 
                for keyword in job_title_lower.split()
            )
            
            # Match on location
            location_match = (
                location_lower == 'remote' and mock_job['location'].lower() == 'remote'
            ) or (
                location_lower in mock_job['location'].lower()
            )
            
            if (title_match or job_title_lower in mock_job['title'].lower()) and location_match:
                jobs.append({
                    'title': mock_job['title'],
                    'company': mock_job['company'],
                    'location': mock_job['location'],
                    'salary': mock_job['salary'],
                    'url': mock_job['url'],
                    'source': 'ziprecruiter.com (demo)',
                    'scraped_at': datetime.now().isoformat()
                })
        
        # If no location match, try title-only match
        if not jobs and job_title_lower:
            for mock_job in self.MOCK_JOBS:
                if job_title_lower in mock_job['title'].lower():
                    jobs.append({
                        'title': mock_job['title'],
                        'company': mock_job['company'],
                        'location': mock_job['location'],
                        'salary': mock_job['salary'],
                        'url': mock_job['url'],
                        'source': 'ziprecruiter.com (demo)',
                        'scraped_at': datetime.now().isoformat()
                    })
        
        logger.info(f"Returning {len(jobs[:max_results])} jobs from ZipRecruiter")
        return jobs[:max_results]
    
    def _parse_job_item(self, item) -> Optional[Dict[str, Any]]:
        """Parse a job item from ZipRecruiter (not used with mock data)."""
        return None
