"""
C.I.P.H.E.R. v3.0 -- OJT (On-the-Job Training) Agent API Routes
=================================================================
Agent F2 | OJT Training Module

Provides endpoints for:
  - Asking domain-specific IT training questions
  - Concept explanations with analogies and examples
  - Helpdesk ticket simulation and evaluation
  - Real-world scenario generation
  - Personalized learning path creation
  - Knowledge check / quiz generation
  - IT domain catalog with subtopics

All endpoints include try/except with mock fallbacks so the frontend
can operate immediately even before the OJT agent is fully wired.
"""

import uuid
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

# ---------------------------------------------------------------------------
# Router
# ---------------------------------------------------------------------------
router = APIRouter(prefix="/api/ojt", tags=["OJT Training"])

# ---------------------------------------------------------------------------
# Attempt to import the OJT agent components
# ---------------------------------------------------------------------------
_ojt_available = False
try:
    from server.agents.ojt_agent import (
        OJTOrchestrator,
        ConceptTeacher,
        HelpdeskSimulator,
        SkillAssessor,
        LearningPath,
        ScenarioGenerator,
    )
    _ojt_available = True
except (ImportError, ModuleNotFoundError, Exception):
    OJTOrchestrator = None  # type: ignore[assignment,misc]
    ConceptTeacher = None  # type: ignore[assignment,misc]
    HelpdeskSimulator = None  # type: ignore[assignment,misc]
    SkillAssessor = None  # type: ignore[assignment,misc]
    LearningPath = None  # type: ignore[assignment,misc]
    ScenarioGenerator = None  # type: ignore[assignment,misc]


# ===================================================================
#  Pydantic Request / Response Models
# ===================================================================

# --- /ask ---

class OJTAskRequest(BaseModel):
    question: str = Field(..., description="The training question to answer")
    domain: str = Field(..., description="IT domain context (e.g. 'networking')")
    level: str = Field("intermediate", description="Skill level: beginner | intermediate | advanced")


class OJTAskResponse(BaseModel):
    answer: str
    sources: List[str]
    confidence: float
    domain: str
    follow_up_questions: List[str]
    related_concepts: List[str]


# --- /explain-concept ---

class ExplainConceptRequest(BaseModel):
    concept: str = Field(..., description="The concept to explain")
    domain: str = Field(..., description="IT domain context")
    level: str = Field("intermediate", description="Explanation depth level")


class ExplainConceptResponse(BaseModel):
    concept: str
    level: str
    explanation: str
    analogies: List[str]
    examples: List[str]
    key_terms: List[str]
    deeper_topics: List[str]


# --- /simulate-ticket ---

class SimulateTicketRequest(BaseModel):
    domain: str = Field(..., description="IT domain for the ticket")
    difficulty: str = Field("medium", description="Ticket difficulty: easy | medium | hard")


class SimulateTicketResponse(BaseModel):
    ticket_id: str
    title: str
    description: str
    priority: str
    category: str
    user_info: Dict[str, Any]
    expected_resolution: str


# --- /evaluate-ticket ---

class EvaluateTicketRequest(BaseModel):
    ticket_id: str = Field(..., description="ID of the ticket being evaluated")
    response: str = Field(..., description="Trainee's resolution response")


class EvaluateTicketResponse(BaseModel):
    score: int
    feedback: str
    missed_steps: List[str]
    correct_steps: List[str]


# --- /real-world-scenario ---

class RealWorldScenarioRequest(BaseModel):
    domain: str = Field(..., description="IT domain for the scenario")
    concept: str = Field(..., description="Concept to build the scenario around")
    difficulty: str = Field("medium", description="Scenario difficulty: easy | medium | hard")


class RealWorldScenarioResponse(BaseModel):
    title: str
    description: str
    environment: str
    steps: List[str]
    hints: List[str]


# --- /learning-path ---

class LearningPathRequest(BaseModel):
    domain: str = Field(..., description="IT domain for the learning path")
    current_level: str = Field(..., description="Current skill level")
    target_level: str = Field(..., description="Target skill level")
    time_frame: str = Field("3 months", description="Desired time frame")


class LearningPathResponse(BaseModel):
    domain: str
    milestones: List[Dict[str, Any]]
    estimated_duration: str
    resources: List[Dict[str, Any]]
    certifications: List[str]


# --- /knowledge-check ---

class KnowledgeCheckQuestion(BaseModel):
    question: str
    options: List[str]
    correct_answer: str
    explanation: str
    difficulty: str


class KnowledgeCheckRequest(BaseModel):
    domain: str = Field(..., description="IT domain for the quiz")
    topic: str = Field(..., description="Specific topic within the domain")
    num_questions: int = Field(5, ge=1, le=20, description="Number of questions to generate")
    level: str = Field("intermediate", description="Question difficulty level")


class KnowledgeCheckResponse(BaseModel):
    questions: List[KnowledgeCheckQuestion]


# --- /it-domains ---

class ITDomainSubtopic(BaseModel):
    id: str
    name: str


class ITDomainDetail(BaseModel):
    id: str
    name: str
    description: str
    subtopics: List[ITDomainSubtopic]


class ITDomainsResponse(BaseModel):
    domains: List[ITDomainDetail]


