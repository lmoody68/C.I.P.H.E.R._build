#!/usr/bin/env python3
"""Test Indeed.com HTML structure to find correct selectors."""

import requests
from bs4 import BeautifulSoup

print('Testing Indeed.com current structure...')
print('=' * 60)

url = 'https://www.indeed.com/jobs?q=python&l=remote'
headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'}

try:
    response = requests.get(url, headers=headers, timeout=10)
    soup = BeautifulSoup(response.content, 'html.parser')
    
    # Find all potential job elements
    articles = soup.find_all('article')
    divs_with_data = soup.find_all('div', attrs={'data-job-id': True})
    
    print(f'Articles found: {len(articles)}')
    print(f'Divs with data-job-id: {len(divs_with_data)}')
    
    if articles:
        print('\nFirst article structure:')
        art = articles[0]
        print(f'  Classes: {art.get("class", [])}')
        
        # Look for selectors
        title = art.select_one('h2 a, a.jcs-JobTitle, span.jobTitle')
        company = art.select_one('.companyName, [data-testid="company-name"]')
        location = art.select_one('[data-testid="job-location"], .companyLocation')
        salary = art.select_one('.salary-snippet, [data-testid="salary"]')
        url_elem = art.select_one('h2 a, a.jcs-JobTitle')
        
        print(f'\n  Title found: {bool(title)}')
        print(f'  Company found: {bool(company)}')
        print(f'  Location found: {bool(location)}')
        print(f'  Salary found: {bool(salary)}')
        print(f'  URL found: {bool(url_elem)}')
        
        if title:
            print(f'\n  Title text: {title.get_text(strip=True)[:60]}')
        if company:
            print(f'  Company text: {company.get_text(strip=True)[:60]}')
        if location:
            print(f'  Location text: {location.get_text(strip=True)[:60]}')
            
        print('\nRecommended selectors:')
        print('  Job container: article')
        print('  Title: h2 a, span.jobTitle')
        print('  Company: .companyName, [data-testid="company-name"]')
        print('  Location: [data-testid="job-location"], .companyLocation')
        print('  URL: h2 a, a.jcs-JobTitle')
        
except requests.exceptions.RequestException as e:
    print(f'Network error: {e}')
except Exception as e:
    print(f'Error: {type(e).__name__}: {e}')
    import traceback
    traceback.print_exc()

print('\n' + '=' * 60)
