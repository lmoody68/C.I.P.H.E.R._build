# =========================
# resume_bullet_rewriter_engine.py
# =========================

from typing import Dict, List, Any
from datetime import datetime
import re


class ResumeBulletRewriterEngine:
    """
    Scores and rewrites résumé bullets using verified inputs only.

    Guardrails:
    - No fabrication
    - No scope inflation
    - ATS-safe phrasing
    - Interview + job alignment aware
    """

    ACTION_VERBS = [
        "analyzed", "configured", "implemented", "secured", "monitored",
        "automated", "resolved", "investigated", "supported", "maintained"
    ]

    ATS_KEYWORD_WEIGHT = {
        "python": 3,
        "security": 4,
        "network": 3,
        "incident": 4,
        "automation": 3,
        "analysis": 3,
        "monitoring": 2,
        "scripting": 3
    }

    def __init__(self):
        self.timestamp = datetime.utcnow()

    # -------------------------
    # ATS Scoring
    # -------------------------
    def score_bullet(self, bullet: str) -> Dict[str, Any]:
        """
        Scores a bullet for ATS relevance and clarity.
        """

        normalized = bullet.lower()
        score = 0
        matched_keywords = []

        for keyword, weight in self.ATS_KEYWORD_WEIGHT.items():
            if keyword in normalized:
                score += weight
                matched_keywords.append(keyword)

        has_action_verb = any(bullet.lower().startswith(verb) for verb in self.ACTION_VERBS)

        return {
            "score": score,
            "matched_keywords": matched_keywords,
            "has_action_verb": has_action_verb,
            "needs_rewrite": score < 6 or not has_action_verb
        }

    # -------------------------
    # Rewrite Logic
    # -------------------------
    def rewrite_bullet(
        self,
        bullet: str,
        verified_skills: List[str],
        interview_gaps: List[str],
        job_alignment: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        """
        Rewrites a bullet using verified inputs only.
        """

        original_score = self.score_bullet(bullet)

        allowed_terms = set(verified_skills)
        allowed_terms.update(interview_gaps)

        aligned_terms = [
            item["item"]
            for item in job_alignment
            if item["status"] == "aligned"
        ]

        allowed_terms.update(aligned_terms)

        extracted_terms = [
            term for term in allowed_terms
            if term.lower() in bullet.lower()
        ]

        # If nothing verifiable exists, block rewrite
        if not extracted_terms:
            return {
                "original_bullet": bullet,
                "rewritten_bullet": bullet,
                "rewrite_status": "blocked_no_verified_content",
                "ats_score": original_score
            }

        # Construct rewritten bullet
        verb = self.ACTION_VERBS[0]
        rewritten = (
            f"{verb.capitalize()} "
            f"{', '.join(extracted_terms)} "
            f"to support operational and security objectives."
        )

        rewritten_score = self.score_bullet(rewritten)

        return {
            "original_bullet": bullet,
            "rewritten_bullet": rewritten,
            "rewrite_status": "rewritten",
            "ats_score_before": original_score,
            "ats_score_after": rewritten_score
        }

    # -------------------------
    # Resume Section Processor
    # -------------------------
    def process_resume_section(
        self,
        bullets: List[str],
        resume_profile: Dict[str, Any],
        interview_analysis: Dict[str, Any],
        job_alignment: Dict[str, Any]
    ) -> List[Dict[str, Any]]:

        verified_skills = []
        for category in resume_profile.get("skills", {}).values():
            verified_skills.extend(category)

        interview_gaps = interview_analysis.get("identified_gaps", [])

        alignment_items = job_alignment.get("alignment_results", [])

        results = []

        for bullet in bullets:
            result = self.rewrite_bullet(
                bullet,
                verified_skills,
                interview_gaps,
                alignment_items
            )
            results.append(result)

        return results

    # -------------------------
    # Public Orchestrator
    # -------------------------
    def run_rewrite_engine(
        self,
        resume_bullets: Dict[str, List[str]],
        resume_profile: Dict[str, Any],
        interview_analysis: Dict[str, Any],
        job_alignment: Dict[str, Any]
    ) -> Dict[str, Any]:

        rewritten_sections = {}

        for section, bullets in resume_bullets.items():
            rewritten_sections[section] = self.process_resume_section(
                bullets,
                resume_profile,
                interview_analysis,
                job_alignment
            )

        return {
            "timestamp": self.timestamp,
            "rewritten_resume": rewritten_sections
        }
