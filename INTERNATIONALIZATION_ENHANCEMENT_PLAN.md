# Internationalization & Feature Enhancement Plan
## N.O.R.M.A. & C.I.P.H.E.R. Multi-Language & Job Search Enhancement

**Date:** January 18, 2026  
**Status:** Implementation Ready

---

## OVERVIEW

This plan adds two major enhancements to both systems:
1. **Language Selector** - Multi-language support (English default + 10+ languages)
2. **Job Search & Resume Analysis** - Port C.I.P.H.E.R.'s career tools to N.O.R.M.A.

---

## PART 1: LANGUAGE SELECTOR IMPLEMENTATION

### Supported Languages (Initial Release)

1. **English** (en) - DEFAULT
2. **Spanish** (es) - español
3. **French** (fr) - français
4. **German** (de) - Deutsch
5. **Mandarin Chinese** (zh) - 中文
6. **Japanese** (ja) - 日本語
7. **Korean** (ko) - 한국어
8. **Portuguese** (pt) - português
9. **Russian** (ru) - русский
10. **Arabic** (ar) - العربية
11. **Hindi** (hi) - हिन्दी
12. **Italian** (it) - italiano

### C.I.P.H.E.R. Language Selector (CLI)

**Implementation Approach:**
- Menu option: "Change Language / Cambiar idioma"
- JSON-based translation files (`translations/`)
- Runtime language switching
- Persist preference in user config

**Files to Create:**
- `translations/en.json` - English (default)
- `translations/es.json` - Spanish
- `translations/fr.json` - French
- `translations/de.json` - German
- `translations/zh.json` - Chinese
- `translations/ja.json` - Japanese
- `translations/ko.json` - Korean
- `translations/pt.json` - Portuguese
- `translations/ru.json` - Russian
- `translations/ar.json` - Arabic
- `translations/hi.json` - Hindi
- `translations/it.json` - Italian
- `language_manager.py` - Language switching logic

**Translation Structure:**
```json
{
  "app_name": "C.I.P.H.E.R.",
  "menu": {
    "main_title": "--- C.I.P.H.E.R. MAIN MENU ---",
    "option_1": "Mock Interview",
    "option_2": "Ask Technical Question",
    "option_3": "Ask Cybersecurity Question",
    "option_4": "View Session History",
    "option_5": "Job Market Intelligence",
    "option_6": "Skills Gap Analysis",
    "option_7": "Toggle Voice Hints",
    "option_8": "Select Provider",
    "option_9": "Quit",
    "option_10": "Toggle Spell Check",
    "option_11": "Change Language"
  },
  "prompts": {
    "select_option": "Select option:",
    "job_title": "Job title to search for:",
    "location": "Location (city, state or 'Remote'):",
    "radius": "Search radius (miles):",
    "searching": "Searching for '{0}' in {1}..."
  },
  "messages": {
    "found_jobs": "✓ Found {0} jobs",
    "no_jobs": "No jobs found. Try different search terms.",
    "goodbye": "Thank you for using C.I.P.H.E.R. Goodbye!"
  }
}
```

**CLI Language Menu:**
```
--- CHANGE LANGUAGE / CAMBIAR IDIOMA / CHANGER LA LANGUE ---

1) English
2) Español (Spanish)
3) Français (French)
4) Deutsch (German)
5) 中文 (Chinese)
6) 日本語 (Japanese)
7) 한국어 (Korean)
8) Português (Portuguese)
9) Русский (Russian)
10) العربية (Arabic)
11) हिन्दी (Hindi)
12) Italiano (Italian)

Select language [1-12]:
```

### N.O.R.M.A. Language Selector (React)

**Implementation Approach:**
- Dropdown selector in header/navigation
- i18next library for React
- JSON translation files
- LocalStorage for persistence

**Files to Create:**
- `src/i18n/config.js` - i18next configuration
- `src/i18n/locales/en.json` - English
- `src/i18n/locales/es.json` - Spanish
- `src/i18n/locales/fr.json` - French
- (etc. for all 12 languages)
- `src/components/LanguageSelector.jsx` - Dropdown component

