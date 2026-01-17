"""Skills Gap Analysis Engine for Job Market Intelligence

Analyzes the gap between user's resume skills and job market demands.
Identifies missing high-value skills, transferable skills, and salary impact.
"""

import logging
from typing import Dict, List, Set, Tuple, Optional, Any
from collections import Counter
import json
from datetime import datetime

logger = logging.getLogger(__name__)


class SkillsGapAnalyzer:
    """Analyzes skills gap between resume and job market demands.
    
    Features:
    - Extracts skills from user resume
    - Compares against job market skills
    - Identifies gaps and transferable skills
    - Analyzes salary impact by skill
    - Generates actionable recommendations
    """
    
    # Common IT skill groupings for better analysis
    SKILL_GROUPS = {
        'Python': ['python', 'pythonic'],
        'JavaScript': ['javascript', 'js', 'typescript', 'node.js', 'nodejs'],
        'Cloud AWS': ['aws', 'amazon web services', 'ec2', 's3', 'lambda'],
        'Cloud Azure': ['azure', 'microsoft azure', 'az-', 'azure devops'],
        'Kubernetes': ['kubernetes', 'k8s', 'container orchestration'],
        'Docker': ['docker', 'containerization', 'containers'],
        'DevOps': ['devops', 'ci/cd', 'jenkins', 'gitlab', 'github actions'],
        'Data Science': ['data science', 'machine learning', 'tensorflow', 'pytorch', 'scikit-learn'],
        'SQL': ['sql', 'postgresql', 'mysql', 'oracle', 'tsql'],
        'Agile': ['agile', 'scrum', 'kanban', 'sprint'],
        'Leadership': ['leadership', 'team lead', 'management', 'mentoring'],
        'Security': ['security', 'siem', 'firewall', 'encryption', 'cryptography'],
        'Networking': ['networking', 'cisco', 'routing', 'tcpip'],
        'Linux': ['linux', 'bash', 'shell scripting', 'ubuntu', 'centos'],
        'React': ['react', 'reactjs', 'jsx'],
        'REST APIs': ['rest', 'api', 'microservices'],
    }
    
    def __init__(self):
        """Initialize the skills gap analyzer."""
        self.resume_skills: Set[str] = set()
        self.market_skills: Dict[str, int] = {}
        self.skill_salary_impact: Dict[str, float] = {}
        self.analysis_results: Optional[Dict[str, Any]] = None
    
    def extract_resume_skills(self, resume_text: str) -> Set[str]:
        """Extract skills from resume text.
        
        Args:
            resume_text: Raw resume text to parse
            
        Returns:
            Set of identified skills
        """
        if not resume_text:
            return set()
        
        text_lower = resume_text.lower()
        found_skills = set()
        
        # Look for exact skill matches
        all_skills = set()
        for group_skills in self.SKILL_GROUPS.values():
            all_skills.update(group_skills)
        
        for skill in all_skills:
            if skill in text_lower:
                found_skills.add(skill)
        
        self.resume_skills = found_skills
        logger.info(f"Extracted {len(found_skills)} skills from resume")
        return found_skills
    
    def analyze_job_market(self, jobs: List[Dict[str, Any]]) -> Dict[str, int]:
        """Analyze job market to identify in-demand skills.
        
        Args:
            jobs: List of job postings with skill information
            
        Returns:
            Dictionary of skill frequencies in job market
        """
        skill_counter = Counter()
        
        for job in jobs:
            # Extract skills from job posting
            if 'skills' in job:
                job_skills = job['skills']
                if isinstance(job_skills, list):
                    for skill in job_skills:
                        skill_lower = skill.lower()
                        skill_counter[skill_lower] += 1
            
            # Also extract from job title and description if available
            if 'title' in job:
                title = job['title'].lower()
                for skill in self.SKILL_GROUPS.keys():
                    if skill.lower() in title:
                        skill_counter[skill.lower()] += 1
        
        self.market_skills = dict(skill_counter)
        logger.info(f"Identified {len(skill_counter)} unique skills in market")
        return self.market_skills
    
    def calculate_salary_impact(self, jobs: List[Dict[str, Any]]) -> Dict[str, float]:
        """Calculate average salary by skill.
        
        Args:
            jobs: List of job postings with salary and skill info
            
        Returns:
            Dictionary mapping skills to average salary impact
        """
        skill_salaries = {}
        skill_counts = {}
        
        for job in jobs:
            salary_str = job.get('salary', '')
            
            # Parse salary range
            salary = self._parse_salary(salary_str)
            
            if salary and 'skills' in job:
                job_skills = job['skills']
                if isinstance(job_skills, list):
                    for skill in job_skills:
                        skill_lower = skill.lower()
                        
                        if skill_lower not in skill_salaries:
                            skill_salaries[skill_lower] = 0
                            skill_counts[skill_lower] = 0
                        
                        skill_salaries[skill_lower] += salary
                        skill_counts[skill_lower] += 1
        
        # Calculate averages
        for skill in skill_salaries:
            if skill_counts[skill] > 0:
                skill_salaries[skill] = skill_salaries[skill] / skill_counts[skill]
        
        self.skill_salary_impact = skill_salaries
        logger.info(f"Calculated salary impact for {len(skill_salaries)} skills")
        return skill_salaries
    
    def analyze_gaps(self) -> Dict[str, Any]:
        """Analyze skills gaps between resume and market.
        
        Returns:
            Dictionary containing:
            - missing_skills: High-demand skills user doesn't have
            - transferable_skills: Skills user has that market wants
            - gap_summary: Overall gap analysis
        """
        missing_skills = []
        transferable_skills = []
        
        # Find missing skills (high-demand but user doesn't have)
        for skill, frequency in sorted(
            self.market_skills.items(),
            key=lambda x: x[1],
            reverse=True
        ):
            if skill not in self.resume_skills:
                salary_impact = self.skill_salary_impact.get(skill, 0)
                missing_skills.append({
                    'skill': skill,
                    'demand': frequency,
                    'avg_salary': salary_impact
                })
        
        # Find transferable skills (user has and market wants)
        for skill in self.resume_skills:
            if skill in self.market_skills:
                frequency = self.market_skills[skill]
                salary_impact = self.skill_salary_impact.get(skill, 0)
                transferable_skills.append({
                    'skill': skill,
                    'demand': frequency,
                    'avg_salary': salary_impact
                })
        
        # Sort by demand
        missing_skills.sort(key=lambda x: x['demand'], reverse=True)
        transferable_skills.sort(key=lambda x: x['demand'], reverse=True)
        
        # Calculate gap metrics
        total_market_skills = len(self.market_skills)
        user_covered = len(transferable_skills)
        gap_coverage = (user_covered / total_market_skills * 100) if total_market_skills > 0 else 0
        
        self.analysis_results = {
            'timestamp': datetime.now().isoformat(),
            'resume_skill_count': len(self.resume_skills),
            'market_skill_count': total_market_skills,
            'user_covered_percentage': gap_coverage,
            'missing_skills': missing_skills[:10],  # Top 10
            'transferable_skills': transferable_skills[:10],  # Top 10
            'total_missing': len(missing_skills),
            'total_transferable': len(transferable_skills),
        }
        
        return self.analysis_results
    
    def generate_report(self) -> str:
        """Generate human-readable skills gap report.
        
        Returns:
            Formatted report string
        """
        if not self.analysis_results:
            return "No analysis results available. Run analyze_gaps() first."
        
        results = self.analysis_results
        report_lines = []
        
        report_lines.append("=" * 70)
        report_lines.append("SKILLS GAP ANALYSIS REPORT")
        report_lines.append("=" * 70)
        report_lines.append("")
        
        # Summary
        report_lines.append(f"Resume Skills Found: {results['resume_skill_count']}")
        report_lines.append(f"Market Skills Required: {results['market_skill_count']}")
        report_lines.append(f"Coverage: {results['user_covered_percentage']:.1f}%")
        report_lines.append(f"Skills Matched: {results['total_transferable']}")
        report_lines.append(f"Skills Missing: {results['total_missing']}")
        report_lines.append("")
        
        # Top Missing Skills
        report_lines.append("-" * 70)
        report_lines.append("TOP MISSING SKILLS (Highest Demand)")
        report_lines.append("-" * 70)
        
        if results['missing_skills']:
            for i, skill_info in enumerate(results['missing_skills'][:5], 1):
                skill = skill_info['skill']
                demand = skill_info['demand']
                salary = skill_info['avg_salary']
                report_lines.append(
                    f"{i}. {skill.upper():30} | Demand: {demand:3} | "
                    f"Avg Salary: ${salary:,.0f}"
                )
        else:
            report_lines.append("No missing skills identified - you're well-aligned!")
        
        report_lines.append("")
        
        # Top Transferable Skills
        report_lines.append("-" * 70)
        report_lines.append("TOP TRANSFERABLE SKILLS (You Have & Market Wants)")
        report_lines.append("-" * 70)
        
        if results['transferable_skills']:
            for i, skill_info in enumerate(results['transferable_skills'][:5], 1):
                skill = skill_info['skill']
                demand = skill_info['demand']
                salary = skill_info['avg_salary']
                report_lines.append(
                    f"{i}. {skill.upper():30} | Demand: {demand:3} | "
                    f"Avg Salary: ${salary:,.0f}"
                )
        else:
            report_lines.append("No matching skills identified.")
        
        report_lines.append("")
        report_lines.append("=" * 70)
        report_lines.append("RECOMMENDATIONS")
        report_lines.append("=" * 70)
        
        if results['missing_skills']:
            top_skills = [s['skill'].title() for s in results['missing_skills'][:3]]
            report_lines.append(
                f"• Focus on learning: {', '.join(top_skills)}"
            )
            report_lines.append(
                f"  These skills have high market demand and could increase your salary potential."
            )
        
        if results['transferable_skills']:
            top_transferable = [s['skill'].title() for s in results['transferable_skills'][:3]]
            report_lines.append(
                f"• Highlight existing expertise: {', '.join(top_transferable)}"
            )
            report_lines.append(
                f"  These skills are in-demand and strengthen your candidacy."
            )
        
        coverage = results['user_covered_percentage']
        if coverage < 50:
            report_lines.append(
                f"• Consider upskilling: You cover {coverage:.0f}% of market skills."
            )
            report_lines.append(
                f"  This gap represents an opportunity for career growth."
            )
        elif coverage >= 80:
            report_lines.append(
                f"• Strong positioning: You cover {coverage:.0f}% of market skills!"
            )
            report_lines.append(
                f"  Your skill set is well-aligned with market demand."
            )
        
        report_lines.append("")
        report_lines.append(f"Report Generated: {results['timestamp']}")
        report_lines.append("=" * 70)
        
        return "\n".join(report_lines)
    
    def _parse_salary(self, salary_str: str) -> float:
        """Extract numeric salary value from salary range string.
        
        Args:
            salary_str: Salary string like "$100,000 - $130,000"
            
        Returns:
            Average of salary range as float
        """
        if not salary_str or '$' not in salary_str:
            return 0.0
        
        try:
            # Extract numbers from salary string
            import re
            numbers = re.findall(r'\$?([\d,]+)', salary_str)
            
            if len(numbers) >= 2:
                # Parse salary range
                min_salary = float(numbers[0].replace(',', ''))
                max_salary = float(numbers[1].replace(',', ''))
                return (min_salary + max_salary) / 2
            elif len(numbers) == 1:
                return float(numbers[0].replace(',', ''))
        except (ValueError, IndexError):
            pass
        
        return 0.0
    
    def get_recommendations(self) -> List[str]:
        """Get actionable recommendations based on analysis.
        
        Returns:
            List of recommendation strings
        """
        if not self.analysis_results:
            return []
        
        recommendations = []
        results = self.analysis_results
        
        # Recommendation 1: Top missing skills
        if results['missing_skills']:
            top_missing = results['missing_skills'][0]['skill']
            recommendations.append(
                f"Priority: Learn {top_missing} - highest market demand"
            )
        
        # Recommendation 2: Coverage gap
        coverage = results['user_covered_percentage']
        if coverage < 40:
            recommendations.append(
                "Your skill coverage is below 40% - consider significant upskilling"
            )
        elif coverage < 60:
            recommendations.append(
                f"Skill coverage at {coverage:.0f}% - medium gap, focus on top 3 missing skills"
            )
        else:
            recommendations.append(
                f"Skill coverage at {coverage:.0f}% - good alignment with market"
            )
        
        # Recommendation 3: Salary impact
        if self.skill_salary_impact:
            highest_salary_skill = max(
                self.skill_salary_impact.items(),
                key=lambda x: x[1]
            )
            skill, salary = highest_salary_skill
            if skill not in self.resume_skills:
                recommendations.append(
                    f"Learning {skill} could increase salary potential by ${salary:,.0f}+ on average"
                )
        
        # Recommendation 4: Leverage strengths
        if results['transferable_skills']:
            recommendations.append(
                f"You have {len(results['transferable_skills'])} valuable skills - leverage these in interviews"
            )
        
        return recommendations


