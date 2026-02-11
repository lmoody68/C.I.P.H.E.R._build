"""
C.I.P.H.E.R. v3.0 -- Resume Rewriter Service
Mock implementation with role-specific content.
Designed to be swapped to real LLM orchestration later.
"""

from typing import Dict, List

# ---------------------------------------------------------------------------
# Role-specific content templates
# ---------------------------------------------------------------------------

ROLE_SKILLS: Dict[str, List[str]] = {
    # General IT
    "IT Support Specialist": [
        "Windows/macOS/Linux", "Active Directory", "Office 365", "Ticketing Systems",
        "Hardware Troubleshooting", "TCP/IP", "VPN", "Remote Desktop", "ITIL", "PowerShell",
    ],
    "Help Desk Technician": [
        "ServiceNow", "Zendesk", "Active Directory", "Windows 10/11", "Office 365",
        "Remote Support", "TCP/IP", "Printer Management", "Password Resets", "ITIL",
    ],
    "System Administrator": [
        "Linux (RHEL/Ubuntu)", "Windows Server", "Active Directory", "VMware", "Ansible",
        "Bash Scripting", "PowerShell", "DNS/DHCP", "Backup & Recovery", "Monitoring (Nagios/Zabbix)",
    ],
    # Networking
    "Network Engineer": [
        "Cisco IOS", "BGP/OSPF", "VLANs", "Firewall (ASA/Palo Alto)", "Wireshark",
        "SD-WAN", "TCP/IP", "QoS", "Network Automation (Python)", "MPLS",
    ],
    "Network Administrator": [
        "Cisco Switches/Routers", "VLANs", "DNS/DHCP", "Firewall Management",
        "Wireless (Meraki/Aruba)", "VPN", "SolarWinds", "Cable Management", "TCP/IP", "SNMP",
    ],
    "Network Architect": [
        "Enterprise Network Design", "SD-WAN", "BGP/OSPF/EIGRP", "Cloud Networking (AWS VPC)",
        "Palo Alto/Fortinet", "Network Segmentation", "Capacity Planning", "MPLS", "Zero Trust", "Visio/Lucidchart",
    ],
    # Security
    "SOC Analyst": [
        "SIEM (Splunk/QRadar)", "Incident Response", "Threat Hunting", "Wireshark",
        "MITRE ATT&CK", "EDR (CrowdStrike)", "Log Analysis", "Phishing Analysis", "SOAR", "Vulnerability Scanning",
    ],
    "Cybersecurity Analyst": [
        "Vulnerability Assessment", "Nessus/Qualys", "SIEM", "Incident Response",
        "Risk Assessment", "Compliance (NIST/ISO 27001)", "Endpoint Security", "IDS/IPS", "Firewall Management", "Security Auditing",
    ],
    "Security Engineer": [
        "Firewall Engineering", "IAM (Okta/Azure AD)", "SIEM Architecture", "Penetration Testing",
        "Cloud Security (AWS/Azure)", "Zero Trust", "PKI/Encryption", "DevSecOps", "Container Security", "Terraform",
    ],
    "Penetration Tester": [
        "Kali Linux", "Burp Suite", "Metasploit", "Nmap", "OWASP Top 10",
        "Web App Testing", "Network Pen Testing", "Social Engineering", "Report Writing", "Python/Bash Scripting",
    ],
    # Cloud
    "Cloud Engineer": [
        "AWS (EC2/S3/Lambda)", "Azure", "Terraform", "Docker", "Kubernetes",
        "CI/CD (Jenkins/GitHub Actions)", "CloudFormation", "Monitoring (CloudWatch)", "Linux", "Python",
    ],
    "Cloud Architect": [
        "AWS Well-Architected Framework", "Azure Architecture", "Multi-Cloud Strategy",
        "Terraform/Pulumi", "Kubernetes", "Serverless", "Cost Optimization", "Security Architecture", "Microservices", "High Availability Design",
    ],
    "DevOps Engineer": [
        "Docker", "Kubernetes", "Terraform", "CI/CD (Jenkins/GitLab CI)", "AWS/Azure",
        "Ansible", "Prometheus/Grafana", "Git", "Python/Bash", "Infrastructure as Code",
    ],
    "SRE": [
        "Kubernetes", "Prometheus/Grafana", "Incident Management", "SLOs/SLIs/Error Budgets",
        "Terraform", "Python/Go", "Linux", "Distributed Systems", "Load Balancing", "Chaos Engineering",
    ],
    # Development
    "Software Engineer": [
        "Python", "Java", "JavaScript/TypeScript", "Git", "REST APIs",
        "SQL/NoSQL", "Docker", "CI/CD", "Unit Testing", "Agile/Scrum",
    ],
    "Full Stack Developer": [
        "React", "Node.js", "TypeScript", "Python", "PostgreSQL/MongoDB",
        "REST/GraphQL APIs", "Docker", "Git", "HTML/CSS", "AWS/Azure",
    ],
    "Backend Developer": [
        "Python (Django/FastAPI)", "Java (Spring Boot)", "SQL/PostgreSQL", "Redis",
        "REST APIs", "Docker", "Microservices", "Message Queues (Kafka/RabbitMQ)", "Git", "Unit Testing",
    ],
    "Frontend Developer": [
        "React", "TypeScript", "HTML5/CSS3", "JavaScript (ES6+)", "Redux/Context API",
        "Responsive Design", "Webpack/Vite", "Jest/Testing Library", "Git", "Figma",
    ],
    # Data
    "Data Engineer": [
        "Python", "SQL", "Apache Spark", "Airflow", "AWS (S3/Glue/Redshift)",
        "ETL Pipelines", "Kafka", "dbt", "Data Modeling", "Snowflake",
    ],
    "Data Analyst": [
        "SQL", "Python (Pandas/NumPy)", "Tableau/Power BI", "Excel", "Statistical Analysis",
        "Data Visualization", "ETL", "A/B Testing", "R", "Google Analytics",
    ],
    "ML Engineer": [
        "Python", "TensorFlow/PyTorch", "scikit-learn", "MLOps (MLflow/Kubeflow)",
        "AWS SageMaker", "Feature Engineering", "Model Deployment", "SQL", "Docker", "Git",
    ],
    "Database Administrator": [
        "SQL Server", "PostgreSQL", "Oracle", "MySQL", "Performance Tuning",
        "Backup & Recovery", "Replication", "High Availability", "Database Security", "Monitoring",
    ],
    # Management
    "IT Project Manager": [
        "Agile/Scrum", "JIRA", "Stakeholder Management", "Budget Management",
        "Risk Assessment", "Resource Planning", "PMP/PRINCE2", "MS Project", "Confluence", "Vendor Management",
    ],
    "IT Director": [
        "Strategic Planning", "Budget Management", "Team Leadership", "Vendor Management",
        "IT Governance", "Cloud Strategy", "Security Compliance", "Digital Transformation", "ITIL", "Executive Reporting",
    ],
    "Engineering Manager": [
        "Team Leadership", "Agile/Scrum", "Technical Roadmaps", "Hiring & Mentoring",
        "Performance Reviews", "Architecture Decisions", "Stakeholder Communication", "JIRA/Confluence", "CI/CD", "Code Reviews",
    ],
}