# ===================================================================
#  In-memory ticket store (for evaluate-ticket lookups)
# ===================================================================
_ticket_store: Dict[str, Dict[str, Any]] = {}


# ===================================================================
#  IT Domains Reference Data -- 10 domains with subtopics
# ===================================================================
_IT_DOMAINS: List[Dict[str, Any]] = [
    {
        "id": "networking",
        "name": "Networking",
        "description": "TCP/IP, routing, switching, DNS, DHCP, subnetting, VLANs, and network design.",
        "subtopics": [
            {"id": "tcp_ip", "name": "TCP/IP Fundamentals"},
            {"id": "routing", "name": "Routing & Switching"},
            {"id": "dns_dhcp", "name": "DNS & DHCP"},
            {"id": "subnetting", "name": "Subnetting & CIDR"},
            {"id": "wireless", "name": "Wireless Networking"},
            {"id": "network_design", "name": "Network Design & Architecture"},
        ],
    },
    {
        "id": "cybersecurity",
        "name": "Cybersecurity",
        "description": "Threat analysis, incident response, SIEM, firewalls, penetration testing, and compliance frameworks.",
        "subtopics": [
            {"id": "threat_analysis", "name": "Threat Analysis & Intelligence"},
            {"id": "incident_response", "name": "Incident Response"},
            {"id": "siem", "name": "SIEM & Log Analysis"},
            {"id": "pen_testing", "name": "Penetration Testing"},
            {"id": "compliance", "name": "Compliance & Governance"},
            {"id": "cryptography", "name": "Cryptography & Encryption"},
        ],
    },
    {
        "id": "cloud",
        "name": "Cloud Computing",
        "description": "AWS, Azure, GCP, infrastructure as code, containers, serverless, and multi-cloud strategy.",
        "subtopics": [
            {"id": "aws", "name": "Amazon Web Services (AWS)"},
            {"id": "azure", "name": "Microsoft Azure"},
            {"id": "gcp", "name": "Google Cloud Platform"},
            {"id": "iac", "name": "Infrastructure as Code"},
            {"id": "containers", "name": "Containers & Orchestration"},
            {"id": "serverless", "name": "Serverless Architecture"},
        ],
    },
    {
        "id": "sysadmin",
        "name": "Systems Administration",
        "description": "Linux and Windows server management, Active Directory, Group Policy, shell scripting, and automation.",
        "subtopics": [
            {"id": "linux_admin", "name": "Linux Administration"},
            {"id": "windows_server", "name": "Windows Server & AD"},
            {"id": "shell_scripting", "name": "Shell Scripting & Automation"},
            {"id": "storage", "name": "Storage & Backup"},
            {"id": "monitoring", "name": "Monitoring & Alerting"},
            {"id": "patch_mgmt", "name": "Patch Management"},
        ],
    },
    {
        "id": "devops",
        "name": "DevOps",
        "description": "CI/CD pipelines, containerization, monitoring, infrastructure as code, and site reliability engineering.",
        "subtopics": [
            {"id": "cicd", "name": "CI/CD Pipelines"},
            {"id": "docker_k8s", "name": "Docker & Kubernetes"},
            {"id": "observability", "name": "Observability & Monitoring"},
            {"id": "gitops", "name": "GitOps & Version Control"},
            {"id": "sre", "name": "Site Reliability Engineering"},
            {"id": "config_mgmt", "name": "Configuration Management"},
        ],
    },
    {
        "id": "helpdesk",
        "name": "Help Desk / Desktop Support",
        "description": "Troubleshooting methodologies, ticketing systems, hardware diagnostics, user support, and escalation procedures.",
        "subtopics": [
            {"id": "troubleshooting", "name": "Troubleshooting Methodology"},
            {"id": "ticketing", "name": "Ticketing & ITSM"},
            {"id": "hardware", "name": "Hardware Diagnostics"},
            {"id": "os_support", "name": "OS Support (Win/Mac/Linux)"},
            {"id": "remote_support", "name": "Remote Support Tools"},
            {"id": "customer_service", "name": "Customer Service Skills"},
        ],
    },
    {
        "id": "database",
        "name": "Database Administration",
        "description": "SQL, NoSQL, database design, performance tuning, replication, backup strategies, and data modeling.",
        "subtopics": [
            {"id": "sql", "name": "SQL & Relational Databases"},
            {"id": "nosql", "name": "NoSQL Databases"},
            {"id": "db_design", "name": "Database Design & Modeling"},
            {"id": "performance", "name": "Performance Tuning & Indexing"},
            {"id": "replication", "name": "Replication & High Availability"},
            {"id": "backup_recovery", "name": "Backup & Disaster Recovery"},
        ],
    },
    {
        "id": "programming",
        "name": "Software Development",
        "description": "Programming languages, data structures, algorithms, design patterns, APIs, and software architecture.",
        "subtopics": [
            {"id": "python", "name": "Python Programming"},
            {"id": "javascript", "name": "JavaScript / TypeScript"},
            {"id": "data_structures", "name": "Data Structures & Algorithms"},
            {"id": "design_patterns", "name": "Design Patterns"},
            {"id": "api_dev", "name": "API Development (REST/GraphQL)"},
            {"id": "testing", "name": "Testing & QA"},
        ],
    },
    {
        "id": "data_analytics",
        "name": "Data Analytics & AI",
        "description": "Data analysis, visualization, machine learning fundamentals, BI tools, and data pipelines.",
        "subtopics": [
            {"id": "data_analysis", "name": "Data Analysis & Statistics"},
            {"id": "visualization", "name": "Data Visualization (Tableau, Power BI)"},
            {"id": "ml_fundamentals", "name": "Machine Learning Fundamentals"},
            {"id": "data_pipelines", "name": "ETL & Data Pipelines"},
            {"id": "bi_tools", "name": "Business Intelligence Tools"},
            {"id": "ai_ops", "name": "AI/ML Operations (MLOps)"},
        ],
    },
    {
        "id": "project_management",
        "name": "IT Project Management",
        "description": "Agile, Scrum, ITIL, project planning, risk management, stakeholder communication, and governance.",
        "subtopics": [
            {"id": "agile_scrum", "name": "Agile & Scrum"},
            {"id": "itil", "name": "ITIL Framework"},
            {"id": "planning", "name": "Project Planning & Scheduling"},
            {"id": "risk_mgmt", "name": "Risk Management"},
            {"id": "stakeholder", "name": "Stakeholder Communication"},
            {"id": "governance", "name": "IT Governance & Compliance"},
        ],
    },
]


