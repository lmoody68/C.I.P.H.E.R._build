"""
Skill Assessor - Assesses IT skill levels across all supported domains.

Generates assessment questions at varying difficulty levels and evaluates
trainee answers to produce a comprehensive skill profile with strengths,
weaknesses, and personalized recommendations.
"""

import asyncio
import uuid
from dataclasses import dataclass, field
from typing import List, Optional

from server.orchestration.multi_llm_professor import MultiLLMProfessor


# ---------------------------------------------------------------------------
# Data classes
# ---------------------------------------------------------------------------
@dataclass
class AssessmentQuestion:
    """A single assessment question with multiple-choice options."""

    question_id: str = field(default_factory=lambda: uuid.uuid4().hex[:8])
    question: str = ""
    options: List[str] = field(default_factory=list)
    correct_answer: str = ""
    explanation: str = ""
    difficulty: str = "intermediate"   # beginner | intermediate | expert
    topic: str = ""
    domain: str = ""


@dataclass
class SkillAssessment:
    """Comprehensive skill assessment result for a domain."""

    assessment_id: str = field(default_factory=lambda: uuid.uuid4().hex[:10])
    domain: str = ""
    level: str = ""                    # beginner | intermediate | expert
    score: float = 0.0                 # 0.0 - 100.0
    strengths: List[str] = field(default_factory=list)
    weaknesses: List[str] = field(default_factory=list)
    recommendations: List[str] = field(default_factory=list)
    question_results: List[dict] = field(default_factory=list)


