# tool_provider.py

from abc import ABC, abstractmethod
from typing import Dict, Any


class ToolProvider(ABC):
    """
    Abstract MCP-compatible tool interface.
    """

    @abstractmethod
    def grade_answer(self, question: str, answer: str) -> Dict[str, Any]:
        pass

    @abstractmethod
    def extract_skills(self, transcript: str) -> Dict[str, Any]:
        pass


class LocalToolProvider(ToolProvider):
    """
    Default provider.
    No network. Deterministic. Safe.
    """

    def grade_answer(self, question: str, answer: str) -> Dict[str, Any]:
        word_count = len(answer.split())
        score = min(word_count // 12, 10)

        return {
            "score": score,
            "confidence": "high" if score >= 7 else "medium" if score >= 4 else "low",
            "notes": "Local heuristic grading"
        }

    def extract_skills(self, transcript: str) -> Dict[str, Any]:
        keywords = [
            "python", "network", "security", "ai", "machine learning",
            "cloud", "linux", "windows", "active directory"
        ]
        detected = [k for k in keywords if k in transcript.lower()]

        return {
            "skills_detected": detected,
            "method": "local_keyword_scan"
        }