def create_sample_resume() -> str:
    """Create a sample resume for testing.
    
    Returns:
        Sample resume text
    """
    return """
    JOHN DOE
    Software Engineer | Python | AWS
    
    EXPERIENCE:
    Senior Python Developer at TechCorp (2020-2024)
    - Led backend services team using Python and FastAPI
    - Deployed to AWS using Docker and CI/CD
    - Managed PostgreSQL databases
    - Mentored junior developers
    
    Python Backend Engineer at WebDev Inc (2018-2020)
    - Developed REST APIs using Flask and SQLAlchemy
    - Implemented Docker containerization
    - Experience with MySQL and MongoDB
    
    Junior Developer at StartUp Co (2016-2018)
    - HTML, CSS, JavaScript development
    - Basic AWS exposure
    - Agile/Scrum methodology
    
    SKILLS:
    - Languages: Python, JavaScript, SQL, Bash
    - Frameworks: Django, FastAPI, Flask, React
    - Cloud: AWS (EC2, S3, Lambda), basic Azure knowledge
    - DevOps: Docker, CI/CD (GitHub Actions), Ansible basics
    - Databases: PostgreSQL, MySQL, MongoDB
    - Tools: Git, Linux, REST APIs
    - Soft Skills: Leadership, Mentoring, Agile, Communication
    
    EDUCATION:
    BS Computer Science, State University (2016)
    """
