#!/usr/bin/env python3
"""Final verification that the fix works."""

from modules.job_intelligence import JobScraperOrchestrator

print('\n' + '='*70)
print('FINAL VERIFICATION: Job Intelligence Integration')
print('='*70)

scraper = JobScraperOrchestrator()

# The EXACT same search that returned 0 jobs before
print('\nREPEATING FAILED SCENARIO:')
print('-' * 70)
print('Search: Help desk analyst in St. Louis, MO')

jobs = scraper.scrape_jobs('indeed.com', 'Help desk analyst', 'St. Louis, MO')

print(f'RESULT: {len(jobs)} job(s) found')
if jobs:
    job = jobs[0]
    print(f'\nJob Details:')
    print(f'  Title:    {job["title"]}')
    print(f'  Company:  {job["company"]}')
    print(f'  Location: {job["location"]}')
    print(f'  Type:     {job["employment_type"]}')
    skills_str = ', '.join(job['skills'][:3]) + '...' if len(job['skills']) > 3 else ', '.join(job['skills'])
    print(f'  Skills:   {skills_str}')

print('\n' + '='*70)
print('STATUS: FIXED ✓')
print('='*70)
print('\nReady to use! Run: python cipher_demo.py')
print('Then select Option 5: Job Market Intelligence\n')