ROLE_SUMMARIES: Dict[str, str] = {
    "IT Support Specialist": "Detail-oriented IT Support Specialist with hands-on experience resolving hardware, software, and network issues for enterprise environments. Adept at managing ticket queues, documenting solutions, and delivering exceptional end-user support.",
    "Help Desk Technician": "Customer-focused Help Desk Technician skilled in first-contact resolution, remote troubleshooting, and Active Directory administration. Proven ability to handle high-volume ticket environments while maintaining SLA compliance.",
    "System Administrator": "Experienced System Administrator with expertise in managing Windows and Linux server environments, virtualization, and automated provisioning. Strong track record of maintaining 99.9% uptime across enterprise infrastructure.",
    "Network Engineer": "Results-driven Network Engineer with deep expertise in routing, switching, and firewall technologies. Experienced in designing, implementing, and optimizing enterprise networks for high availability and performance.",
    "Network Administrator": "Dedicated Network Administrator with extensive experience maintaining LAN/WAN infrastructure, wireless networks, and VPN solutions. Skilled in proactive monitoring and rapid incident resolution.",
    "Network Architect": "Strategic Network Architect with a proven ability to design scalable, secure enterprise network architectures. Experienced in SD-WAN transformation, cloud networking, and Zero Trust implementations.",
    "SOC Analyst": "Vigilant SOC Analyst with expertise in real-time threat monitoring, incident response, and SIEM operations. Experienced in triaging security alerts, conducting threat hunts, and reducing mean time to detection.",
    "Cybersecurity Analyst": "Analytical Cybersecurity Analyst experienced in vulnerability assessment, risk management, and compliance frameworks. Skilled in identifying threats and implementing security controls to protect organizational assets.",
    "Security Engineer": "Innovative Security Engineer with expertise in designing and implementing security architectures across cloud and on-premises environments. Experienced in automation, IAM, and DevSecOps integration.",
    "Penetration Tester": "Skilled Penetration Tester with hands-on experience in web application, network, and social engineering assessments. Adept at identifying critical vulnerabilities and delivering actionable remediation guidance.",
    "Cloud Engineer": "Cloud-native Engineer with strong experience building and managing infrastructure on AWS and Azure. Proficient in Infrastructure as Code, containerization, and CI/CD pipeline automation.",
    "Cloud Architect": "Visionary Cloud Architect with expertise in designing multi-cloud, highly available architectures. Experienced in cost optimization, security best practices, and migration strategies for enterprise workloads.",
    "DevOps Engineer": "Automation-focused DevOps Engineer with deep experience in CI/CD pipelines, container orchestration, and Infrastructure as Code. Proven track record of accelerating deployment velocity while improving reliability.",
    "SRE": "Reliability-focused Site Reliability Engineer experienced in defining SLOs, managing incident response, and building observability platforms. Skilled in balancing feature velocity with system stability.",
    "Software Engineer": "Versatile Software Engineer with experience across the full development lifecycle. Proficient in multiple programming languages and frameworks, with a focus on clean code, testing, and agile delivery.",
    "Full Stack Developer": "Capable Full Stack Developer experienced in building responsive web applications from frontend to backend. Skilled in modern JavaScript frameworks, RESTful APIs, and database design.",
    "Backend Developer": "Performance-oriented Backend Developer with expertise in building scalable APIs, microservices, and data pipelines. Experienced in Python and Java ecosystems with a focus on reliability and clean architecture.",
    "Frontend Developer": "Creative Frontend Developer with a passion for building intuitive, accessible user interfaces. Proficient in React, TypeScript, and modern CSS with a strong eye for design and performance optimization.",
    "Data Engineer": "Data-driven Engineer with expertise in building robust ETL pipelines, data warehouses, and real-time streaming solutions. Experienced in cloud data platforms and modern data stack tools.",
    "Data Analyst": "Insightful Data Analyst with strong skills in SQL, Python, and visualization tools. Experienced in transforming raw data into actionable business insights and building interactive dashboards.",
    "ML Engineer": "Machine Learning Engineer with hands-on experience in model development, training, and production deployment. Skilled in deep learning frameworks, MLOps pipelines, and feature engineering.",
    "Database Administrator": "Meticulous Database Administrator with expertise in performance tuning, high availability, and disaster recovery across multiple RDBMS platforms. Proven track record of maintaining data integrity at scale.",
    "IT Project Manager": "Organized IT Project Manager with extensive experience leading cross-functional technology projects from initiation to delivery. PMP-certified with a strong focus on stakeholder communication and risk mitigation.",
    "IT Director": "Strategic IT Director with a track record of aligning technology initiatives with business objectives. Experienced in managing teams, budgets, and vendor relationships across enterprise IT operations.",
    "Engineering Manager": "People-focused Engineering Manager with experience building and mentoring high-performing development teams. Skilled in technical roadmap planning, agile delivery, and cross-functional collaboration.",
}