**React Component Example:**
```jsx
import React from 'react';
import { useTranslation } from 'react-i18next';

const LanguageSelector = () => {
  const { i18n } = useTranslation();

  const languages = [
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'es', name: 'Español', flag: '🇪🇸' },
    { code: 'fr', name: 'Français', flag: '🇫🇷' },
    { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
    { code: 'zh', name: '中文', flag: '🇨🇳' },
    { code: 'ja', name: '日本語', flag: '🇯🇵' },
    { code: 'ko', name: '한국어', flag: '🇰🇷' },
    { code: 'pt', name: 'Português', flag: '🇵🇹' },
    { code: 'ru', name: 'Русский', flag: '🇷🇺' },
    { code: 'ar', name: 'العربية', flag: '🇸🇦' },
    { code: 'hi', name: 'हिन्दी', flag: '🇮🇳' },
    { code: 'it', name: 'Italiano', flag: '🇮🇹' },
  ];

  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
    localStorage.setItem('norma_language', lng);
  };

  return (
    <select 
      onChange={(e) => changeLanguage(e.target.value)}
      value={i18n.language}
      className="language-selector"
    >
      {languages.map(lang => (
        <option key={lang.code} value={lang.code}>
          {lang.flag} {lang.name}
        </option>
      ))}
    </select>
  );
};

export default LanguageSelector;
```

**Translation Structure (JSON):**
```json
{
  "app_name": "N.O.R.M.A.",
  "navigation": {
    "home": "Home",
    "flashcards": "Flashcards",
    "quiz": "Quiz",
    "resume": "Resume Assistant",
    "jobs": "Job Search",
    "resources": "Resources"
  },
  "flashcards": {
    "title": "Medical Flashcards",
    "select_category": "Select a category:",
    "pharmacology": "Pharmacology",
    "anatomy": "Anatomy",
    "pathophysiology": "Pathophysiology"
  },
  "resume": {
    "title": "Resume / CV Assistant",
    "upload": "Upload Your Resume",
    "analyze": "Analyze",
    "suggestions": "Suggestions for Improvement"
  },
  "jobs": {
    "title": "Medical Job Search",
    "search_placeholder": "Search for nursing, physician, or research positions...",
    "location": "Location",
    "specialty": "Specialty",
    "experience": "Experience Level"
  }
}
```

---

## PART 2: JOB SEARCH & RESUME ANALYSIS FOR N.O.R.M.A.

### Job Search Integration (Medical Focus)

**Objective:** Adapt C.I.P.H.E.R.'s job search for medical/healthcare positions

**Data Sources:**
1. Indeed (healthcare filter)
2. HealthcareJobsite.com
3. Nurse.com
4. Physicians Practice
5. NIH Jobs (research positions)

**Medical Job Categories:**
- Registered Nurse (RN)
- Licensed Practical Nurse (LPN)
- Nurse Practitioner (NP)
- Physician (MD/DO)
- Physician Assistant (PA)
- Medical Researcher
- Clinical Research Coordinator
- Medical Laboratory Technician
- Radiologic Technologist
- Pharmacist

**Implementation Files:**

1. **`medical_job_scraper.py`** (Backend - FastAPI)
```python
"""
Medical Job Scraper - Adapted from C.I.P.H.E.R. job intelligence

Scrapes healthcare job boards for medical positions
"""

from typing import List, Dict, Any
import requests
from bs4 import BeautifulSoup

class MedicalJobScraper:
    """Scraper for medical/healthcare job boards."""
    
    MOCK_MEDICAL_JOBS = [
        {
            'title': 'Registered Nurse - ICU',
            'employer': 'St. Mary\'s Hospital',
            'location': 'Boston, MA',
            'coordinates': (42.3601, -71.0589),
            'salary': '$70,000 - $95,000',
            'specialty': 'Critical Care',
            'experience': 'mid',
            'certifications': ['RN', 'ACLS', 'BLS'],
            'shift': 'Night',
            'type': 'full-time'
        },
        {
            'title': 'Nurse Practitioner - Family Medicine',
            'employer': 'HealthCare Associates',
            'location': 'Remote',
            'coordinates': None,
            'salary': '$95,000 - $120,000',
            'specialty': 'Family Medicine',
            'experience': 'senior',
            'certifications': ['NP', 'AANP'],
            'shift': 'Day',
            'type': 'full-time'
        },
        {
            'title': 'Clinical Research Coordinator',
            'employer': 'University Medical Center',
            'location': 'San Francisco, CA',
            'coordinates': (37.7749, -122.4194),
            'salary': '$55,000 - $75,000',
            'specialty': 'Clinical Research',
            'experience': 'entry',
            'certifications': ['CCRP'],
            'shift': 'Day',
            'type': 'full-time'
        },
        # Add 20+ more medical jobs
    ]
    
    def search_medical_jobs(
        self,
        job_title: str,
        location: str,
        specialty: str = None,
        experience: str = None
    ) -> List[Dict[str, Any]]:
        """Search for medical jobs with filters."""
        # Filter mock data
        results = []
        for job in self.MOCK_MEDICAL_JOBS:
            if job_title.lower() in job['title'].lower():
                if location.lower() == 'remote' or location.lower() in job['location'].lower():
                    if specialty is None or specialty.lower() in job['specialty'].lower():
                        results.append(job)
        return results
```

