# =========================
# cipher_session_manager_with_interview.py
# =========================

import uuid
import random
from datetime import datetime
from typing import List, Dict, Any

from cipher_session_manager import CIPHERSessionManager


class CIPHERSessionManagerWithInterview(CIPHERSessionManager):
    """
    Adaptive, deterministic mock interview engine.
    No LLM dependency. Production-safe.
    """

    PERSONALITY_STYLES = ["witty", "serious", "humorous", "encouraging"]

    MOVIE_QUOTES = [
        "You either die a hero or live long enough to see yourself become the villain.",
        "This is not Mission Difficult, Mr. Hunt... This is Mission Impossible.",
        "I'm your huckleberry. - Tombstone",
        "With great power comes great responsibility.",
        "The cake is a lie. - Portal",
        "Winter is coming. - Game of Thrones"
    ]

    ROLE_DOMAIN_MAP = {
        "cybersecurity": ["Incident Response", "Network Security", "IAM", "Threat Analysis"],
        "network": ["Routing", "Switching", "Firewalls", "Traffic Analysis"],
        "python": ["Python Basics", "Data Structures", "Debugging", "Scripting"],
        "developer": ["Algorithms", "APIs", "Databases", "Version Control"]
    }

    DIFFICULTY_ORDER = ["entry", "intermediate", "senior"]

    QUESTION_BANK = {
        "Incident Response": [
            "How would you handle a suspected ransomware infection?",
            "What steps follow containment during an incident?"
        ],
        "Network Security": [
            "Explain the difference between IDS and IPS.",
            "How would you detect lateral movement?"
        ],
        "IAM": [
            "What is the principle of least privilege?",
            "How do you secure service accounts?"
        ],
        "Python Basics": [
            "Explain the difference between a list and a tuple.",
            "What is a virtual environment?"
        ],
        "Data Structures": [
            "When would you use a dictionary over a list?",
            "Explain stack vs queue."
        ],
        "Routing": [
            "Explain the difference between OSPF and BGP.",
            "What causes routing loops?"
        ]
    }

    def __init__(self):
        super().__init__()
        self.interview_history: List[Dict[str, Any]] = []
        self.dynamic_core_concepts: Dict[str, str] = {}
        self.current_interview: Dict[str, Any] = {}

    # ------------------------------------------------------------------
    # Interview Lifecycle
    # ------------------------------------------------------------------
    def start_mock_interview(
        self,
        candidate_name: str,
        job_role: str,
        experience_level: str = "entry",
        personality_enabled: bool = True
    ) -> Dict[str, Any]:

        self.current_interview = {
            "session_id": str(uuid.uuid4()),
            "candidate": candidate_name,
            "job_role": job_role,
            "experience_level": experience_level.lower(),
            "personality_enabled": personality_enabled,
            "questions": [],
            "responses": [],
            "scores": [],
            "domain_history": {},
            "start_time": datetime.utcnow(),
            "end_time": None
        }

        welcome = self._build_question(
            f"Welcome {candidate_name}, let's begin your {job_role} interview.",
            "general",
            experience_level
        )
        self.current_interview["questions"].append(welcome)
        return self.current_interview

    def end_mock_interview(self) -> Dict[str, Any]:
        self.current_interview["end_time"] = datetime.utcnow()
        summary = self._build_interview_summary(self.current_interview)
        self.interview_history.append(summary)
        self.current_interview = {}
        return summary

    # ------------------------------------------------------------------
    # Adaptive Question Selection
    # ------------------------------------------------------------------
    def ask_next_question(self) -> Dict[str, Any]:
        domain = self._select_domain()
        question_text = random.choice(self.QUESTION_BANK.get(domain, ["Explain this concept."]))
        return self.ask_question(question_text, domain)

    def _select_domain(self) -> str:
        role = self.current_interview["job_role"].lower()
        domains = []

        for key, mapped in self.ROLE_DOMAIN_MAP.items():
            if key in role:
                domains.extend(mapped)

        if not domains:
            domains = list(self.QUESTION_BANK.keys())

        weakest = min(
            domains,
            key=lambda d: self.current_interview["domain_history"].get(d, 0),
            default=random.choice(domains)
        )
        return weakest

    # ------------------------------------------------------------------
    # Question Handling
    # ------------------------------------------------------------------
    def ask_question(self, question_text: str, domain: str) -> Dict[str, Any]:
        text = question_text

        if self.current_interview.get("personality_enabled"):
            style = random.choice(self.PERSONALITY_STYLES)
            if style == "witty":
                text = f"Alright, genius: {text}"
            elif style == "humorous":
                text = f"Brace yourself: {text}"
            elif style == "serious":
                text = f"Focus carefully: {text}"
            elif style == "encouraging":
                text = f"You’ve got this: {text}"

            text += f" (Hint: {random.choice(self.MOVIE_QUOTES)})"

        question = self._build_question(
            text,
            domain,
            self.current_interview["experience_level"]
        )

        self.current_interview["questions"].append(question)
        return question

    def _build_question(self, text: str, domain: str, difficulty: str) -> Dict[str, Any]:
        return {
            "question_id": str(uuid.uuid4()),
            "text": text,
            "domain": domain,
            "difficulty": difficulty
        }

    # ------------------------------------------------------------------
    # Scoring & Adaptation
    # ------------------------------------------------------------------
    def record_answer(self, question_id: str, answer: str):
        score_entry = self._score_answer(answer)

        self.current_interview["responses"].append({
            "question_id": question_id,
            "answer": answer,
            "timestamp": datetime.utcnow()
        })

        score_entry["question_id"] = question_id
        self.current_interview["scores"].append(score_entry)

        domain = next(
            (q["domain"] for q in self.current_interview["questions"] if q["question_id"] == question_id),
            "general"
        )

        self.current_interview["domain_history"][domain] = (
            self.current_interview["domain_history"].get(domain, 0) + score_entry["score"]
        )

        self._adjust_difficulty(score_entry["score"])

    def _adjust_difficulty(self, score: int):
        idx = self.DIFFICULTY_ORDER.index(self.current_interview["experience_level"])
        if score >= 4 and idx < len(self.DIFFICULTY_ORDER) - 1:
            self.current_interview["experience_level"] = self.DIFFICULTY_ORDER[idx + 1]
        elif score <= 2 and idx > 0:
            self.current_interview["experience_level"] = self.DIFFICULTY_ORDER[idx - 1]

    def _score_answer(self, answer: str) -> Dict[str, Any]:
        if not answer or not answer.strip():
            return {"score": 0, "feedback": "No answer provided."}

        wc = len(answer.split())
        if wc < 5:
            return {"score": 2, "feedback": "Too brief."}
        if wc < 15:
            return {"score": 3, "feedback": "Adequate but shallow."}
        if wc < 30:
            return {"score": 4, "feedback": "Strong answer."}
        return {"score": 5, "feedback": "Excellent depth and clarity."}

    # ------------------------------------------------------------------
    # Dynamic Concepts
    # ------------------------------------------------------------------
    def add_dynamic_concept(self, concept: str, description: str):
        self.dynamic_core_concepts[concept] = description

    def get_all_core_concepts(self) -> List[str]:
        combined = set(self.dynamic_core_concepts)
        combined.update(self.tech_engine.get_all_core_concepts())
        combined.update(self.cyber_engine.get_all_core_concepts())
        return sorted(combined)

    # ------------------------------------------------------------------
    # Summary
    # ------------------------------------------------------------------
    def _build_interview_summary(self, interview: Dict[str, Any]) -> Dict[str, Any]:
        total = sum(s["score"] for s in interview["scores"])
        max_score = len(interview["scores"]) * 5 if interview["scores"] else 0
        pct = (total / max_score) * 100 if max_score else 0

        readiness = (
            "hire" if pct >= 80 else
            "borderline" if pct >= 60 else
            "no_hire"
        )

        return {
            "candidate": interview["candidate"],
            "job_role": interview["job_role"],
            "percentage": round(pct, 2),
            "readiness": readiness,
            "scores": interview["scores"],
            "domain_history": interview["domain_history"],
            "session_id": interview["session_id"],
            "end_time": interview["end_time"]
        }