ROLE_EXPERIENCE: Dict[str, List[str]] = {
    "SOC Analyst": [
        "SOC Analyst | CyberDefense Corp | 2022-Present: Monitored 50,000+ daily SIEM alerts, triaged incidents, and escalated critical threats. Reduced mean time to detection (MTTD) by 40% through optimized detection rules.",
        "Junior SOC Analyst | SecureNet Solutions | 2020-2022: Conducted phishing email analysis and malware triage for 3,000-user organization. Created 25+ custom Splunk dashboards for executive reporting.",
        "Security Intern | TechGuard Inc | 2019-2020: Assisted with vulnerability scanning using Nessus, documented findings, and supported quarterly penetration testing engagements.",
    ],
    "Network Engineer": [
        "Senior Network Engineer | NetCore Systems | 2021-Present: Designed and deployed SD-WAN solution across 45 branch offices, reducing WAN costs by 50%. Managed Cisco and Palo Alto infrastructure with 99.99% uptime.",
        "Network Engineer | DataLink Corp | 2018-2021: Configured BGP/OSPF routing for multi-site enterprise network. Led firewall migration from ASA to Palo Alto, improving threat detection by 60%.",
        "Junior Network Engineer | ConnectIT LLC | 2016-2018: Maintained LAN/WAN for 500+ users, configured VLANs, managed wireless infrastructure, and resolved escalated network incidents.",
    ],
    "Cloud Architect": [
        "Cloud Architect | CloudFirst Inc | 2021-Present: Designed multi-region AWS architecture supporting 10M+ daily transactions with 99.99% availability. Led cost optimization initiative saving $2.1M annually.",
        "Senior Cloud Engineer | ScaleUp Technologies | 2018-2021: Architected migration of 200+ on-premises applications to AWS/Azure hybrid cloud. Implemented Infrastructure as Code with Terraform across all environments.",
        "Cloud Engineer | InnovateTech | 2016-2018: Built and managed Kubernetes clusters for microservices deployment. Created CI/CD pipelines reducing deployment time from days to minutes.",
    ],
}

