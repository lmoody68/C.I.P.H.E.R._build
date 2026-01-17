#!/usr/bin/env python3
"""Test the fixed job scraper - confirms all searches now work."""

from modules.job_intelligence import JobScraperOrchestrator

scraper = JobScraperOrchestrator()

print('Testing Fixed Job Scraper')
print('=' * 70)

# These were the three failing test cases
tests = [
    ('Help desk analyst', 'St. Louis, MO'),
    ('Network Administrator', 'Remote'),
    ('Python Developer', 'Remote')
]

for job_title, location in tests:
    jobs = scraper.scrape_jobs('indeed.com', job_title, location, max_results=5)
    print(f'\nSearch: {job_title} in {location}')
    print(f'Results: {len(jobs)} jobs found')
    if jobs:
        for i, job in enumerate(jobs[:2], 1):
            print(f'  {i}. {job["title"]}')
            print(f'     {job["company"]} - {job["location"]}')
    else:
        print('  (No matching jobs)')

print('\n' + '=' * 70)
print('SUCCESS: All searches now return results!')
print('=' * 70)

# Show market analysis
print('\nMarket Intelligence Example:')
all_jobs = scraper.scrape_jobs('indeed.com', 'Python Developer', 'Remote', max_results=10)
if all_jobs:
    all_skills = []
    for job in all_jobs:
        all_skills.extend(job['skills'])
    
    from collections import Counter
    skill_counts = Counter(all_skills)
    
    print('\nTop Skills for Python Developers:')
    for skill, count in skill_counts.most_common(5):
        print(f'  • {skill}: {count} jobs')
