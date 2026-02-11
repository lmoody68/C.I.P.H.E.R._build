"""
Concept Teacher - Teaches IT concepts at beginner, intermediate, and expert levels.

Provides structured explanations with analogies, examples, key terms,
and pathways to deeper exploration across all IT domains.
"""

import asyncio
from dataclasses import dataclass, field
from typing import List, Optional

from server.orchestration.multi_llm_professor import MultiLLMProfessor


# ---------------------------------------------------------------------------
# Data classes
# ---------------------------------------------------------------------------
@dataclass
class ConceptExplanation:
    """Structured explanation returned by ConceptTeacher.teach()."""

    concept: str
    level: str
    explanation: str
    analogies: List[str] = field(default_factory=list)
    examples: List[str] = field(default_factory=list)
    key_terms: List[str] = field(default_factory=list)
    deeper_topics: List[str] = field(default_factory=list)


# ---------------------------------------------------------------------------
# Level-specific prompt templates
# ---------------------------------------------------------------------------
_LEVEL_PROMPTS: dict[str, str] = {
    "beginner": (
        "Explain the concept '{concept}' in the domain of {domain} as if you are "
        "teaching a complete beginner (ELI5 style). Use simple language, everyday "
        "analogies, and avoid jargon. If you must use a technical term, immediately "
        "define it in plain English."
    ),
    "intermediate": (
        "Explain the concept '{concept}' in the domain of {domain} at an "
        "intermediate technical level. Include relevant protocols, standards, or "
        "tools. Provide practical examples a junior IT professional would encounter."
    ),
    "expert": (
        "Provide an expert-level deep dive into '{concept}' in the domain of "
        "{domain}. Reference RFCs, specifications, or academic foundations where "
        "applicable. Discuss edge cases, performance considerations, and how this "
        "concept interacts with adjacent systems."
    ),
}

# ---------------------------------------------------------------------------
# Pre-built analogy banks per domain (used as seed / fallback)
# ---------------------------------------------------------------------------
_ANALOGY_SEEDS: dict[str, dict[str, List[str]]] = {
    "networking": {
        "tcp": [
            "TCP is like a phone call - you establish a connection, confirm the other person hears you, then talk.",
            "TCP is like sending certified mail - you get confirmation that each piece was delivered.",
        ],
        "udp": [
            "UDP is like shouting into a crowd - you send the message but don't wait for confirmation.",
            "UDP is like a radio broadcast - the signal goes out whether anyone is listening or not.",
        ],
        "dns": [
            "DNS is the phone book of the internet - it translates human-friendly names into numeric addresses.",
            "DNS is like asking for directions - you query a series of helpers until someone knows the exact address.",
        ],
        "subnet": [
            "Subnetting is like dividing a large office into departments - each department has its own space but shares the building address.",
        ],
    },
    "cybersecurity": {
        "encryption": [
            "Encryption is like putting a letter in a locked box - only the person with the key can read it.",
            "Encryption turns your message into a secret code that only the intended recipient can decode.",
        ],
        "firewall": [
            "A firewall is like a security guard at a building entrance - it checks every visitor against a list of rules.",
        ],
        "zero trust": [
            "Zero Trust is like an airport - even after you pass the front door, you need your boarding pass checked at every gate.",
        ],
    },
    "cloud_computing": {
        "iaas": [
            "IaaS is like renting an empty apartment - you get the walls and plumbing but furnish it yourself.",
        ],
        "paas": [
            "PaaS is like renting a furnished apartment - the infrastructure is managed, you just move in your stuff.",
        ],
        "saas": [
            "SaaS is like staying at a hotel - everything is managed for you, just use the service.",
        ],
    },
    "databases": {
        "normalization": [
            "Normalization is like organizing a messy closet - you separate items into labeled bins so nothing is duplicated.",
        ],
        "index": [
            "A database index is like a textbook index - instead of reading every page, you jump straight to the right one.",
        ],
    },
}

# ---------------------------------------------------------------------------
# Domain key-term banks
# ---------------------------------------------------------------------------
_KEY_TERMS: dict[str, List[str]] = {
    "networking": ["Packet", "Latency", "Throughput", "Protocol", "Gateway", "Subnet Mask", "MAC Address", "Port"],
    "cybersecurity": ["CIA Triad", "Threat Vector", "Vulnerability", "Exploit", "Patch", "Hash", "Token", "MFA"],
    "help_desk": ["SLA", "Escalation", "RMA", "Knowledge Base", "First Call Resolution", "Ticket Priority"],
    "data_analytics": ["ETL", "KPI", "Aggregation", "Correlation", "Outlier", "Schema", "Data Lake"],
    "ai_ml": ["Epoch", "Loss Function", "Gradient Descent", "Overfitting", "Precision", "Recall", "F1 Score"],
    "cloud_computing": ["Region", "Availability Zone", "Auto-scaling", "CDN", "Object Storage", "IAM"],
    "system_administration": ["Daemon", "Service", "Cron Job", "Registry", "Group Policy", "RAID", "Inode"],
    "devops": ["Pipeline", "Artifact", "Container Image", "Helm Chart", "Rollback", "Canary Deploy"],
    "programming": ["Variable", "Function", "Class", "API", "Recursion", "Pointer", "Garbage Collection"],
    "databases": ["Primary Key", "Foreign Key", "Index", "Transaction", "ACID", "ORM", "Join"],
}

