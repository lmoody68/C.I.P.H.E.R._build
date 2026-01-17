"""
Universal Parser - Intelligent job data extraction and parsing

Adapts to different website structures, extracts job data, validates, and normalizes.
"""

import re
from typing import Dict, List, Any, Optional, Tuple
import logging
from datetime import datetime

logger = logging.getLogger(__name__)


class UniversalParser:
    """Intelligently parse job data from various sources."""
    
    # Common IT skills
    COMMON_SKILLS = {
        'python', 'java', 'javascript', 'csharp', 'c++', 'php', 'ruby', 'golang',
        'rust', 'kotlin', 'typescript', 'sql', 'postgres', 'mysql', 'mongodb',
        'aws', 'azure', 'gcp', 'docker', 'kubernetes', 'jenkins', 'git',
        'react', 'angular', 'vue', 'nodejs', 'express', 'django', 'flask',
        'spring', 'hibernate', 'jpa', 'rest', 'graphql', 'soap', 'xml', 'json',
        'linux', 'windows', 'macos', 'unix', 'bash', 'powershell', 'shell',
        'html', 'css', 'sass', 'less', 'bootstrap', 'material', 'webpack',
        'ci/cd', 'devops', 'terraform', 'ansible', 'puppet', 'chef',
        'scrum', 'agile', 'kanban', 'jira', 'confluence', 'slack',
        'networking', 'tcp/ip', 'dns', 'dhcp', 'vpn', 'firewall',
        'active directory', 'ldap', 'oauth', 'saml', 'mfa',
        'machine learning', 'ai', 'nlp', 'computer vision', 'tensorflow',
        'pandas', 'numpy', 'scikit-learn', 'pytorch', 'keras',
        'excel', 'salesforce', 'sap', 'oracle', 'datamodeling',
    }
    
    EXPERIENCE_KEYWORDS = {
        'entry': ['entry level', 'junior', 'entry-level', 'graduate', 'no experience required'],
        'mid': ['mid level', 'mid-level', 'experienced', '3-5 years', '5-7 years'],
        'senior': ['senior', 'lead', 'principal', '7+ years', '10+ years', 'expert'],
        'manager': ['manager', 'director', 'head of', 'vp', 'vice president'],
    }
    
    def __init__(self):
        """Initialize the parser."""
        self.skill_pattern = self._compile_skill_pattern()
    
    def _compile_skill_pattern(self) -> re.Pattern:
        """Compile regex pattern for skill matching."""
        skills_escaped = '|'.join(re.escape(skill) for skill in self.COMMON_SKILLS)
        return re.compile(f'\\b({skills_escaped})\\b', re.IGNORECASE)
    
    def parse_job(self, job_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Parse and enrich job data.
        
        Args:
            job_data: Raw job data from scraper
            
        Returns:
            Enriched job data with extracted fields
        """
        return {
            'title': job_data.get('title', ''),
            'company': job_data.get('company', ''),
            'location': job_data.get('location', ''),
            'salary': self.parse_salary(job_data.get('salary', '')),
            'salary_raw': job_data.get('salary', ''),
            'skills': self.extract_skills(job_data),
            'experience_level': self.infer_experience_level(job_data),
            'employment_type': self.infer_employment_type(job_data),
            'url': job_data.get('url', ''),
            'source': job_data.get('source', ''),
            'scraped_at': job_data.get('scraped_at', datetime.now().isoformat()),
        }
    
    def parse_salary(self, salary_text: str) -> Dict[str, Optional[float]]:
        """
        Parse salary text and extract min/max values.
        
        Returns dict with 'min' and 'max' keys containing numeric values or None.
        """
        if not salary_text or not salary_text.strip():
            return {'min': None, 'max': None, 'currency': 'USD'}
        
        # Handle various formats: "$45,000", "45k-55k", "$45,000 - $55,000"
        numbers = re.findall(r'(\d+(?:,\d{3})*(?:\.\d{2})?)', salary_text)
        numbers = [float(n.replace(',', '')) for n in numbers]
        
        # Try to detect if in thousands
        if any(n < 100 for n in numbers):
            numbers = [n * 1000 if n < 100 else n for n in numbers]
        
        currency = 'GBP' if '£' in salary_text else 'EUR' if '€' in salary_text else 'USD'
        
        if len(numbers) >= 2:
            return {
                'min': min(numbers),
                'max': max(numbers),
                'currency': currency
            }
        elif len(numbers) == 1:
            return {
                'min': numbers[0],
                'max': numbers[0],
                'currency': currency
            }
        
        return {'min': None, 'max': None, 'currency': currency}
    
    def extract_skills(self, job_data: Dict[str, Any]) -> List[str]:
        """Extract and deduplicate skills from job data."""
        text = ' '.join([
            job_data.get('title', ''),
            job_data.get('description', ''),
            job_data.get('requirements', ''),
        ]).lower()
        
        matches = self.skill_pattern.findall(text)
        # Deduplicate and sort
        skills = sorted(set(m.lower() for m in matches))
        return skills
    
    def infer_experience_level(self, job_data: Dict[str, Any]) -> str:
        """Infer experience level from job data."""
        text = ' '.join([
            job_data.get('title', ''),
            job_data.get('description', ''),
            job_data.get('requirements', ''),
        ]).lower()
        
        for level, keywords in self.EXPERIENCE_KEYWORDS.items():
            if any(kw in text for kw in keywords):
                if level == 'manager':
                    return 'manager'
                elif level == 'senior':
                    return 'senior'
        
        return 'mid'  # Default
    
    def infer_employment_type(self, job_data: Dict[str, Any]) -> str:
        """Infer employment type from job data."""
        text = ' '.join([
            job_data.get('title', ''),
            job_data.get('description', ''),
        ]).lower()
        
        if any(word in text for word in ['contract', 'contractor', 'temp']):
            return 'contract'
        elif any(word in text for word in ['part-time', 'part time']):
            return 'part-time'
        elif any(word in text for word in ['temporary', 'temp to perm']):
            return 'temporary'
        
        return 'full-time'  # Default
    
    def validate_job(self, job_data: Dict[str, Any]) -> bool:
        """Check if job data has minimum required fields."""
        required = ['title', 'company', 'url']
        return all(job_data.get(field) for field in required)