# ---------------------------------------------------------------------------
# Pre-built question bank per domain and difficulty
# ---------------------------------------------------------------------------
_QUESTION_BANK: dict[str, dict[str, List[dict]]] = {
    "networking": {
        "beginner": [
            {
                "question": "Which layer of the OSI model is responsible for routing packets between networks?",
                "options": ["A) Data Link Layer", "B) Network Layer", "C) Transport Layer", "D) Session Layer"],
                "correct_answer": "B",
                "explanation": "The Network Layer (Layer 3) handles logical addressing (IP) and routing packets across different networks.",
                "topic": "OSI Model",
            },
            {
                "question": "What does DHCP stand for and what is its primary purpose?",
                "options": [
                    "A) Dynamic Host Configuration Protocol - automatically assigns IP addresses",
                    "B) Direct Host Connection Protocol - connects hosts directly",
                    "C) Domain Host Control Protocol - manages domain names",
                    "D) Dynamic Hardware Configuration Protocol - configures hardware",
                ],
                "correct_answer": "A",
                "explanation": "DHCP automatically assigns IP addresses, subnet masks, gateways, and DNS servers to devices on a network.",
                "topic": "DHCP",
            },
            {
                "question": "What is the purpose of a subnet mask?",
                "options": [
                    "A) To encrypt network traffic",
                    "B) To determine which part of an IP address is the network vs. host portion",
                    "C) To block unauthorized access",
                    "D) To speed up network connections",
                ],
                "correct_answer": "B",
                "explanation": "A subnet mask divides an IP address into network and host portions, determining which devices are on the same local network.",
                "topic": "Subnetting",
            },
        ],
        "intermediate": [
            {
                "question": "A host with IP 192.168.10.45/28 wants to communicate with 192.168.10.50. Are they on the same subnet?",
                "options": [
                    "A) Yes, both are in the 192.168.10.32/28 subnet",
                    "B) No, .45 is in 192.168.10.32/28 and .50 is in 192.168.10.48/28",
                    "C) Yes, both are in the 192.168.10.0/28 subnet",
                    "D) Cannot determine without the default gateway",
                ],
                "correct_answer": "B",
                "explanation": "With /28 (255.255.255.240), subnets increment by 16. 192.168.10.45 is in .32-.47 and 192.168.10.50 is in .48-.63. They need a router.",
                "topic": "Subnetting",
            },
            {
                "question": "What is the primary difference between TCP and UDP?",
                "options": [
                    "A) TCP is faster than UDP",
                    "B) TCP provides reliable, ordered delivery; UDP provides best-effort delivery",
                    "C) UDP is more secure than TCP",
                    "D) TCP works only on wired networks",
                ],
                "correct_answer": "B",
                "explanation": "TCP uses a three-way handshake, sequence numbers, and acknowledgments to guarantee delivery. UDP sends datagrams without these guarantees, trading reliability for lower overhead.",
                "topic": "TCP vs UDP",
            },
        ],
        "expert": [
            {
                "question": "In BGP, what is the difference between eBGP and iBGP regarding the next-hop attribute?",
                "options": [
                    "A) eBGP changes next-hop; iBGP does not change next-hop by default",
                    "B) Both always change the next-hop",
                    "C) Neither changes the next-hop",
                    "D) iBGP changes next-hop; eBGP does not",
                ],
                "correct_answer": "A",
                "explanation": "In eBGP, the next-hop is updated to the advertising router's IP. In iBGP, the next-hop is preserved from the eBGP peer, which is why 'next-hop-self' is often configured on iBGP peers.",
                "topic": "BGP Routing",
            },
        ],
    },
    "cybersecurity": {
        "beginner": [
            {
                "question": "What are the three components of the CIA Triad?",
                "options": [
                    "A) Confidentiality, Integrity, Availability",
                    "B) Control, Isolation, Authentication",
                    "C) Cryptography, Identification, Authorization",
                    "D) Compliance, Inspection, Auditing",
                ],
                "correct_answer": "A",
                "explanation": "The CIA Triad - Confidentiality, Integrity, and Availability - is the foundational model for information security policies.",
                "topic": "Security Fundamentals",
            },
            {
                "question": "What is phishing?",
                "options": [
                    "A) A type of DDoS attack",
                    "B) A social engineering attack that tricks users into revealing sensitive information",
                    "C) A method to encrypt files",
                    "D) A network scanning technique",
                ],
                "correct_answer": "B",
                "explanation": "Phishing uses deceptive emails, websites, or messages to trick users into providing credentials, financial data, or clicking malicious links.",
                "topic": "Social Engineering",
            },
        ],
        "intermediate": [
            {
                "question": "What is the purpose of a SIEM in a security operations center?",
                "options": [
                    "A) To block malware at the endpoint",
                    "B) To aggregate and correlate security logs for threat detection and incident response",
                    "C) To encrypt data at rest",
                    "D) To manage user passwords",
                ],
                "correct_answer": "B",
                "explanation": "A SIEM (Security Information and Event Management) collects logs from multiple sources, correlates events, detects anomalies, and provides alerts for security analysts.",
                "topic": "SIEM",
            },
        ],
        "expert": [
            {
                "question": "In the MITRE ATT&CK framework, which tactic comes after Initial Access?",
                "options": [
                    "A) Lateral Movement",
                    "B) Execution",
                    "C) Exfiltration",
                    "D) Persistence",
                ],
                "correct_answer": "B",
                "explanation": "The ATT&CK kill chain proceeds: Reconnaissance -> Resource Development -> Initial Access -> Execution -> Persistence -> Privilege Escalation -> ...",
                "topic": "MITRE ATT&CK",
            },
        ],
    },
    "help_desk": {
        "beginner": [
            {
                "question": "A user calls saying they cannot print. What is the FIRST troubleshooting step?",
                "options": [
                    "A) Reinstall the printer drivers",
                    "B) Ask clarifying questions: which printer, what error, has it ever worked?",
                    "C) Remote into their machine immediately",
                    "D) Escalate to the network team",
                ],
                "correct_answer": "B",
                "explanation": "Always gather information first. Asking clarifying questions helps narrow down the issue before taking any action.",
                "topic": "Troubleshooting Methodology",
            },
        ],
        "intermediate": [
            {
                "question": "What does ITIL's 'Incident Management' process primarily aim to do?",
                "options": [
                    "A) Prevent all incidents from occurring",
                    "B) Restore normal service operation as quickly as possible with minimal impact",
                    "C) Identify the root cause of every incident",
                    "D) Automate all ticket creation",
                ],
                "correct_answer": "B",
                "explanation": "Incident Management focuses on rapid service restoration. Root Cause Analysis is handled by Problem Management, a separate ITIL process.",
                "topic": "ITIL Framework",
            },
        ],
        "expert": [
            {
                "question": "When designing an IT service catalog, which ITIL practice governs the relationship between business services and technical services?",
                "options": [
                    "A) Service Level Management",
                    "B) Service Catalogue Management",
                    "C) Change Enablement",
                    "D) Service Configuration Management",
                ],
                "correct_answer": "B",
                "explanation": "Service Catalogue Management maintains the service catalogue as the single source of consistent information on all agreed services, linking business-facing and technical services.",
                "topic": "ITIL Service Catalogue",
            },
        ],
    },
    "data_analytics": {
        "beginner": [
            {
                "question": "What does SQL stand for?",
                "options": [
                    "A) Structured Query Language",
                    "B) Simple Question Logic",
                    "C) System Query Loader",
                    "D) Standard Queue Language",
                ],
                "correct_answer": "A",
                "explanation": "SQL (Structured Query Language) is the standard language for managing and querying relational databases.",
                "topic": "SQL Basics",
            },
        ],
        "intermediate": [
            {
                "question": "What is the difference between OLTP and OLAP systems?",
                "options": [
                    "A) OLTP is for analytics; OLAP is for transactions",
                    "B) OLTP handles day-to-day transactions; OLAP is optimized for complex analytical queries",
                    "C) They are the same thing with different names",
                    "D) OLAP is always faster than OLTP",
                ],
                "correct_answer": "B",
                "explanation": "OLTP systems are optimized for fast, short transactional operations (e.g., order processing). OLAP systems are optimized for complex queries over large datasets (e.g., data warehouses).",
                "topic": "Data Architecture",
            },
        ],
        "expert": [
            {
                "question": "When implementing a slowly changing dimension (SCD) Type 2, what is the standard approach?",
                "options": [
                    "A) Overwrite the existing record",
                    "B) Add a new row with effective dates and a current flag, preserving history",
                    "C) Create a separate history table",
                    "D) Use a trigger to log changes",
                ],
                "correct_answer": "B",
                "explanation": "SCD Type 2 maintains full history by inserting a new row for each change, using surrogate keys, effective/expiry dates, and a current record indicator.",
                "topic": "Dimensional Modeling",
            },
        ],
    },
    "ai_ml": {
        "beginner": [
            {
                "question": "What is the difference between supervised and unsupervised learning?",
                "options": [
                    "A) Supervised learning requires labeled data; unsupervised learning finds patterns in unlabeled data",
                    "B) Supervised learning is faster",
                    "C) Unsupervised learning always produces better results",
                    "D) There is no difference",
                ],
                "correct_answer": "A",
                "explanation": "Supervised learning uses labeled examples (input-output pairs) to train models. Unsupervised learning discovers hidden patterns or groupings without labeled data.",
                "topic": "ML Fundamentals",
            },
        ],
        "intermediate": [
            {
                "question": "What is the vanishing gradient problem and which architectures address it?",
                "options": [
                    "A) Gradients become too large; solved by dropout",
                    "B) Gradients shrink to near-zero in deep networks; addressed by LSTMs, ResNets, and batch normalization",
                    "C) Gradients oscillate; solved by momentum",
                    "D) It only affects unsupervised models",
                ],
                "correct_answer": "B",
                "explanation": "In deep networks, gradients can shrink exponentially during backpropagation. LSTMs use gates, ResNets use skip connections, and batch normalization stabilizes training to mitigate this.",
                "topic": "Deep Learning",
            },
        ],
        "expert": [
            {
                "question": "In a transformer model, what is the computational complexity of self-attention with respect to sequence length n?",
                "options": [
                    "A) O(n)",
                    "B) O(n log n)",
                    "C) O(n^2)",
                    "D) O(n^3)",
                ],
                "correct_answer": "C",
                "explanation": "Standard self-attention computes attention scores for every pair of tokens, resulting in O(n^2) complexity in both time and memory. This motivates efficient attention variants like Linformer and Flash Attention.",
                "topic": "Transformer Architecture",
            },
        ],
    },
    "cloud_computing": {
        "beginner": [
            {
                "question": "What is the primary difference between IaaS, PaaS, and SaaS?",
                "options": [
                    "A) They differ in the level of infrastructure management the provider handles",
                    "B) They are different cloud providers",
                    "C) They refer to data storage tiers",
                    "D) They are all the same",
                ],
                "correct_answer": "A",
                "explanation": "IaaS provides raw infrastructure (VMs, storage). PaaS adds managed runtime and middleware. SaaS delivers complete applications. Each level abstracts more management away from the user.",
                "topic": "Cloud Service Models",
            },
        ],
        "intermediate": [
            {
                "question": "What is the shared responsibility model in cloud computing?",
                "options": [
                    "A) The cloud provider is responsible for everything",
                    "B) Security and compliance are divided between the provider (of the cloud) and the customer (in the cloud)",
                    "C) The customer handles all security",
                    "D) It applies only to SaaS",
                ],
                "correct_answer": "B",
                "explanation": "The provider secures the underlying infrastructure (physical, network, hypervisor), while the customer is responsible for data, identity, application-level security, and OS patching (varies by service model).",
                "topic": "Cloud Security",
            },
        ],
        "expert": [
            {
                "question": "When designing for multi-region active-active in AWS, which service provides global request routing with health checks?",
                "options": [
                    "A) Elastic Load Balancer",
                    "B) Amazon Route 53 with health checks and failover routing",
                    "C) AWS Global Accelerator only",
                    "D) CloudFront",
                ],
                "correct_answer": "B",
                "explanation": "Route 53 provides DNS-level global routing with health checks, latency-based routing, and failover policies essential for active-active multi-region architectures. Global Accelerator can complement it but Route 53 is the primary routing layer.",
                "topic": "Multi-Region Architecture",
            },
        ],
    },
    "system_administration": {
        "beginner": [
            {
                "question": "What does the Linux command 'chmod 755 script.sh' do?",
                "options": [
                    "A) Deletes the file",
                    "B) Sets read/write/execute for owner, read/execute for group and others",
                    "C) Encrypts the file",
                    "D) Moves the file",
                ],
                "correct_answer": "B",
                "explanation": "chmod 755 sets permissions: owner gets rwx (7), group gets r-x (5), others get r-x (5). In octal, 7=rwx, 5=r-x.",
                "topic": "Linux Permissions",
            },
        ],
        "intermediate": [
            {
                "question": "What is the difference between a hard link and a symbolic link in Linux?",
                "options": [
                    "A) They are the same thing",
                    "B) A hard link points to the inode; a symlink points to the file path. Hard links cannot cross filesystems.",
                    "C) Symlinks are faster",
                    "D) Hard links work across networks",
                ],
                "correct_answer": "B",
                "explanation": "A hard link is an additional directory entry pointing to the same inode. A symbolic link is a special file containing a path to another file. Hard links cannot span filesystems and cannot link to directories.",
                "topic": "Linux Filesystem",
            },
        ],
        "expert": [
            {
                "question": "In Active Directory, what is the purpose of the SYSVOL DFSR migration from FRS?",
                "options": [
                    "A) To improve login speed",
                    "B) To migrate SYSVOL replication from the legacy FRS to DFSR for better performance, reliability, and file-level replication",
                    "C) To upgrade DNS",
                    "D) To enable BitLocker",
                ],
                "correct_answer": "B",
                "explanation": "FRS (File Replication Service) is legacy and has known reliability issues. DFSR (Distributed File System Replication) uses RDC (Remote Differential Compression) for efficient, reliable SYSVOL replication.",
                "topic": "Active Directory",
            },
        ],
    },
    "devops": {
        "beginner": [
            {
                "question": "What does CI/CD stand for?",
                "options": [
                    "A) Computer Integration / Computer Delivery",
                    "B) Continuous Integration / Continuous Delivery (or Deployment)",
                    "C) Code Inspection / Code Distribution",
                    "D) Central Infrastructure / Central Database",
                ],
                "correct_answer": "B",
                "explanation": "CI (Continuous Integration) automates building and testing code changes. CD (Continuous Delivery/Deployment) automates releasing validated changes to staging or production.",
                "topic": "CI/CD Fundamentals",
            },
        ],
        "intermediate": [
            {
                "question": "What is the difference between blue-green deployment and canary deployment?",
                "options": [
                    "A) They are the same thing",
                    "B) Blue-green swaps between two full environments; canary gradually routes a small % of traffic to the new version",
                    "C) Canary is faster than blue-green",
                    "D) Blue-green requires Kubernetes; canary does not",
                ],
                "correct_answer": "B",
                "explanation": "Blue-green maintains two identical environments and switches traffic entirely. Canary deploys to a small subset of users first, monitors metrics, then gradually increases traffic to the new version.",
                "topic": "Deployment Strategies",
            },
        ],
        "expert": [
            {
                "question": "In a GitOps workflow, what is the role of the reconciliation loop?",
                "options": [
                    "A) It runs tests on every commit",
                    "B) It continuously compares the desired state in Git with the actual state in the cluster and corrects drift",
                    "C) It builds Docker images",
                    "D) It manages Git branches",
                ],
                "correct_answer": "B",
                "explanation": "The GitOps reconciliation loop (implemented by tools like ArgoCD or Flux) continuously monitors the Git repository for desired state and reconciles any drift in the target environment, ensuring the live system matches the declared configuration.",
                "topic": "GitOps",
            },
        ],
    },
    "programming": {
        "beginner": [
            {
                "question": "What is the difference between a compiled language and an interpreted language?",
                "options": [
                    "A) Compiled languages are always faster",
                    "B) Compiled languages are translated to machine code before execution; interpreted languages are executed line-by-line at runtime",
                    "C) Interpreted languages cannot run on servers",
                    "D) There is no practical difference",
                ],
                "correct_answer": "B",
                "explanation": "Compiled languages (C, Go, Rust) produce a binary executable before running. Interpreted languages (Python, JavaScript) are read and executed by an interpreter at runtime. Many modern languages use hybrid approaches (JIT compilation).",
                "topic": "Programming Fundamentals",
            },
        ],
        "intermediate": [
            {
                "question": "What is the time complexity of searching for an element in a balanced binary search tree?",
                "options": [
                    "A) O(1)",
                    "B) O(log n)",
                    "C) O(n)",
                    "D) O(n log n)",
                ],
                "correct_answer": "B",
                "explanation": "A balanced BST halves the search space at each step, giving O(log n) time complexity. An unbalanced BST can degrade to O(n) in the worst case.",
                "topic": "Data Structures",
            },
        ],
        "expert": [
            {
                "question": "What problem does the CAP theorem describe in distributed systems?",
                "options": [
                    "A) You can only optimize for CPU, API, or Performance",
                    "B) A distributed system cannot simultaneously guarantee Consistency, Availability, and Partition tolerance - you must choose two",
                    "C) It describes CPU allocation in containers",
                    "D) It only applies to SQL databases",
                ],
                "correct_answer": "B",
                "explanation": "The CAP theorem (Brewer's theorem) states that in the presence of a network partition, a distributed system must choose between consistency (all nodes see the same data) and availability (every request gets a response). Modern systems often make nuanced trade-offs (e.g., eventual consistency).",
                "topic": "Distributed Systems",
            },
        ],
    },
    "databases": {
        "beginner": [
            {
                "question": "What is a primary key in a relational database?",
                "options": [
                    "A) The first column in any table",
                    "B) A unique identifier for each row in a table that cannot be NULL",
                    "C) A password to access the database",
                    "D) The most important data column",
                ],
                "correct_answer": "B",
                "explanation": "A primary key uniquely identifies each record in a table. It must contain unique values and cannot be NULL. It is used to establish relationships between tables via foreign keys.",
                "topic": "Database Fundamentals",
            },
        ],
        "intermediate": [
            {
                "question": "What is the difference between a clustered index and a non-clustered index?",
                "options": [
                    "A) Clustered indexes are faster",
                    "B) A clustered index determines the physical order of data in the table; a non-clustered index is a separate structure pointing to the data",
                    "C) Non-clustered indexes use more disk space always",
                    "D) You can have multiple clustered indexes per table",
                ],
                "correct_answer": "B",
                "explanation": "A clustered index sorts and stores data rows in the table based on the index key (one per table). A non-clustered index creates a separate B-tree structure with pointers to the actual data rows (many per table).",
                "topic": "Indexing",
            },
        ],
        "expert": [
            {
                "question": "In PostgreSQL, what is MVCC and how does it handle concurrent transactions?",
                "options": [
                    "A) It locks the entire table during writes",
                    "B) Multi-Version Concurrency Control - each transaction sees a snapshot of the data; writers create new row versions rather than overwriting, avoiding read locks",
                    "C) It uses file-level locking",
                    "D) It queues all transactions sequentially",
                ],
                "correct_answer": "B",
                "explanation": "MVCC maintains multiple versions of each row. Readers see a consistent snapshot without blocking writers. Dead tuples (old versions) are cleaned up by the VACUUM process. This enables high concurrency with minimal locking.",
                "topic": "PostgreSQL Internals",
            },
        ],
    },
}

