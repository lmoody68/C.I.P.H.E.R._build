# N.O.R.M.A. vs C.I.P.H.E.R. Resume & Job Search Comparison & Enhancement Plan

**Date:** 2026-01-18

## EXECUTIVE SUMMARY

N.O.R.M.A. (medical education) and C.I.P.H.E.R. (IT/career) serve different domains but can benefit from cross-pollination. This document compares resume handling, job search, and skills gap features, then recommends enhancements and implementation priorities.

---

## PART 1: FEATURE COMPARISON

### C.I.P.H.E.R. Resume Capabilities (Current)

| Feature | Status | Details |
|---------|--------|---------|
| **Text Input** | ✅ Active | Paste resume text directly in CLI |
| **File Upload (TXT)** | ✅ Active | Load `.txt` files from disk |
| **File Upload (PDF)** | ✅ Active | Parse PDFs using pypdf |
| **URL Fetch** | ✅ Active | Download `.txt` or `.pdf` from HTTP(S) |
| **Built-in Samples** | ✅ Active | 3 samples: dev, security, PM |
| **Length Safety** | ✅ Active | Clamps to 20K chars |
| **Error Handling** | ✅ Active | Graceful ResumeLoadError exceptions |
| **Spell-Check** | ✅ Integrated | Disabled for resumes (preserves content) |

### N.O.R.M.A. Resume Capabilities (Inferred from architecture)

| Feature | Status | Details |
|--------|--------|---------|
| **ResumeAssistant Component** | ✅ Exists | React component for CV review |
| **Text Input** | ✅ Likely | Paste or type resume content |
| **File Upload** | ❓ Unknown | Possibly text-based only |
| **PDF Support** | ❓ Unknown | Not documented |
| **URL Fetch** | ❓ Unknown | Not implemented |
| **Built-in Samples** | ❓ Unknown | Not documented |
| **Medical Resume Focus** | ✅ Yes | Tailored for nursing, clinical, research CVs |
| **Spell-Check** | ❓ Unknown | Not documented |

### Job Search Capabilities Comparison

| Feature | C.I.P.H.E.R. (Current) | N.O.R.M.A. (Current) |
|---------|--------|------|
| **Job Scraping** | ✅ Indeed, Dice, ZipRecruiter | ❓ Not applicable (medical focus) |
| **Search Term** | ✅ Job title | ✅ Medical queries |
| **Location Input** | ⚠️ City/State or "Remote" | ❓ Not documented |
| **Radius Search** | ❌ Not implemented | ❌ Not applicable |
| **Zipcode Support** | ❌ Not implemented | ❌ Not applicable |
| **Remote Option** | ✅ "Remote" keyword | ✅ Medical resources online |
| **Skills Gap Analysis** | ✅ Full pipeline | ❌ Not in scope |
| **Market Insights** | ✅ Top skills, salary impact | ✅ Medical data APIs (OpenFDA, NCBI) |

---

## PART 2: RECOMMENDED ENHANCEMENTS FOR N.O.R.M.A.

### 1. **Resume Upload Parity** (HIGH PRIORITY)

Add C.I.P.H.E.R.'s resume loader to N.O.R.M.A.:
- **TXT Upload**: Load `.txt` resumes from disk
- **PDF Upload**: Parse medical PDFs (patient charts, research abstracts)
- **URL Fetch**: Download remote resume/CV documents
- **Medical Samples**: 3 medical-specific CV samples:
  - `sample_nurse.txt` (RN with clinical, certifications)
  - `sample_researcher.txt` (PhD with publications, grants)
  - `sample_practitioner.txt` (MD/DO with specialization)

**Implementation**: Adapt `resume_loader.py` for medical domain; update `ResumeAssistant.jsx` to include file/URL upload UI.

### 2. **Medical Skills Gap Analysis** (MEDIUM PRIORITY)

Port C.I.P.H.E.R.'s skills gap to N.O.R.M.A.:
- Extract medical skills from CV (pharmacology, clinical specialties, EMR systems, etc.)
- Compare against medical job market or residency/fellowship requirements
- Identify missing certifications, continuing education credits, or specialty expertise
- Recommend upskilling paths

**Implementation**: Create `medical_skills_gap_analyzer.py` with medical-specific skill categories.

### 3. **Enhanced Market Data Integration** (MEDIUM PRIORITY)

Expand N.O.R.M.A.'s use of medical APIs:
- **OpenFDA**: Drug interactions, side effects, patient education
- **NCBI/PubMed**: Research trends, new treatments, clinical trials
- **WHO**: Global health data, epidemiology, vaccination trends
- **CDC**: Disease surveillance, outbreak data, public health alerts
- Add **salary/compensation tracking** for medical roles (integrated with job boards or Glassdoor-style API)

**Implementation**: Extend `/pharmacology`, `/research`, `/public_health` routers with new endpoints.

### 4. **Accessibility & Spell-Check** (LOW PRIORITY)

- Add spell-check to N.O.R.M.A.'s medical dictionary (medical terms, drug names, conditions)
- Ensure CV text is properly validated before display
- Add accessibility labels for all UI components

**Implementation**: Port `spell_checker.py`, load medical terms dictionary.

---

## PART 3: JOB SEARCH ENHANCEMENT (BOTH SYSTEMS)