# ===================================================================
#  Mock Data Generators
# ===================================================================

def _mock_ask_response(question: str, domain: str, level: str) -> dict:
    """Generate a mock answer when the OJT agent is unavailable."""
    return {
        "answer": (
            f"[OJT Training - {domain.title()}] Great question! "
            f"At the {level} level, here is a comprehensive answer to your question: "
            f"\"{question}\"\n\n"
            f"This topic is fundamental to {domain}. The key points to understand are:\n"
            f"1. Core principles that govern how this works in practice\n"
            f"2. Common configurations and best practices in enterprise environments\n"
            f"3. Troubleshooting approaches when issues arise\n\n"
            f"In a real-world IT environment, you would encounter this frequently during "
            f"daily operations and incident response scenarios."
        ),
        "sources": [
            f"CompTIA {domain.title()} Study Guide",
            f"Cisco {domain.title()} Documentation",
            f"NIST Special Publication - {domain.title()} Best Practices",
            "IT Professional Knowledge Base",
        ],
        "confidence": 0.82,
        "domain": domain,
        "follow_up_questions": [
            f"How does this concept apply in a large enterprise {domain} environment?",
            f"What are the security implications of this in {domain}?",
            f"Can you walk me through a hands-on lab for this topic?",
        ],
        "related_concepts": [
            f"{domain.title()} Architecture Fundamentals",
            f"{domain.title()} Troubleshooting Methodology",
            f"{domain.title()} Security Best Practices",
            f"{domain.title()} Performance Optimization",
        ],
    }


def _mock_explain_concept(concept: str, domain: str, level: str) -> dict:
    """Generate a mock concept explanation."""
    return {
        "concept": concept,
        "level": level,
        "explanation": (
            f"{concept} is a fundamental concept in {domain}. "
            f"At the {level} level, you should understand that {concept} "
            f"refers to the systematic approach used in IT environments to "
            f"manage, configure, and optimize {domain}-related infrastructure. "
            f"It involves understanding both the theoretical foundations and "
            f"practical applications that IT professionals encounter daily.\n\n"
            f"The concept builds upon foundational knowledge and connects to "
            f"more advanced topics as you progress in your career."
        ),
        "analogies": [
            f"Think of {concept} like a traffic control system -- it directs "
            f"the flow of information just as traffic lights direct vehicles.",
            f"Imagine {concept} as a library catalog system -- it organizes "
            f"and retrieves resources efficiently.",
            f"{concept} works like a postal service -- it ensures delivery "
            f"through established routes and protocols.",
        ],
        "examples": [
            f"In a corporate environment, {concept} is used when setting up "
            f"new employee workstations and network access.",
            f"During an outage, understanding {concept} helps you quickly "
            f"isolate the root cause and restore service.",
            f"When migrating to the cloud, {concept} determines how you "
            f"architect your infrastructure for reliability.",
        ],
        "key_terms": [
            "Protocol", "Configuration", "Topology",
            "Throughput", "Latency", "Redundancy",
        ],
        "deeper_topics": [
            f"Advanced {concept} in multi-site deployments",
            f"{concept} automation with scripting",
            f"Security hardening for {concept}",
            f"Performance tuning and monitoring for {concept}",
        ],
    }


