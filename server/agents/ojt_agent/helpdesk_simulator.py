"""
Help Desk Simulator - Simulates realistic help desk ticket handling for OJT.

Generates tickets across categories: password reset, network issues,
software install, hardware failure, security incident, performance issue.
Evaluates trainee responses against expected resolutions.
"""

import uuid
from dataclasses import dataclass, field
from typing import Dict, List, Optional

from server.orchestration.multi_llm_professor import MultiLLMProfessor


# ---------------------------------------------------------------------------
# Data classes
# ---------------------------------------------------------------------------
@dataclass
class HelpDeskTicket:
    """A simulated help desk ticket for OJT practice."""

    ticket_id: str = field(default_factory=lambda: f"TKT-{uuid.uuid4().hex[:8].upper()}")
    title: str = ""
    description: str = ""
    priority: str = "medium"           # low | medium | high | critical
    category: str = ""                 # password_reset | network_issues | software_install | hardware_failure | security_incident | performance_issue
    domain: str = "help_desk"
    difficulty: str = "medium"         # easy | medium | hard
    user_info: Dict[str, str] = field(default_factory=dict)
    system_info: Dict[str, str] = field(default_factory=dict)
    expected_resolution: str = ""
    expected_steps: List[str] = field(default_factory=list)


@dataclass
class Evaluation:
    """Evaluation of a trainee's response to a help desk ticket."""

    ticket_id: str = ""
    score: float = 0.0                 # 0.0 - 100.0
    feedback: str = ""
    missed_steps: List[str] = field(default_factory=list)
    correct_steps: List[str] = field(default_factory=list)
    time_expected: str = ""            # e.g. "15 minutes"


# ---------------------------------------------------------------------------
# Ticket categories
# ---------------------------------------------------------------------------
TICKET_CATEGORIES = [
    "password_reset",
    "network_issues",
    "software_install",
    "hardware_failure",
    "security_incident",
    "performance_issue",
]