2. **`medical_resume_analyzer.py`** (Backend)
```python
"""
Medical Resume Analyzer - Adapted from C.I.P.H.E.R. resume intelligence

Analyzes medical CVs for certifications, clinical experience, specialties
"""

from typing import Dict, List, Any
import re

class MedicalResumeAnalyzer:
    """Analyzer for medical/healthcare resumes."""
    
    MEDICAL_CERTIFICATIONS = [
        'RN', 'LPN', 'NP', 'MD', 'DO', 'PA', 'CNA', 'EMT', 'Paramedic',
        'ACLS', 'BLS', 'PALS', 'TNCC', 'CEN', 'CCRN', 'CCRP', 'CCRC',
        'PharmD', 'RPh', 'BCPS', 'BCOP', 'AANP', 'ANCC'
    ]
    
    MEDICAL_SPECIALTIES = [
        'Critical Care', 'Emergency Medicine', 'Pediatrics', 'Oncology',
        'Cardiology', 'Neurology', 'Psychiatry', 'Family Medicine',
        'Internal Medicine', 'Surgery', 'Anesthesiology', 'Radiology',
        'Pathology', 'Clinical Research', 'Public Health'
    ]
    
    CLINICAL_SKILLS = [
        'patient assessment', 'wound care', 'IV insertion', 'medication administration',
        'vital signs', 'EMR', 'EPIC', 'Cerner', 'triage', 'patient education',
        'clinical trials', 'research protocols', 'data collection', 'GCP'
    ]
    
    def analyze_medical_resume(self, resume_text: str) -> Dict[str, Any]:
        """Analyze medical resume for key components."""
        analysis = {
            'certifications': self._extract_certifications(resume_text),
            'specialties': self._extract_specialties(resume_text),
            'clinical_skills': self._extract_clinical_skills(resume_text),
            'experience_years': self._estimate_experience(resume_text),
            'education': self._extract_education(resume_text),
            'suggestions': []
        }
        
        # Generate suggestions
        if len(analysis['certifications']) == 0:
            analysis['suggestions'].append('Add professional certifications (RN, NP, MD, etc.)')
        
        if len(analysis['clinical_skills']) < 5:
            analysis['suggestions'].append('List more clinical skills and procedures')
        
        if not analysis['specialties']:
            analysis['suggestions'].append('Highlight your medical specialty or clinical focus')
        
        return analysis
    
    def _extract_certifications(self, text: str) -> List[str]:
        """Extract medical certifications."""
        found = []
        for cert in self.MEDICAL_CERTIFICATIONS:
            if re.search(rf'\b{cert}\b', text, re.IGNORECASE):
                found.append(cert)
        return list(set(found))
    
    def _extract_specialties(self, text: str) -> List[str]:
        """Extract medical specialties."""
        found = []
        for specialty in self.MEDICAL_SPECIALTIES:
            if specialty.lower() in text.lower():
                found.append(specialty)
        return list(set(found))
    
    def _extract_clinical_skills(self, text: str) -> List[str]:
        """Extract clinical skills."""
        found = []
        for skill in self.CLINICAL_SKILLS:
            if skill.lower() in text.lower():
                found.append(skill)
        return list(set(found))
    
    def _estimate_experience(self, text: str) -> int:
        """Estimate years of clinical experience."""
        # Simple heuristic: count year ranges
        years = re.findall(r'20\d{2}\s*-\s*(?:20\d{2}|present)', text, re.IGNORECASE)
        return len(years) * 2  # Rough estimate
    
    def _extract_education(self, text: str) -> List[str]:
        """Extract medical education degrees."""
        degrees = []
        medical_degrees = ['BSN', 'MSN', 'DNP', 'MD', 'DO', 'PhD', 'PharmD', 'PA', 'RN']
        for degree in medical_degrees:
            if re.search(rf'\b{degree}\b', text, re.IGNORECASE):
                degrees.append(degree)
        return list(set(degrees))
```