### Current State
- C.I.P.H.E.R.: Location = "city, state" or "Remote"
- N.O.R.M.A.: N/A (medical education focus)

### Proposed Enhancement: Location + Radius Search

**User Options:**
```
Select location type:
1) City, State (e.g., "San Francisco, CA")
2) Zipcode (e.g., "94102")
3) Remote (search nationwide)

Select radius (miles from location):
A) Exact location only
B) 25 miles
C) 50 miles
D) 75 miles
E) 100 miles

Search radius: ___
```

**Backend Requirements:**
- Add location parsing (city/state → lat/lng or zipcode → lat/lng)
- Add geospatial filtering (distance calculation using Haversine formula)
- Update job scraper to support location-aware queries
- Mock data: assign lat/lng to sample jobs for testing

**Implementation Plan:**

1. **Create location utility module** (`location_service.py`):
   - Parse city/state → coordinates (use geopy)
   - Parse zipcode → coordinates (use zipcode database)
   - Calculate distance (Haversine formula)
   - Filter jobs by radius

2. **Update job scraper** (`static_scraper.py`):
   - Add lat/lng to mock jobs
   - Implement location filtering in search results
   - Preserve "Remote" as always-included option

3. **Update CLI prompts** (`cipher_demo.py` and N.O.R.M.A. backend):
   - New menu flow: location type → radius → search
   - Display results with distance (e.g., "3.2 miles away")
   - Show remote jobs separately

---

## PART 4: IMPLEMENTATION ROADMAP

### Week 1 (C.I.P.H.E.R.)
- [ ] Create `location_service.py` (Haversine + geopy)
- [ ] Update `static_scraper.py` with lat/lng to mock jobs
- [ ] Update `cipher_demo.py` scrape_jobs() with new location flow
- [ ] Test with city/state, zipcode, radius combinations
- [ ] Update `requirements.txt` (add geopy)

### Week 2 (N.O.R.M.A. - Optional but Recommended)
- [ ] Port `resume_loader.py` to N.O.R.M.A. backend
- [ ] Update `ResumeAssistant.jsx` with file/URL upload UI
- [ ] Add 3 medical CV samples
- [ ] Create `medical_skills_gap_analyzer.py`
- [ ] Create medical terms dictionary
- [ ] Add medical skills gap endpoint to FastAPI router

### Week 3+ (Advanced)
- [ ] Implement geolocation in N.O.R.M.A. for medical job search (if applicable)
- [ ] Add spell-check to N.O.R.M.A. with medical dictionary
- [ ] Integrate salary data from medical job boards

---

## PART 5: SPECIFIC SUGGESTIONS FOR N.O.R.M.A.

### Recommended Additions (Priority Order)

1. **Resume Upload (TXT/PDF/URL)** - CRITICAL
   - Improves CV review workflow
   - Enables structured CV analysis
   - Matches C.I.P.H.E.R. parity

2. **Medical CV Samples** - HIGH
   - Reduces user friction (no need to paste resume)
   - Demonstrates capabilities
   - Helps with onboarding

3. **Medical Skills Gap Tool** - HIGH
   - Unique to medical domain
   - Identifies missing certifications, specialties
   - Suggests CME or fellowship focus

4. **Enhanced Market Data** - MEDIUM
   - Expand existing APIs (OpenFDA, NCBI, WHO)
   - Add compensation tracking
   - Add job market insights

5. **Spell-Check + Medical Dictionary** - MEDIUM
   - Ensures accuracy in clinical contexts
   - Prevents dangerous typos (drug names, conditions)
   - Improves content quality

---

## PART 6: CROSS-POLLINATION BENEFITS

### N.O.R.M.A. Gains from C.I.P.H.E.R.
- Resume upload/parsing infrastructure
- Spell-check with domain dictionary
- Skills gap analysis framework
- Job location + radius search (if medical jobs added)

### C.I.P.H.E.R. Gains from N.O.R.M.A.
- Medical/healthcare job market extension
- Enhanced API integration patterns (OpenFDA, NCBI, WHO)
- Curriculum/learning path generation (similar to N.O.R.M.A. flashcards)

---

## PART 7: ESTIMATED EFFORT

| Task | Effort | Time |
|------|--------|------|
| Location service + radius search (C.I.P.H.E.R.) | Medium | 2-3 hours |
| Update C.I.P.H.E.R. CLI + scraper | Medium | 2-3 hours |
| Port resume loader to N.O.R.M.A. | Medium | 2-3 hours |
| Medical CV samples + skills gap | Medium | 2-3 hours |
| Testing + refinement | Medium | 2-3 hours |
| **Total** | **High** | **~10-15 hours** |

---

## IMPLEMENTATION ORDER

**Phase 1 (Today):** Location + radius search for C.I.P.H.E.R.
- Create location_service.py
- Update static_scraper.py with mock locations
- Update cipher_demo.py with new flow

**Phase 2 (Optional):** Apply location search to N.O.R.M.A. if applicable

**Phase 3 (Future):** N.O.R.M.A. resume upload + medical skills gap (if prioritized)

---

## NEXT STEPS

1. Confirm with user: proceed with location + radius search implementation?
2. Confirm with user: prioritize N.O.R.M.A. enhancements (resume, skills gap, etc.)?
3. Confirm dependencies: geopy for location handling?
4. Create location service module and update job scrapers