def _mock_simulate_ticket(domain: str, difficulty: str) -> dict:
    """Generate a mock helpdesk ticket."""
    ticket_id = f"TKT-{uuid.uuid4().hex[:8].upper()}"

    tickets_by_domain = {
        "networking": {
            "title": "Users unable to access shared network drive after office move",
            "description": (
                "Multiple users in Building B, Floor 3 are reporting they cannot "
                "access the shared network drive \\\\FILESVR01\\shared since the "
                "office reconfiguration last weekend. Users can access the internet "
                "and internal web applications. The issue affects approximately 15 "
                "workstations. Users report seeing 'Network path not found' errors. "
                "No changes were made to the file server itself."
            ),
            "priority": "high" if difficulty == "hard" else "medium",
            "category": "Network Connectivity",
            "user_info": {
                "name": "Sarah Chen",
                "department": "Finance",
                "location": "Building B, Floor 3",
                "workstation": "WS-FIN-042",
                "os": "Windows 11 Enterprise",
            },
            "expected_resolution": (
                "1. Verify VLAN assignment for the new switch ports in Building B\n"
                "2. Check that the subnet for Floor 3 has a route to the file server VLAN\n"
                "3. Verify DNS resolution for FILESVR01 from affected workstations\n"
                "4. Check Windows Firewall rules on the file server for the new subnet\n"
                "5. Test SMB connectivity using 'net use' with the server IP address\n"
                "6. Verify the switch trunk configuration to ensure the VLAN is allowed"
            ),
        },
        "cybersecurity": {
            "title": "Suspicious login attempts detected on VPN gateway",
            "description": (
                "The SIEM dashboard shows 847 failed login attempts against the "
                "corporate VPN gateway (vpn.company.com) over the past 2 hours from "
                "multiple IP addresses originating from Eastern Europe. Three accounts "
                "have been locked out due to the account lockout policy. The SOC analyst "
                "on the previous shift flagged this but did not escalate. No successful "
                "unauthorized logins have been confirmed yet."
            ),
            "priority": "critical" if difficulty == "hard" else "high",
            "category": "Security Incident",
            "user_info": {
                "name": "SOC Alert System",
                "department": "Information Security",
                "location": "Security Operations Center",
                "workstation": "SOC-MON-01",
                "os": "SIEM Platform v4.2",
            },
            "expected_resolution": (
                "1. Immediately review the locked-out accounts for any signs of compromise\n"
                "2. Block the source IP ranges at the perimeter firewall\n"
                "3. Enable geo-blocking on the VPN gateway for non-business regions\n"
                "4. Review VPN logs for any successful authentications from those IPs\n"
                "5. Force password reset for the locked-out accounts\n"
                "6. Escalate to incident response if any successful logins are found\n"
                "7. Document the incident and update the threat intelligence feed"
            ),
        },
        "cloud": {
            "title": "AWS EC2 instances experiencing high CPU and unresponsive",
            "description": (
                "Three EC2 instances in the production us-east-1 region are showing "
                "sustained 98%+ CPU utilization for the past 45 minutes. The application "
                "load balancer health checks are failing, causing 502 errors for end users. "
                "CloudWatch alarms have triggered. Auto-scaling is configured but new "
                "instances are failing to launch with an 'InsufficientInstanceCapacity' error. "
                "Approximately 2,000 users are affected."
            ),
            "priority": "critical" if difficulty == "hard" else "high",
            "category": "Cloud Infrastructure",
            "user_info": {
                "name": "CloudWatch Alert",
                "department": "Platform Engineering",
                "location": "AWS us-east-1",
                "workstation": "N/A",
                "os": "Amazon Linux 2",
            },
            "expected_resolution": (
                "1. Check CloudWatch metrics to identify the cause of CPU spike\n"
                "2. SSH into an instance and run top/htop to find the offending process\n"
                "3. Try launching instances in a different AZ within us-east-1\n"
                "4. If capacity issue persists, switch instance type in the ASG launch template\n"
                "5. Consider enabling cross-region failover if available\n"
                "6. Review recent deployments for code changes that could cause the spike\n"
                "7. Scale horizontally once instances are available"
            ),
        },
        "helpdesk": {
            "title": "Employee laptop showing blue screen on every startup",
            "description": (
                "A sales team member reports their Dell Latitude 5540 laptop crashes "
                "with a blue screen (BSOD) error 'CRITICAL_PROCESS_DIED' every time "
                "they try to boot into Windows. The issue started this morning after "
                "the laptop installed updates overnight. The employee has a client "
                "presentation in 3 hours and needs their files. Safe Mode has not "
                "been attempted yet."
            ),
            "priority": "high" if difficulty == "hard" else "medium",
            "category": "Desktop Support",
            "user_info": {
                "name": "Marcus Williams",
                "department": "Sales",
                "location": "Main Office, Desk 214",
                "workstation": "LT-SALES-089",
                "os": "Windows 11 Pro",
            },
            "expected_resolution": (
                "1. Boot into Safe Mode (hold Shift during restart)\n"
                "2. If Safe Mode works, uninstall recent Windows updates via Settings\n"
                "3. Run sfc /scannow and DISM repair commands\n"
                "4. Check Event Viewer for specific error details\n"
                "5. If Safe Mode fails, use Windows Recovery to restore to last good config\n"
                "6. Meanwhile, provide a loaner laptop and help access files via OneDrive/network\n"
                "7. If all else fails, re-image the device and restore from backup"
            ),
        },
    }

    # Default fallback ticket
    default_ticket = {
        "title": f"[{domain.title()}] System performance degradation reported",
        "description": (
            f"Users in the {domain} environment are reporting slow performance "
            f"and intermittent errors. The issue has been ongoing for approximately "
            f"2 hours. No recent changes have been documented. This is a {difficulty} "
            f"difficulty training scenario."
        ),
        "priority": "medium",
        "category": domain.title(),
        "user_info": {
            "name": "End User",
            "department": "Operations",
            "location": "Main Campus",
            "workstation": "WS-OPS-001",
            "os": "Windows 11",
        },
        "expected_resolution": (
            "1. Gather detailed symptoms from the affected users\n"
            "2. Check system resource utilization (CPU, memory, disk, network)\n"
            "3. Review recent change logs and maintenance windows\n"
            "4. Isolate the issue to a specific component or service\n"
            "5. Apply the appropriate fix and verify resolution\n"
            "6. Document the root cause and update the knowledge base"
        ),
    }

    ticket_data = tickets_by_domain.get(domain, default_ticket)
    ticket_record = {"ticket_id": ticket_id, **ticket_data}
    _ticket_store[ticket_id] = ticket_record
    return ticket_record