3. **`JobSearch.jsx`** (Frontend - React Component)
```jsx
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

const JobSearch = () => {
  const { t } = useTranslation();
  const [searchTerm, setSearchTerm] = useState('');
  const [location, setLocation] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);

  const specialties = [
    'Critical Care', 'Emergency Medicine', 'Pediatrics', 'Oncology',
    'Cardiology', 'Family Medicine', 'Clinical Research'
  ];

  const searchJobs = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/jobs/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          job_title: searchTerm,
          location,
          specialty
        })
      });
      const data = await response.json();
      setJobs(data.jobs);
    } catch (error) {
      console.error('Job search error:', error);
    }
    setLoading(false);
  };

  return (
    <div className="job-search-container">
      <h2>{t('jobs.title')}</h2>
      
      <div className="search-form">
        <input
          type="text"
          placeholder={t('jobs.search_placeholder')}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />
        
        <input
          type="text"
          placeholder={t('jobs.location')}
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="location-input"
        />
        
        <select
          value={specialty}
          onChange={(e) => setSpecialty(e.target.value)}
          className="specialty-select"
        >
          <option value="">{t('jobs.specialty')}</option>
          {specialties.map(spec => (
            <option key={spec} value={spec}>{spec}</option>
          ))}
        </select>
        
        <button onClick={searchJobs} disabled={loading}>
          {loading ? t('jobs.searching') : t('jobs.search')}
        </button>
      </div>

      <div className="job-results">
        {jobs.map((job, index) => (
          <div key={index} className="job-card">
            <h3>{job.title}</h3>
            <p className="employer">{job.employer}</p>
            <p className="location">📍 {job.location}</p>
            <p className="salary">💰 {job.salary}</p>
            <p className="specialty">🏥 {job.specialty}</p>
            <div className="certifications">
              {job.certifications.map(cert => (
                <span key={cert} className="cert-badge">{cert}</span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default JobSearch;
```

4. **`ResumeAnalyzer.jsx`** (Frontend - React Component)
```jsx
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

const ResumeAnalyzer = () => {
  const { t } = useTranslation();
  const [resumeText, setResumeText] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);

  const analyzeResume = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/resume/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resume_text: resumeText })
      });
      const data = await response.json();
      setAnalysis(data.analysis);
    } catch (error) {
      console.error('Resume analysis error:', error);
    }
    setLoading(false);
  };

  return (
    <div className="resume-analyzer-container">
      <h2>{t('resume.title')}</h2>
      
      <textarea
        placeholder={t('resume.paste_resume')}
        value={resumeText}
        onChange={(e) => setResumeText(e.target.value)}
        rows={15}
        className="resume-textarea"
      />
      
      <button onClick={analyzeResume} disabled={loading || !resumeText}>
        {loading ? t('resume.analyzing') : t('resume.analyze')}
      </button>

      {analysis && (
        <div className="analysis-results">
          <h3>{t('resume.analysis_results')}</h3>
          
          <div className="section">
            <h4>{t('resume.certifications')}</h4>
            <div className="tags">
              {analysis.certifications.map(cert => (
                <span key={cert} className="tag cert">{cert}</span>
              ))}
            </div>
          </div>

          <div className="section">
            <h4>{t('resume.specialties')}</h4>
            <div className="tags">
              {analysis.specialties.map(spec => (
                <span key={spec} className="tag specialty">{spec}</span>
              ))}
            </div>
          </div>

          <div className="section">
            <h4>{t('resume.clinical_skills')}</h4>
            <div className="tags">
              {analysis.clinical_skills.map(skill => (
                <span key={skill} className="tag skill">{skill}</span>
              ))}
            </div>
          </div>

          <div className="section">
            <h4>{t('resume.suggestions')}</h4>
            <ul>
              {analysis.suggestions.map((suggestion, i) => (
                <li key={i}>{suggestion}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResumeAnalyzer;
```

---

## PART 3: IMPLEMENTATION ROADMAP

### Week 1: C.I.P.H.E.R. Internationalization

**Day 1-2:**
- [ ] Create `language_manager.py`
- [ ] Create translation JSON files (12 languages)
- [ ] Translate core menu items and prompts

