"""
C.I.P.H.E.R. v3.0 — Chat / Conversational Q&A Routes
POST /api/chat/ask — Personalized voice & text Q&A
Addresses user by name based on active profile.
"""

import uuid
import random
from datetime import datetime, timezone
from typing import Optional, List

from fastapi import APIRouter
from pydantic import BaseModel, Field

router = APIRouter(prefix="/api/chat", tags=["chat"])


# ── Request / Response Models ──────────────────────────────────────
class ChatAskRequest(BaseModel):
    question: str = Field(..., description="User's question")
    profile_name: str = Field("Guest", description="Active user profile name")
    domain: Optional[str] = Field(None, description="Optional IT domain context")


class ChatAskResponse(BaseModel):
    answer: str
    profile_name: str
    domain: str
    timestamp: str
    session_id: str


# ── In-memory conversation history (per session) ──────────────────
_chat_history: List[dict] = []


# ── Personalized greeting prefixes ────────────────────────────────
_GREETINGS = {
    "Leslie": ["Hey Les!", "Great question, Les.", "Good one, Les!", "Alright Les, let me break this down.", "Les, here's what I know."],
    "Les": ["Hey Les!", "Great question, Les.", "Good one, Les!", "Alright Les, let me break this down.", "Les, here's what I know."],
    "Chris": ["Hey Chris!", "Good question, Chris.", "Nice one, Chris!", "Alright Chris, here's the deal.", "Chris, let me explain."],
    "Justin": ["Hey Justin!", "Great question, Justin.", "Nice one, Justin!", "Alright Justin, let me help.", "Justin, here's what you need to know."],
    "Guest": ["Hello!", "Great question!", "Let me help with that.", "Here's what I know.", "Good question!"],
}

# ── Domain-aware knowledge responses ──────────────────────────────
_DOMAIN_RESPONSES = {
    "networking": [
        "The OSI model has 7 layers: Physical, Data Link, Network, Transport, Session, Presentation, and Application. Each layer serves a specific purpose in network communication.",
        "TCP uses a three-way handshake (SYN, SYN-ACK, ACK) to establish connections, while UDP is connectionless and faster but less reliable.",
        "Subnetting divides a network into smaller segments. A /24 subnet gives you 254 usable hosts. Use the formula 2^(32-prefix) - 2 for usable addresses.",
        "DNS resolution works through recursive and iterative queries. Your device asks a recursive resolver, which queries root servers, TLD servers, then authoritative name servers.",
        "VLANs logically segment a network at Layer 2. Trunk ports carry traffic for multiple VLANs using 802.1Q tagging.",
        "DHCP uses a four-step process: Discover, Offer, Request, Acknowledge (DORA). The client broadcasts a discover message to find available DHCP servers.",
    ],
    "cybersecurity": [
        "The CIA triad — Confidentiality, Integrity, and Availability — forms the foundation of information security. Every security control maps to one or more of these principles.",
        "A SIEM (Security Information and Event Management) system collects and correlates log data from across your network to detect threats in real-time.",
        "Zero Trust architecture operates on the principle of 'never trust, always verify.' Every access request is authenticated, authorized, and encrypted regardless of origin.",
        "Incident Response follows phases: Preparation, Identification, Containment, Eradication, Recovery, and Lessons Learned. Having a plan before an incident is critical.",
        "Firewalls can be stateful or stateless. Stateful firewalls track connection states and make decisions based on context, while stateless firewalls filter individual packets.",
        "Penetration testing follows a methodology: reconnaissance, scanning, exploitation, maintaining access, and reporting. Always have written authorization before testing.",
    ],
    "cloud": [
        "The three main cloud service models are IaaS (Infrastructure), PaaS (Platform), and SaaS (Software). Each gives you different levels of control and responsibility.",
        "AWS, Azure, and GCP all follow a shared responsibility model. The provider secures the cloud infrastructure, and you secure what you put in it.",
        "Infrastructure as Code (IaC) tools like Terraform and CloudFormation let you define and provision infrastructure using configuration files instead of manual processes.",
        "Containers package applications with their dependencies. Docker creates containers, while Kubernetes orchestrates them at scale across multiple nodes.",
        "Auto-scaling adjusts compute resources based on demand. You set scaling policies with metrics like CPU utilization, and the cloud provider handles the rest.",
        "Cloud networking involves VPCs, subnets, security groups, and route tables. Think of a VPC as your own private data center in the cloud.",
    ],
    "sysadmin": [
        "Active Directory uses a hierarchical structure: Forests > Domains > Organizational Units > Objects. Group Policy Objects (GPOs) let you manage settings across the domain.",
        "Linux file permissions use the rwx model for owner, group, and others. chmod 755 gives the owner full access and read/execute to everyone else.",
        "PowerShell is essential for Windows administration. Cmdlets follow a Verb-Noun pattern like Get-Process, Set-Service, or New-ADUser.",
        "System monitoring tools like Nagios, Zabbix, or Prometheus track CPU, memory, disk, and network metrics. Set alerts for thresholds before problems become outages.",
        "Backup strategy should follow the 3-2-1 rule: 3 copies of data, on 2 different media types, with 1 copy off-site. Test your restores regularly.",
        "Package managers simplify software management. APT for Debian/Ubuntu, YUM/DNF for RHEL/CentOS, and Chocolatey or winget for Windows.",
    ],
    "devops": [
        "CI/CD pipelines automate the build, test, and deploy process. Continuous Integration merges code frequently, and Continuous Deployment pushes it to production automatically.",
        "Git branching strategies like GitFlow or trunk-based development help teams collaborate. Feature branches, pull requests, and code reviews maintain code quality.",
        "Docker Compose lets you define multi-container applications in a single YAML file. Perfect for local development environments that mirror production.",
        "Monitoring and observability have three pillars: metrics, logs, and traces. Tools like Grafana, ELK Stack, and Jaeger cover each pillar respectively.",
        "Infrastructure as Code isn't just provisioning — it's also configuration management. Ansible, Chef, and Puppet automate server configuration at scale.",
        "Site Reliability Engineering (SRE) uses error budgets and SLOs to balance reliability with feature velocity. If your error budget is spent, focus on stability.",
    ],
    "helpdesk": [
        "Troubleshooting follows a top-down or bottom-up approach through the OSI model. Start with physical connections and work up, or start with the application and work down.",
        "Active listening is crucial in help desk work. Repeat the issue back to the user to confirm understanding before jumping to solutions.",
        "Remote desktop tools like RDP, TeamViewer, or AnyDesk let you troubleshoot user issues directly. Always get permission before connecting.",
        "Ticketing systems like ServiceNow, Jira Service Desk, or Zendesk track incidents from submission to resolution. Document everything for future reference.",
        "Common desktop issues: slow performance (check Task Manager for resource hogs), no network (ipconfig /release and /renew), printer problems (restart Print Spooler service).",
        "Knowledge base articles reduce repeat tickets. Document solutions for common issues so users can self-serve and technicians can resolve faster.",
    ],
}

