"""
Data Normalizer - Standardize job data across sources

Normalizes salary, location, job titles, and other fields for consistency.
"""

import re
from typing import Dict, List, Any, Optional
import logging

logger = logging.getLogger(__name__)


class DataNormalizer:
    """Normalize job data across different sources."""
    
    # Location mappings
    LOCATION_ALIASES = {
        'us': 'United States',
        'usa': 'United States',
        'uk': 'United Kingdom',
        'gb': 'United Kingdom',
        'ca': 'Canada',
        'au': 'Australia',
        'nz': 'New Zealand',
    }
    
    # Job title normalizations
    TITLE_ALIASES = {
        'dev': 'Developer',
        'sys admin': 'Systems Administrator',
        'it support': 'IT Support Technician',
        'dba': 'Database Administrator',
        'qa': 'QA Engineer',
        'devops': 'DevOps Engineer',
        'pm': 'Project Manager',
        'ba': 'Business Analyst',
    }
    
    # Common location abbreviations (US states)
    US_STATES = {
        'al': 'Alabama', 'ak': 'Alaska', 'az': 'Arizona', 'ar': 'Arkansas',
        'ca': 'California', 'co': 'Colorado', 'ct': 'Connecticut', 'de': 'Delaware',
        'fl': 'Florida', 'ga': 'Georgia', 'hi': 'Hawaii', 'id': 'Idaho',
        'il': 'Illinois', 'in': 'Indiana', 'ia': 'Iowa', 'ks': 'Kansas',
        'ky': 'Kentucky', 'la': 'Louisiana', 'me': 'Maine', 'md': 'Maryland',
        'ma': 'Massachusetts', 'mi': 'Michigan', 'mn': 'Minnesota', 'ms': 'Mississippi',
        'mo': 'Missouri', 'mt': 'Montana', 'ne': 'Nebraska', 'nv': 'Nevada',
        'nh': 'New Hampshire', 'nj': 'New Jersey', 'nm': 'New Mexico', 'ny': 'New York',
        'nc': 'North Carolina', 'nd': 'North Dakota', 'oh': 'Ohio', 'ok': 'Oklahoma',
        'or': 'Oregon', 'pa': 'Pennsylvania', 'ri': 'Rhode Island', 'sc': 'South Carolina',
        'sd': 'South Dakota', 'tn': 'Tennessee', 'tx': 'Texas', 'ut': 'Utah',
        'vt': 'Vermont', 'va': 'Virginia', 'wa': 'Washington', 'wv': 'West Virginia',
        'wi': 'Wisconsin', 'wy': 'Wyoming', 'dc': 'District of Columbia',
    }
    
    def normalize_location(self, location: str) -> str:
        """
        Normalize location string.
        
        Examples:
            'San Francisco, CA' -> 'San Francisco, California'
            'NYC' -> 'New York City'
            'remote' -> 'Remote'
        """
        if not location or not location.strip():
            return 'Unknown'
        
        location = location.strip()
        
        # Handle "Remote"
        if location.lower() in ['remote', 'telecommute', 'work from home']:
            return 'Remote'
        
        # Expand state abbreviations
        parts = location.split(',')
        if len(parts) == 2:
            city, state = parts
            state = state.strip().lower()
            if state in self.US_STATES:
                return f"{city.strip()}, {self.US_STATES[state]}"
        
        return location
    
    def normalize_title(self, title: str) -> str:
        """
        Normalize job title.
        
        Examples:
            'Python Dev' -> 'Python Developer'
            'Sr. Engineer' -> 'Senior Engineer'
        """
        if not title:
            return ''
        
        title = title.strip()
        
        # Expand abbreviations
        for abbrev, full in self.TITLE_ALIASES.items():
            pattern = f'\\b{re.escape(abbrev)}\\b'
            title = re.sub(pattern, full, title, flags=re.IGNORECASE)
        
        # Handle "Sr.", "Sr", "Senior"
        title = re.sub(r'\.?sr\.?', 'Senior', title, flags=re.IGNORECASE)
        title = re.sub(r'\.?jr\.?', 'Junior', title, flags=re.IGNORECASE)
        
        return title
    
    def normalize_salary(self, salary_dict: Dict[str, Any]) -> Dict[str, Any]:
        """
        Normalize salary information.
        
        Ensures consistent format with min, max, currency.
        """
        if not salary_dict:
            return {'min': None, 'max': None, 'currency': 'USD'}
        
        result = {
            'min': salary_dict.get('min'),
            'max': salary_dict.get('max'),
            'currency': salary_dict.get('currency', 'USD'),
            'is_hourly': salary_dict.get('is_hourly', False),
        }
        
        # Ensure min <= max
        if result['min'] and result['max']:
            if result['min'] > result['max']:
                result['min'], result['max'] = result['max'], result['min']
        
        return result
    
    def normalize_job(self, job: Dict[str, Any]) -> Dict[str, Any]:
        """Normalize all fields in a job record."""
        return {
            'title': self.normalize_title(job.get('title', '')),
            'company': job.get('company', '').strip(),
            'location': self.normalize_location(job.get('location', '')),
            'salary': self.normalize_salary(job.get('salary', {})),
            'skills': self._normalize_skills(job.get('skills', [])),
            'experience_level': self._normalize_level(job.get('experience_level', 'mid')),
            'employment_type': self._normalize_type(job.get('employment_type', 'full-time')),
            'url': job.get('url', '').strip(),
            'source': job.get('source', '').strip(),
            'scraped_at': job.get('scraped_at', ''),
        }
    
    def _normalize_skills(self, skills: List[str]) -> List[str]:
        """Normalize skill names to lowercase and remove duplicates."""
        return sorted(set(s.lower().strip() for s in skills if s and s.strip()))
    
    def _normalize_level(self, level: str) -> str:
        """Normalize experience level to standard values."""
        level = level.lower().strip()
        
        if 'senior' in level or 'lead' in level or 'principal' in level:
            return 'senior'
        elif 'junior' in level or 'entry' in level:
            return 'entry'
        elif 'manager' in level or 'director' in level:
            return 'manager'
        else:
            return 'mid'
    
    def _normalize_type(self, emp_type: str) -> str:
        """Normalize employment type to standard values."""
        emp_type = emp_type.lower().strip()
        
        valid_types = ['full-time', 'part-time', 'contract', 'temporary', 'freelance']
        
        for vtype in valid_types:
            if vtype in emp_type:
                return vtype
        
        return 'full-time'
    
    def deduplicate_jobs(self, jobs: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Remove duplicate jobs (same title, company, location)."""
        seen = set()
        unique = []
        
        for job in jobs:
            key = (
                job['title'].lower(),
                job['company'].lower(),
                job['location'].lower()
            )
            
            if key not in seen:
                seen.add(key)
                unique.append(job)
        
        return unique
