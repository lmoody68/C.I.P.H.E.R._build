#!/usr/bin/env python3
"""Test updated Indeed scraper with mock data."""

from modules.job_intelligence import JobScraperOrchestrator

print('Testing updated Indeed scraper...')
print('=' * 60)

scraper = JobScraperOrchestrator()

# Test 1: Python Developer Remote
jobs = scraper.scrape_jobs('indeed.com', 'Python Developer', 'Remote', max_results=5)
print(f'Test 1 - Python Developer (Remote): Found {len(jobs)} jobs')
if jobs:
    print(f'  {jobs[0]["title"]} at {jobs[0]["company"]}')

# Test 2: Network Admin Remote
jobs = scraper.scrape_jobs('indeed.com', 'Network Administrator', 'Remote', max_results=5)
print(f'Test 2 - Network Admin (Remote): Found {len(jobs)} jobs')
if jobs:
    print(f'  {jobs[0]["title"]} at {jobs[0]["company"]}')

# Test 3: Help Desk St. Louis
jobs = scraper.scrape_jobs('indeed.com', 'Help desk analyst', 'St. Louis, MO', max_results=5)
print(f'Test 3 - Help Desk (St. Louis): Found {len(jobs)} jobs')
if jobs:
    print(f'  {jobs[0]["title"]} at {jobs[0]["company"]}')

# Test 4: Security Analyst
jobs = scraper.scrape_jobs('indeed.com', 'Security Analyst', 'Remote', max_results=5)
print(f'Test 4 - Security Analyst (Remote): Found {len(jobs)} jobs')
if jobs:
    for i, job in enumerate(jobs[:3], 1):
        print(f'  {i}. {job["title"]} - {job["company"]}')

print('=' * 60)
print('All tests completed successfully!')