# ---------------------------------------------------------------------------
# Pre-built ticket bank (keyed by category, then difficulty)
# ---------------------------------------------------------------------------
_TICKET_BANK: dict[str, dict[str, List[dict]]] = {
    "password_reset": {
        "easy": [
            {
                "title": "Cannot log in to Windows workstation",
                "description": (
                    "User reports they are locked out of their workstation after "
                    "returning from a 2-week vacation. Error message: 'The referenced "
                    "account is currently locked out and may not be logged on to.'"
                ),
                "priority": "medium",
                "user_info": {"name": "Sarah Johnson", "department": "Marketing", "employee_id": "E-4821"},
                "system_info": {"os": "Windows 11", "hostname": "MKT-WS-042", "domain": "CORP.LOCAL"},
                "expected_resolution": "Unlock the account in Active Directory, verify password expiry policy, and reset password if needed.",
                "expected_steps": [
                    "Verify user identity using employee ID and department.",
                    "Open Active Directory Users and Computers.",
                    "Locate the user account and check the 'Account is locked out' checkbox.",
                    "Unlock the account.",
                    "Check if the password has expired and reset if necessary.",
                    "Have the user test login and set a new password.",
                    "Document the resolution in the ticket.",
                ],
                "time_expected": "10 minutes",
            },
        ],
        "medium": [
            {
                "title": "MFA token not working after phone replacement",
                "description": (
                    "User got a new phone and can no longer generate MFA codes for "
                    "VPN and email access. They need to re-enroll their authenticator app."
                ),
                "priority": "high",
                "user_info": {"name": "David Chen", "department": "Engineering", "employee_id": "E-1203"},
                "system_info": {"mfa_provider": "Microsoft Authenticator", "vpn": "GlobalProtect"},
                "expected_resolution": "Reset MFA enrollment, guide user through re-registration, and verify all MFA-protected services work.",
                "expected_steps": [
                    "Verify user identity with manager approval or security questions.",
                    "Access the identity provider admin console (Azure AD / Okta).",
                    "Revoke existing MFA methods for the user.",
                    "Generate a temporary access pass or bypass code.",
                    "Guide the user through re-enrolling their new device.",
                    "Test MFA on VPN, email, and any other protected resources.",
                    "Document all changes and close the ticket.",
                ],
                "time_expected": "20 minutes",
            },
        ],
        "hard": [
            {
                "title": "Executive cannot access any systems after suspected credential compromise",
                "description": (
                    "The CFO's account triggered multiple impossible-travel alerts. "
                    "Security has flagged the account. CFO needs immediate access restored "
                    "after the account is confirmed safe."
                ),
                "priority": "critical",
                "user_info": {"name": "Patricia Williams", "department": "Executive", "employee_id": "E-0012", "vip": "true"},
                "system_info": {"os": "Windows 11", "email": "Exchange Online", "siem_alert": "IMP-TRAVEL-8831"},
                "expected_resolution": "Coordinate with security team, perform password reset with new MFA enrollment, review audit logs, and restore access.",
                "expected_steps": [
                    "Escalate to security team and confirm the SIEM alert details.",
                    "Verify no unauthorized access occurred by reviewing sign-in logs.",
                    "Reset the password using a secure out-of-band channel.",
                    "Revoke all active sessions and refresh tokens.",
                    "Re-enroll MFA on a verified device.",
                    "Restore access to email, VPN, and internal applications.",
                    "Brief the executive on what happened.",
                    "Document the full timeline and escalation chain.",
                ],
                "time_expected": "45 minutes",
            },
        ],
    },
    "network_issues": {
        "easy": [
            {
                "title": "No internet access on one workstation",
                "description": (
                    "A single user reports they cannot browse the web. Other users "
                    "on the same floor have no issues."
                ),
                "priority": "medium",
                "user_info": {"name": "Tom Baker", "department": "Sales", "employee_id": "E-3345"},
                "system_info": {"os": "Windows 11", "ip": "169.254.x.x", "hostname": "SLS-WS-019"},
                "expected_resolution": "The workstation has an APIPA address indicating DHCP failure. Release/renew the IP or check the network cable.",
                "expected_steps": [
                    "Run 'ipconfig /all' to check current IP configuration.",
                    "Note the 169.254.x.x address indicating DHCP failure.",
                    "Check physical cable connection.",
                    "Run 'ipconfig /release' then 'ipconfig /renew'.",
                    "If DHCP still fails, test with a different cable/port.",
                    "Verify connectivity with 'ping 8.8.8.8' and 'nslookup google.com'.",
                    "Document the resolution.",
                ],
                "time_expected": "15 minutes",
            },
        ],
        "medium": [
            {
                "title": "Intermittent connectivity across entire floor",
                "description": (
                    "Multiple users on the 3rd floor report periodic internet drops "
                    "lasting 30-60 seconds every few minutes. WiFi and wired users affected."
                ),
                "priority": "high",
                "user_info": {"name": "Multiple users", "department": "Mixed", "employee_id": "N/A"},
                "system_info": {"switch": "Cisco 2960X - Floor3-SW1", "ap": "Meraki MR46", "uplink": "10G fiber to core"},
                "expected_resolution": "Investigate the floor switch for spanning-tree reconvergence or duplex mismatch on the uplink.",
                "expected_steps": [
                    "Check switch logs for spanning-tree topology changes.",
                    "Verify uplink port status and error counters ('show interface').",
                    "Check for duplex/speed mismatch on the uplink.",
                    "Inspect the fiber patch cable for damage.",
                    "Review recent network changes in the change management system.",
                    "Stabilize the port configuration and monitor for 30 minutes.",
                    "Notify affected users and close the ticket.",
                ],
                "time_expected": "30 minutes",
            },
        ],
        "hard": [
            {
                "title": "Site-to-site VPN tunnel drops under heavy load",
                "description": (
                    "The IPSec tunnel between headquarters and the data center drops "
                    "every time a large backup job runs nightly. During the day it is stable."
                ),
                "priority": "high",
                "user_info": {"name": "Network Team", "department": "IT", "employee_id": "N/A"},
                "system_info": {"firewall": "Palo Alto PA-850", "tunnel": "IPSec IKEv2", "bandwidth": "1 Gbps MPLS"},
                "expected_resolution": "Increase the IPSec SA lifetime, adjust MTU/MSS settings, and implement QoS to prevent tunnel saturation.",
                "expected_steps": [
                    "Review firewall logs for IKE renegotiation failures during backup window.",
                    "Check for packet fragmentation using 'ping -f -l 1472'.",
                    "Adjust the tunnel MTU and TCP MSS clamping.",
                    "Increase the IPSec SA lifetime to avoid mid-transfer rekeying.",
                    "Implement QoS policies to rate-limit backup traffic across the tunnel.",
                    "Test during the next backup window and monitor.",
                    "Document all firewall changes with before/after configs.",
                ],
                "time_expected": "60 minutes",
            },
        ],
    },
    "software_install": {
        "easy": [
            {
                "title": "Install Adobe Acrobat Reader on user workstation",
                "description": "New employee needs Adobe Acrobat Reader to view PDF contracts.",
                "priority": "low",
                "user_info": {"name": "Lisa Nguyen", "department": "Legal", "employee_id": "E-5501"},
                "system_info": {"os": "Windows 11", "sccm": "Available", "hostname": "LGL-WS-007"},
                "expected_resolution": "Deploy Adobe Acrobat Reader via SCCM Software Center or manual MSI install.",
                "expected_steps": [
                    "Check if the software is available in SCCM Software Center.",
                    "If available, guide user to self-install from Software Center.",
                    "If not, download the enterprise MSI from Adobe admin console.",
                    "Install silently via 'msiexec /i AcroRead.msi /qn'.",
                    "Verify the application opens and PDF files render correctly.",
                    "Document in the ticket.",
                ],
                "time_expected": "10 minutes",
            },
        ],
        "medium": [
            {
                "title": "Visual Studio Code installation blocked by AppLocker",
                "description": (
                    "Developer reports that VS Code installation fails with "
                    "'This app has been blocked by your system administrator.'"
                ),
                "priority": "medium",
                "user_info": {"name": "James Park", "department": "Engineering", "employee_id": "E-2210"},
                "system_info": {"os": "Windows 11", "applocker": "Enabled", "gpo": "Dev-Workstations-Policy"},
                "expected_resolution": "Add VS Code to the AppLocker whitelist via Group Policy, or deploy through SCCM.",
                "expected_steps": [
                    "Confirm the AppLocker event in Event Viewer (ID 8004).",
                    "Verify the developer's workstation is in the correct OU.",
                    "Request an AppLocker rule update via change management.",
                    "Add the VS Code publisher certificate to the allowed list.",
                    "Run 'gpupdate /force' on the workstation.",
                    "Test the installation.",
                    "Document the policy change.",
                ],
                "time_expected": "25 minutes",
            },
        ],
        "hard": [
            {
                "title": "Enterprise-wide deployment of Microsoft 365 upgrade with compatibility issues",
                "description": (
                    "Deploying M365 Apps upgrade from Semi-Annual to Monthly Enterprise "
                    "Channel across 500 machines. Pilot group reports macro incompatibilities."
                ),
                "priority": "high",
                "user_info": {"name": "IT Deployment Team", "department": "IT", "employee_id": "N/A"},
                "system_info": {"sccm": "MECM 2303", "current_channel": "Semi-Annual", "target_channel": "Monthly Enterprise"},
                "expected_resolution": "Analyze macro compatibility using Readiness Toolkit, create an exclusion list, adjust deployment rings, and proceed with phased rollout.",
                "expected_steps": [
                    "Run the Microsoft 365 Apps Readiness Toolkit on pilot machines.",
                    "Identify incompatible VBA macros and COM add-ins.",
                    "Create a remediation plan for critical macros.",
                    "Adjust the MECM deployment to exclude affected machines.",
                    "Deploy to Ring 1 (IT department) and validate.",
                    "Proceed to Ring 2 (non-critical departments).",
                    "Deploy to Ring 3 (all remaining) after 1-week soak.",
                    "Provide a rollback plan using MECM task sequence.",
                ],
                "time_expected": "Multi-day project",
            },
        ],
    },
    "hardware_failure": {
        "easy": [
            {
                "title": "Monitor not displaying image",
                "description": "User's external monitor shows 'No Signal' after docking their laptop.",
                "priority": "medium",
                "user_info": {"name": "Karen Lee", "department": "HR", "employee_id": "E-6612"},
                "system_info": {"laptop": "Dell Latitude 5540", "dock": "Dell WD19S", "monitor": "Dell P2722H"},
                "expected_resolution": "Reseat the dock connection, check cable, and update display drivers if needed.",
                "expected_steps": [
                    "Reseat the USB-C dock connection.",
                    "Try a different video cable (DisplayPort or HDMI).",
                    "Check Windows Display Settings (Win+P) for projection mode.",
                    "Update dock firmware if available.",
                    "Test with a different dock or direct cable connection.",
                    "Document the resolution.",
                ],
                "time_expected": "15 minutes",
            },
        ],
        "medium": [
            {
                "title": "Laptop overheating and throttling during video calls",
                "description": (
                    "User reports their laptop fan runs at full speed and the system "
                    "becomes sluggish during Teams calls. CPU temperatures hit 95C."
                ),
                "priority": "medium",
                "user_info": {"name": "Robert Garcia", "department": "Operations", "employee_id": "E-3987"},
                "system_info": {"laptop": "HP EliteBook 840 G8", "os": "Windows 11", "age": "3 years"},
                "expected_resolution": "Clean air vents, repaste thermal compound if needed, check for background processes, and adjust power plan.",
                "expected_steps": [
                    "Check Task Manager for abnormal CPU usage during idle.",
                    "Inspect air vents for dust blockage.",
                    "Use compressed air to clean vents.",
                    "Adjust power plan to 'Balanced' instead of 'High Performance'.",
                    "Update BIOS and chipset drivers.",
                    "If still overheating, schedule hardware service for thermal paste replacement.",
                    "Document all actions taken.",
                ],
                "time_expected": "30 minutes",
            },
        ],
        "hard": [
            {
                "title": "RAID array degraded on file server",
                "description": (
                    "The office file server is showing a degraded RAID 5 array. "
                    "One drive has failed. The server is still operational but at risk."
                ),
                "priority": "critical",
                "user_info": {"name": "Server Admin Team", "department": "IT", "employee_id": "N/A"},
                "system_info": {"server": "Dell PowerEdge R740", "raid": "PERC H740P RAID 5", "drives": "4x 2TB SAS"},
                "expected_resolution": "Replace the failed drive with a hot spare, initiate RAID rebuild, and monitor until rebuild completes.",
                "expected_steps": [
                    "Verify the RAID status via iDRAC or OMSA.",
                    "Identify the failed drive bay from the alert.",
                    "Check if a hot spare is available and auto-rebuilding.",
                    "If no hot spare, obtain a compatible replacement drive.",
                    "Hot-swap the failed drive (no downtime needed for RAID 5).",
                    "Monitor the rebuild progress (can take 4-12 hours).",
                    "Verify array returns to 'Optimal' state.",
                    "Order a new spare to keep on hand.",
                    "Document the failure, replacement serial numbers, and rebuild time.",
                ],
                "time_expected": "4-12 hours (rebuild time)",
            },
        ],
    },
    "security_incident": {
        "easy": [
            {
                "title": "User clicked a phishing link",
                "description": (
                    "An employee reports they clicked a link in a suspicious email "
                    "and entered their credentials on a fake Microsoft login page."
                ),
                "priority": "high",
                "user_info": {"name": "Mike Thompson", "department": "Accounting", "employee_id": "E-7789"},
                "system_info": {"email": "Exchange Online", "edr": "CrowdStrike Falcon"},
                "expected_resolution": "Reset credentials, revoke sessions, scan endpoint, and report the phishing URL.",
                "expected_steps": [
                    "Immediately reset the user's password.",
                    "Revoke all active Azure AD sessions.",
                    "Re-enroll MFA on a verified device.",
                    "Run a full EDR scan on the user's workstation.",
                    "Check email rules for any auto-forwarding (common post-compromise).",
                    "Report the phishing URL to the security team and Microsoft.",
                    "Log the incident in the SIEM.",
                    "Send the user phishing awareness training material.",
                ],
                "time_expected": "20 minutes",
            },
        ],
        "medium": [
            {
                "title": "Unauthorized USB device detected on secure workstation",
                "description": (
                    "DLP software alerts that an unauthorized USB storage device was "
                    "plugged into a workstation in the finance department."
                ),
                "priority": "high",
                "user_info": {"name": "Emily Watson", "department": "Finance", "employee_id": "E-4432"},
                "system_info": {"os": "Windows 11", "dlp": "Symantec DLP", "gpo": "USB-Block-Finance"},
                "expected_resolution": "Investigate the alert, confiscate the device, scan for data exfiltration, and reinforce policy.",
                "expected_steps": [
                    "Review the DLP alert details (device type, timestamp, files accessed).",
                    "Contact the user to understand the intent.",
                    "Check if any files were copied to the USB device.",
                    "Confiscate the USB device per security policy.",
                    "Scan the workstation for malware that may have been introduced.",
                    "Escalate to management if data exfiltration is confirmed.",
                    "Document the incident and update DLP policies if needed.",
                ],
                "time_expected": "30 minutes",
            },
        ],
        "hard": [
            {
                "title": "Suspected lateral movement detected in Active Directory",
                "description": (
                    "SIEM alerts show a service account authenticating to 15 servers "
                    "in rapid succession at 2 AM. The account normally accesses only 2 servers."
                ),
                "priority": "critical",
                "user_info": {"name": "SOC Analyst", "department": "Security", "employee_id": "N/A"},
                "system_info": {"siem": "Splunk Enterprise", "edr": "CrowdStrike", "ad": "Windows Server 2022 DC"},
                "expected_resolution": "Contain the compromised service account, investigate the attack path, and remediate all affected systems.",
                "expected_steps": [
                    "Disable the service account in Active Directory immediately.",
                    "Isolate the 15 contacted servers at the network level.",
                    "Analyze SIEM logs for the initial compromise vector.",
                    "Check EDR telemetry on all contacted servers for malicious processes.",
                    "Look for persistence mechanisms (scheduled tasks, services, registry keys).",
                    "Determine if any data was exfiltrated.",
                    "Reset credentials for all service accounts with similar privilege levels.",
                    "Re-image compromised servers from known-good backups.",
                    "Conduct a full post-incident review and update detection rules.",
                    "Report to CISO and legal if required by compliance.",
                ],
                "time_expected": "4-8 hours",
            },
        ],
    },
    "performance_issue": {
        "easy": [
            {
                "title": "Computer running slowly",
                "description": (
                    "User complains their computer is 'very slow' and takes 5 minutes "
                    "to open Outlook."
                ),
                "priority": "medium",
                "user_info": {"name": "Nancy Brown", "department": "Admin", "employee_id": "E-8874"},
                "system_info": {"os": "Windows 11", "ram": "8 GB", "storage": "256 GB SSD (90% full)"},
                "expected_resolution": "Free up disk space, disable unnecessary startup programs, and check for malware.",
                "expected_steps": [
                    "Check disk space (90% full is critical).",
                    "Run Disk Cleanup to remove temp files.",
                    "Review and disable unnecessary startup programs in Task Manager.",
                    "Check for pending Windows updates and reboot.",
                    "Run a quick antivirus scan.",
                    "If still slow, check RAM usage and consider a hardware upgrade request.",
                    "Document the resolution.",
                ],
                "time_expected": "20 minutes",
            },
        ],
        "medium": [
            {
                "title": "Application server response time doubled after update",
                "description": (
                    "After a weekend patch cycle, the internal ERP application response "
                    "time increased from 200ms to 500ms. 80 users are affected."
                ),
                "priority": "high",
                "user_info": {"name": "App Support Team", "department": "IT", "employee_id": "N/A"},
                "system_info": {"server": "Windows Server 2022", "app": "SAP Business One", "db": "SQL Server 2019"},
                "expected_resolution": "Identify the problematic patch, check SQL Server performance, and roll back the offending update if needed.",
                "expected_steps": [
                    "Review the list of patches applied during the maintenance window.",
                    "Check SQL Server wait statistics and query execution plans.",
                    "Compare CPU, memory, and disk I/O metrics before and after patching.",
                    "Look for any new anti-virus exclusion conflicts.",
                    "Test rolling back the most suspicious patch in a staging environment.",
                    "Apply the rollback to production if confirmed.",
                    "Monitor performance for 24 hours.",
                    "Document the root cause and update the change management process.",
                ],
                "time_expected": "2 hours",
            },
        ],
        "hard": [
            {
                "title": "Database connection pool exhaustion during peak hours",
                "description": (
                    "The web application starts returning 503 errors daily between "
                    "9-10 AM as the database connection pool maxes out at 100 connections."
                ),
                "priority": "critical",
                "user_info": {"name": "Platform Engineering", "department": "IT", "employee_id": "N/A"},
                "system_info": {"app": "Spring Boot 3.2", "db": "PostgreSQL 15", "pool": "HikariCP max=100"},
                "expected_resolution": "Identify long-running queries holding connections, optimize them, tune pool settings, and add connection timeout handling.",
                "expected_steps": [
                    "Check pg_stat_activity for long-running or idle-in-transaction sessions.",
                    "Identify the queries holding connections using pg_locks.",
                    "Add connection leak detection in HikariCP (leakDetectionThreshold).",
                    "Optimize the slow queries with EXPLAIN ANALYZE.",
                    "Increase pool size cautiously (consider PostgreSQL max_connections).",
                    "Add proper connection timeout and retry logic in the application.",
                    "Implement connection pool monitoring with Prometheus/Grafana.",
                    "Load test the fix to validate it handles peak traffic.",
                    "Document all changes and update runbooks.",
                ],
                "time_expected": "4 hours",
            },
        ],
    },
}

