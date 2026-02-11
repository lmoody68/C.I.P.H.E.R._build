"""
Scenario Generator - Creates real-world IT scenarios for hands-on practice.

Supports scenario types: troubleshooting, deployment, incident response,
configuration, and migration across all 10 IT domains.
"""

import uuid
from dataclasses import dataclass, field
from typing import List, Optional

from server.orchestration.multi_llm_professor import MultiLLMProfessor


# ---------------------------------------------------------------------------
# Data classes
# ---------------------------------------------------------------------------
@dataclass
class Scenario:
    """A self-contained, real-world IT scenario for practice."""

    scenario_id: str = field(default_factory=lambda: uuid.uuid4().hex[:10])
    title: str = ""
    description: str = ""
    domain: str = ""
    scenario_type: str = ""          # troubleshooting | deployment | incident_response | configuration | migration
    environment: str = ""            # e.g. "Ubuntu 22.04 server, 8 GB RAM, Apache 2.4"
    steps: List[str] = field(default_factory=list)
    expected_outcome: str = ""
    hints: List[str] = field(default_factory=list)
    difficulty: str = "intermediate"  # beginner | intermediate | advanced


# ---------------------------------------------------------------------------
# Scenario type definitions
# ---------------------------------------------------------------------------
SCENARIO_TYPES = [
    "troubleshooting",
    "deployment",
    "incident_response",
    "configuration",
    "migration",
]