_GENERAL_RESPONSES = [
    "That's a broad topic in IT. Could you narrow it down to a specific area like networking, cybersecurity, cloud computing, or systems administration? I can give you a much more detailed answer.",
    "IT is a massive field with many specializations. The most in-demand areas right now include cloud computing, cybersecurity, DevOps, and AI/ML engineering.",
    "Certifications are a great way to validate your skills. CompTIA A+, Network+, and Security+ form a solid foundation. Then specialize with AWS, Azure, CCNA, or CEH.",
    "Hands-on practice is the best way to learn IT. Set up a home lab with VirtualBox or VMware, practice on platforms like TryHackMe, HackTheBox, or AWS Free Tier.",
    "When preparing for IT interviews, focus on both technical knowledge and problem-solving methodology. Employers want to see how you think through issues, not just memorized answers.",
    "Building a career in IT requires continuous learning. Technology changes fast — dedicate time each week to learning new tools, reading documentation, and practicing.",
    "Soft skills matter in IT too. Communication, documentation, teamwork, and the ability to explain technical concepts to non-technical stakeholders are all highly valued.",
    "Version control with Git is fundamental for any IT role. Understanding branches, merges, pull requests, and resolving conflicts is expected knowledge.",
]


def _detect_domain(question: str) -> str:
    """Auto-detect domain from question keywords."""
    q = question.lower()
    domain_keywords = {
        "networking": ["network", "tcp", "udp", "ip", "subnet", "dns", "dhcp", "vlan", "router", "switch", "osi", "firewall", "port", "packet", "routing", "lan", "wan", "vpn", "bandwidth"],
        "cybersecurity": ["security", "cyber", "hack", "threat", "malware", "phishing", "siem", "incident", "vulnerability", "encryption", "authentication", "zero trust", "penetration", "forensic", "compliance", "risk"],
        "cloud": ["cloud", "aws", "azure", "gcp", "terraform", "docker", "kubernetes", "k8s", "container", "serverless", "lambda", "ec2", "s3", "iaas", "paas", "saas", "vpc"],
        "sysadmin": ["linux", "windows", "server", "active directory", "powershell", "bash", "admin", "backup", "monitoring", "patch", "group policy", "domain controller", "file system"],
        "devops": ["devops", "ci/cd", "pipeline", "jenkins", "github actions", "ansible", "puppet", "chef", "deployment", "infrastructure as code", "sre", "gitflow"],
        "helpdesk": ["help desk", "helpdesk", "troubleshoot", "ticket", "support", "desktop", "printer", "user issue", "remote", "service desk"],
    }
    for domain, keywords in domain_keywords.items():
        if any(kw in q for kw in keywords):
            return domain
    return "general"


@router.post("/ask", response_model=ChatAskResponse)
async def chat_ask(req: ChatAskRequest):
    now = datetime.now(timezone.utc).isoformat()
    session_id = str(uuid.uuid4())

    # Detect or use provided domain
    domain = req.domain or _detect_domain(req.question)

    # Pick personalized greeting
    name = req.profile_name or "Guest"
    greetings = _GREETINGS.get(name, _GREETINGS["Guest"])
    greeting = random.choice(greetings)

    # Pick domain-appropriate response
    if domain in _DOMAIN_RESPONSES:
        responses = _DOMAIN_RESPONSES[domain]
    else:
        responses = _GENERAL_RESPONSES

    response_body = random.choice(responses)

    # Build personalized answer
    answer = f"{greeting} {response_body}"

    # Store in history
    _chat_history.append({
        "session_id": session_id,
        "profile_name": name,
        "question": req.question,
        "answer": answer,
        "domain": domain,
        "timestamp": now,
    })

    return ChatAskResponse(
        answer=answer,
        profile_name=name,
        domain=domain,
        timestamp=now,
        session_id=session_id,
    )
