"""
OJT Orchestrator - The brain of C.I.P.H.E.R. v3.0's On-the-Job Training AI Agent.

Coordinates domain classification, multi-LLM consensus, web enrichment,
and response formatting across all supported IT domains.
"""

import asyncio
import uuid
from dataclasses import dataclass, field
from datetime import datetime
from typing import List, Optional

from server.orchestration.multi_llm_professor import MultiLLMProfessor
from server.integrations.web import WebScraper, SerpSearch, ITDocScraper
from server.integrations.academic import ArxivSearch, SemanticScholarSearch

from .concept_teacher import ConceptTeacher
from .helpdesk_simulator import HelpdeskSimulator
from .scenario_generator import ScenarioGenerator
from .learning_path import LearningPath as LearningPathGenerator
from .knowledge_router import KnowledgeRouter
from .skill_assessor import SkillAssessor


# ---------------------------------------------------------------------------
# Supported IT domains
# ---------------------------------------------------------------------------
IT_DOMAINS = [
    "networking",
    "cybersecurity",
    "help_desk",
    "data_analytics",
    "ai_ml",
    "cloud_computing",
    "system_administration",
    "devops",
    "programming",
    "databases",
]


# ---------------------------------------------------------------------------
# Response dataclass
# ---------------------------------------------------------------------------
@dataclass
class OJTResponse:
    """Unified response object returned by every OJT orchestrator method."""

    answer: str
    sources: List[str] = field(default_factory=list)
    confidence: float = 0.0
    domain: str = ""
    level: str = "intermediate"
    follow_up_questions: List[str] = field(default_factory=list)
    related_concepts: List[str] = field(default_factory=list)
    timestamp: str = field(default_factory=lambda: datetime.utcnow().isoformat())
    request_id: str = field(default_factory=lambda: uuid.uuid4().hex[:12])


# ---------------------------------------------------------------------------
# Domain classifier helpers
# ---------------------------------------------------------------------------
_DOMAIN_KEYWORDS: dict[str, List[str]] = {
    "networking": [
        "tcp", "udp", "ip", "dns", "dhcp", "subnet", "vlan", "router",
        "switch", "firewall", "osi", "bgp", "ospf", "arp", "nat", "vpn",
        "lan", "wan", "packet", "traceroute", "ping", "bandwidth", "latency",
        "ethernet", "wi-fi", "wireless", "802.11", "rfc", "cidr",
    ],
    "cybersecurity": [
        "cve", "vulnerability", "exploit", "malware", "ransomware", "phishing",
        "encryption", "authentication", "authorization", "siem", "ids", "ips",
        "penetration", "pentest", "nist", "iso27001", "soc", "threat",
        "incident", "forensics", "zero-day", "xss", "sql injection", "csrf",
        "owasp", "tls", "ssl", "certificate", "hash", "brute force",
    ],
    "help_desk": [
        "ticket", "troubleshoot", "password reset", "user account", "printer",
        "outlook", "email", "vpn connection", "remote desktop", "rdp",
        "blue screen", "bsod", "slow computer", "software install", "onboarding",
        "hardware failure", "peripheral", "monitor", "keyboard", "mouse",
    ],
    "data_analytics": [
        "sql query", "dashboard", "visualization", "pandas", "dataframe",
        "etl", "data pipeline", "tableau", "power bi", "matplotlib",
        "statistics", "regression", "correlation", "kpi", "metric",
        "data warehouse", "olap", "reporting", "csv", "excel",
    ],
    "ai_ml": [
        "machine learning", "deep learning", "neural network", "transformer",
        "llm", "nlp", "computer vision", "reinforcement learning", "pytorch",
        "tensorflow", "model training", "fine-tuning", "embeddings", "gpt",
        "gradient", "backpropagation", "overfitting", "hyperparameter",
        "classification", "clustering", "inference",
    ],
    "cloud_computing": [
        "aws", "azure", "gcp", "s3", "ec2", "lambda", "cloud formation",
        "terraform", "kubernetes", "k8s", "docker", "container", "serverless",
        "iaas", "paas", "saas", "auto-scaling", "load balancer", "cdn",
        "cloud storage", "virtual machine", "vm", "region", "availability zone",
    ],
    "system_administration": [
        "linux", "windows server", "active directory", "group policy",
        "sysadmin", "patch management", "backup", "restore", "raid",
        "file system", "permissions", "cron", "systemd", "registry",
        "event log", "monitoring", "nagios", "zabbix", "disk space",
    ],
    "devops": [
        "ci/cd", "pipeline", "jenkins", "github actions", "gitlab ci",
        "ansible", "puppet", "chef", "infrastructure as code", "iac",
        "deployment", "rollback", "blue-green", "canary", "helm",
        "prometheus", "grafana", "observability", "sre", "gitops",
    ],
    "programming": [
        "python", "javascript", "java", "c++", "rust", "go", "algorithm",
        "data structure", "api", "rest", "graphql", "function", "class",
        "object-oriented", "recursion", "sorting", "debugging", "git",
        "version control", "ide", "compiler", "interpreter",
    ],
    "databases": [
        "mysql", "postgresql", "mongodb", "redis", "sql", "nosql",
        "index", "query optimization", "normalization", "denormalization",
        "transaction", "acid", "replication", "sharding", "partition",
        "stored procedure", "trigger", "join", "foreign key", "orm",
    ],
}


