# =========================
# cipher_session_manager.py
# =========================

import uuid
from datetime import datetime
from typing import List, Dict, Any

from technical_resolution_engine import TechnicalResolutionEngine
from cybersecurity_resolution_engine import CybersecurityResolutionEngine
from resolution_engine import ResolutionRequest, ResolutionResult

class CIPHERSessionManager:
    """
    Unified session manager for C.I.P.H.E.R.

    Responsibilities:
    - Route technical or cybersecurity issues to the appropriate engine
    - Maintain session history and persistent learning
    - Aggregate dynamic core concepts
    - Integrate AI advisory suggestions
    """

    def __init__(self):
        self.session_id = str(uuid.uuid4())
        self.start_time = datetime.utcnow()

        # Instantiate engines
        self.tech_engine = TechnicalResolutionEngine()
        self.cyber_engine = CybersecurityResolutionEngine()

        # Session-level history and learning aggregation
        self.session_history: List[Dict[str, Any]] = []
        self.session_learning: List[Dict[str, Any]] = []

    # -------------------------
    # Main Entry: Analyze Issue
    # -------------------------
    def analyze_issue(
        self,
        raw_question: str,
        category: str = "technical",  # "technical" or "cybersecurity"
        environment_context: dict = None,
        evidence: list = None,
        urgency_level: str = "medium",
        risk_tolerance: str = "medium"
    ) -> ResolutionResult:
        """
        Routes the request to the correct resolution engine based on category.
        Captures session-level learning and history.
        """

        if category.lower() == "cybersecurity":
            result = self.cyber_engine.analyze_issue(
                raw_question=raw_question,
                environment_context=environment_context,
                evidence=evidence,
                urgency_level=urgency_level,
                risk_tolerance=risk_tolerance
            )
            domains = getattr(self.cyber_engine, "dynamic_concepts", {})
        else:
            result = self.tech_engine.analyze_issue(
                raw_question=raw_question,
                environment_context=environment_context,
                evidence=evidence,
                urgency_level=urgency_level,
                risk_tolerance=risk_tolerance
            )
            domains = getattr(self.tech_engine, "dynamic_concepts", {})

        # Persist session-level history
        session_record = {
            "timestamp": datetime.utcnow(),
            "category": category.lower(),
            "raw_question": raw_question,
            "result_summary": result.summary,
            "domains": list(domains.keys()),
            "recommended_path_id": result.recommended_path_id
        }
        self.session_history.append(session_record)

        # Aggregate learning
        learning_record = {
            "timestamp": datetime.utcnow(),
            "category": category.lower(),
            "raw_question": raw_question,
            "recommended_path_id": result.recommended_path_id,
            "domains": list(domains.keys()),
            "summary": result.summary
        }
        self.session_learning.append(learning_record)

        return result

    # -------------------------
    # Outcome Feedback Hook
    # -------------------------
    def record_outcome_feedback(
        self,
        recommended_path_id: str,
        outcome: str,
        notes: str = ""
    ):
        """
        Records feedback for reinforcement learning.
        """
        for record in self.session_learning:
            if record.get("recommended_path_id") == recommended_path_id:
                record["outcome"] = outcome
                record["notes"] = notes
                record["feedback_timestamp"] = datetime.utcnow()

        # Also update engine-level learning
        self.tech_engine.record_outcome_feedback(recommended_path_id, outcome, notes)
        self.cyber_engine.record_outcome_feedback(recommended_path_id, outcome, notes)

    # -------------------------
    # Aggregate Core Concepts
    # -------------------------
    def get_all_core_concepts(self) -> List[str]:
        """
        Returns a combined list of all dynamic and predefined domains
        from both engines.
        """
        tech_domains = list(self.tech_engine.core_concepts.keys()) + list(self.tech_engine.dynamic_concepts.keys())
        cyber_domains = list(self.cyber_engine.core_concepts.keys()) + list(self.cyber_engine.dynamic_concepts.keys())
        combined = list(set(tech_domains + cyber_domains))
        return combined

    # -------------------------
    # Advisory Suggestions (Aggregated)
    # -------------------------
    def suggest_alternatives(self, raw_question: str, category: str = "technical") -> List[str]:
        """
        Returns advisory suggestions from the appropriate engine.
        """
        if category.lower() == "cybersecurity":
            return self.cyber_engine.suggest_alternatives(
                ResolutionRequest(
                    issue_id=str(uuid.uuid4()),
                    issue_type="cybersecurity",
                    raw_description=raw_question
                )
            )
        else:
            return self.tech_engine.suggest_alternatives(
                ResolutionRequest(
                    issue_id=str(uuid.uuid4()),
                    issue_type="technical",
                    raw_description=raw_question
                )
            )

    # -------------------------
    # Session Metadata
    # -------------------------
    def get_session_summary(self) -> Dict[str, Any]:
        """
        Returns high-level summary of the session.
        """
        return {
            "session_id": self.session_id,
            "start_time": self.start_time,
            "history_count": len(self.session_history),
            "learning_count": len(self.session_learning),
            "all_core_concepts": self.get_all_core_concepts()
        }
