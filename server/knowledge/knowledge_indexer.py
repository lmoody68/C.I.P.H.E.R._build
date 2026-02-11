"""
C.I.P.H.E.R. v3.0 - Knowledge Indexer
Auto-extraction functions that convert module outputs into knowledge entries.
Each function returns a list of {category, content, confidence} dicts
ready to be passed to knowledge_store.store_knowledge().
"""

from typing import List, Dict, Any, Optional


def extract_from_resume(
    resume_text: str,
    analysis_result: Dict[str, Any],
) -> List[Dict[str, Any]]:
    """
    Extract knowledge entries from a resume analysis.

    Args:
        resume_text: The raw resume text.
        analysis_result: The structured result from resume analysis
            (skills_detected, experience_years, certifications, education, etc.).

    Returns:
        List of dicts with category, content, confidence keys.
    """
    entries = []

    # Skills detected
    skills = analysis_result.get("skills_detected", [])
    if skills:
        entries.append({
            "category": "user_skills",
            "content": {
                "type": "resume_skills",
                "skills": skills,
                "count": len(skills),
                "source": "resume_analysis",
            },
            "confidence": min(0.9, 0.5 + len(skills) * 0.05),
        })

    # Experience
    experience_years = analysis_result.get("experience_years", 0)
    if experience_years > 0:
        entries.append({
            "category": "domain_expertise",
            "content": {
                "type": "work_experience",
                "years": experience_years,
                "candidate_name": analysis_result.get("candidate_name", "Unknown"),
                "source": "resume_analysis",
            },
            "confidence": 0.85,
        })

    # Certifications
    certs = analysis_result.get("certifications", [])
    if certs:
        entries.append({
            "category": "user_skills",
            "content": {
                "type": "certifications",
                "certifications": certs,
                "count": len(certs),
                "source": "resume_analysis",
            },
            "confidence": 0.95,
        })

    # Education
    education = analysis_result.get("education", [])
    if education:
        entries.append({
            "category": "domain_expertise",
            "content": {
                "type": "education",
                "degrees": education,
                "source": "resume_analysis",
            },
            "confidence": 0.9,
        })

    # Role fit score as career goal insight
    role_fit = analysis_result.get("role_fit_score", 0)
    target_role = analysis_result.get("target_role")
    if target_role:
        entries.append({
            "category": "career_goals",
            "content": {
                "type": "role_fit_assessment",
                "target_role": target_role,
                "fit_score": role_fit,
                "suggestions": analysis_result.get("suggestions", []),
                "source": "resume_analysis",
            },
            "confidence": 0.8,
        })

    return entries


def extract_from_interview(
    session_data: Dict[str, Any],
) -> List[Dict[str, Any]]:
    """
    Extract knowledge entries from an interview session.

    Args:
        session_data: Interview session data including role, scores,
            strengths, improvements, overall_score, grade.

    Returns:
        List of dicts with category, content, confidence keys.
    """
    entries = []

    role = session_data.get("role", "Unknown")
    overall_score = session_data.get("overall_score", 0)
    grade = session_data.get("grade", "N/A")

    # Domain strengths
    strengths = session_data.get("strengths", [])
    if strengths:
        entries.append({
            "category": "domain_expertise",
            "content": {
                "type": "interview_strengths",
                "role": role,
                "strengths": strengths,
                "overall_score": overall_score,
                "grade": grade,
                "source": "interview",
            },
            "confidence": min(0.95, overall_score + 0.1) if overall_score else 0.7,
        })

    # Weaknesses / areas for improvement
    improvements = session_data.get("improvements", [])
    if improvements:
        entries.append({
            "category": "learning_history",
            "content": {
                "type": "interview_improvements",
                "role": role,
                "improvements": improvements,
                "overall_score": overall_score,
                "grade": grade,
                "source": "interview",
            },
            "confidence": 0.85,
        })

    # Overall performance record
    entries.append({
        "category": "career_goals",
        "content": {
            "type": "interview_performance",
            "role": role,
            "overall_score": overall_score,
            "grade": grade,
            "total_questions": session_data.get("total_questions", 0),
            "answers_submitted": session_data.get("answers_submitted", 0),
            "candidate_name": session_data.get("candidate_name", "Unknown"),
            "source": "interview",
        },
        "confidence": 0.9,
    })

    return entries


def extract_from_ojt(
    question: str,
    answer: str,
    domain: str,
) -> List[Dict[str, Any]]:
    """
    Extract knowledge entries from an OJT (On-the-Job Training) interaction.

    Args:
        question: The training question asked.
        answer: The AI-generated answer received.
        domain: The IT domain context (networking, cybersecurity, etc.).

    Returns:
        List of dicts with category, content, confidence keys.
    """
    entries = []

    # Concept learned
    entries.append({
        "category": "it_concepts",
        "content": {
            "type": "ojt_concept",
            "question": question,
            "answer_summary": answer[:500] if len(answer) > 500 else answer,
            "domain": domain,
            "source": "ojt",
        },
        "confidence": 0.75,
    })

    # Domain expertise tracking
    entries.append({
        "category": "domain_expertise",
        "content": {
            "type": "ojt_domain_interaction",
            "domain": domain,
            "topic_keywords": _extract_keywords(question),
            "source": "ojt",
        },
        "confidence": 0.7,
    })

    return entries


