#!/usr/bin/env python3
"""
C.I.P.H.E.R. Job Intelligence Module - Test Suite

Live scraping test that demonstrates the module functionality.
Scrapes Indeed for Desktop Support jobs in Missouri.
"""

import sys
from pathlib import Path

# Add parent directory to path for imports
sys.path.insert(0, str(Path(__file__).parent))

from modules.job_intelligence import JobScraperOrchestrator
from datetime import datetime
import logging

# Setup logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


def print_section(title: str):
    """Print a formatted section header."""
    print("\n" + "=" * 70)
    print(f" {title}")
    print("=" * 70)
    sys.stdout.flush()


def print_job(job: dict, index: int):
    """Pretty print a job listing."""
    print(f"\nJob {index}:")
    print(f"  Title:     {job['title']}")
    print(f"  Company:   {job['company']}")
    print(f"  Location:  {job['location']}")
    
    if job['salary']['min']:
        min_sal = f"${job['salary']['min']:,.0f}"
        max_sal = f"${job['salary']['max']:,.0f}"
        print(f"  Salary:    {min_sal} - {max_sal} {job['salary']['currency']}")
    
    if job['skills']:
        skills_str = ', '.join(job['skills'][:5])
        if len(job['skills']) > 5:
            skills_str += f", +{len(job['skills'])-5} more"
        print(f"  Skills:    {skills_str}")
    
    print(f"  Experience: {job['experience_level']}")
    print(f"  Type:      {job['employment_type']}")
    print(f"  URL:       {job['url'][:60]}...")


def run_quick_test():
    """Run quick test (Indeed only)."""
    print_section("QUICK TEST: INDEED")
    
    scraper = JobScraperOrchestrator()
    
    print("\n📍 Search Parameters:")
    print("  Job Title: Desktop Support")
    print("  Location:  Missouri")
    
    print("\n🔍 Scraping indeed.com...")
    
    jobs = scraper.scrape_jobs(
        site='indeed.com',
        job_title='Desktop Support',
        location='Missouri',
        max_results=10
    )
    
    if jobs:
        print(f"\n✅ Found {len(jobs)} jobs")
        
        print("\n" + "-" * 70)
        print("SAMPLE RESULTS (First 3):")
        print("-" * 70)
        
        for i, job in enumerate(jobs[:3], 1):
            print_job(job, i)
        
        print("\n")
        return True
    else:
        print("\n❌ No jobs found - this might mean:")
        print("  1. No matching jobs available")
        print("  2. Indeed.com structure changed (update needed)")
        print("  3. Network connectivity issue")
        return False


def run_multi_site_test():
    """Run multi-site test."""
    print_section("MULTI-SITE TEST")
    
    scraper = JobScraperOrchestrator()
    
    sites = ['indeed.com', 'dice.com']
    print(f"\n📍 Searching {len(sites)} job sites...")
    print("  Job Title: Systems Administrator")
    print("  Location:  Remote")
    
    all_jobs = scraper.scrape_multiple_sites(
        sites=sites,
        job_title='Systems Administrator',
        location='Remote',
        max_results_per_site=10
    )
    
    print(f"\n✅ Found {len(all_jobs)} total jobs (after deduplication)")
    
    if all_jobs:
        print("\n" + "-" * 70)
        print("SAMPLE RESULTS (First 3):")
        print("-" * 70)
        
        for i, job in enumerate(all_jobs[:3], 1):
            print_job(job, i)


def show_statistics(scraper: JobScraperOrchestrator):
    """Display learning statistics."""
    print_section("LEARNING STATISTICS")
    
    stats = scraper.get_statistics()
    
    print("\n📊 System Statistics:")
    print(f"  Total sites learned: {stats['total_sites_learned']}")
    print(f"  Total scrapes:       {stats['total_scrapes']}")
    print(f"  Total attempts:      {stats['total_attempts']}")
    print(f"  Successful scrapes:  {stats['total_success']}")
    print(f"  Success rate:        {stats['overall_success_rate']:.1%}")
    
    learned_sites = scraper.list_learned_sites()
    if learned_sites:
        print(f"\n📍 Learned Sites ({len(learned_sites)}):")
        for site in learned_sites:
            best_method = scraper.get_best_method_for_site(site)
            print(f"  • {site} (best method: {best_method})")


def show_learned_profiles(scraper: JobScraperOrchestrator):
    """Display detailed learned profiles."""
    print_section("DETAILED PROFILES")
    
    profiles = scraper.export_profiles()
    
    if profiles:
        for site_key, profile in profiles.items():
            print(f"\n📋 {profile['site']}:")
            print(f"  Discovered:  {profile['discovered']}")
            print(f"  Total scrapes: {profile['total_scrapes']}")
            
            if profile.get('methods'):
                print("  Methods:")
                for method, stats in profile['methods'].items():
                    print(f"    • {method}:")
                    print(f"        Success rate: {stats['success_rate']:.1%}")
                    print(f"        Avg results:  {stats['avg_results']:.1f}")


def main():
    """Run test suite."""
    print("\n")
    print("=" * 70)
    print("C.I.P.H.E.R. JOB INTELLIGENCE MODULE - TEST SUITE".center(70))
    print("=" * 70)
    
    print(f"\nStarted at {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    
    # Run quick test
    success = run_quick_test()
    
    if success:
        # Run additional tests if first succeeded
        input("\n✅ Quick test passed! Press Enter to continue with more tests...")
        run_multi_site_test()
        
        scraper = JobScraperOrchestrator()
        show_statistics(scraper)
        show_learned_profiles(scraper)
    
    print_section("TEST COMPLETE")
    print(f"Test completed at {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print("\nNext Steps:")
    print("  1. Check data/jobs/profiles/ for learned site profiles")
    print("  2. Review data/jobs/logs/ for detailed scraping logs")
    print("  3. Try scraping different sites or job titles")
    print("  4. Integrate with resume_orchestrator.py (optional)")
    print()


if __name__ == '__main__':
    try:
        main()
    except KeyboardInterrupt:
        print("\n\nTest interrupted by user")
        sys.exit(0)
    except Exception as e:
        print(f"\n\nTest failed with error:")
        print(f"   {type(e).__name__}: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)