def _mock_evaluate_ticket(ticket_id: str, response: str) -> dict:
    """Generate a mock evaluation of a trainee's ticket response."""
    word_count = len(response.split())

    # Score heuristics based on response depth
    if word_count >= 150:
        score = 90
        feedback = (
            "Excellent response! You demonstrated thorough troubleshooting methodology "
            "and covered the key diagnostic steps. Your communication was clear and "
            "professional, which is critical in real-world IT support scenarios."
        )
        missed_steps = ["Consider mentioning SLA timelines"]
        correct_steps = [
            "Identified the root cause area",
            "Followed logical troubleshooting order",
            "Included verification steps",
            "Considered user impact and urgency",
            "Proposed documentation of the resolution",
        ]
    elif word_count >= 75:
        score = 72
        feedback = (
            "Good attempt! You identified the main issue and proposed a reasonable "
            "resolution path. To improve, consider adding more diagnostic steps before "
            "jumping to conclusions, and always verify your fix resolved the issue."
        )
        missed_steps = [
            "Missing initial diagnostic data gathering",
            "No mention of escalation criteria",
            "Should verify resolution with the end user",
        ]
        correct_steps = [
            "Identified the general problem area",
            "Proposed a resolution approach",
            "Considered the user impact",
        ]
    else:
        score = 45
        feedback = (
            "Your response needs more detail. In a real helpdesk scenario, you would "
            "need to gather more information, follow a structured troubleshooting "
            "methodology, and document each step. Remember to communicate clearly "
            "with the end user throughout the process."
        )
        missed_steps = [
            "No structured troubleshooting approach",
            "Missing diagnostic commands or checks",
            "No escalation path mentioned",
            "Did not verify resolution",
            "No documentation or follow-up plan",
        ]
        correct_steps = [
            "Attempted to address the reported issue",
        ]

    return {
        "score": score,
        "feedback": feedback,
        "missed_steps": missed_steps,
        "correct_steps": correct_steps,
    }


def _mock_real_world_scenario(domain: str, concept: str, difficulty: str) -> dict:
    """Generate a mock real-world scenario."""
    return {
        "title": f"Real-World Scenario: {concept} in {domain.title()} Environment",
        "description": (
            f"You are an IT professional working at a mid-size company (500 employees). "
            f"The {domain} team has reported an issue related to {concept}. Your manager "
            f"has assigned you to investigate and resolve the situation. You have access "
            f"to the standard toolset and must follow company change management procedures."
        ),
        "environment": (
            f"- Domain: {domain.title()}\n"
            f"- Company size: 500 employees across 3 locations\n"
            f"- Infrastructure: Hybrid cloud (on-prem + AWS)\n"
            f"- Monitoring: Nagios + CloudWatch\n"
            f"- Ticketing: ServiceNow\n"
            f"- Change Management: CAB approval required for production changes"
        ),
        "steps": [
            f"Step 1: Review the current {concept} configuration and documentation",
            f"Step 2: Identify what has changed recently that could affect {concept}",
            f"Step 3: Use diagnostic tools to gather data about the {concept} issue",
            f"Step 4: Analyze the collected data and form a hypothesis",
            f"Step 5: Propose a remediation plan and submit for approval if required",
            f"Step 6: Implement the fix in a controlled manner",
            f"Step 7: Verify the resolution and monitor for recurrence",
            f"Step 8: Document the incident, root cause, and resolution in ServiceNow",
        ],
        "hints": [
            f"Start by checking the logs related to {concept}",
            f"Consider whether recent patches or updates could have affected {concept}",
            f"Remember to communicate with stakeholders about the timeline",
            f"Always test in a non-production environment first when possible",
        ],
    }


