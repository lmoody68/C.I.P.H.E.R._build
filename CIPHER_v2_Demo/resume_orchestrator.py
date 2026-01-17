# =========================
# resume_orchestrator.py
# =========================
"""
Unified orchestration layer for C.I.P.H.E.R. resume intelligence.
Combines:
- Interview weakness detection (Step 3.1)
- Job description alignment (Step 3.2)
- ATS-safe bullet rewriting (Step 3.3)

Optional multi-LLM enhancement can be plugged via llm_provider.
"""
from typing import Dict, List, Any, Optional
from datetime import datetime
import uuid

from resume_intelligence_engine import ResumeIntelligenceEngine
from resume_job_alignment_engine import ResumeJobAlignmentEngine
from resume_bullet_rewriter_engine import ResumeBulletRewriterEngine


class ResumeOrchestrator:
    def __init__(self, llm_provider=None):
        self.session_id = str(uuid.uuid4())
        self.timestamp = datetime.utcnow()
        self.intelligence_engine = ResumeIntelligenceEngine()
        self.alignment_engine = ResumeJobAlignmentEngine()
        self.rewriter_engine = ResumeBulletRewriterEngine()
        self.llm_provider = llm_provider

        self.weakness_analysis: Optional[Dict] = None
        self.alignment_analysis: Optional[Dict] = None
        self.rewrite_analysis: Optional[Dict] = None
        self.llm_enhancements: Optional[Dict] = None

    def run_full_pipeline(
        self,
        resume_profile: Dict[str, Any],
        resume_bullets: Dict[str, List[str]],
        interview_feedback: Dict[str, Any],
        job_description_text: str,
        enable_llm_enhancement: bool = False,
    ) -> Dict[str, Any]:
        # Step 3.1: Weakness detection
        self.weakness_analysis = self.intelligence_engine.run_intelligence_analysis(
            interview_feedback=interview_feedback,
            resume_profile=resume_profile,
        )

        # Step 3.2: Job alignment
        self.alignment_analysis = self.alignment_engine.run_alignment_analysis(
            resume_profile=resume_profile,
            job_description_text=job_description_text,
        )

        # Step 3.3: Bullet rewriting
        self.rewrite_analysis = self.rewriter_engine.run_rewrite_engine(
            resume_bullets=resume_bullets,
            resume_profile=resume_profile,
            interview_analysis=self.weakness_analysis,
            job_alignment=self.alignment_analysis,
        )

        # Optional LLM layer
        if enable_llm_enhancement and self.llm_provider:
            self.llm_enhancements = self._run_llm_enhancement_layer()

        return self._compile_output()

    # -------------------------
    # LLM enhancement (advisory only)
    # -------------------------
    def _run_llm_enhancement_layer(self) -> Dict[str, Any]:
        context = {
            "weaknesses": self.weakness_analysis.get("identified_gaps", []),
            "alignment": self.alignment_analysis.get("alignment_results", []),
            "rewritten_bullets": self.rewrite_analysis.get("rewritten_resume", {}),
        }
        prompt = self._construct_enhancement_prompt(context)
        llm_results = self.llm_provider.query_all_sources(prompt)
        consensus = self._analyze_llm_consensus(llm_results)
        return {
            "status": "enabled",
            "llm_responses": llm_results,
            "consensus": consensus,
            "advisory_suggestions": self._extract_advisory_suggestions(llm_results),
        }

    def _construct_enhancement_prompt(self, context: Dict) -> str:
        return (
            "You are assisting a resume optimization engine.\n"
            f"Identified weaknesses: {context['weaknesses']}\n"
            f"Job alignment: {context['alignment']}\n"
            f"Rewritten bullets: {context['rewritten_bullets']}\n"
            "Provide advisory suggestions to improve resume-job fit without fabricating experience."
        )

    def _analyze_llm_consensus(self, llm_results: List[Dict]) -> Dict:
        if not llm_results:
            return {"consensus_level": "none", "agreement_score": 0.0, "common_suggestions": []}
        suggestions = []
        for res in llm_results:
            suggestions.extend(res.get("suggestions", []))
        counts = {}
        for s in suggestions:
            key = s.lower().strip()
            counts[key] = counts.get(key, 0) + 1
        total = len(llm_results)
        max_agree = max(counts.values()) if counts else 0
        score = max_agree / total if total else 0
        commons = [k for k, v in counts.items() if v >= 2]
        return {
            "consensus_level": "high" if score >= 0.7 else "moderate" if score >= 0.4 else "low",
            "agreement_score": round(score, 2),
            "common_suggestions": commons,
        }

    def _extract_advisory_suggestions(self, llm_results: List[Dict]) -> List[Dict]:
        out = []
        for idx, res in enumerate(llm_results):
            out.append({
                "source": res.get("source", f"llm_{idx}"),
                "confidence": res.get("confidence", 0.5),
                "suggestions": res.get("suggestions", []),
                "risk_flags": res.get("risk_flags", []),
            })
        return out

    # -------------------------
    # Output helpers
    # -------------------------
    def _compile_output(self) -> Dict[str, Any]:
        return {
            "session_id": self.session_id,
            "timestamp": self.timestamp.isoformat(),
            "pipeline_version": "4.1",
            "weakness_analysis": self.weakness_analysis,
            "job_alignment": self.alignment_analysis,
            "rewritten_bullets": self.rewrite_analysis,
            "llm_enhancements": self.llm_enhancements or {"status": "disabled"},
            "ready_for_export": {"pdf": True, "docx": True, "ats_optimized": True},
        }

    def get_top_recommendations(self, limit: int = 5) -> List[Dict]:
        recs = []
        if self.weakness_analysis:
            for gap in self.weakness_analysis.get("identified_gaps", [])[:limit]:
                recs.append({"source": "interview_weakness", "priority": "high", "recommendation": f"Strengthen: {gap}"})
        if self.alignment_analysis:
            for item in self.alignment_analysis.get("alignment_results", []):
                if item.get("priority") in ("high", "critical"):
                    recs.append({"source": "job_alignment", "priority": item.get("priority"), "recommendation": f"{item['item']}: {item['action']}"})
        return recs[:limit]

    def get_risk_flags(self) -> List[Dict]:
        risks = []
        if self.alignment_analysis:
            for item in self.alignment_analysis.get("alignment_results", []):
                if "fabrication" in item.get("risk", ""):
                    risks.append({"stage": "job_alignment", "item": item["item"], "risk": item["risk"], "action": item["action"]})
        if self.llm_enhancements:
            for suggestion in self.llm_enhancements.get("advisory_suggestions", []):
                risks.extend(suggestion.get("risk_flags", []))
        return risks


if __name__ == "__main__":
    # Simple smoke test
    orchestrator = ResumeOrchestrator()
    resume_profile = {"skills": {"technical": ["python", "sql"], "security": ["firewall"]}}
    resume_bullets = {"experience": ["Worked on network security projects", "Used Python for automation"]}
    interview_feedback = {"questions": ["Explain TCP/IP"], "answers": ["TCP is reliable"], "scores": [0.6]}
    job_description = "Looking for a cybersecurity analyst with Python and firewall experience."
    result = orchestrator.run_full_pipeline(
        resume_profile=resume_profile,
        resume_bullets=resume_bullets,
        interview_feedback=interview_feedback,
        job_description_text=job_description,
        enable_llm_enhancement=False,
    )
    print("Resume Orchestrator smoke test passed. Session:", result["session_id"])
