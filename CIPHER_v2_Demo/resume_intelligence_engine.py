# =========================
# resume_intelligence_engine.py
# =========================

from typing import Dict, List, Any
from datetime import datetime


class ResumeIntelligenceEngine:
    """
    Analyzes a candidate résumé against interview feedback to identify
    improvement opportunities without fabricating experience.

    Core guarantees:
    - No invented skills, roles, or tools
    - ATS-safe phrasing only
    - Evidence-based recommendations
    """

    # -------------------------
    # ATS-SAFE ACTION VERBS
    # -------------------------
    ATS_ACTION_VERBS = [
        "Implemented",
        "Configured",
        "Analyzed",
        "Monitored",
        "Supported",
        "Maintained",
        "Assisted",
        "Participated in",
        "Documented",
        "Resolved"
    ]

    def __init__(self):
        self.analysis_timestamp = datetime.utcnow()
        self.resume_profile: Dict[str, Any] = {}
        self.interview_gaps: Dict[str, List[str]] = {}
        self.recommendations: List[Dict[str, Any]] = []

    # -------------------------
    # Résumé Normalization
    # -------------------------
    def normalize_resume(self, raw_resume: Dict[str, Any]) -> Dict[str, Any]:
        """
        Ensures résumé data follows a strict internal structure.
        This prevents hallucination and uncontrolled inference.
        """

        normalized = {
            "summary": raw_resume.get("summary", ""),
            "skills": {
                "technical": raw_resume.get("skills", {}).get("technical", []),
                "tools": raw_resume.get("skills", {}).get("tools", []),
                "security": raw_resume.get("skills", {}).get("security", []),
                "soft_skills": raw_resume.get("skills", {}).get("soft_skills", [])
            },
            "experience": raw_resume.get("experience", []),
            "education": raw_resume.get("education", []),
            "certifications": raw_resume.get("certifications", [])
        }

        self.resume_profile = normalized
        return normalized

    # -------------------------
    # Interview Gap Extraction
    # -------------------------
    def extract_interview_gaps(self, interview_feedback: Dict[str, Any]) -> Dict[str, List[str]]:
        """
        Extracts weakness signals from interview feedback produced
        by the mock interview engine.
        """

        gaps = {
            "conceptual_gaps": [],
            "depth_issues": [],
            "communication_issues": []
        }

        for item in interview_feedback.get("feedback", []):
            feedback_text = item.get("feedback", "").lower()

            if "needs improvement" in feedback_text or "too brief" in feedback_text:
                gaps["depth_issues"].append(item.get("question"))

            if "examples" in feedback_text:
                gaps["communication_issues"].append(item.get("question"))

        self.interview_gaps = gaps
        return gaps

    # -------------------------
    # Resume vs Interview Comparison
    # -------------------------
    def compare_resume_to_interview(self) -> List[Dict[str, Any]]:
        """
        Compares interview gaps against existing résumé content.
        Only suggests enhancements where supporting experience already exists.
        """

        recommendations = []

        experience_blocks = self.resume_profile.get("experience", [])

        for gap_type, gap_items in self.interview_gaps.items():
            for gap in gap_items:
                matched = False

                for role in experience_blocks:
                    responsibilities = " ".join(role.get("responsibilities", [])).lower()

                    if any(keyword.lower() in responsibilities for keyword in gap.lower().split()):
                        matched = True
                        recommendations.append({
                            "area": gap,
                            "resume_section": f"Experience → {role.get('role')}",
                            "recommendation": "Strengthen specificity",
                            "reason": f"Interview feedback indicated weakness in {gap_type}",
                            "confidence": "high"
                        })

                if not matched:
                    recommendations.append({
                        "area": gap,
                        "resume_section": "Existing Experience",
                        "recommendation": "Clarify transferable experience",
                        "reason": f"Interview exposed a gap not explicitly stated on résumé",
                        "confidence": "medium"
                    })

        self.recommendations = recommendations
        return recommendations

    # -------------------------
    # ATS-Safe Rewrite Suggestions
    # -------------------------
    def generate_ats_safe_bullets(self) -> List[Dict[str, Any]]:
        """
        Produces ATS-safe bullet suggestions without inventing experience.
        """

        enriched = []

        for rec in self.recommendations:
            enriched.append({
                **rec,
                "suggested_bullet": (
                    f"{self.ATS_ACTION_VERBS[0]} relevant responsibilities "
                    f"aligned with {rec['area']} based on documented experience."
                ),
                "ats_safe": True
            })

        return enriched

    # -------------------------
    # Public Orchestrator
    # -------------------------
    def analyze_resume_vs_interview(
        self,
        raw_resume: Dict[str, Any],
        interview_feedback: Dict[str, Any]
    ) -> Dict[str, Any]:
        """
        Full Step 3.1 pipeline execution.
        """

        self.normalize_resume(raw_resume)
        self.extract_interview_gaps(interview_feedback)
        self.compare_resume_to_interview()
        bullets = self.generate_ats_safe_bullets()

        return {
            "analysis_timestamp": self.analysis_timestamp,
            "resume_sections_analyzed": list(self.resume_profile.keys()),
            "identified_gaps": self.interview_gaps,
            "recommendations": bullets
        }

    # -------------------------
    # Compatibility wrapper (used by orchestrator)
    # -------------------------
    def run_intelligence_analysis(
        self,
        interview_feedback: Dict[str, Any],
        resume_profile: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Alias for analyze_resume_vs_interview to preserve prior interface."""
        return self.analyze_resume_vs_interview(
            raw_resume=resume_profile,
            interview_feedback=interview_feedback,
        )
