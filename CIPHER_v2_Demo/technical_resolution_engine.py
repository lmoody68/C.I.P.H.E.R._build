# =========================
# technical_resolution_engine.py
# =========================

import uuid
from abc import ABC, abstractmethod
from datetime import datetime, timezone
from typing import List, Dict, Any

# Import the abstract base ResolutionEngine
from resolution_engine import ResolutionEngine, ResolutionRequest, ResolutionResult
from ai_integration import MultiSourceManager  # stub for multi-LLM API manager

# -------------------------
# Predefined core concepts (dynamic expansion supported)
# -------------------------
CORE_CONCEPTS = {
    "Help Desk": ["ticketing", "user support", "password reset"],
    "Hardware": ["CPU", "RAM", "SSD", "motherboard", "peripherals"],
    "Software": ["OS", "application", "patch", "installation"],
    "Networking": ["LAN", "WAN", "IP", "router", "switch"],
    "Cybersecurity": ["firewall", "antivirus", "vulnerability", "threat"],
    "Data Analysis": ["excel", "pandas", "statistics", "dataframe"],
    "Machine Learning": ["model", "training", "prediction", "AI"],
    "Scripting": ["python", "bash", "powershell", "automation"]
}


class TechnicalResolutionEngine(ResolutionEngine):
    """
    Core interface for resolving ANY technical issue: hardware, software,
    network, or cybersecurity advisory.

    Features:
    - Analyze issues deterministically
    - Provide explainable resolution paths
    - Learn incrementally from prior resolutions (local-first)
    - Dynamic, AI-assisted domain mapping (cloud-ready)
    """

    def __init__(self):
        super().__init__()
        self.session_id = str(uuid.uuid4())

        # In-memory history (authoritative per-session record)
        self.history: List[Dict[str, Any]] = []

        # Learning memory (local-first, cloud-ready later)
        self.learned_patterns: List[Dict[str, Any]] = []

        # Core concept tracking
        self.core_concepts = CORE_CONCEPTS.copy()
        self.dynamic_concepts: Dict[str, Dict[str, Any]] = {}
        self.ai_provider = MultiSourceManager(use_free_only=True)

    # -------------------------
    # Dynamic Core Concept Mapping
    # -------------------------
    def map_core_concepts(self, text: str) -> List[str]:
        """
        Maps input text to relevant technical core concepts.
        Dynamically expands domains using AI suggestions.
        """
        text_lower = text.lower()
        matched = []

        # Match predefined core concepts
        for concept, keywords in self.core_concepts.items():
            if any(kw.lower() in text_lower for kw in keywords):
                matched.append(concept)

        # AI-assisted dynamic detection
        ai_suggested_domains = self.ai_provider.suggest_domains(text)
        for domain in ai_suggested_domains:
            if domain not in self.core_concepts and domain not in self.dynamic_concepts:
                self.dynamic_concepts[domain] = {"keywords": []}  # placeholder for learned keywords
            if domain not in matched:
                matched.append(domain)

        # Include dynamic concepts that match keywords
        for concept, details in self.dynamic_concepts.items():
            for kw in details.get("keywords", []):
                if kw.lower() in text_lower and concept not in matched:
                    matched.append(concept)

        return matched or ["General IT"]

    # -------------------------
    # Unified Interface Methods
    # -------------------------
    def analyze_issue(
        self,
        raw_question: str,
        environment_context: dict = None,
        evidence: list = None,
        urgency_level: str = "medium",
        risk_tolerance: str = "medium"
    ) -> ResolutionResult:
        """
        Main entry point for technical question resolution.

        Workflow:
        1. Normalize and structure request
        2. Perform root cause analysis
        3. Generate resolution paths
        4. Map core concepts dynamically
        5. Explain decision
        6. Capture learning signals
        """

        request = ResolutionRequest(
            issue_id=str(uuid.uuid4()),
            issue_type="technical",
            raw_description=raw_question,
            environment_context=environment_context or {},
            evidence=evidence or [],
            urgency_level=urgency_level,
            risk_tolerance=risk_tolerance,
            compliance_constraints=[]
        )

        # Map relevant technical domains dynamically
        request.domains = self.map_core_concepts(raw_question)

        # Core reasoning stages
        root_cause = self.determine_root_cause(request)
        resolution_paths = self.generate_resolution_paths(request, root_cause)
        justification = self.explain_decision(request, root_cause, resolution_paths)

        result = ResolutionResult(
            summary="Technical analysis complete (stub).",
            root_cause_analysis=root_cause,
            resolution_paths=resolution_paths,
            recommended_path_id=(
                resolution_paths[0]["path_id"] if resolution_paths else None
            ),
            justification=justification,
            prevention_analysis={
                "future_risks": ["Monitor logs for recurring issues"],
                "mitigation_steps": ["Implement monitoring scripts"]
            },
            explainability_hooks={
                "user_explanation": "Follow the steps above to resolve the issue.",
                "management_explanation": (
                    "This resolution minimizes downtime and operational risk."
                ),
                "auditor_explanation": (
                    "Resolution steps are documented and traceable."
                )
            },
            ethical_guardrails_triggered=[]
        )

        # Persist session history (local)
        self.history.append({
            "timestamp": datetime.now(timezone.utc),
            "request": request,
            "result": result
        })

        # Learning hook (non-invasive)
        self._capture_learning_signal(request, result)

        return result

    # -------------------------
    # Reasoning Stubs
    # -------------------------
    def determine_root_cause(self, request: ResolutionRequest) -> dict:
        """
        Stub method for performing root cause analysis.

        Future:
        - Heuristic matching
        - Evidence weighting
        - Learned-pattern correlation
        """
        return {
            "primary_cause": "Unknown (stub)",
            "contributing_factors": [],
            "eliminated_hypotheses": []
        }

    def generate_resolution_paths(
        self,
        request: ResolutionRequest,
        root_cause: dict
    ) -> list:
        """
        Stub method to generate one or more resolution paths.
        """
        return [
            {
                "path_id": "path_1",
                "description": "Recommended resolution path (stub).",
                "steps": [
                    "Step 1: Analyze logs",
                    "Step 2: Check configuration",
                    "Step 3: Apply fix"
                ],
                "required_privileges": ["admin"],
                "estimated_risk": "low",
                "rollback_plan": ["Undo changes if system fails"]
            }
        ]

    def explain_decision(
        self,
        request: ResolutionRequest,
        root_cause: dict,
        resolution_paths: list
    ) -> dict:
        """
        Stub method to explain the reasoning for the chosen resolution path.
        """
        return {
            "technical_reasoning": "Stub reasoning based on best practices",
            "business_impact": "Minimize downtime",
            "risk_tradeoffs": "Low risk, low complexity"
        }

    # -------------------------
    # Learning & Improvement
    # -------------------------
    def _capture_learning_signal(
        self,
        request: ResolutionRequest,
        result: ResolutionResult
    ):
        """
        Captures a lightweight learning signal for future improvement.

        This does NOT override logic.
        It records:
        - Issue description
        - Chosen resolution path
        - Timestamp
        """

        learning_record = {
            "timestamp": datetime.now(timezone.utc),
            "issue_type": request.issue_type,
            "raw_description": request.raw_description,
            "recommended_path_id": result.recommended_path_id,
            "summary": result.summary,
            "domains": getattr(request, "domains", [])
        }

        self.learned_patterns.append(learning_record)

    def record_outcome_feedback(
        self,
        session_id: str,
        outcome: str,
        notes: str = ""
    ):
        """
        Optional feedback hook for future reinforcement learning.

        Example outcomes:
        - success
        - partial_success
        - failure
        """

        for record in self.learned_patterns:
            if record.get("recommended_path_id") == session_id:
                record["outcome"] = outcome
                record["notes"] = notes
                record["feedback_timestamp"] = datetime.now(timezone.utc)

    # -------------------------
    # Advisory (LLM / MCP)
    # -------------------------
    def suggest_alternatives(self, request: ResolutionRequest):
        """
        Advisory suggestions from LLM/MCP (stub).

        - Non-authoritative
        - Never overrides deterministic engine output
        """
        return [
            "Alternative Step 1 (advisory stub)",
            "Alternative Step 2 (advisory stub)"
        ]