# Mapping from difficulty label to bank key
_DIFFICULTY_MAP = {
    "easy": "easy",
    "medium": "medium",
    "hard": "hard",
    "beginner": "easy",
    "intermediate": "medium",
    "advanced": "hard",
}


# ---------------------------------------------------------------------------
# HelpdeskSimulator
# ---------------------------------------------------------------------------
class HelpdeskSimulator:
    """Simulates realistic help desk ticket handling for OJT training."""

    def __init__(self, professor: MultiLLMProfessor) -> None:
        self.professor = professor
        self._active_tickets: Dict[str, HelpDeskTicket] = {}

    # ------------------------------------------------------------------
    # Ticket generation
    # ------------------------------------------------------------------
    async def generate_ticket(
        self,
        domain: str = "help_desk",
        difficulty: str = "medium",
    ) -> HelpDeskTicket:
        """
        Generate a help desk ticket at the given difficulty level.

        Selects from the pre-built bank first; falls back to LLM generation
        for variety after the bank is exhausted.
        """
        diff_key = _DIFFICULTY_MAP.get(difficulty, "medium")

        # Try to pick from the pre-built bank
        ticket_data = self._pick_from_bank(diff_key)
        if ticket_data:
            ticket = self._dict_to_ticket(ticket_data, domain, diff_key)
        else:
            ticket = await self._generate_dynamic_ticket(domain, diff_key)

        self._active_tickets[ticket.ticket_id] = ticket
        return ticket

    # ------------------------------------------------------------------
    # Response evaluation
    # ------------------------------------------------------------------
    async def evaluate_response(
        self,
        ticket_id: str,
        response: str,
    ) -> Evaluation:
        """
        Evaluate a trainee's response to a previously generated ticket.

        Compares the trainee's steps against the expected resolution and
        produces a score with detailed feedback.
        """
        ticket = self._active_tickets.get(ticket_id)
        if not ticket:
            return Evaluation(
                ticket_id=ticket_id,
                score=0.0,
                feedback="Ticket not found. Please generate a ticket first.",
            )

        # Use LLM to evaluate the response against expected steps
        prompt = (
            f"You are evaluating an IT help desk trainee's response to a ticket.\n\n"
            f"TICKET:\nTitle: {ticket.title}\nDescription: {ticket.description}\n"
            f"Priority: {ticket.priority}\nCategory: {ticket.category}\n\n"
            f"EXPECTED RESOLUTION: {ticket.expected_resolution}\n\n"
            f"EXPECTED STEPS:\n"
            + "\n".join(f"  {i+1}. {s}" for i, s in enumerate(ticket.expected_steps))
            + f"\n\nTRAINEE RESPONSE:\n{response}\n\n"
            f"Evaluate the response. Provide:\n"
            f"SCORE: (0-100)\n"
            f"FEEDBACK: (2-3 sentences)\n"
            f"CORRECT_STEPS: (comma-separated list of steps they got right)\n"
            f"MISSED_STEPS: (comma-separated list of steps they missed)\n"
        )

        try:
            result = await self.professor.query(
                prompt=prompt,
                system_prompt="You are a senior help desk manager evaluating a trainee. Be constructive but thorough.",
            )
            return self._parse_evaluation(ticket_id, result.get("answer", ""), ticket)
        except Exception:
            return self._basic_evaluation(ticket_id, response, ticket)

    # ------------------------------------------------------------------
    # Internal helpers
    # ------------------------------------------------------------------
    @staticmethod
    def _pick_from_bank(difficulty: str) -> Optional[dict]:
        """Pick a random-ish ticket from the pre-built bank."""
        import random
        all_tickets: List[dict] = []
        for category_tickets in _TICKET_BANK.values():
            diff_tickets = category_tickets.get(difficulty, [])
            all_tickets.extend(diff_tickets)
        return random.choice(all_tickets) if all_tickets else None

    @staticmethod
    def _dict_to_ticket(data: dict, domain: str, difficulty: str) -> HelpDeskTicket:
        """Convert a seed-bank dict to a HelpDeskTicket instance."""
        # Infer category from the bank key or title
        category = "general"
        title_lower = data.get("title", "").lower()
        for cat in TICKET_CATEGORIES:
            if cat.replace("_", " ") in title_lower:
                category = cat
                break

        # Heuristic fallback for category detection
        if category == "general":
            desc_lower = data.get("description", "").lower()
            if any(kw in desc_lower for kw in ["password", "locked out", "login", "mfa", "credential"]):
                category = "password_reset"
            elif any(kw in desc_lower for kw in ["network", "internet", "vpn", "dns", "ip"]):
                category = "network_issues"
            elif any(kw in desc_lower for kw in ["install", "software", "application", "deploy"]):
                category = "software_install"
            elif any(kw in desc_lower for kw in ["hardware", "monitor", "disk", "raid", "drive"]):
                category = "hardware_failure"
            elif any(kw in desc_lower for kw in ["phishing", "malware", "unauthorized", "breach", "lateral"]):
                category = "security_incident"
            elif any(kw in desc_lower for kw in ["slow", "performance", "response time", "throttl"]):
                category = "performance_issue"

        return HelpDeskTicket(
            title=data.get("title", ""),
            description=data.get("description", ""),
            priority=data.get("priority", "medium"),
            category=category,
            domain=domain,
            difficulty=difficulty,
            user_info=data.get("user_info", {}),
            system_info=data.get("system_info", {}),
            expected_resolution=data.get("expected_resolution", ""),
            expected_steps=data.get("expected_steps", []),
        )

    async def _generate_dynamic_ticket(
        self, domain: str, difficulty: str,
    ) -> HelpDeskTicket:
        """Generate a ticket dynamically using the LLM professor."""
        import random

        category = random.choice(TICKET_CATEGORIES)
        prompt = (
            f"Generate a realistic IT help desk ticket.\n"
            f"Category: {category}\nDifficulty: {difficulty}\nDomain: {domain}\n\n"
            f"Format:\nTITLE: ...\nDESCRIPTION: ...\nPRIORITY: (low|medium|high|critical)\n"
            f"USER_NAME: ...\nUSER_DEPT: ...\n"
            f"SYSTEM_OS: ...\nSYSTEM_HOSTNAME: ...\n"
            f"EXPECTED_RESOLUTION: ...\n"
            f"STEPS:\n1. ...\n2. ...\n"
        )
        try:
            result = await self.professor.query(prompt=prompt)
            return self._parse_llm_ticket(
                result.get("answer", ""), domain, difficulty, category,
            )
        except Exception:
            return HelpDeskTicket(
                title=f"{category.replace('_', ' ').title()} Issue",
                description=f"A {difficulty} {category.replace('_', ' ')} scenario.",
                priority="medium",
                category=category,
                domain=domain,
                difficulty=difficulty,
                expected_resolution=f"Resolve the {category.replace('_', ' ')} following standard procedures.",
                expected_steps=["Identify the issue.", "Apply the fix.", "Verify resolution.", "Document."],
            )

    @staticmethod
    def _parse_llm_ticket(
        raw: str, domain: str, difficulty: str, category: str,
    ) -> HelpDeskTicket:
        """Parse free-form LLM output into a HelpDeskTicket."""
        import re

        lines = raw.strip().splitlines()
        title = description = priority = expected_resolution = ""
        user_info: Dict[str, str] = {}
        system_info: Dict[str, str] = {}
        steps: List[str] = []
        in_steps = False

        for line in lines:
            s = line.strip()
            u = s.upper()
            if u.startswith("TITLE:"):
                title = s[6:].strip()
                in_steps = False
            elif u.startswith("DESCRIPTION:"):
                description = s[12:].strip()
                in_steps = False
            elif u.startswith("PRIORITY:"):
                priority = s[9:].strip().lower()
                in_steps = False
            elif u.startswith("USER_NAME:"):
                user_info["name"] = s[10:].strip()
            elif u.startswith("USER_DEPT:"):
                user_info["department"] = s[10:].strip()
            elif u.startswith("SYSTEM_OS:"):
                system_info["os"] = s[10:].strip()
            elif u.startswith("SYSTEM_HOSTNAME:"):
                system_info["hostname"] = s[16:].strip()
            elif u.startswith("EXPECTED_RESOLUTION:"):
                expected_resolution = s[20:].strip()
                in_steps = False
            elif u.startswith("STEPS:"):
                in_steps = True
            elif in_steps and s:
                step = re.sub(r"^\d+[\.\)]\s*", "", s)
                if step:
                    steps.append(step)

        return HelpDeskTicket(
            title=title or f"{category.replace('_', ' ').title()} Ticket",
            description=description,
            priority=priority if priority in ("low", "medium", "high", "critical") else "medium",
            category=category,
            domain=domain,
            difficulty=difficulty,
            user_info=user_info,
            system_info=system_info,
            expected_resolution=expected_resolution,
            expected_steps=steps or ["Follow standard resolution procedure."],
        )

    @staticmethod
    def _parse_evaluation(
        ticket_id: str, raw: str, ticket: HelpDeskTicket,
    ) -> Evaluation:
        """Parse the LLM evaluation output into an Evaluation dataclass."""
        score = 0.0
        feedback = ""
        correct: List[str] = []
        missed: List[str] = []

        for line in raw.strip().splitlines():
            s = line.strip()
            u = s.upper()
            if u.startswith("SCORE:"):
                try:
                    score = float(s[6:].strip().rstrip("/100").strip())
                except ValueError:
                    score = 50.0
            elif u.startswith("FEEDBACK:"):
                feedback = s[9:].strip()
            elif u.startswith("CORRECT_STEPS:"):
                correct = [x.strip() for x in s[14:].split(",") if x.strip()]
            elif u.startswith("MISSED_STEPS:"):
                missed = [x.strip() for x in s[13:].split(",") if x.strip()]

        return Evaluation(
            ticket_id=ticket_id,
            score=min(max(score, 0.0), 100.0),
            feedback=feedback or "Review the expected steps for improvement.",
            missed_steps=missed,
            correct_steps=correct,
            time_expected=getattr(ticket, "_time_expected", "15-30 minutes"),
        )

    @staticmethod
    def _basic_evaluation(
        ticket_id: str, response: str, ticket: HelpDeskTicket,
    ) -> Evaluation:
        """Fallback keyword-based evaluation when LLM is unavailable."""
        response_lower = response.lower()
        matched: List[str] = []
        missed: List[str] = []

        for step in ticket.expected_steps:
            keywords = [w.lower() for w in step.split() if len(w) > 4]
            if any(kw in response_lower for kw in keywords):
                matched.append(step)
            else:
                missed.append(step)

        total = len(ticket.expected_steps) or 1
        score = (len(matched) / total) * 100.0

        return Evaluation(
            ticket_id=ticket_id,
            score=round(score, 1),
            feedback=f"You addressed {len(matched)} of {total} expected steps.",
            missed_steps=missed,
            correct_steps=matched,
            time_expected="15-30 minutes",
        )
