# =========================
# interview_engine.py
# =========================
"""
InterviewEngine: deterministic mock interview generator/recorder.
This version is self-contained (no LLM dependency) and matches
interfaces used throughout the C.I.P.H.E.R. demo and tests.
"""
from typing import List, Dict
import uuid
import random

# Minimal domain question bank
QUESTION_BANK = {
    "General IT": [
        "Explain what a subnet mask is and why it's important.",
        "How do you troubleshoot a machine that cannot reach the internet?",
        "Describe the difference between RAM and storage.",
    ],
    "Networking": [
        "Walk me through the OSI model at a high level.",
        "What is the difference between TCP and UDP?",
        "How does NAT work on a home router?",
    ],
    "Cybersecurity": [
        "What is the principle of least privilege?",
        "How would you respond to a suspected phishing incident?",
        "Explain the difference between symmetric and asymmetric encryption.",
    ],
    "Software Development": [
        "What is the purpose of version control?",
        "Describe unit testing vs integration testing.",
        "How do you debug a failing API call?",
    ],
}

# Simple hint bank
HINTS = {
    "subnet": "Think about dividing a network into smaller segments using masks.",
    "tcp": "One protocol is connection-oriented, the other is best-effort.",
    "encryption": "Keys, algorithms, confidentiality—mention these.",
}


class InterviewEngine:
    def __init__(self, resume_text: str = "", job_title: str = "", job_description: str = ""):
        self.resume_text = resume_text
        self.job_title = job_title
        self.job_description = job_description
        self.domains: List[str] = ["General IT"]
        self.questions: List[str] = []
        self.answers: Dict[str, str] = {}
        self.session_id = str(uuid.uuid4())

    def select_domains(self, domains: List[str]):
        self.domains = domains or ["General IT"]

    def generate_questions(self, questions_per_domain: int = 2):
        self.questions = []
        for domain in self.domains:
            bank = QUESTION_BANK.get(domain, QUESTION_BANK["General IT"])
            picked = random.sample(bank, k=min(questions_per_domain, len(bank)))
            self.questions.extend(picked)
        # Cap total questions to 10
        self.questions = self.questions[:10]
        return self.questions

    def get_hint(self, question: str) -> str:
        q_lower = question.lower()
        for key, hint in HINTS.items():
            if key in q_lower:
                return hint
        return "Consider outlining fundamentals, then give an example."

    def record_answer(self, question: str, answer: str):
        self.answers[question] = answer

    def get_session_data(self) -> Dict:
        return {
            "session_id": self.session_id,
            "domains": self.domains,
            "questions": self.questions,
            "answers": self.answers,
        }