def classify_domain(question: str) -> str:
    """Return the best-matching IT domain for a question based on keyword overlap."""
    text_lower = question.lower()
    scores: dict[str, int] = {}
    for domain, keywords in _DOMAIN_KEYWORDS.items():
        scores[domain] = sum(1 for kw in keywords if kw in text_lower)
    best = max(scores, key=scores.get)  # type: ignore[arg-type]
    return best if scores[best] > 0 else "programming"


# ---------------------------------------------------------------------------
# OJTOrchestrator
# ---------------------------------------------------------------------------
class OJTOrchestrator:
    """Central orchestrator that coordinates every OJT subsystem."""

    def __init__(self) -> None:
        # Core AI engine
        self.professor = MultiLLMProfessor()

        # Web / research integrations
        self.web_scraper = WebScraper()
        self.serp_search = SerpSearch()
        self.doc_scraper = ITDocScraper()
        self.arxiv = ArxivSearch()
        self.scholar = SemanticScholarSearch()

        # Sub-agents
        self.concept_teacher = ConceptTeacher(self.professor)
        self.helpdesk_sim = HelpdeskSimulator(self.professor)
        self.scenario_gen = ScenarioGenerator(self.professor)
        self.learning_path = LearningPathGenerator(self.professor)
        self.router = KnowledgeRouter()
        self.skill_assessor = SkillAssessor(self.professor)

    # ------------------------------------------------------------------
    # Primary entry point
    # ------------------------------------------------------------------
    async def answer_question(
        self,
        question: str,
        domain: Optional[str] = None,
        level: str = "intermediate",
    ) -> OJTResponse:
        """Full pipeline: classify -> route -> multi-LLM consensus -> enrich -> format."""

        # Step 1 - classify domain
        resolved_domain = domain if domain and domain in IT_DOMAINS else classify_domain(question)

        # Step 2 - route to appropriate knowledge source
        routing = self.router.route(question, resolved_domain)

        # Step 3 - gather multi-LLM consensus
        consensus_task = self._get_llm_consensus(question, resolved_domain, level)

        # Step 4 - enrich with web/academic sources in parallel
        enrich_task = self._enrich_with_sources(question, resolved_domain, routing)

        consensus_result, enrichment = await asyncio.gather(consensus_task, enrich_task)

        # Step 5 - merge and format
        answer_text = self._merge_answer(consensus_result, enrichment, level)
        sources = enrichment.get("sources", [])
        confidence = consensus_result.get("confidence", 0.0)
        follow_ups = self._generate_follow_ups(question, resolved_domain)
        related = self._find_related_concepts(question, resolved_domain)

        return OJTResponse(
            answer=answer_text,
            sources=sources,
            confidence=confidence,
            domain=resolved_domain,
            level=level,
            follow_up_questions=follow_ups,
            related_concepts=related,
        )

    # ------------------------------------------------------------------
    # Delegate methods
    # ------------------------------------------------------------------
    async def explain_concept(self, concept: str, domain: str, level: str = "intermediate"):
        """Delegate to ConceptTeacher for structured concept explanations."""
        return await self.concept_teacher.teach(concept, domain, level)

    async def simulate_ticket(self, domain: str = "help_desk", difficulty: str = "medium"):
        """Delegate to HelpdeskSimulator for interactive ticket practice."""
        return await self.helpdesk_sim.generate_ticket(domain, difficulty)

    async def get_real_world_scenario(self, domain: str, concept: str):
        """Delegate to ScenarioGenerator for hands-on scenarios."""
        return await self.scenario_gen.generate(domain, concept, difficulty="intermediate")

    async def generate_learning_path(
        self,
        domain: str,
        current_level: str = "beginner",
        target_level: str = "expert",
        time_frame: str = "6 months",
    ):
        """Delegate to LearningPath for personalized study plans."""
        return await self.learning_path.generate(domain, current_level, target_level, time_frame)

    async def knowledge_check(
        self,
        domain: str,
        topic: str,
        num_questions: int = 5,
    ):
        """Generate quiz questions for a given domain/topic."""
        questions = await self.skill_assessor.generate_questions(
            domain, num=num_questions, level="intermediate",
        )
        return questions

    # ------------------------------------------------------------------
    # Internal helpers
    # ------------------------------------------------------------------
    async def _get_llm_consensus(
        self, question: str, domain: str, level: str,
    ) -> dict:
        """Query multiple LLMs through the professor and reconcile answers."""
        system_prompt = (
            f"You are an expert IT trainer specializing in {domain}. "
            f"Explain at the {level} level. Be accurate, practical, and cite "
            "relevant standards or RFCs where applicable."
        )
        try:
            result = await self.professor.query(
                prompt=question,
                system_prompt=system_prompt,
                consensus=True,
            )
            return {
                "answer": result.get("answer", ""),
                "confidence": result.get("confidence", 0.75),
                "model_responses": result.get("model_responses", []),
            }
        except Exception:
            return {"answer": "", "confidence": 0.0, "model_responses": []}

    async def _enrich_with_sources(
        self, question: str, domain: str, routing,
    ) -> dict:
        """Fetch supplementary material from web, docs, and academic sources."""
        sources: List[str] = []
        snippets: List[str] = []

        try:
            if routing.source_type in ("web_search", "documentation"):
                for query in routing.search_queries[:3]:
                    results = await self.serp_search.search(query)
                    for r in (results or [])[:2]:
                        sources.append(r.get("url", ""))
                        snippets.append(r.get("snippet", ""))

            if routing.source_type == "academic_paper":
                for query in routing.search_queries[:2]:
                    papers = await self.arxiv.search(query, max_results=2)
                    for p in (papers or []):
                        sources.append(p.get("url", ""))
                        snippets.append(p.get("abstract", ""))

            if routing.source_type == "rfc_lookup":
                for query in routing.search_queries[:2]:
                    docs = await self.doc_scraper.fetch(query)
                    for d in (docs or []):
                        sources.append(d.get("url", ""))
                        snippets.append(d.get("text", "")[:500])

        except Exception:
            pass

        return {"sources": sources, "snippets": snippets}

    @staticmethod
    def _merge_answer(consensus: dict, enrichment: dict, level: str) -> str:
        """Combine LLM consensus with enrichment snippets into a final answer."""
        base = consensus.get("answer", "")
        snippets = enrichment.get("snippets", [])

        if not base:
            return "I was unable to generate a confident answer. Please try rephrasing."

        if snippets:
            supplement = "\n\n**Additional Sources:**\n" + "\n".join(
                f"- {s[:300]}" for s in snippets if s
            )
            return base + supplement

        return base

    @staticmethod
    def _generate_follow_ups(question: str, domain: str) -> List[str]:
        """Produce contextual follow-up questions the learner might ask next."""
        follow_ups_map: dict[str, List[str]] = {
            "networking": [
                "How does this work at the packet level?",
                "What tools can I use to troubleshoot this?",
                "How would this differ in IPv6?",
            ],
            "cybersecurity": [
                "What are the common attack vectors related to this?",
                "How do I detect this in a SIEM?",
                "What compliance frameworks cover this?",
            ],
            "help_desk": [
                "What escalation path should I follow?",
                "How do I document this in a ticket?",
                "What is the SLA for this type of issue?",
            ],
            "data_analytics": [
                "How would I visualize this data?",
                "What statistical test should I use?",
                "How do I handle missing values here?",
            ],
            "ai_ml": [
                "How does this compare to other architectures?",
                "What dataset would I use to practice this?",
                "How do I evaluate model performance here?",
            ],
            "cloud_computing": [
                "How does pricing work for this service?",
                "What is the high-availability architecture?",
                "How do I secure this in production?",
            ],
            "system_administration": [
                "How do I automate this task?",
                "What logs should I check?",
                "How does this differ between Linux and Windows?",
            ],
            "devops": [
                "How do I add this to a CI/CD pipeline?",
                "What monitoring should I set up?",
                "How do I roll back if this fails?",
            ],
            "programming": [
                "What is the time complexity of this approach?",
                "How would I write tests for this?",
                "What design pattern applies here?",
            ],
            "databases": [
                "How do I optimize this query?",
                "What indexing strategy should I use?",
                "How does this scale horizontally?",
            ],
        }
        return follow_ups_map.get(domain, [
            "Can you explain this in more detail?",
            "What are the best practices?",
            "How would I implement this?",
        ])

    @staticmethod
    def _find_related_concepts(question: str, domain: str) -> List[str]:
        """Return a list of related concepts for further exploration."""
        related_map: dict[str, List[str]] = {
            "networking": ["OSI Model", "TCP/IP Stack", "Subnetting", "DNS Resolution", "VLAN Trunking"],
            "cybersecurity": ["Zero Trust Architecture", "MITRE ATT&CK", "OWASP Top 10", "CIA Triad", "PKI"],
            "help_desk": ["ITIL Framework", "SLA Management", "Remote Support Tools", "Knowledge Base", "Escalation Matrix"],
            "data_analytics": ["Data Warehousing", "ETL Pipelines", "Statistical Testing", "Data Visualization", "Business Intelligence"],
            "ai_ml": ["Neural Networks", "Feature Engineering", "Model Evaluation", "Transfer Learning", "MLOps"],
            "cloud_computing": ["IaC", "Microservices", "Serverless", "Cloud Security", "Cost Optimization"],
            "system_administration": ["Active Directory", "Group Policy", "Shell Scripting", "Monitoring", "Patch Management"],
            "devops": ["CI/CD", "Infrastructure as Code", "Containerization", "Observability", "GitOps"],
            "programming": ["Design Patterns", "Data Structures", "Algorithms", "API Design", "Testing"],
            "databases": ["Normalization", "Indexing", "Replication", "Sharding", "Query Optimization"],
        }
        return related_map.get(domain, ["IT Fundamentals", "Best Practices", "Troubleshooting"])
