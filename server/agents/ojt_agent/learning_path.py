"""
Learning Path - Generates personalized learning plans for IT professionals.

Creates structured, milestone-based learning paths with estimated durations,
resources, and certification targets across all 10 IT domains.
"""

import uuid
from dataclasses import dataclass, field
from typing import List, Optional

from server.orchestration.multi_llm_professor import MultiLLMProfessor


# ---------------------------------------------------------------------------
# Data classes
# ---------------------------------------------------------------------------
@dataclass
class Milestone:
    """A single milestone in a learning path."""

    milestone_id: str = field(default_factory=lambda: uuid.uuid4().hex[:8])
    title: str = ""
    description: str = ""
    skills: List[str] = field(default_factory=list)
    resources: List[str] = field(default_factory=list)
    estimated_hours: int = 0


@dataclass
class LearningPlan:
    """A complete, personalized learning plan for a domain."""

    plan_id: str = field(default_factory=lambda: uuid.uuid4().hex[:10])
    domain: str = ""
    current_level: str = ""
    target_level: str = ""
    milestones: List[Milestone] = field(default_factory=list)
    estimated_duration: str = ""       # e.g. "3-6 months"
    resources: List[str] = field(default_factory=list)
    certifications: List[str] = field(default_factory=list)


# ---------------------------------------------------------------------------
# Level ordering
# ---------------------------------------------------------------------------
_LEVEL_ORDER = {"beginner": 0, "intermediate": 1, "advanced": 2, "expert": 3}