def _mock_learning_path(domain: str, current_level: str, target_level: str, time_frame: str) -> dict:
    """Generate a mock personalized learning path."""
    milestones_map = {
        "beginner": [
            {
                "week": 1,
                "title": f"{domain.title()} Foundations",
                "description": f"Learn the core terminology and concepts of {domain}",
                "tasks": [
                    "Complete introductory reading materials",
                    "Set up a home lab environment",
                    "Watch foundational video courses",
                ],
                "status": "not_started",
            },
            {
                "week": 3,
                "title": f"Hands-On {domain.title()} Basics",
                "description": f"Practice basic {domain} configurations and operations",
                "tasks": [
                    "Complete 5 guided lab exercises",
                    "Build a basic working environment",
                    "Document your configurations",
                ],
                "status": "not_started",
            },
            {
                "week": 6,
                "title": "Troubleshooting Fundamentals",
                "description": "Develop systematic troubleshooting skills",
                "tasks": [
                    "Learn the OSI/TCP-IP troubleshooting model",
                    "Practice with simulated issues",
                    "Complete 3 troubleshooting scenarios",
                ],
                "status": "not_started",
            },
            {
                "week": 10,
                "title": "Integration & Review",
                "description": "Combine skills and prepare for assessment",
                "tasks": [
                    "Complete a capstone lab project",
                    "Take practice certification exams",
                    "Review weak areas identified in practice tests",
                ],
                "status": "not_started",
            },
        ],
        "intermediate": [
            {
                "week": 1,
                "title": f"Advanced {domain.title()} Concepts",
                "description": f"Deepen understanding of {domain} architecture",
                "tasks": [
                    "Study enterprise-level architectures",
                    "Review case studies and design documents",
                    "Practice with complex configurations",
                ],
                "status": "not_started",
            },
            {
                "week": 4,
                "title": "Security & Best Practices",
                "description": f"Apply security principles to {domain}",
                "tasks": [
                    "Implement security hardening procedures",
                    "Conduct vulnerability assessments",
                    "Document security policies",
                ],
                "status": "not_started",
            },
            {
                "week": 8,
                "title": "Automation & Efficiency",
                "description": f"Automate common {domain} tasks",
                "tasks": [
                    "Write automation scripts (Python/PowerShell)",
                    "Implement monitoring and alerting",
                    "Create runbooks for common procedures",
                ],
                "status": "not_started",
            },
            {
                "week": 12,
                "title": "Certification Preparation",
                "description": "Prepare for professional certification",
                "tasks": [
                    "Complete all practice exams with 85%+ score",
                    "Review and fill knowledge gaps",
                    "Schedule and take the certification exam",
                ],
                "status": "not_started",
            },
        ],
    }

    cert_map = {
        "networking": ["CompTIA Network+", "CCNA", "CCNP Enterprise"],
        "cybersecurity": ["CompTIA Security+", "CEH", "CISSP", "CompTIA CySA+"],
        "cloud": ["AWS Solutions Architect Associate", "Azure Administrator AZ-104", "GCP Associate Cloud Engineer"],
        "sysadmin": ["CompTIA Server+", "RHCSA", "MCSA Windows Server"],
        "devops": ["AWS DevOps Professional", "CKA (Kubernetes)", "HashiCorp Terraform Associate"],
        "helpdesk": ["CompTIA A+", "ITIL 4 Foundation", "HDI Desktop Support Technician"],
        "database": ["Oracle OCA", "Microsoft DP-300", "MongoDB Associate Developer"],
        "programming": ["AWS Developer Associate", "Microsoft AZ-204", "PCAP (Python)"],
        "data_analytics": ["Google Data Analytics Certificate", "Microsoft PL-300", "AWS Data Analytics Specialty"],
        "project_management": ["CompTIA Project+", "PMP", "ITIL 4 Foundation", "Scrum Master CSM"],
    }

    resources = [
        {
            "type": "course",
            "title": f"{domain.title()} Masterclass - {target_level.title()} Level",
            "provider": "Udemy / Pluralsight",
            "url": f"https://learn.example.com/{domain}/{target_level}",
        },
        {
            "type": "lab",
            "title": f"Hands-On {domain.title()} Labs",
            "provider": "TryHackMe / Cisco Packet Tracer / AWS Free Tier",
            "url": f"https://labs.example.com/{domain}",
        },
        {
            "type": "book",
            "title": f"{domain.title()} - The Complete Guide ({target_level.title()})",
            "provider": "O'Reilly / Pearson",
            "url": f"https://books.example.com/{domain}/{target_level}",
        },
        {
            "type": "community",
            "title": f"{domain.title()} Professional Community",
            "provider": "Reddit / Discord / Professional Forums",
            "url": f"https://community.example.com/{domain}",
        },
    ]

    milestones_key = current_level if current_level in milestones_map else "beginner"

    return {
        "domain": domain,
        "milestones": milestones_map[milestones_key],
        "estimated_duration": time_frame,
        "resources": resources,
        "certifications": cert_map.get(domain, ["CompTIA A+", "ITIL 4 Foundation"]),
    }