ROLE_EDUCATION = [
    "B.S. Computer Science -- State University, 2019",
    "A.S. Information Technology -- Community College, 2017",
]

ROLE_CERTIFICATIONS: Dict[str, List[str]] = {
    "SOC Analyst": ["CompTIA Security+", "Splunk Core Certified User", "CySA+", "GIAC GSEC"],
    "Cybersecurity Analyst": ["CompTIA Security+", "CySA+", "CISSP (Associate)", "CEH"],
    "Security Engineer": ["CISSP", "AWS Security Specialty", "CompTIA Security+", "CCSP"],
    "Penetration Tester": ["OSCP", "CEH", "CompTIA PenTest+", "GPEN"],
    "Network Engineer": ["CCNA", "CCNP Enterprise", "CompTIA Network+", "Palo Alto PCNSA"],
    "Network Administrator": ["CCNA", "CompTIA Network+", "CompTIA A+", "Meraki CMNA"],
    "Network Architect": ["CCNP Enterprise", "CCIE (Written)", "AWS Advanced Networking", "PCNSE"],
    "Cloud Engineer": ["AWS Solutions Architect Associate", "Terraform Associate", "CKA", "Azure AZ-104"],
    "Cloud Architect": ["AWS Solutions Architect Professional", "Azure Solutions Architect Expert", "GCP Professional Cloud Architect", "Terraform Associate"],
    "DevOps Engineer": ["AWS DevOps Professional", "CKA", "Terraform Associate", "Docker DCA"],
    "SRE": ["CKA", "AWS DevOps Professional", "Google SRE Certificate", "Terraform Associate"],
    "System Administrator": ["CompTIA A+", "CompTIA Server+", "RHCSA", "MCSA"],
    "IT Support Specialist": ["CompTIA A+", "CompTIA Network+", "ITIL Foundation", "Microsoft 365 Fundamentals"],
    "Help Desk Technician": ["CompTIA A+", "ITIL Foundation", "HDI Desktop Support Technician", "Microsoft 365 Fundamentals"],
    "Software Engineer": ["AWS Developer Associate", "Oracle Java SE Certification", "Scrum Master (CSM)"],
    "Full Stack Developer": ["AWS Developer Associate", "Meta Front-End Developer Certificate", "MongoDB Associate Developer"],
    "Backend Developer": ["AWS Developer Associate", "Oracle Java SE Certification", "Redis Certified Developer"],
    "Frontend Developer": ["Meta Front-End Developer Certificate", "Google UX Design Certificate", "AWS Cloud Practitioner"],
    "Data Engineer": ["AWS Data Analytics Specialty", "Databricks Data Engineer Associate", "Google Data Engineer"],
    "Data Analyst": ["Google Data Analytics Certificate", "Tableau Desktop Specialist", "Microsoft Power BI Data Analyst"],
    "ML Engineer": ["AWS Machine Learning Specialty", "TensorFlow Developer Certificate", "Google ML Engineer"],
    "Database Administrator": ["Oracle DBA Certified Professional", "Microsoft Azure Database Administrator", "PostgreSQL Certified Professional"],
    "IT Project Manager": ["PMP", "Certified Scrum Master (CSM)", "ITIL Foundation", "CompTIA Project+"],
    "IT Director": ["PMP", "ITIL Expert", "CISSP", "CGEIT"],
    "Engineering Manager": ["PMP", "Certified Scrum Master (CSM)", "AWS Solutions Architect Associate"],
}