# ---------------------------------------------------------------------------
# Predefined milestones per domain and level transition
# ---------------------------------------------------------------------------
_MILESTONES: dict[str, dict[str, List[dict]]] = {
    "networking": {
        "beginner_to_intermediate": [
            {
                "title": "Network Fundamentals",
                "description": "Master the OSI model, TCP/IP stack, and basic network terminology.",
                "skills": ["OSI Model", "TCP/IP", "IP Addressing", "Subnetting Basics"],
                "resources": [
                    "CompTIA Network+ Study Guide",
                    "Professor Messer Network+ Videos (YouTube)",
                    "Cisco Networking Academy - Introduction to Networks",
                ],
                "estimated_hours": 40,
            },
            {
                "title": "Switching and Routing Basics",
                "description": "Understand VLANs, spanning tree, static and dynamic routing.",
                "skills": ["VLANs", "STP", "Static Routing", "OSPF Basics", "NAT/PAT"],
                "resources": [
                    "Cisco Packet Tracer Labs",
                    "NetworkChuck YouTube Channel",
                    "GNS3 Network Simulator",
                ],
                "estimated_hours": 50,
            },
            {
                "title": "Network Services and Troubleshooting",
                "description": "Configure and troubleshoot DNS, DHCP, and common network services.",
                "skills": ["DNS", "DHCP", "NTP", "SNMP", "Wireshark", "ping/traceroute"],
                "resources": [
                    "Wireshark Official Documentation",
                    "Practical Packet Analysis by Chris Sanders",
                    "Network+ Practice Labs",
                ],
                "estimated_hours": 35,
            },
        ],
        "intermediate_to_advanced": [
            {
                "title": "Advanced Routing Protocols",
                "description": "Deep dive into BGP, EIGRP, OSPF multi-area, and route redistribution.",
                "skills": ["BGP", "EIGRP", "OSPF Multi-Area", "Route Redistribution", "Route Maps"],
                "resources": [
                    "Cisco CCNP ENCOR Study Guide",
                    "INE Training Platform",
                    "RFC 4271 (BGP-4)",
                ],
                "estimated_hours": 60,
            },
            {
                "title": "Network Security and Automation",
                "description": "Implement ACLs, VPNs, and network automation with Python/Ansible.",
                "skills": ["ACLs", "IPSec VPN", "Network Automation", "Python Netmiko", "Ansible Networking"],
                "resources": [
                    "Network Programmability and Automation (O'Reilly)",
                    "Ansible Network Automation Documentation",
                    "David Bombal YouTube Channel",
                ],
                "estimated_hours": 55,
            },
        ],
        "advanced_to_expert": [
            {
                "title": "SDN and Network Architecture",
                "description": "Design enterprise networks with SDN, SD-WAN, and intent-based networking.",
                "skills": ["SDN", "SD-WAN", "Intent-Based Networking", "VXLAN", "MPLS"],
                "resources": [
                    "Cisco CCIE Enterprise Infrastructure Study Guide",
                    "SDN: Software Defined Networks (O'Reilly)",
                    "Juniper Day One Library",
                ],
                "estimated_hours": 80,
            },
        ],
    },
    "cybersecurity": {
        "beginner_to_intermediate": [
            {
                "title": "Security Foundations",
                "description": "Learn the CIA Triad, security principles, and common threat types.",
                "skills": ["CIA Triad", "Authentication/Authorization", "Security Policies", "Risk Assessment"],
                "resources": [
                    "CompTIA Security+ Study Guide",
                    "Professor Messer Security+ Videos",
                    "NIST Cybersecurity Framework Documentation",
                ],
                "estimated_hours": 45,
            },
            {
                "title": "Network Security and Cryptography",
                "description": "Understand firewalls, IDS/IPS, encryption, and PKI.",
                "skills": ["Firewalls", "IDS/IPS", "Symmetric/Asymmetric Encryption", "PKI", "TLS/SSL"],
                "resources": [
                    "Cybrary Free Courses",
                    "TryHackMe - Pre-Security Path",
                    "Crypto101 (free ebook)",
                ],
                "estimated_hours": 50,
            },
        ],
        "intermediate_to_advanced": [
            {
                "title": "Penetration Testing and Ethical Hacking",
                "description": "Learn offensive security techniques, tools, and methodologies.",
                "skills": ["Nmap", "Metasploit", "Burp Suite", "OWASP Testing Guide", "Privilege Escalation"],
                "resources": [
                    "HackTheBox Academy",
                    "PortSwigger Web Security Academy",
                    "The Web Application Hacker's Handbook",
                ],
                "estimated_hours": 70,
            },
            {
                "title": "Security Operations and Incident Response",
                "description": "Build SOC skills: SIEM management, threat hunting, and IR procedures.",
                "skills": ["SIEM (Splunk/Elastic)", "Threat Hunting", "Incident Response", "Digital Forensics", "MITRE ATT&CK"],
                "resources": [
                    "Blue Team Labs Online",
                    "SANS SEC504 Study Material",
                    "Splunk Free Training",
                ],
                "estimated_hours": 60,
            },
        ],
        "advanced_to_expert": [
            {
                "title": "Advanced Threat Analysis and Architecture",
                "description": "Design secure architectures, perform advanced malware analysis, and lead IR.",
                "skills": ["Malware Analysis", "Zero Trust Architecture", "Threat Modeling", "Red Team Operations", "Security Architecture"],
                "resources": [
                    "SANS GIAC Certifications Study Paths",
                    "Practical Malware Analysis (No Starch Press)",
                    "OWASP SAMM Model",
                ],
                "estimated_hours": 100,
            },
        ],
    },
    "help_desk": {
        "beginner_to_intermediate": [
            {
                "title": "IT Support Fundamentals",
                "description": "Build core troubleshooting methodology and customer service skills.",
                "skills": ["Troubleshooting Methodology", "Customer Communication", "Ticketing Systems", "Remote Support"],
                "resources": [
                    "CompTIA A+ Study Guide",
                    "Google IT Support Professional Certificate (Coursera)",
                    "ITIL 4 Foundation Overview",
                ],
                "estimated_hours": 40,
            },
            {
                "title": "Operating Systems and Software Support",
                "description": "Support Windows, macOS, and common enterprise applications.",
                "skills": ["Windows Troubleshooting", "macOS Basics", "Active Directory User Management", "Office 365 Support"],
                "resources": [
                    "Microsoft Learn - Windows Administration",
                    "Apple Support Resources",
                    "Professor Messer CompTIA A+ Videos",
                ],
                "estimated_hours": 45,
            },
        ],
        "intermediate_to_advanced": [
            {
                "title": "Advanced Troubleshooting and Escalation",
                "description": "Handle complex issues, manage escalations, and contribute to knowledge bases.",
                "skills": ["Root Cause Analysis", "Escalation Management", "KB Article Writing", "SLA Management"],
                "resources": [
                    "ITIL 4 Foundation Certification Guide",
                    "HDI Support Center Analyst Certification",
                    "ServiceNow Administrator Training",
                ],
                "estimated_hours": 50,
            },
        ],
        "advanced_to_expert": [
            {
                "title": "Service Desk Leadership and ITSM",
                "description": "Design IT service management processes and lead support teams.",
                "skills": ["ITSM Process Design", "Team Leadership", "Service Catalog Design", "Continual Improvement"],
                "resources": [
                    "ITIL 4 Managing Professional Certification",
                    "HDI Support Center Manager Certification",
                    "Service Design Thinking (O'Reilly)",
                ],
                "estimated_hours": 60,
            },
        ],
    },
    "data_analytics": {
        "beginner_to_intermediate": [
            {
                "title": "Data Fundamentals and SQL",
                "description": "Learn SQL, basic statistics, and data manipulation.",
                "skills": ["SQL (SELECT, JOIN, GROUP BY)", "Basic Statistics", "Excel/Google Sheets", "Data Cleaning"],
                "resources": [
                    "Mode Analytics SQL Tutorial",
                    "Khan Academy Statistics",
                    "Google Data Analytics Certificate (Coursera)",
                ],
                "estimated_hours": 45,
            },
            {
                "title": "Data Visualization and Reporting",
                "description": "Create dashboards and effective visualizations.",
                "skills": ["Tableau", "Power BI", "Matplotlib/Seaborn", "Dashboard Design Principles"],
                "resources": [
                    "Tableau Public Free Training",
                    "Storytelling with Data by Cole Nussbaumer Knaflic",
                    "Microsoft Power BI Learning Path",
                ],
                "estimated_hours": 40,
            },
        ],
        "intermediate_to_advanced": [
            {
                "title": "Advanced Analytics and Data Engineering",
                "description": "Build ETL pipelines, perform advanced statistical analysis, and work with big data.",
                "skills": ["Python Pandas/NumPy", "ETL Pipeline Design", "A/B Testing", "Data Warehousing"],
                "resources": [
                    "Python for Data Analysis (O'Reilly)",
                    "dbt (data build tool) Documentation",
                    "Snowflake Free Training",
                ],
                "estimated_hours": 65,
            },
        ],
        "advanced_to_expert": [
            {
                "title": "Data Strategy and Architecture",
                "description": "Design data platforms, implement data governance, and lead analytics teams.",
                "skills": ["Data Mesh", "Data Governance", "DataOps", "Real-Time Analytics", "Data Strategy"],
                "resources": [
                    "Designing Data-Intensive Applications (O'Reilly)",
                    "DAMA-DMBOK Data Management Body of Knowledge",
                    "Data Mesh by Zhamak Dehghani",
                ],
                "estimated_hours": 80,
            },
        ],
    },
    "ai_ml": {
        "beginner_to_intermediate": [
            {
                "title": "Machine Learning Foundations",
                "description": "Understand supervised/unsupervised learning, evaluation metrics, and basic algorithms.",
                "skills": ["Linear Regression", "Classification", "Clustering", "Model Evaluation", "scikit-learn"],
                "resources": [
                    "Andrew Ng Machine Learning Course (Coursera)",
                    "Hands-On Machine Learning with scikit-learn (O'Reilly)",
                    "Kaggle Learn Courses",
                ],
                "estimated_hours": 60,
            },
            {
                "title": "Deep Learning Basics",
                "description": "Build neural networks, understand backpropagation, and train basic models.",
                "skills": ["Neural Networks", "Backpropagation", "CNNs", "PyTorch/TensorFlow Basics"],
                "resources": [
                    "fast.ai Practical Deep Learning",
                    "Deep Learning Specialization (Coursera)",
                    "PyTorch Official Tutorials",
                ],
                "estimated_hours": 55,
            },
        ],
        "intermediate_to_advanced": [
            {
                "title": "Advanced Deep Learning and NLP",
                "description": "Master transformers, attention mechanisms, and LLM fine-tuning.",
                "skills": ["Transformers", "Attention Mechanism", "Fine-Tuning LLMs", "RAG", "Prompt Engineering"],
                "resources": [
                    "Hugging Face NLP Course",
                    "Stanford CS224N NLP Course",
                    "LLM Bootcamp by Full Stack Deep Learning",
                ],
                "estimated_hours": 70,
            },
        ],
        "advanced_to_expert": [
            {
                "title": "MLOps and Production ML Systems",
                "description": "Deploy, monitor, and scale ML systems in production.",
                "skills": ["MLOps", "Model Serving", "Feature Stores", "ML Monitoring", "Distributed Training"],
                "resources": [
                    "Designing Machine Learning Systems (O'Reilly)",
                    "MLflow Documentation",
                    "Google ML Engineering Best Practices",
                ],
                "estimated_hours": 80,
            },
        ],
    },
    "cloud_computing": {
        "beginner_to_intermediate": [
            {
                "title": "Cloud Fundamentals",
                "description": "Understand cloud service models, deployment types, and core services.",
                "skills": ["IaaS/PaaS/SaaS", "Compute (EC2/VMs)", "Storage (S3/Blob)", "Networking (VPC)"],
                "resources": [
                    "AWS Cloud Practitioner Study Guide",
                    "Azure Fundamentals (AZ-900) Learning Path",
                    "A Cloud Guru / Pluralsight",
                ],
                "estimated_hours": 40,
            },
            {
                "title": "Cloud Architecture and Security",
                "description": "Design basic architectures and implement IAM and security best practices.",
                "skills": ["IAM", "VPC Design", "Load Balancing", "Auto-Scaling", "Cloud Security Basics"],
                "resources": [
                    "AWS Well-Architected Framework",
                    "Azure Architecture Center",
                    "GCP Cloud Architecture Documentation",
                ],
                "estimated_hours": 50,
            },
        ],
        "intermediate_to_advanced": [
            {
                "title": "Advanced Cloud Services and Containers",
                "description": "Master Kubernetes, serverless, and infrastructure as code.",
                "skills": ["Kubernetes (EKS/AKS/GKE)", "Serverless (Lambda/Functions)", "Terraform", "CI/CD on Cloud"],
                "resources": [
                    "AWS Solutions Architect Associate Study Guide",
                    "Kubernetes Up and Running (O'Reilly)",
                    "Terraform: Up and Running (O'Reilly)",
                ],
                "estimated_hours": 65,
            },
        ],
        "advanced_to_expert": [
            {
                "title": "Multi-Cloud Architecture and FinOps",
                "description": "Design multi-region, multi-cloud architectures with cost optimization.",
                "skills": ["Multi-Region Design", "Disaster Recovery", "FinOps", "Service Mesh", "Cloud-Native Security"],
                "resources": [
                    "AWS Solutions Architect Professional Study Guide",
                    "Cloud FinOps (O'Reilly)",
                    "The Phoenix Project / The Unicorn Project",
                ],
                "estimated_hours": 90,
            },
        ],
    },
    "system_administration": {
        "beginner_to_intermediate": [
            {
                "title": "Linux and Windows Fundamentals",
                "description": "Manage users, permissions, services, and basic scripting on both platforms.",
                "skills": ["Linux CLI", "Windows Server Basics", "User Management", "File Permissions", "Bash/PowerShell Basics"],
                "resources": [
                    "Linux Basics for Hackers (No Starch Press)",
                    "Microsoft Learn - Windows Server Administration",
                    "CompTIA Linux+ Study Guide",
                ],
                "estimated_hours": 50,
            },
            {
                "title": "Networking and Storage Administration",
                "description": "Configure network interfaces, DNS/DHCP servers, and manage storage.",
                "skills": ["Network Configuration", "DNS Server Setup", "DHCP Server", "RAID", "NFS/SMB"],
                "resources": [
                    "Red Hat System Administration I (RH124)",
                    "Windows Server Networking Guide",
                    "Storage Networking Fundamentals",
                ],
                "estimated_hours": 45,
            },
        ],
        "intermediate_to_advanced": [
            {
                "title": "Advanced Administration and Automation",
                "description": "Automate with scripts, manage AD at scale, and implement monitoring.",
                "skills": ["Advanced Bash/PowerShell", "Ansible", "Active Directory GPOs", "Monitoring (Nagios/Zabbix)", "Patch Management"],
                "resources": [
                    "Red Hat System Administration II (RH134)",
                    "PowerShell in a Month of Lunches",
                    "Ansible for DevOps",
                ],
                "estimated_hours": 60,
            },
        ],
        "advanced_to_expert": [
            {
                "title": "Enterprise Architecture and Disaster Recovery",
                "description": "Design enterprise infrastructure, implement HA, and plan DR.",
                "skills": ["High Availability", "Disaster Recovery", "Capacity Planning", "Enterprise AD Design", "Kernel Tuning"],
                "resources": [
                    "Red Hat Certified Engineer (RHCE) Study Guide",
                    "Microsoft MCSA/MCSE Study Paths",
                    "Practice of System and Network Administration (Addison-Wesley)",
                ],
                "estimated_hours": 80,
            },
        ],
    },
    "devops": {
        "beginner_to_intermediate": [
            {
                "title": "DevOps Foundations",
                "description": "Understand DevOps culture, version control, and basic CI/CD.",
                "skills": ["Git", "GitHub/GitLab", "Basic CI/CD", "Linux Basics", "Docker Basics"],
                "resources": [
                    "The Phoenix Project (novel)",
                    "GitHub Learning Lab",
                    "Docker Getting Started Guide",
                ],
                "estimated_hours": 40,
            },
            {
                "title": "CI/CD and Containerization",
                "description": "Build CI/CD pipelines and containerize applications.",
                "skills": ["GitHub Actions / Jenkins", "Docker Compose", "Container Registry", "Automated Testing"],
                "resources": [
                    "GitHub Actions Documentation",
                    "Docker Deep Dive by Nigel Poulton",
                    "Jenkins: The Definitive Guide (O'Reilly)",
                ],
                "estimated_hours": 50,
            },
        ],
        "intermediate_to_advanced": [
            {
                "title": "Kubernetes and Infrastructure as Code",
                "description": "Orchestrate containers and manage infrastructure declaratively.",
                "skills": ["Kubernetes", "Helm", "Terraform", "Ansible", "ArgoCD"],
                "resources": [
                    "Certified Kubernetes Administrator (CKA) Study Guide",
                    "Terraform: Up and Running (O'Reilly)",
                    "Kubernetes Patterns (O'Reilly)",
                ],
                "estimated_hours": 65,
            },
        ],
        "advanced_to_expert": [
            {
                "title": "Platform Engineering and SRE",
                "description": "Build internal developer platforms, implement SRE practices, and drive observability.",
                "skills": ["Platform Engineering", "SRE", "Observability (Prometheus/Grafana)", "Chaos Engineering", "GitOps"],
                "resources": [
                    "Site Reliability Engineering (Google SRE Book)",
                    "Team Topologies by Skelton & Pais",
                    "Observability Engineering (O'Reilly)",
                ],
                "estimated_hours": 80,
            },
        ],
    },
    "programming": {
        "beginner_to_intermediate": [
            {
                "title": "Programming Foundations",
                "description": "Learn a first programming language, data structures, and algorithmic thinking.",
                "skills": ["Python Basics", "Variables/Functions/Classes", "Lists/Dicts/Sets", "File I/O", "Error Handling"],
                "resources": [
                    "Automate the Boring Stuff with Python (free online)",
                    "CS50 by Harvard (edX)",
                    "LeetCode Easy Problems",
                ],
                "estimated_hours": 50,
            },
            {
                "title": "Data Structures and Algorithms",
                "description": "Understand common data structures, sorting, searching, and complexity analysis.",
                "skills": ["Arrays", "Linked Lists", "Stacks/Queues", "Trees", "Big-O Notation", "Sorting Algorithms"],
                "resources": [
                    "Grokking Algorithms (Manning)",
                    "NeetCode 150 Problem List",
                    "MIT 6.006 Introduction to Algorithms (OCW)",
                ],
                "estimated_hours": 60,
            },
        ],
        "intermediate_to_advanced": [
            {
                "title": "Software Design and API Development",
                "description": "Design clean code, build APIs, and work with databases.",
                "skills": ["Design Patterns", "REST API Design", "SQL/NoSQL", "Testing (unit/integration)", "Git Workflows"],
                "resources": [
                    "Clean Code by Robert C. Martin",
                    "FastAPI / Flask Documentation",
                    "Refactoring by Martin Fowler",
                ],
                "estimated_hours": 60,
            },
        ],
        "advanced_to_expert": [
            {
                "title": "System Design and Distributed Systems",
                "description": "Architect scalable systems, understand distributed computing, and contribute to open source.",
                "skills": ["System Design", "Microservices", "Message Queues", "Caching", "Concurrency"],
                "resources": [
                    "Designing Data-Intensive Applications (O'Reilly)",
                    "System Design Interview by Alex Xu",
                    "MIT 6.824 Distributed Systems (OCW)",
                ],
                "estimated_hours": 80,
            },
        ],
    },
    "databases": {
        "beginner_to_intermediate": [
            {
                "title": "Relational Database Fundamentals",
                "description": "Learn SQL, normalization, and basic database design.",
                "skills": ["SQL CRUD", "JOINs", "Normalization (1NF-3NF)", "ER Diagrams", "Basic Indexing"],
                "resources": [
                    "SQL for Data Scientists (Renee Teate)",
                    "PostgreSQL Official Tutorial",
                    "W3Schools SQL Tutorial",
                ],
                "estimated_hours": 40,
            },
            {
                "title": "Database Administration Basics",
                "description": "Install, configure, back up, and monitor databases.",
                "skills": ["Installation/Configuration", "Backup/Restore", "User Management", "Basic Monitoring"],
                "resources": [
                    "PostgreSQL Administration Cookbook",
                    "MySQL Documentation - Getting Started",
                    "MongoDB University Free Courses",
                ],
                "estimated_hours": 45,
            },
        ],
        "intermediate_to_advanced": [
            {
                "title": "Performance Tuning and Advanced SQL",
                "description": "Optimize queries, understand execution plans, and implement advanced features.",
                "skills": ["EXPLAIN ANALYZE", "Index Optimization", "Partitioning", "Stored Procedures", "Window Functions"],
                "resources": [
                    "SQL Performance Explained by Markus Winand",
                    "Use the Index, Luke! (use-the-index-luke.com)",
                    "High Performance MySQL (O'Reilly)",
                ],
                "estimated_hours": 55,
            },
        ],
        "advanced_to_expert": [
            {
                "title": "Distributed Databases and Architecture",
                "description": "Design for scale: replication, sharding, and distributed consensus.",
                "skills": ["Replication (sync/async)", "Sharding Strategies", "MVCC", "Consensus (Raft/Paxos)", "NewSQL"],
                "resources": [
                    "Designing Data-Intensive Applications (O'Reilly)",
                    "CockroachDB Architecture Documentation",
                    "Jepsen.io - Distributed Systems Safety Research",
                ],
                "estimated_hours": 70,
            },
        ],
    },
}

