from fastmcp import Server
import sys
import os

# Add project directory to path
sys.path.insert(0, os.path.dirname(__file__))

from grading_engine import GradingEngine
from technical_resolution_engine import TechnicalResolutionEngine
from cybersecurity_resolution_engine import CybersecurityResolutionEngine

server = Server("cipher")

# Initialize engines
grading_engine = GradingEngine()
tech_engine = TechnicalResolutionEngine()
cyber_engine = CybersecurityResolutionEngine()

@server.tool()
def grade_interview_answer(question: str, answer: str, domain: str = "General IT") -> dict:
    """Grade a single interview answer using deterministic grading engine"""
    result = grading_engine.grade_answer(question, answer, domain)
    return {
        "score": result["score"],
        "matched_keywords": result["matched_keywords"],
        "feedback": result["feedback"],
        "completeness": result["completeness"]
    }

@server.tool()
def analyze_technical_issue(question: str, environment_context: dict = None) -> dict:
    """Analyze a technical issue and provide resolution paths"""
    result = tech_engine.analyze_issue(
        raw_question=question,
        environment_context=environment_context or {}
    )
    return {
        "summary": result.summary,
        "root_cause": result.root_cause_analysis,
        "resolution_paths": result.resolution_paths,
        "recommended_path_id": result.recommended_path_id,
        "justification": result.justification
    }

@server.tool()
def analyze_cybersecurity_issue(question: str, environment_context: dict = None) -> dict:
    """Analyze a cybersecurity issue and provide remediation paths"""
    result = cyber_engine.analyze_issue(
        raw_question=question,
        environment_context=environment_context or {}
    )
    return {
        "summary": result.summary,
        "root_cause": result.root_cause_analysis,
        "resolution_paths": result.resolution_paths,
        "recommended_path_id": result.recommended_path_id,
        "justification": result.justification
    }

@server.tool()
def get_domain_keywords(domain: str) -> dict:
    """Get keywords for a specific domain"""
    keywords = grading_engine.domain_keywords.get(domain, {})
    return {"domain": domain, "keywords": keywords}

if __name__ == "__main__":
    server.run()