def _mock_knowledge_check(domain: str, topic: str, num_questions: int, level: str) -> dict:
    """Generate mock knowledge check questions."""
    question_bank = [
        {
            "question": f"In {domain}, what is the primary purpose of {topic}?",
            "options": [
                f"To optimize {domain} performance metrics",
                f"To provide secure access control for {domain} resources",
                f"To monitor and log {domain} activity for compliance",
                f"To automate routine {domain} maintenance tasks",
            ],
            "correct_answer": f"To provide secure access control for {domain} resources",
            "explanation": (
                f"{topic} primarily serves to control and manage access to {domain} "
                f"resources, ensuring that only authorized users and systems can interact "
                f"with critical infrastructure components."
            ),
            "difficulty": level,
        },
        {
            "question": f"Which tool is most commonly used for troubleshooting {topic} issues in {domain}?",
            "options": [
                "Wireshark",
                "Nmap",
                "Splunk",
                "All of the above, depending on the specific issue",
            ],
            "correct_answer": "All of the above, depending on the specific issue",
            "explanation": (
                f"When troubleshooting {topic} in {domain}, the choice of tool depends on "
                f"the nature of the issue. Wireshark is used for packet-level analysis, "
                f"Nmap for network discovery, and Splunk for log analysis."
            ),
            "difficulty": level,
        },
        {
            "question": f"What is a best practice when implementing {topic} in an enterprise {domain} environment?",
            "options": [
                "Deploy changes directly to production for immediate effect",
                "Test changes in a staging environment before production deployment",
                "Skip documentation to save time during outages",
                "Grant all users admin access for faster troubleshooting",
            ],
            "correct_answer": "Test changes in a staging environment before production deployment",
            "explanation": (
                "Always test changes in a non-production environment first. This follows "
                "the principle of change management and reduces the risk of causing additional "
                "issues in the production environment."
            ),
            "difficulty": level,
        },
        {
            "question": f"Which protocol or standard is most relevant to {topic} in {domain}?",
            "options": [
                "IEEE 802.1X",
                "OAuth 2.0",
                "TLS 1.3",
                "SNMP v3",
            ],
            "correct_answer": "TLS 1.3",
            "explanation": (
                f"TLS 1.3 is critical for securing communications related to {topic} in "
                f"{domain}. It provides encryption, authentication, and data integrity "
                f"for data in transit."
            ),
            "difficulty": level,
        },
        {
            "question": f"When documenting a {topic} incident in {domain}, which of the following should be included?",
            "options": [
                "Only the final resolution steps",
                "Timeline, symptoms, root cause, resolution, and prevention steps",
                "Just the ticket number and close date",
                "A brief summary with no technical details",
            ],
            "correct_answer": "Timeline, symptoms, root cause, resolution, and prevention steps",
            "explanation": (
                "Comprehensive incident documentation should include the full timeline, "
                "observed symptoms, root cause analysis, resolution steps taken, and "
                "preventive measures to avoid recurrence. This supports knowledge management "
                "and helps the team learn from each incident."
            ),
            "difficulty": level,
        },
        {
            "question": f"What is the first step when responding to a critical {topic} failure in {domain}?",
            "options": [
                "Immediately restart all affected services",
                "Assess the scope and impact of the failure",
                "Send an email to management",
                "Update the documentation",
            ],
            "correct_answer": "Assess the scope and impact of the failure",
            "explanation": (
                "The first step in any incident response is to assess the scope and impact. "
                "This determines the severity level, who needs to be notified, and what "
                "resources are needed for resolution."
            ),
            "difficulty": level,
        },
        {
            "question": f"In {domain}, what does 'defense in depth' mean in relation to {topic}?",
            "options": [
                "Using a single, strong security measure",
                "Applying multiple layers of security controls",
                "Focusing only on perimeter security",
                "Relying exclusively on encryption",
            ],
            "correct_answer": "Applying multiple layers of security controls",
            "explanation": (
                "Defense in depth is a strategy that employs multiple layers of security "
                "controls throughout an IT system. If one layer fails, the next layer "
                "continues to provide protection."
            ),
            "difficulty": level,
        },
        {
            "question": f"Which metric is most important for measuring {topic} performance in {domain}?",
            "options": [
                "Mean Time to Repair (MTTR)",
                "Number of tickets closed per day",
                "Lines of code written",
                "Number of meetings attended",
            ],
            "correct_answer": "Mean Time to Repair (MTTR)",
            "explanation": (
                "MTTR measures the average time to repair a failed component or resolve "
                "an incident. It is a key performance indicator that directly reflects "
                "the efficiency and effectiveness of the IT operations team."
            ),
            "difficulty": level,
        },
        {
            "question": f"What is the purpose of a post-incident review for {topic} events in {domain}?",
            "options": [
                "To assign blame to the responsible team member",
                "To identify root causes and prevent future occurrences",
                "To satisfy regulatory requirements only",
                "To reduce the ticket backlog",
            ],
            "correct_answer": "To identify root causes and prevent future occurrences",
            "explanation": (
                "Post-incident reviews (also called retrospectives or post-mortems) are "
                "blameless processes focused on understanding what happened, why it happened, "
                "and how to prevent similar incidents in the future."
            ),
            "difficulty": level,
        },
        {
            "question": f"When scaling {topic} infrastructure in {domain}, which approach is generally preferred?",
            "options": [
                "Vertical scaling only (bigger servers)",
                "Horizontal scaling with load balancing",
                "Manual scaling based on gut feeling",
                "No scaling -- overprovision from the start",
            ],
            "correct_answer": "Horizontal scaling with load balancing",
            "explanation": (
                "Horizontal scaling (adding more instances behind a load balancer) is "
                "generally preferred because it provides better fault tolerance, "
                "flexibility, and cost efficiency compared to vertical scaling alone."
            ),
            "difficulty": level,
        },
    ]

    # Select the requested number of questions (cycling if needed)
    selected = []
    for i in range(num_questions):
        selected.append(question_bank[i % len(question_bank)])

    return {"questions": selected}