# Difficulty level mapping
_LEVEL_MAP = {
    "beginner": "beginner",
    "intermediate": "intermediate",
    "expert": "expert",
    "advanced": "expert",
}


# ---------------------------------------------------------------------------
# SkillAssessor
# ---------------------------------------------------------------------------
class SkillAssessor:
    """Assesses IT skill levels through structured question-and-answer evaluation."""

    def __init__(self, professor: MultiLLMProfessor) -> None:
        self.professor = professor

    # ------------------------------------------------------------------
    # Question generation
    # ------------------------------------------------------------------
    async def generate_questions(
        self,
        domain: str,
        num: int = 5,
        level: str = "intermediate",
    ) -> List[AssessmentQuestion]:
        """
        Generate *num* assessment questions for *domain* at *level*.

        Pulls from the pre-built question bank first, then supplements
        with LLM-generated questions if more are needed.
        """
        level = _LEVEL_MAP.get(level, "intermediate")

        # Pull from bank
        bank_questions = self._pull_from_bank(domain, level)

        # If we have enough, return the requested number
        if len(bank_questions) >= num:
            return bank_questions[:num]

        # Generate additional questions via LLM
        needed = num - len(bank_questions)
        dynamic = await self._generate_dynamic_questions(domain, level, needed)
        combined = bank_questions + dynamic
        return combined[:num]

    # ------------------------------------------------------------------
    # Skill assessment
    # ------------------------------------------------------------------
    async def assess(
        self,
        domain: str,
        answers: List[dict],
    ) -> SkillAssessment:
        """
        Evaluate a list of answers and produce a SkillAssessment.

        Each entry in *answers* should have:
            {"question_id": str, "selected_answer": str}
        The assessor looks up the question, checks correctness, and
        computes strengths/weaknesses.
        """
        correct_count = 0
        total = len(answers)
        topic_scores: dict[str, dict[str, int]] = {}  # topic -> {"correct": n, "total": n}
        question_results: List[dict] = []

        for ans in answers:
            q_id = ans.get("question_id", "")
            selected = ans.get("selected_answer", "")
            question = self._find_question_by_id(q_id, domain)

            is_correct = False
            if question:
                is_correct = selected.strip().upper() == question.correct_answer.strip().upper()
                topic = question.topic

                if topic not in topic_scores:
                    topic_scores[topic] = {"correct": 0, "total": 0}
                topic_scores[topic]["total"] += 1
                if is_correct:
                    topic_scores[topic]["correct"] += 1
                    correct_count += 1

                question_results.append({
                    "question_id": q_id,
                    "topic": topic,
                    "correct": is_correct,
                    "selected": selected,
                    "correct_answer": question.correct_answer,
                    "explanation": question.explanation,
                })

        score = (correct_count / total * 100.0) if total > 0 else 0.0
        level = self._score_to_level(score)
        strengths = self._identify_strengths(topic_scores)
        weaknesses = self._identify_weaknesses(topic_scores)
        recommendations = await self._get_recommendations(domain, weaknesses, level)

        return SkillAssessment(
            domain=domain,
            level=level,
            score=round(score, 1),
            strengths=strengths,
            weaknesses=weaknesses,
            recommendations=recommendations,
            question_results=question_results,
        )

    # ------------------------------------------------------------------
    # Internal helpers
    # ------------------------------------------------------------------
    @staticmethod
    def _pull_from_bank(domain: str, level: str) -> List[AssessmentQuestion]:
        """Pull questions from the pre-built bank for a domain and level."""
        domain_bank = _QUESTION_BANK.get(domain, {})
        level_questions = domain_bank.get(level, [])

        result: List[AssessmentQuestion] = []
        for q in level_questions:
            result.append(AssessmentQuestion(
                question=q["question"],
                options=q["options"],
                correct_answer=q["correct_answer"],
                explanation=q["explanation"],
                difficulty=level,
                topic=q.get("topic", domain),
                domain=domain,
            ))
        return result

    def _find_question_by_id(
        self, question_id: str, domain: str,
    ) -> Optional[AssessmentQuestion]:
        """Locate a previously generated question by its ID (best effort)."""
        # Since our bank questions get fresh IDs each time, this is primarily
        # useful when the caller caches question objects. We search all levels.
        domain_bank = _QUESTION_BANK.get(domain, {})
        for level_questions in domain_bank.values():
            for q in level_questions:
                aq = AssessmentQuestion(
                    question_id=question_id,
                    question=q["question"],
                    options=q["options"],
                    correct_answer=q["correct_answer"],
                    explanation=q["explanation"],
                    topic=q.get("topic", domain),
                    domain=domain,
                )
                # Match on question text as fallback
                if aq.question_id == question_id:
                    return aq
        return None

    async def _generate_dynamic_questions(
        self, domain: str, level: str, count: int,
    ) -> List[AssessmentQuestion]:
        """Dynamically generate questions using the LLM professor."""
        prompt = (
            f"Generate {count} multiple-choice assessment questions for an IT "
            f"professional in the '{domain}' domain at the '{level}' level.\n\n"
            f"For EACH question, use this exact format:\n"
            f"Q: <question text>\n"
            f"A) <option A>\nB) <option B>\nC) <option C>\nD) <option D>\n"
            f"ANSWER: <correct letter>\n"
            f"EXPLANATION: <why this is correct>\n"
            f"TOPIC: <topic name>\n"
            f"---\n"
        )

        try:
            result = await self.professor.query(
                prompt=prompt,
                system_prompt="You are an IT certification exam writer. Create accurate, challenging questions.",
            )
            return self._parse_dynamic_questions(result.get("answer", ""), domain, level)
        except Exception:
            return []

    @staticmethod
    def _parse_dynamic_questions(
        raw: str, domain: str, level: str,
    ) -> List[AssessmentQuestion]:
        """Parse LLM-generated questions from raw text."""
        import re

        questions: List[AssessmentQuestion] = []
        blocks = re.split(r"---+", raw)

        for block in blocks:
            block = block.strip()
            if not block:
                continue

            lines = block.splitlines()
            q_text = ""
            options: List[str] = []
            correct = ""
            explanation = ""
            topic = domain

            for line in lines:
                s = line.strip()
                if s.upper().startswith("Q:"):
                    q_text = s[2:].strip()
                elif re.match(r"^[A-D]\)", s):
                    options.append(s)
                elif s.upper().startswith("ANSWER:"):
                    correct = s[7:].strip().upper()[:1]
                elif s.upper().startswith("EXPLANATION:"):
                    explanation = s[12:].strip()
                elif s.upper().startswith("TOPIC:"):
                    topic = s[6:].strip()

            if q_text and len(options) >= 2 and correct:
                questions.append(AssessmentQuestion(
                    question=q_text,
                    options=options,
                    correct_answer=correct,
                    explanation=explanation,
                    difficulty=level,
                    topic=topic,
                    domain=domain,
                ))

        return questions

    @staticmethod
    def _score_to_level(score: float) -> str:
        """Map a numeric score to a proficiency level."""
        if score >= 85:
            return "expert"
        elif score >= 60:
            return "intermediate"
        else:
            return "beginner"

    @staticmethod
    def _identify_strengths(topic_scores: dict) -> List[str]:
        """Identify topics where the trainee scored well."""
        strengths: List[str] = []
        for topic, scores in topic_scores.items():
            if scores["total"] > 0:
                pct = scores["correct"] / scores["total"]
                if pct >= 0.75:
                    strengths.append(topic)
        return strengths

    @staticmethod
    def _identify_weaknesses(topic_scores: dict) -> List[str]:
        """Identify topics where the trainee needs improvement."""
        weaknesses: List[str] = []
        for topic, scores in topic_scores.items():
            if scores["total"] > 0:
                pct = scores["correct"] / scores["total"]
                if pct < 0.50:
                    weaknesses.append(topic)
        return weaknesses

    async def _get_recommendations(
        self, domain: str, weaknesses: List[str], level: str,
    ) -> List[str]:
        """Generate personalized study recommendations based on weaknesses."""
        if not weaknesses:
            return [
                f"Continue advancing your {domain} skills with hands-on labs.",
                "Consider pursuing a relevant industry certification.",
                "Mentor junior team members to reinforce your knowledge.",
            ]

        weak_str = ", ".join(weaknesses)
        prompt = (
            f"A trainee at the '{level}' level in '{domain}' is weak in: {weak_str}.\n"
            f"Provide 3-5 specific, actionable study recommendations."
        )

        try:
            result = await self.professor.query(prompt=prompt)
            raw = result.get("answer", "")
            recs = [line.strip().lstrip("-").lstrip("0123456789.").strip()
                    for line in raw.splitlines() if line.strip()]
            return recs[:5] if recs else [f"Focus on improving your understanding of: {weak_str}"]
        except Exception:
            return [
                f"Review foundational material on: {weak_str}",
                f"Practice hands-on labs related to {weak_str}",
                f"Find study resources for {domain} at the {level} level.",
            ]
