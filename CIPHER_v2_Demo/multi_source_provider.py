# =========================
# multi_source_provider.py
# =========================

import random
from abc import ABC, abstractmethod

# -------------------------
# Base Provider Interface
# -------------------------
class AIProvider(ABC):
    name = "BaseAIProvider"
    free_tier = True  # Default to free/open-source

    @abstractmethod
    def query(self, prompt: str, domain: str = None) -> dict:
        """
        Returns a dictionary:
        {
            'response': str,
            'confidence': float (0.0 to 1.0),
            'source': self.name
        }
        """
        pass

# -------------------------
# Free/Open-source Providers
# -------------------------
class OpenAIChatGPT(AIProvider):
    name = "OpenAI GPT"
    free_tier = True  # Using free API limits or sandbox

    def query(self, prompt: str, domain: str = None):
        # Stub: replace with actual API call if desired
        return {
            "response": f"[GPT] Answering '{prompt[:50]}...' (stub)",
            "confidence": 0.9,
            "source": self.name
        }

class ClaudeLite(AIProvider):
    name = "Claude Lite"
    free_tier = True

    def query(self, prompt: str, domain: str = None):
        return {
            "response": f"[Claude Lite] Answering '{prompt[:50]}...' (stub)",
            "confidence": 0.85,
            "source": self.name
        }

class LlamaLocal(AIProvider):
    name = "LLaMA Local"
    free_tier = True

    def query(self, prompt: str, domain: str = None):
        return {
            "response": f"[LLaMA Local] Answering '{prompt[:50]}...' (stub)",
            "confidence": 0.8,
            "source": self.name
        }

# -------------------------
# Optional Paid Providers
# -------------------------
class GeminiCloud(AIProvider):
    name = "Gemini"
    free_tier = False

    def query(self, prompt: str, domain: str = None):
        return {
            "response": f"[Gemini Cloud] Answering '{prompt[:50]}...' (stub)",
            "confidence": 0.95,
            "source": self.name
        }

# -------------------------
# Multi-source Manager
# -------------------------
class MultiSourceManager:
    def __init__(self, use_free_only: bool = True):
        self.providers = [
            OpenAIChatGPT(),
            ClaudeLite(),
            LlamaLocal(),
            GeminiCloud()
        ]
        self.use_free_only = use_free_only

    def query_all(self, prompt: str, domain: str = None) -> dict:
        """
        Queries all allowed providers and returns merged results with confidence scoring.
        """
        results = []
        for provider in self.providers:
            if self.use_free_only and not provider.free_tier:
                continue
            try:
                res = provider.query(prompt, domain)
                results.append(res)
            except Exception as e:
                results.append({
                    "response": f"[{provider.name} Error] {str(e)}",
                    "confidence": 0.0,
                    "source": provider.name
                })

        # Simple merge: choose the highest-confidence response
        if not results:
            return {"response": "No available providers.", "confidence": 0.0, "source": None}

        best = max(results, key=lambda x: x["confidence"])
        return best

    def query_multiple(self, prompt: str, domain: str = None) -> list:
        """
        Returns all responses for logging or aggregation.
        """
        responses = []
        for provider in self.providers:
            if self.use_free_only and not provider.free_tier:
                continue
            try:
                responses.append(provider.query(prompt, domain))
            except Exception:
                responses.append({
                    "response": "Error",
                    "confidence": 0.0,
                    "source": provider.name
                })
        return responses

# -------------------------
# Example usage
# -------------------------
if __name__ == "__main__":
    msm = MultiSourceManager(use_free_only=True)
    prompt = "Explain the difference between a VLAN and a subnet."
    best_answer = msm.query_all(prompt, domain="Networking")
    print("Best Answer:", best_answer)
    print("All Responses:", msm.query_multiple(prompt, domain="Networking"))