# ---------------------------------------------------------------------------
# Certification mapping per domain
# ---------------------------------------------------------------------------
_CERTIFICATIONS: dict[str, dict[str, List[str]]] = {
    "networking": {
        "beginner": ["CompTIA Network+"],
        "intermediate": ["Cisco CCNA", "Juniper JNCIA"],
        "advanced": ["Cisco CCNP Enterprise", "Juniper JNCIS"],
        "expert": ["Cisco CCIE Enterprise", "Juniper JNCIE"],
    },
    "cybersecurity": {
        "beginner": ["CompTIA Security+"],
        "intermediate": ["CompTIA CySA+", "CEH (Certified Ethical Hacker)"],
        "advanced": ["OSCP", "GIAC GSEC", "CompTIA CASP+"],
        "expert": ["CISSP", "OSEP", "GIAC GSE"],
    },
    "help_desk": {
        "beginner": ["CompTIA A+", "Google IT Support Certificate"],
        "intermediate": ["CompTIA A+ (full)", "HDI Desktop Support Technician"],
        "advanced": ["HDI Support Center Analyst", "ITIL 4 Foundation"],
        "expert": ["ITIL 4 Managing Professional", "HDI Support Center Manager"],
    },
    "data_analytics": {
        "beginner": ["Google Data Analytics Certificate"],
        "intermediate": ["Microsoft PL-300 (Power BI)", "Tableau Desktop Specialist"],
        "advanced": ["Google Professional Data Engineer", "dbt Certification"],
        "expert": ["Certified Analytics Professional (CAP)"],
    },
    "ai_ml": {
        "beginner": ["Google AI/ML Certificate", "IBM AI Engineering Certificate"],
        "intermediate": ["AWS Machine Learning Specialty", "TensorFlow Developer Certificate"],
        "advanced": ["Google Professional ML Engineer"],
        "expert": ["Deep Learning Specialization + Research Publications"],
    },
    "cloud_computing": {
        "beginner": ["AWS Cloud Practitioner", "Azure Fundamentals (AZ-900)"],
        "intermediate": ["AWS Solutions Architect Associate", "Azure Administrator (AZ-104)"],
        "advanced": ["AWS Solutions Architect Professional", "Azure Solutions Architect (AZ-305)"],
        "expert": ["AWS All Specialties", "Google Professional Cloud Architect"],
    },
    "system_administration": {
        "beginner": ["CompTIA A+", "CompTIA Linux+"],
        "intermediate": ["Red Hat RHCSA", "Microsoft MCA"],
        "advanced": ["Red Hat RHCE", "MCSA Windows Server"],
        "expert": ["Red Hat RHCA", "Microsoft Certified: Azure Solutions Architect"],
    },
    "devops": {
        "beginner": ["Docker Certified Associate (DCA)"],
        "intermediate": ["CKA (Certified Kubernetes Administrator)", "HashiCorp Terraform Associate"],
        "advanced": ["CKAD", "AWS DevOps Engineer Professional"],
        "expert": ["CKS (Certified Kubernetes Security Specialist)", "Google Professional DevOps Engineer"],
    },
    "programming": {
        "beginner": ["Python Institute PCEP", "freeCodeCamp Certifications"],
        "intermediate": ["Python Institute PCAP", "Oracle Java SE Programmer"],
        "advanced": ["AWS Developer Associate", "System Design Proficiency"],
        "expert": ["Competitive Programming (ICPC level)", "Open Source Maintainership"],
    },
    "databases": {
        "beginner": ["Oracle Database SQL Certified Associate"],
        "intermediate": ["PostgreSQL Associate Certification", "MongoDB Associate DBA"],
        "advanced": ["Oracle Database Administrator Certified Professional", "AWS Database Specialty"],
        "expert": ["Oracle Database Administrator Certified Master", "CockroachDB Certified"],
    },
}

