# =========================
# resume_job_alignment_engine.py
# =========================

from typing import Dict, List, Any
from datetime import datetime
import re


class ResumeJobAlignmentEngine:
    """
    Compares an existing résumé profile against a job description
    to identify alignment, gaps, and ATS-safe improvement paths.

    Guardrails:
    - No fabrication of experience
    - No seniority inflation
    - Explicit exclusion of unsupported requirements
    """

    SENIORITY_KEYWORDS = {
        "entry": ["junior", "entry", "associate", "i"],
        "mid": ["mid", "ii", "intermediate"],
        "senior": ["senior", "lead", "principal", "iii"]
    }

    def __init__(self):
        self.timestamp = datetime.utcnow()
        self.resume_profile: Dict[str, Any] = {}
        self.job_profile: Dict[str, Any] = {}
        self.alignment_results: List[Dict[str, Any]] = []

    # -------------------------
    # Job Description Parsing
    # -------------------------
    def parse_job_description(self, job_text: str) -> Dict[str, Any]:
        """
        Extracts keywords and inferred seniority from a job description.
        """

        normalized_text = job_text.lower()

        skills = re.findall(r"\b(python|sql|linux|windows|aws|azure|docker|kubernetes|security|networking)\b", normalized_text)
        tools = re.findall(r"\b(git|splunk|wireshark|nmap|powershell|bash)\b", normalized_text)

        seniority = "entry"
        for level, keywords in self.SENIORITY_KEYWORDS.items():
            if any(word in normalized_text for word in keywords):
                seniority = level

        parsed = {
            "skills": list(set(skills)),
            "tools": list(set(tools)),
            "seniority": seniority
        }

        self.job_profile = parsed
        return parsed

    # -------------------------
    # Resume Skill Flattening
    # -------------------------
    def flatten_resume_skills(self, resume_profile: Dict[str, Any]) -> List[str]:
        """
        Flattens résumé skills into a searchable list.
        """

        skills = []

        for category in resume_profile.get("skills", {}).values():
            skills.extend([item.lower() for item in category])

        return list(set(skills))

    # -------------------------
    # Alignment Analysis
    # -------------------------
    def analyze_alignment(
        self,
        resume_profile: Dict[str, Any],
        job_text: str
    ) -> List[Dict[str, Any]]:

        self.resume_profile = resume_profile
        job_data = self.parse_job_description(job_text)
        resume_skills = self.flatten_resume_skills(resume_profile)

        results = []

        for skill in job_data["skills"]:
            if skill in resume_skills:
                results.append({
                    "item": skill,
                    "status": "aligned",
                    "action": "Enhance bullet specificity",
                    "risk": "low"
                })
            else:
                results.append({
                    "item": skill,
                    "status": "missing",
                    "action": "Do not add unless experience exists",
                    "risk": "fabrication_risk"
                })

        for tool in job_data["tools"]:
            if tool in resume_skills:
                results.append({
                    "item": tool,
                    "status": "aligned",
                    "action": "Highlight tool usage context",
                    "risk": "low"
                })
            else:
                results.append({
                    "item": tool,
                    "status": "missing",
                    "action": "Add only if used professionally or academically",
                    "risk": "moderate"
                })

        self.alignment_results = self.weight_by_seniority(results, job_data["seniority"])
        return self.alignment_results

    # -------------------------
    # Seniority Weighting
    # -------------------------
    def weight_by_seniority(
        self,
        alignment_results: List[Dict[str, Any]],
        seniority: str
    ) -> List[Dict[str, Any]]:

        for item in alignment_results:
            if seniority == "entry":
                item["priority"] = "high" if item["status"] == "aligned" else "medium"
            elif seniority == "mid":
                item["priority"] = "high" if item["status"] == "aligned" else "low"
            else:  # senior
                item["priority"] = "critical" if item["status"] == "aligned" else "exclude"

        return alignment_results

    # -------------------------
    # Public Orchestrator
    # -------------------------
    def run_alignment_analysis(
        self,
        resume_profile: Dict[str, Any],
        job_description_text: str
    ) -> Dict[str, Any]:

        alignment = self.analyze_alignment(resume_profile, job_description_text)

        return {
            "analysis_timestamp": self.timestamp,
            "job_seniority": self.job_profile.get("seniority"),
            "alignment_results": alignment
        }