def _get_default_experience(role: str) -> List[str]:
    """Return role-specific experience or generate generic entries."""
    if role in ROLE_EXPERIENCE:
        return ROLE_EXPERIENCE[role]
    return [
        f"Senior {role} | TechCorp Inc. | 2022-Present: Led cross-functional initiatives resulting in 30% efficiency gains. Managed key projects from planning through delivery with measurable business impact.",
        f"{role} | DataSystems LLC | 2019-2022: Implemented process improvements and automation that reduced manual workload by 45%. Collaborated with stakeholders to align technical solutions with business goals.",
        f"Junior {role} | StartupXYZ | 2017-2019: Supported day-to-day operations, contributed to team projects, and developed foundational skills in core technologies. Recognized for rapid learning and reliability.",
    ]


def _get_skills(role: str) -> List[str]:
    """Return role-specific skills or a sensible default."""
    return ROLE_SKILLS.get(role, [
        "Python", "Linux", "AWS", "Docker", "Kubernetes",
        "Terraform", "CI/CD", "Networking", "Security", "SQL",
    ])


def _get_summary(role: str) -> str:
    """Return role-specific professional summary."""
    return ROLE_SUMMARIES.get(
        role,
        f"Results-driven {role} with extensive experience in IT infrastructure, cloud services, and security operations. Proven track record of optimizing systems and delivering high-impact solutions.",
    )


def _get_certifications(role: str) -> List[str]:
    """Return role-specific certifications or defaults."""
    return ROLE_CERTIFICATIONS.get(role, ["CompTIA Security+", "AWS Solutions Architect Associate", "CCNA"])


# ---------------------------------------------------------------------------
# Public service functions
# ---------------------------------------------------------------------------

def rewrite_role_based(target_role: str) -> dict:
    """
    Generate a full resume template tailored to a specific IT role.
    No existing resume needed -- builds from scratch.
    """
    return {
        "summary": _get_summary(target_role),
        "skills": _get_skills(target_role),
        "experience": _get_default_experience(target_role),
        "education": ROLE_EDUCATION,
        "certifications": _get_certifications(target_role),
        "improvements": [
            f"Structured resume for {target_role} position",
            f"Added industry-standard {target_role} keywords and skills",
            "Organized sections by relevance to target role",
            "Included role-appropriate certifications and training",
            "Applied ATS-friendly formatting",
        ],
    }


def rewrite_jd_match(resume_text: str, job_description: str, target_role: str) -> dict:
    """
    Rewrite an existing resume to align with a specific job description.
    Mock implementation -- will be replaced with LLM call.
    """
    # In production, this would parse the JD for keywords and rewrite sections
    # For now, return role-specific content augmented with JD-matching notes
    return {
        "summary": _get_summary(target_role),
        "skills": _get_skills(target_role),
        "experience": _get_default_experience(target_role),
        "education": ROLE_EDUCATION,
        "certifications": _get_certifications(target_role),
        "improvements": [
            "Aligned skills section with job description keywords",
            "Reordered experience bullets to highlight JD-relevant achievements",
            "Added quantified metrics matching job requirements",
            "Incorporated role-specific terminology from job posting",
            f"Tailored professional summary for {target_role} role",
            "Optimized resume length and ATS keyword density",
        ],
    }


def rewrite_analysis(resume_text: str, target_role: str) -> dict:
    """
    Analyze an existing resume and generate an improved version.
    Mock implementation -- will be replaced with LLM analysis.
    """
    return {
        "summary": _get_summary(target_role),
        "skills": _get_skills(target_role),
        "experience": _get_default_experience(target_role),
        "education": ROLE_EDUCATION,
        "certifications": _get_certifications(target_role),
        "improvements": [
            "Strengthened action verbs throughout experience section",
            "Added measurable achievements with specific metrics (%, $, #)",
            "Improved skills section organization and keyword coverage",
            "Enhanced professional summary with quantified impact statements",
            "Removed filler language and redundant phrases",
            f"Optimized resume structure for {target_role} applications",
        ],
    }