# Duration estimates for level transitions
_DURATION_ESTIMATES: dict[str, str] = {
    "beginner_to_intermediate": "2-4 months",
    "beginner_to_advanced": "6-9 months",
    "beginner_to_expert": "12-18 months",
    "intermediate_to_advanced": "3-5 months",
    "intermediate_to_expert": "8-12 months",
    "advanced_to_expert": "4-6 months",
}


# ---------------------------------------------------------------------------
# LearningPath generator
# ---------------------------------------------------------------------------
class LearningPath:
    """Generates personalized learning paths for IT professionals."""

    def __init__(self, professor: MultiLLMProfessor) -> None:
        self.professor = professor

    async def generate(
        self,
        domain: str,
        current_level: str = "beginner",
        target_level: str = "expert",
        time_frame: str = "6 months",
    ) -> LearningPlan:
        """
        Generate a structured learning plan from *current_level* to *target_level*
        in *domain*, considering the desired *time_frame*.
        """
        current_level = current_level.lower()
        target_level = target_level.lower()

        # Validate levels
        if current_level not in _LEVEL_ORDER:
            current_level = "beginner"
        if target_level not in _LEVEL_ORDER:
            target_level = "expert"

        # Ensure target is above current
        if _LEVEL_ORDER.get(target_level, 3) <= _LEVEL_ORDER.get(current_level, 0):
            target_level = "expert"

        # Collect milestones for all transitions between current and target
        milestones = self._collect_milestones(domain, current_level, target_level)

        # If no predefined milestones, generate dynamically
        if not milestones:
            milestones = await self._generate_dynamic_milestones(
                domain, current_level, target_level,
            )

        # Gather certifications for the target level
        certifications = self._get_certifications(domain, current_level, target_level)

        # Aggregate all unique resources
        all_resources = self._aggregate_resources(milestones)

        # Estimate duration
        duration = self._estimate_duration(current_level, target_level)

        return LearningPlan(
            domain=domain,
            current_level=current_level,
            target_level=target_level,
            milestones=milestones,
            estimated_duration=duration,
            resources=all_resources,
            certifications=certifications,
        )

    # ------------------------------------------------------------------
    # Internal helpers
    # ------------------------------------------------------------------
    @staticmethod
    def _collect_milestones(
        domain: str, current: str, target: str,
    ) -> List[Milestone]:
        """Collect predefined milestones for all level transitions in the path."""
        domain_milestones = _MILESTONES.get(domain, {})
        transitions = _get_transitions(current, target)

        result: List[Milestone] = []
        for transition in transitions:
            ms_list = domain_milestones.get(transition, [])
            for ms_dict in ms_list:
                result.append(Milestone(
                    title=ms_dict.get("title", ""),
                    description=ms_dict.get("description", ""),
                    skills=ms_dict.get("skills", []),
                    resources=ms_dict.get("resources", []),
                    estimated_hours=ms_dict.get("estimated_hours", 20),
                ))

        return result

    async def _generate_dynamic_milestones(
        self, domain: str, current: str, target: str,
    ) -> List[Milestone]:
        """Generate milestones dynamically using the LLM professor."""
        prompt = (
            f"Create a learning path for an IT professional going from '{current}' "
            f"to '{target}' level in '{domain}'.\n\n"
            f"Provide 3-5 milestones in this format:\n"
            f"MILESTONE: <title>\n"
            f"DESCRIPTION: <1-2 sentences>\n"
            f"SKILLS: <comma-separated>\n"
            f"RESOURCES: <comma-separated>\n"
            f"HOURS: <estimated hours>\n"
            f"---\n"
        )

        try:
            result = await self.professor.query(
                prompt=prompt,
                system_prompt="You are a senior IT career coach creating learning paths.",
            )
            return self._parse_dynamic_milestones(result.get("answer", ""))
        except Exception:
            return [Milestone(
                title=f"{domain.replace('_', ' ').title()}: {current} to {target}",
                description=f"Follow a structured learning plan to advance from {current} to {target} in {domain}.",
                skills=[f"Core {domain} skills"],
                resources=[f"Search for {domain} learning resources at the {target} level"],
                estimated_hours=100,
            )]

    @staticmethod
    def _parse_dynamic_milestones(raw: str) -> List[Milestone]:
        """Parse LLM-generated milestones from text."""
        import re
        milestones: List[Milestone] = []
        blocks = re.split(r"---+", raw)

        for block in blocks:
            block = block.strip()
            if not block:
                continue

            title = description = ""
            skills: List[str] = []
            resources: List[str] = []
            hours = 20

            for line in block.splitlines():
                s = line.strip()
                u = s.upper()
                if u.startswith("MILESTONE:"):
                    title = s[10:].strip()
                elif u.startswith("DESCRIPTION:"):
                    description = s[12:].strip()
                elif u.startswith("SKILLS:"):
                    skills = [x.strip() for x in s[7:].split(",") if x.strip()]
                elif u.startswith("RESOURCES:"):
                    resources = [x.strip() for x in s[10:].split(",") if x.strip()]
                elif u.startswith("HOURS:"):
                    try:
                        hours = int(re.search(r"\d+", s[6:]).group())  # type: ignore
                    except (AttributeError, ValueError):
                        hours = 20

            if title:
                milestones.append(Milestone(
                    title=title,
                    description=description,
                    skills=skills,
                    resources=resources,
                    estimated_hours=hours,
                ))

        return milestones

    @staticmethod
    def _get_certifications(
        domain: str, current: str, target: str,
    ) -> List[str]:
        """Collect relevant certifications for the target level."""
        domain_certs = _CERTIFICATIONS.get(domain, {})
        certs: List[str] = []

        levels_in_path = _get_levels_in_path(current, target)
        for level in levels_in_path:
            level_certs = domain_certs.get(level, [])
            certs.extend(c for c in level_certs if c not in certs)

        return certs

    @staticmethod
    def _aggregate_resources(milestones: List[Milestone]) -> List[str]:
        """Collect unique resources from all milestones."""
        seen: set[str] = set()
        resources: List[str] = []
        for ms in milestones:
            for r in ms.resources:
                if r not in seen:
                    seen.add(r)
                    resources.append(r)
        return resources

    @staticmethod
    def _estimate_duration(current: str, target: str) -> str:
        """Return a human-readable estimated duration."""
        key = f"{current}_to_{target}"
        return _DURATION_ESTIMATES.get(key, "6-12 months")


# ---------------------------------------------------------------------------
# Utility functions
# ---------------------------------------------------------------------------
def _get_transitions(current: str, target: str) -> List[str]:
    """Return the list of transition keys needed from current to target."""
    ordered_levels = ["beginner", "intermediate", "advanced", "expert"]
    start = ordered_levels.index(current) if current in ordered_levels else 0
    end = ordered_levels.index(target) if target in ordered_levels else len(ordered_levels) - 1

    transitions: List[str] = []
    for i in range(start, end):
        key = f"{ordered_levels[i]}_to_{ordered_levels[i+1]}"
        transitions.append(key)
    return transitions


def _get_levels_in_path(current: str, target: str) -> List[str]:
    """Return the ordered list of levels from current (exclusive) to target (inclusive)."""
    ordered_levels = ["beginner", "intermediate", "advanced", "expert"]
    start = ordered_levels.index(current) if current in ordered_levels else 0
    end = ordered_levels.index(target) if target in ordered_levels else len(ordered_levels) - 1
    return ordered_levels[start + 1: end + 1]