**Day 3-4:**
- [ ] Update `cipher_demo.py` with language selector
- [ ] Add "Change Language" menu option
- [ ] Implement runtime language switching

**Day 5:**
- [ ] Test all 12 languages
- [ ] Fix encoding issues (Arabic, Chinese, etc.)
- [ ] Update documentation

### Week 2: N.O.R.M.A. Job Search & Resume Analysis

**Day 1-2:**
- [ ] Create `medical_job_scraper.py` (backend)
- [ ] Create `medical_resume_analyzer.py` (backend)
- [ ] Add FastAPI endpoints

**Day 3-4:**
- [ ] Create `JobSearch.jsx` (frontend)
- [ ] Create `ResumeAnalyzer.jsx` (frontend)
- [ ] Update navigation/routing

**Day 5:**
- [ ] Test job search with mock data
- [ ] Test resume analysis
- [ ] Integration testing

### Week 3: N.O.R.M.A. Internationalization

**Day 1-2:**
- [ ] Install i18next dependencies
- [ ] Create translation files (12 languages)
- [ ] Configure i18next

**Day 3-4:**
- [ ] Create `LanguageSelector.jsx`
- [ ] Update all components with `useTranslation`
- [ ] Translate all UI text

**Day 5:**
- [ ] Test all languages
- [ ] RTL support (Arabic)
- [ ] Polish UX

---

## PART 4: TRANSLATION PRIORITIES

### High Priority (Must Translate)
- Menu items
- Navigation
- Form labels
- Button text
- Error messages
- Success messages

### Medium Priority (Should Translate)
- Help text
- Tooltips
- Placeholders
- Descriptions

### Low Priority (Nice to Have)
- Example content
- Sample data
- Static content

---

## PART 5: TECHNICAL REQUIREMENTS

### C.I.P.H.E.R. Dependencies
```
# Add to requirements.txt
babel>=2.12.0         # For i18n support
```

### N.O.R.M.A. Dependencies
```json
// Add to package.json
{
  "dependencies": {
    "i18next": "^23.0.0",
    "react-i18next": "^13.0.0",
    "i18next-browser-languagedetector": "^7.0.0"
  }
}
```

---

## PART 6: TESTING PLAN

### Language Selector Tests
- [ ] Default language (English) loads correctly
- [ ] Language switch updates all UI text
- [ ] Language preference persists across sessions
- [ ] Special characters render correctly (Arabic, Chinese, etc.)
- [ ] RTL layout works for Arabic

### Job Search Tests (N.O.R.M.A.)
- [ ] Search returns medical jobs
- [ ] Filters work (specialty, location, experience)
- [ ] Job cards display correctly
- [ ] Certifications parse correctly

### Resume Analysis Tests (N.O.R.M.A.)
- [ ] Certifications extracted correctly
- [ ] Specialties identified
- [ ] Clinical skills parsed
- [ ] Suggestions generated
- [ ] Works with medical CVs (RN, MD, etc.)

---

## ESTIMATED EFFORT

| Task | Hours |
|------|-------|
| C.I.P.H.E.R. Language Manager | 4 |
| C.I.P.H.E.R. Translations (12 langs) | 8 |
| C.I.P.H.E.R. UI Integration | 3 |
| N.O.R.M.A. Job Scraper Backend | 5 |
| N.O.R.M.A. Resume Analyzer Backend | 5 |
| N.O.R.M.A. Job Search Frontend | 4 |
| N.O.R.M.A. Resume Analyzer Frontend | 4 |
| N.O.R.M.A. i18n Setup | 4 |
| N.O.R.M.A. Translations (12 langs) | 10 |
| N.O.R.M.A. Language Selector | 3 |
| Testing & Refinement | 10 |
| **TOTAL** | **60 hours** |

---

## SUCCESS CRITERIA

✅ Users can switch between 12 languages in both systems  
✅ Default language is English  
✅ Language preference persists across sessions  
✅ N.O.R.M.A. has medical job search (similar to C.I.P.H.E.R.)  
✅ N.O.R.M.A. has resume/CV analyzer (medical-focused)  
✅ All UI text is translatable  
✅ Special character support (Unicode)  
✅ RTL support for Arabic  

---

## NEXT STEPS

1. ✅ Review plan with user
2. Begin C.I.P.H.E.R. implementation (Week 1)
3. Port job search to N.O.R.M.A. (Week 2)
4. Add N.O.R.M.A. i18n (Week 3)