# ---------------------------------------------------------------------------
# Pre-built scenario templates per domain (seed bank)
# ---------------------------------------------------------------------------
_SCENARIO_TEMPLATES: dict[str, List[dict]] = {
    "networking": [
        {
            "title": "VLAN Misconfiguration Troubleshooting",
            "scenario_type": "troubleshooting",
            "description": (
                "Users in Department A cannot reach the shared file server, but "
                "Department B users have no issues. Both departments are on the same "
                "physical switch but different VLANs."
            ),
            "environment": "Cisco Catalyst 2960 switch, 2 VLANs (10 and 20), trunk port to router-on-a-stick",
            "steps": [
                "Verify VLAN assignments on switch ports using 'show vlan brief'.",
                "Check trunk port configuration and allowed VLANs.",
                "Confirm inter-VLAN routing sub-interfaces on the router.",
                "Test connectivity with ping and traceroute.",
                "Correct the misconfigured allowed VLAN list on the trunk port.",
            ],
            "expected_outcome": "Department A users can reach the file server after the trunk port allows VLAN 10.",
            "hints": [
                "Check if VLAN 10 is in the allowed list on the trunk.",
                "Use 'show interfaces trunk' to inspect.",
            ],
            "difficulty": "intermediate",
        },
        {
            "title": "DNS Resolution Failure",
            "scenario_type": "troubleshooting",
            "description": (
                "A branch office reports that no users can browse the internet by "
                "domain name, but they can reach external IPs directly."
            ),
            "environment": "Windows Server 2022 DNS, Fortinet FortiGate firewall, 50-user LAN",
            "steps": [
                "Verify DNS server settings on client machines (ipconfig /all).",
                "Test DNS resolution with nslookup against the local DNS server.",
                "Check DNS service status on the Windows Server.",
                "Review DNS forwarder configuration.",
                "Inspect firewall rules for UDP/TCP port 53 outbound.",
            ],
            "expected_outcome": "DNS queries resolve correctly after restarting the DNS service and fixing the forwarder address.",
            "hints": [
                "The forwarder IP was changed during last night's maintenance.",
                "Check the DNS server event logs.",
            ],
            "difficulty": "beginner",
        },
    ],
    "cybersecurity": [
        {
            "title": "Ransomware Incident Response",
            "scenario_type": "incident_response",
            "description": (
                "Several workstations display ransom notes and encrypted files. "
                "The SOC has been alerted. Contain the threat and begin recovery."
            ),
            "environment": "Active Directory domain, 200 endpoints, CrowdStrike EDR, Splunk SIEM",
            "steps": [
                "Isolate affected workstations from the network immediately.",
                "Identify patient zero through EDR timeline analysis.",
                "Check for lateral movement indicators in SIEM logs.",
                "Disable compromised accounts in Active Directory.",
                "Restore files from the most recent clean backup.",
                "Conduct a post-incident review and update detection rules.",
            ],
            "expected_outcome": "Threat is contained within 2 hours, no further spread, and clean backups restore operations.",
            "hints": [
                "Look at email logs for phishing delivery.",
                "Check scheduled tasks for persistence mechanisms.",
            ],
            "difficulty": "advanced",
        },
    ],
    "cloud_computing": [
        {
            "title": "AWS S3 Bucket Migration to Glacier",
            "scenario_type": "migration",
            "description": (
                "Migrate 5 TB of archived compliance data from S3 Standard to "
                "S3 Glacier Deep Archive to reduce storage costs by 90%."
            ),
            "environment": "AWS account, S3 bucket 'compliance-archive', IAM role with S3 full access",
            "steps": [
                "Audit existing bucket objects and access patterns.",
                "Create an S3 Lifecycle policy for transition to Glacier Deep Archive.",
                "Test the lifecycle rule on a subset prefix.",
                "Monitor the transition using S3 Storage Lens.",
                "Update documentation and notify compliance team of new retrieval times.",
            ],
            "expected_outcome": "All objects transition within 48 hours; monthly costs drop from ~$115 to ~$5.",
            "hints": [
                "Glacier Deep Archive retrieval takes 12-48 hours.",
                "Ensure no active application reads from these objects.",
            ],
            "difficulty": "intermediate",
        },
    ],
    "devops": [
        {
            "title": "CI/CD Pipeline Blue-Green Deployment Setup",
            "scenario_type": "deployment",
            "description": (
                "Configure a blue-green deployment strategy for a Node.js API "
                "so that releases have zero downtime and instant rollback capability."
            ),
            "environment": "GitHub Actions, AWS ECS Fargate, Application Load Balancer, 2 target groups",
            "steps": [
                "Create two ECS services (blue and green) behind the ALB.",
                "Configure target group health checks.",
                "Write a GitHub Actions workflow that deploys to the inactive (green) target group.",
                "Switch ALB listener rules to point to the new target group.",
                "Verify health and swap DNS weight; keep blue as rollback.",
            ],
            "expected_outcome": "Deployment completes with zero downtime; rollback takes <30 seconds by swapping listener rules.",
            "hints": [
                "Use weighted target groups for canary validation.",
                "Automate ALB listener rule changes in the workflow.",
            ],
            "difficulty": "advanced",
        },
    ],
    "system_administration": [
        {
            "title": "Linux Server Disk Space Recovery",
            "scenario_type": "troubleshooting",
            "description": (
                "A production Linux server's root partition is at 98% capacity. "
                "Services are starting to fail. Free up space without losing critical data."
            ),
            "environment": "Ubuntu 22.04 LTS, ext4 filesystem, 50 GB root partition, no LVM",
            "steps": [
                "Identify largest files and directories with 'du -sh /* | sort -rh | head -20'.",
                "Check and clear old journal logs with 'journalctl --vacuum-size=100M'.",
                "Remove old kernels with 'apt autoremove --purge'.",
                "Compress or archive large log files in /var/log.",
                "Investigate and clean /tmp and Docker unused images if applicable.",
            ],
            "expected_outcome": "Root partition usage drops below 70%, services recover.",
            "hints": [
                "Old kernels can consume several GB.",
                "Check for large core dump files.",
            ],
            "difficulty": "beginner",
        },
    ],
    "help_desk": [
        {
            "title": "VPN Client Configuration for Remote Worker",
            "scenario_type": "configuration",
            "description": (
                "A newly onboarded remote employee cannot connect to the corporate "
                "VPN. Walk through the full configuration and troubleshooting process."
            ),
            "environment": "GlobalProtect VPN client, Windows 11 laptop, Palo Alto firewall",
            "steps": [
                "Verify the user's AD account is in the VPN-Users security group.",
                "Ensure GlobalProtect client is installed and up to date.",
                "Enter the correct portal FQDN in the client settings.",
                "Test authentication with the user's domain credentials.",
                "Check the firewall's GlobalProtect gateway logs for connection errors.",
            ],
            "expected_outcome": "User connects to VPN and can access internal resources.",
            "hints": [
                "MFA enrollment may be pending.",
                "Check if the user's IP is geo-blocked.",
            ],
            "difficulty": "beginner",
        },
    ],
    "databases": [
        {
            "title": "PostgreSQL Query Performance Optimization",
            "scenario_type": "troubleshooting",
            "description": (
                "A reporting query that used to run in 2 seconds now takes over "
                "45 seconds. Diagnose and optimize."
            ),
            "environment": "PostgreSQL 15, 32 GB RAM, 500 GB SSD, table 'orders' with 50M rows",
            "steps": [
                "Run EXPLAIN ANALYZE on the slow query.",
                "Identify sequential scans on large tables.",
                "Create appropriate indexes based on WHERE and JOIN columns.",
                "Check for bloated tables and run VACUUM ANALYZE.",
                "Re-run the query and compare execution plans.",
            ],
            "expected_outcome": "Query execution drops below 3 seconds with a proper index and vacuumed table.",
            "hints": [
                "Look for missing indexes on the join column.",
                "Table bloat can cause the planner to choose bad plans.",
            ],
            "difficulty": "intermediate",
        },
    ],
    "data_analytics": [
        {
            "title": "ETL Pipeline Failure Investigation",
            "scenario_type": "troubleshooting",
            "description": (
                "The nightly ETL pipeline that loads sales data into the warehouse "
                "has failed for 2 consecutive nights. Diagnose and fix."
            ),
            "environment": "Apache Airflow, Python 3.11, PostgreSQL source, Snowflake target",
            "steps": [
                "Check Airflow DAG run logs for the failed task.",
                "Verify source database connectivity and credentials.",
                "Inspect data schema changes in the source that may break transformations.",
                "Test the transformation logic locally with sample data.",
                "Fix the schema mapping, redeploy the DAG, and trigger a backfill.",
            ],
            "expected_outcome": "Pipeline completes successfully and backfills the 2 missed days.",
            "hints": [
                "A new column was added to the source table on Monday.",
                "Check the Airflow connection secrets.",
            ],
            "difficulty": "intermediate",
        },
    ],
    "ai_ml": [
        {
            "title": "Model Drift Detection and Retraining",
            "scenario_type": "troubleshooting",
            "description": (
                "A fraud detection model's precision has dropped from 0.92 to 0.71 "
                "over the last quarter. Investigate and remediate."
            ),
            "environment": "Python 3.11, scikit-learn, MLflow tracking, PostgreSQL feature store",
            "steps": [
                "Pull recent prediction logs and compute current precision/recall.",
                "Compare feature distributions between training data and recent production data.",
                "Identify drifted features using PSI (Population Stability Index).",
                "Retrain the model on the latest 6 months of labeled data.",
                "Evaluate the retrained model on a hold-out set and redeploy via MLflow.",
            ],
            "expected_outcome": "Retrained model achieves precision >= 0.89 on production data.",
            "hints": [
                "Transaction amount distributions shifted significantly.",
                "Consider adding new features from recently available data sources.",
            ],
            "difficulty": "advanced",
        },
    ],
    "programming": [
        {
            "title": "REST API Rate Limiting Implementation",
            "scenario_type": "configuration",
            "description": (
                "Implement a token-bucket rate limiter for a public REST API so "
                "that no single client exceeds 100 requests per minute."
            ),
            "environment": "Python 3.11, FastAPI, Redis 7, Docker Compose",
            "steps": [
                "Design the token bucket algorithm with burst and refill parameters.",
                "Implement a Redis-backed middleware that tracks tokens per API key.",
                "Return HTTP 429 with Retry-After header when the bucket is empty.",
                "Write unit tests with mocked Redis.",
                "Load test with locust to verify limits hold under concurrency.",
            ],
            "expected_outcome": "No client exceeds 100 req/min; 429 responses include correct Retry-After values.",
            "hints": [
                "Use Redis MULTI/EXEC for atomic decrement-and-check.",
                "Consider sliding window counters as an alternative.",
            ],
            "difficulty": "intermediate",
        },
    ],
}


