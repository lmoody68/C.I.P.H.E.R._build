# =========================
# resolution_engine.py
# =========================

import uuid
from abc import ABC, abstractmethod
from datetime import datetime
from typing import List, Dict, Any
from dataclasses import dataclass, field

# -------------------------
# Core Data Structures
# -------------------------
@dataclass
class ResolutionRequest:
    issue_id: str
    issue_type: str
    raw_description: str
    environment_context: Dict[str, Any] = field(default_factory=dict)
    evidence: List[Any] = field(default_factory=list)
    urgency_level: str = "medium"
    risk_tolerance: str = "medium"
    compliance_constraints: List[str] = field(default_factory=list)

@dataclass
class ResolutionResult:
    summary: str
    root_cause_analysis: Dict[str, Any] = field(default_factory=dict)
    resolution_paths: List[Dict[str, Any]] = field(default_factory=list)
    recommended_path_id: str = None
    justification: Dict[str, Any] = field(default_factory=dict)
    prevention_analysis: Dict[str, Any] = field(default_factory=dict)
    explainability_hooks: Dict[str, Any] = field(default_factory=dict)
    ethical_guardrails_triggered: List[str] = field(default_factory=list)

# -------------------------
# Abstract Base Engine
# -------------------------
class ResolutionEngine(ABC):
    """
    Base interface for all resolution engines.
    Ensures:
    - Unified analyze_issue method
    - Session-level tracking
    - Persistent learning hooks
    """

    def __init__(self):
        self.session_id = str(uuid.uuid4())
        self.history: List[Dict[str, Any]] = []
        self.learned_patterns: List[Dict[str, Any]] = []

        # Core concepts and dynamic extensions
        self.core_concepts: Dict[str, str] = {}  # e.g., {"Networking": "networking fundamentals"}
        self.dynamic_concepts: Dict[str, str] = {}  # new domains discovered at runtime

    @abstractmethod
    def analyze_issue(
        self,
        raw_question: str,
        environment_context: Dict[str, Any] = None,
        evidence: List[Any] = None,
        urgency_level: str = "medium",
        risk_tolerance: str = "medium"
    ) -> ResolutionResult:
        """
        Main entry point for issue resolution.
        Must be implemented by all subclasses.
        """
        pass

    # -------------------------
    # Learning / Improvement
    # -------------------------
    def _capture_learning_signal(
        self,
        request: ResolutionRequest,
        result: ResolutionResult
    ):
        """
        Lightweight learning record for incremental improvement.
        Does NOT override decision logic.
        """
        learning_record = {
            "timestamp": datetime.utcnow(),
            "issue_type": request.issue_type,
            "raw_description": request.raw_description,
            "recommended_path_id": result.recommended_path_id,
            "summary": result.summary
        }
        self.learned_patterns.append(learning_record)

    def record_outcome_feedback(
        self,
        recommended_path_id: str,
        outcome: str,
        notes: str = ""
    ):
        """
        Optional feedback for future reinforcement learning.
        Example outcomes: success, partial_success, failure
        """
        for record in self.learned_patterns:
            if record.get("recommended_path_id") == recommended_path_id:
                record["outcome"] = outcome
                record["notes"] = notes
                record["feedback_timestamp"] = datetime.utcnow()

    # -------------------------
    # Dynamic Core Concepts
    # -------------------------
    def add_dynamic_concept(self, concept_name: str, description: str = ""):
        """
        Adds a new concept/domain at runtime.
        """
        self.dynamic_concepts[concept_name] = description

    def get_all_core_concepts(self) -> List[str]:
        """
        Returns a combined list of core and dynamic concepts.
        """
        return list(set(list(self.core_concepts.keys()) + list(self.dynamic_concepts.keys())))