# ===================================================================
#  ENDPOINTS
# ===================================================================

@router.post("/ask", response_model=OJTAskResponse)
async def ojt_ask(req: OJTAskRequest):
    """Ask an on-the-job training question and receive a domain-specific answer."""
    try:
        if _ojt_available and OJTOrchestrator is not None:
            orchestrator = OJTOrchestrator()
            result = orchestrator.answer_question(
                question=req.question,
                domain=req.domain,
                level=req.level,
            )
            return OJTAskResponse(**result)
    except Exception:
        pass  # Fall through to mock

    mock = _mock_ask_response(req.question, req.domain, req.level)
    return OJTAskResponse(**mock)


@router.post("/explain-concept", response_model=ExplainConceptResponse)
async def ojt_explain_concept(req: ExplainConceptRequest):
    """Get a detailed explanation of an IT concept with analogies and examples."""
    try:
        if _ojt_available and ConceptTeacher is not None:
            teacher = ConceptTeacher()
            result = teacher.explain(
                concept=req.concept,
                domain=req.domain,
                level=req.level,
            )
            return ExplainConceptResponse(**result)
    except Exception:
        pass

    mock = _mock_explain_concept(req.concept, req.domain, req.level)
    return ExplainConceptResponse(**mock)


@router.post("/simulate-ticket", response_model=SimulateTicketResponse)
async def ojt_simulate_ticket(req: SimulateTicketRequest):
    """Generate a simulated helpdesk ticket for training purposes."""
    try:
        if _ojt_available and HelpdeskSimulator is not None:
            simulator = HelpdeskSimulator()
            result = simulator.generate_ticket(
                domain=req.domain,
                difficulty=req.difficulty,
            )
            _ticket_store[result["ticket_id"]] = result
            return SimulateTicketResponse(**result)
    except Exception:
        pass

    mock = _mock_simulate_ticket(req.domain, req.difficulty)
    return SimulateTicketResponse(**mock)


@router.post("/evaluate-ticket", response_model=EvaluateTicketResponse)
async def ojt_evaluate_ticket(req: EvaluateTicketRequest):
    """Evaluate a trainee's response to a simulated helpdesk ticket."""
    try:
        if _ojt_available and SkillAssessor is not None:
            assessor = SkillAssessor()
            result = assessor.evaluate_response(
                ticket_id=req.ticket_id,
                response=req.response,
            )
            return EvaluateTicketResponse(**result)
    except Exception:
        pass

    # Verify ticket exists in our store (optional -- non-blocking for mock)
    if req.ticket_id not in _ticket_store:
        # Still allow evaluation for tickets we do not have on record
        pass

    mock = _mock_evaluate_ticket(req.ticket_id, req.response)
    return EvaluateTicketResponse(**mock)


@router.post("/real-world-scenario", response_model=RealWorldScenarioResponse)
async def ojt_real_world_scenario(req: RealWorldScenarioRequest):
    """Generate a real-world IT scenario for hands-on training."""
    try:
        if _ojt_available and ScenarioGenerator is not None:
            generator = ScenarioGenerator()
            result = generator.create_scenario(
                domain=req.domain,
                concept=req.concept,
                difficulty=req.difficulty,
            )
            return RealWorldScenarioResponse(**result)
    except Exception:
        pass

    mock = _mock_real_world_scenario(req.domain, req.concept, req.difficulty)
    return RealWorldScenarioResponse(**mock)


@router.post("/learning-path", response_model=LearningPathResponse)
async def ojt_learning_path(req: LearningPathRequest):
    """Generate a personalized learning path for an IT domain."""
    try:
        if _ojt_available and LearningPath is not None:
            lp = LearningPath()
            result = lp.generate(
                domain=req.domain,
                current_level=req.current_level,
                target_level=req.target_level,
                time_frame=req.time_frame,
            )
            return LearningPathResponse(**result)
    except Exception:
        pass

    mock = _mock_learning_path(req.domain, req.current_level, req.target_level, req.time_frame)
    return LearningPathResponse(**mock)


@router.post("/knowledge-check", response_model=KnowledgeCheckResponse)
async def ojt_knowledge_check(req: KnowledgeCheckRequest):
    """Generate knowledge check questions for a specific IT topic."""
    try:
        if _ojt_available and SkillAssessor is not None:
            assessor = SkillAssessor()
            result = assessor.generate_quiz(
                domain=req.domain,
                topic=req.topic,
                num_questions=req.num_questions,
                level=req.level,
            )
            return KnowledgeCheckResponse(**result)
    except Exception:
        pass

    mock = _mock_knowledge_check(req.domain, req.topic, req.num_questions, req.level)
    return KnowledgeCheckResponse(**mock)


@router.get("/it-domains", response_model=ITDomainsResponse)
async def ojt_it_domains():
    """Return all 10 IT domains with their subtopics."""
    try:
        if _ojt_available and OJTOrchestrator is not None:
            orchestrator = OJTOrchestrator()
            domains = orchestrator.get_domains()
            return ITDomainsResponse(domains=domains)
    except Exception:
        pass

    return ITDomainsResponse(
        domains=[ITDomainDetail(**d) for d in _IT_DOMAINS]
    )