def extract_from_notebook(
    analysis_result: Dict[str, Any],
) -> List[Dict[str, Any]]:
    """
    Extract knowledge entries from notebook analysis results.

    Args:
        analysis_result: The structured analysis output including
            languages_detected, libraries_used, complexity_score, etc.

    Returns:
        List of dicts with category, content, confidence keys.
    """
    entries = []

    results = analysis_result.get("results", analysis_result)

    # Programming concepts
    languages = results.get("languages_detected", [])
    if languages:
        entries.append({
            "category": "it_concepts",
            "content": {
                "type": "programming_languages",
                "languages": languages,
                "source": "notebook_analysis",
            },
            "confidence": 0.85,
        })

    # Libraries used
    libraries = results.get("libraries_used", [])
    if libraries:
        entries.append({
            "category": "user_skills",
            "content": {
                "type": "libraries_frameworks",
                "libraries": libraries,
                "count": len(libraries),
                "source": "notebook_analysis",
            },
            "confidence": 0.8,
        })

    # Complexity and code quality
    complexity = results.get("complexity_score")
    if complexity is not None:
        entries.append({
            "category": "domain_expertise",
            "content": {
                "type": "code_complexity",
                "complexity_score": complexity,
                "functions_defined": results.get("functions_defined", 0),
                "classes_defined": results.get("classes_defined", 0),
                "total_cells": results.get("total_cells", 0),
                "source": "notebook_analysis",
            },
            "confidence": 0.75,
        })

    # Potential issues as learning opportunities
    issues = results.get("potential_issues", [])
    if issues:
        entries.append({
            "category": "learning_history",
            "content": {
                "type": "code_issues_identified",
                "issues": issues,
                "count": len(issues),
                "source": "notebook_analysis",
            },
            "confidence": 0.7,
        })

    return entries


def extract_from_job_search(
    search_query: str,
    results: Dict[str, Any],
) -> List[Dict[str, Any]]:
    """
    Extract knowledge entries from job search results.

    Args:
        search_query: The job title/query searched for.
        results: The search results including count, jobs list.

    Returns:
        List of dicts with category, content, confidence keys.
    """
    entries = []

    jobs = results.get("jobs", [])
    count = results.get("count", len(jobs))

    # Career interest tracking
    entries.append({
        "category": "career_goals",
        "content": {
            "type": "job_search_interest",
            "search_query": search_query,
            "results_found": count,
            "source": "job_intel",
        },
        "confidence": 0.8,
    })

    # Market trend data
    if jobs:
        # Extract common skills/requirements from job listings
        all_titles = [j.get("title", "") for j in jobs[:10]]
        all_locations = [j.get("location", "") for j in jobs[:10]]

        entries.append({
            "category": "domain_expertise",
            "content": {
                "type": "job_market_snapshot",
                "search_query": search_query,
                "sample_titles": all_titles,
                "sample_locations": all_locations,
                "total_found": count,
                "source": "job_intel",
            },
            "confidence": 0.7,
        })

    return entries


# ---------------------------------------------------------------------------
# Internal utilities
# ---------------------------------------------------------------------------

def _extract_keywords(text: str) -> List[str]:
    """Simple keyword extraction from a question/text string."""
    # Remove common stop words and return significant terms
    stop_words = {
        "a", "an", "the", "is", "are", "was", "were", "be", "been", "being",
        "have", "has", "had", "do", "does", "did", "will", "would", "could",
        "should", "may", "might", "can", "shall", "to", "of", "in", "for",
        "on", "with", "at", "by", "from", "as", "into", "through", "during",
        "before", "after", "above", "below", "between", "out", "off", "over",
        "under", "again", "further", "then", "once", "here", "there", "when",
        "where", "why", "how", "all", "both", "each", "few", "more", "most",
        "other", "some", "such", "no", "nor", "not", "only", "own", "same",
        "so", "than", "too", "very", "just", "because", "but", "and", "or",
        "if", "while", "about", "what", "which", "who", "whom", "this",
        "that", "these", "those", "i", "me", "my", "myself", "we", "our",
        "you", "your", "he", "him", "she", "her", "it", "its", "they",
        "them", "their", "explain", "describe", "tell", "know",
    }
    words = text.lower().split()
    keywords = [w.strip("?.,!;:\"'()[]{}") for w in words if len(w) > 2]
    keywords = [w for w in keywords if w and w not in stop_words]
    # Return unique keywords, max 10
    seen = set()
    unique = []
    for kw in keywords:
        if kw not in seen:
            seen.add(kw)
            unique.append(kw)
    return unique[:10]