# ---------------------------------------------------------------------------
# ScenarioGenerator
# ---------------------------------------------------------------------------
class ScenarioGenerator:
    """Generates real-world IT scenarios for hands-on OJT practice."""

    def __init__(self, professor: MultiLLMProfessor) -> None:
        self.professor = professor

    async def generate(
        self,
        domain: str,
        concept: str,
        difficulty: str = "intermediate",
        scenario_type: Optional[str] = None,
    ) -> Scenario:
        """
        Generate a scenario for *concept* in *domain*.

        If a matching pre-built template exists, return it immediately
        (adjusted for difficulty). Otherwise, dynamically generate one
        via the LLM professor.
        """
        # Attempt to find a pre-built template
        template = self._find_template(domain, concept, difficulty, scenario_type)
        if template:
            return self._template_to_scenario(template, domain)

        # Dynamic generation via LLM
        return await self._generate_dynamic(domain, concept, difficulty, scenario_type)

    # ------------------------------------------------------------------
    # Template lookup
    # ------------------------------------------------------------------
    @staticmethod
    def _find_template(
        domain: str,
        concept: str,
        difficulty: str,
        scenario_type: Optional[str],
    ) -> Optional[dict]:
        """Search the seed bank for a matching template."""
        templates = _SCENARIO_TEMPLATES.get(domain, [])
        concept_lower = concept.lower()

        for t in templates:
            title_match = concept_lower in t["title"].lower()
            desc_match = concept_lower in t["description"].lower()
            type_match = scenario_type is None or t.get("scenario_type") == scenario_type
            diff_match = t.get("difficulty", "intermediate") == difficulty

            if (title_match or desc_match) and type_match:
                return t

        # If no concept match, return the first template that matches type and difficulty
        for t in templates:
            type_ok = scenario_type is None or t.get("scenario_type") == scenario_type
            diff_ok = t.get("difficulty", "intermediate") == difficulty
            if type_ok and diff_ok:
                return t

        # Last resort: return first template for the domain
        return templates[0] if templates else None

    @staticmethod
    def _template_to_scenario(template: dict, domain: str) -> Scenario:
        """Convert a seed-bank dict into a Scenario dataclass instance."""
        return Scenario(
            title=template.get("title", ""),
            description=template.get("description", ""),
            domain=domain,
            scenario_type=template.get("scenario_type", "troubleshooting"),
            environment=template.get("environment", ""),
            steps=template.get("steps", []),
            expected_outcome=template.get("expected_outcome", ""),
            hints=template.get("hints", []),
            difficulty=template.get("difficulty", "intermediate"),
        )

    # ------------------------------------------------------------------
    # Dynamic LLM generation
    # ------------------------------------------------------------------
    async def _generate_dynamic(
        self,
        domain: str,
        concept: str,
        difficulty: str,
        scenario_type: Optional[str],
    ) -> Scenario:
        """Use the LLM professor to create a brand-new scenario on the fly."""
        s_type = scenario_type or "troubleshooting"

        prompt = (
            f"Create a realistic, hands-on IT scenario for on-the-job training.\n"
            f"Domain: {domain}\n"
            f"Concept: {concept}\n"
            f"Difficulty: {difficulty}\n"
            f"Scenario type: {s_type}\n\n"
            f"Return the scenario in the following format (plain text, no markdown):\n"
            f"TITLE: <title>\n"
            f"DESCRIPTION: <1-3 sentences>\n"
            f"ENVIRONMENT: <tech stack and specs>\n"
            f"STEPS:\n1. ...\n2. ...\n"
            f"EXPECTED OUTCOME: <what success looks like>\n"
            f"HINT 1: ...\nHINT 2: ..."
        )

        try:
            result = await self.professor.query(
                prompt=prompt,
                system_prompt=(
                    "You are a senior IT trainer creating realistic workplace scenarios. "
                    "Be specific about tools, versions, and commands."
                ),
            )
            return self._parse_llm_scenario(result.get("answer", ""), domain, s_type, difficulty)
        except Exception:
            # Fallback minimal scenario
            return Scenario(
                title=f"{concept} {s_type.replace('_', ' ').title()} Scenario",
                description=f"Practice {s_type.replace('_', ' ')} for {concept} in {domain}.",
                domain=domain,
                scenario_type=s_type,
                environment="Standard lab environment",
                steps=[f"Investigate {concept} issue.", "Apply appropriate fix.", "Verify resolution."],
                expected_outcome=f"The {concept} issue is resolved successfully.",
                hints=["Review documentation for common issues.", "Check logs first."],
                difficulty=difficulty,
            )

    @staticmethod
    def _parse_llm_scenario(
        raw: str, domain: str, scenario_type: str, difficulty: str,
    ) -> Scenario:
        """Best-effort parse of free-form LLM output into a Scenario."""
        lines = raw.strip().splitlines()

        title = ""
        description = ""
        environment = ""
        steps: List[str] = []
        expected_outcome = ""
        hints: List[str] = []

        current_section = ""
        for line in lines:
            stripped = line.strip()
            upper = stripped.upper()

            if upper.startswith("TITLE:"):
                title = stripped[6:].strip()
                current_section = ""
            elif upper.startswith("DESCRIPTION:"):
                description = stripped[12:].strip()
                current_section = "description"
            elif upper.startswith("ENVIRONMENT:"):
                environment = stripped[12:].strip()
                current_section = ""
            elif upper.startswith("STEPS:"):
                current_section = "steps"
            elif upper.startswith("EXPECTED OUTCOME:"):
                expected_outcome = stripped[17:].strip()
                current_section = "outcome"
            elif upper.startswith("HINT"):
                colon_idx = stripped.find(":")
                if colon_idx != -1:
                    hints.append(stripped[colon_idx + 1:].strip())
                current_section = "hints"
            elif current_section == "steps" and stripped:
                # Strip leading numbering like "1. "
                import re
                step_text = re.sub(r"^\d+[\.\)]\s*", "", stripped)
                if step_text:
                    steps.append(step_text)
            elif current_section == "description" and stripped and not description:
                description = stripped
            elif current_section == "outcome" and stripped and not expected_outcome:
                expected_outcome = stripped

        return Scenario(
            title=title or "Generated Scenario",
            description=description,
            domain=domain,
            scenario_type=scenario_type,
            environment=environment,
            steps=steps or ["Follow the described scenario to completion."],
            expected_outcome=expected_outcome,
            hints=hints,
            difficulty=difficulty,
        )