# ---------------------------------------------------------------------------
# Deeper-topics suggestions per domain
# ---------------------------------------------------------------------------
_DEEPER_TOPICS: dict[str, List[str]] = {
    "networking": ["BGP Route Selection", "MPLS Label Switching", "SDN Architecture", "QoS Mechanisms"],
    "cybersecurity": ["MITRE ATT&CK Framework", "Threat Modeling", "Zero-Day Lifecycle", "SOC Playbooks"],
    "help_desk": ["ITIL v4 Practices", "Root Cause Analysis", "Service Catalog Design", "SLA Negotiation"],
    "data_analytics": ["Star Schema Design", "Time-Series Analysis", "A/B Testing Statistics", "Data Mesh"],
    "ai_ml": ["Attention Mechanisms", "Diffusion Models", "RLHF", "Model Quantization"],
    "cloud_computing": ["Multi-Region Architecture", "FinOps", "Service Mesh", "Cloud-Native Security"],
    "system_administration": ["Kernel Tuning", "SELinux Policies", "AD Federation", "Disaster Recovery"],
    "devops": ["GitOps Workflows", "Progressive Delivery", "Chaos Engineering", "Platform Engineering"],
    "programming": ["Compiler Design", "Concurrency Patterns", "Memory Management", "Type Theory"],
    "databases": ["MVCC", "Consensus Algorithms", "LSM Trees", "Query Plan Optimization"],
}


# ---------------------------------------------------------------------------
# ConceptTeacher
# ---------------------------------------------------------------------------
class ConceptTeacher:
    """Teaches IT concepts at multiple proficiency levels."""

    def __init__(self, professor: MultiLLMProfessor) -> None:
        self.professor = professor

    # ------------------------------------------------------------------
    # Primary method
    # ------------------------------------------------------------------
    async def teach(
        self,
        concept: str,
        domain: str,
        level: str = "intermediate",
    ) -> ConceptExplanation:
        """
        Generate a structured explanation of *concept* in *domain* at *level*.

        Runs LLM explanation, analogy generation, and example generation
        concurrently for speed.
        """
        level = level if level in _LEVEL_PROMPTS else "intermediate"

        explanation_task = self._get_explanation(concept, domain, level)
        analogies_task = self.get_analogies(concept, domain)
        examples_task = self.get_examples(concept, domain)

        explanation, analogies, examples = await asyncio.gather(
            explanation_task, analogies_task, examples_task,
        )

        key_terms = self._pick_key_terms(concept, domain)
        deeper = self._pick_deeper_topics(domain)

        return ConceptExplanation(
            concept=concept,
            level=level,
            explanation=explanation,
            analogies=analogies,
            examples=examples,
            key_terms=key_terms,
            deeper_topics=deeper,
        )

    # ------------------------------------------------------------------
    # Analogy generation
    # ------------------------------------------------------------------
    async def get_analogies(
        self, concept: str, domain: str = "general",
    ) -> List[str]:
        """Return a list of real-world analogies for *concept*."""
        # Check seed bank first
        domain_seeds = _ANALOGY_SEEDS.get(domain, {})
        seed_matches = domain_seeds.get(concept.lower(), [])
        if seed_matches:
            return seed_matches

        # Fall back to LLM generation
        prompt = (
            f"Generate 3 simple, real-world analogies to explain the IT concept "
            f"'{concept}' (domain: {domain}). Return each analogy on its own line. "
            f"Do not include numbering or bullet points."
        )
        try:
            result = await self.professor.query(prompt=prompt)
            raw = result.get("answer", "")
            analogies = [line.strip() for line in raw.splitlines() if line.strip()]
            return analogies[:3]
        except Exception:
            return [f"{concept} can be compared to a common everyday process."]

    # ------------------------------------------------------------------
    # Example generation
    # ------------------------------------------------------------------
    async def get_examples(
        self, concept: str, domain: str = "general",
    ) -> List[str]:
        """Return practical, hands-on examples for *concept* in *domain*."""
        prompt = (
            f"Give 3 concise, practical examples of '{concept}' that an IT "
            f"professional working in {domain} might encounter on the job. "
            f"Return each example on its own line."
        )
        try:
            result = await self.professor.query(prompt=prompt)
            raw = result.get("answer", "")
            examples = [line.strip() for line in raw.splitlines() if line.strip()]
            return examples[:3]
        except Exception:
            return [f"Example: applying {concept} in a typical {domain} environment."]

    # ------------------------------------------------------------------
    # Internal helpers
    # ------------------------------------------------------------------
    async def _get_explanation(
        self, concept: str, domain: str, level: str,
    ) -> str:
        """Query the LLM professor for a level-appropriate explanation."""
        template = _LEVEL_PROMPTS[level]
        prompt = template.format(concept=concept, domain=domain)

        try:
            result = await self.professor.query(
                prompt=prompt,
                system_prompt=(
                    "You are a patient, expert IT instructor. Tailor your "
                    "explanation precisely to the requested proficiency level."
                ),
            )
            return result.get("answer", f"Explanation for {concept} at {level} level.")
        except Exception:
            return (
                f"{concept} is a key topic in {domain}. Please try again for a "
                f"detailed {level}-level explanation."
            )

    @staticmethod
    def _pick_key_terms(concept: str, domain: str) -> List[str]:
        """Select relevant key terms for the domain, always including the concept itself."""
        terms = _KEY_TERMS.get(domain, [])
        # Ensure the concept itself is present
        result = [concept] if concept not in terms else []
        result.extend(terms[:7])
        return result

    @staticmethod
    def _pick_deeper_topics(domain: str) -> List[str]:
        """Return deeper topics the learner can explore next."""
        return _DEEPER_TOPICS.get(domain, ["Advanced concepts in this domain"])[:4]
