# =========================
# test_cipher.py
# =========================

import sys
from datetime import datetime

# Ensure project directory is in Python path
sys.path.append(r"C:\Users\lesli\Documents\C.I.P.H.E.R._build\CIPHER_v2_Demo")

# Import session managers
from cipher_session_manager import CIPHERSessionManager
from cipher_session_manager_with_interview import CIPHERSessionManagerWithInterview


# ==========================================================
# TEST 1: STANDARD TECHNICAL / CYBERSECURITY SESSION
# ==========================================================
print("\n=== Testing Standard Technical/Cybersecurity Session ===")

session = CIPHERSessionManager()

# --- Technical Issue ---
tech_result = session.analyze_issue(
    raw_question="My laptop will not boot past the BIOS screen.",
    category="technical",
    environment_context={
        "OS": "Windows 10",
        "Hardware": "Dell Latitude",
        "BIOS_version": "1.23"
    }
)

print("\n[Technical Result]")
print(f"Summary: {tech_result.summary}")
print(f"Recommended Path ID: {tech_result.recommended_path_id}")

# --- Cybersecurity Issue ---
cyber_result = session.analyze_issue(
    raw_question="Unusual outbound traffic detected from a domain controller.",
    category="cybersecurity",
    environment_context={
        "Server": "DC-Server1",
        "OS": "Windows Server 2022",
        "Network": "192.168.56.0/24"
    }
)

print("\n[Cybersecurity Result]")
print(f"Summary: {cyber_result.summary}")
print(f"Recommended Path ID: {cyber_result.recommended_path_id}")

# --- Advisory Suggestions ---
print("\n[Advisory Suggestions]")
print("Technical:", session.suggest_alternatives(
    raw_question="Laptop won't boot past BIOS",
    category="technical"
))
print("Cybersecurity:", session.suggest_alternatives(
    raw_question="Unusual outbound traffic",
    category="cybersecurity"
))

# --- Feedback Hook ---
session.record_outcome_feedback(
    recommended_path_id=tech_result.recommended_path_id,
    outcome="success",
    notes="Resolved by clearing CMOS and updating BIOS."
)

session.record_outcome_feedback(
    recommended_path_id=cyber_result.recommended_path_id,
    outcome="partial_success",
    notes="Traffic reduced; root cause analysis ongoing."
)

# --- Session Summary ---
summary = session.get_session_summary()
print("\n=== Session Summary ===")
print(f"Session ID: {summary['session_id']}")
print(f"History Count: {summary['history_count']}")
print(f"Learning Count: {summary['learning_count']}")
print(f"All Core Concepts: {summary['all_core_concepts']}")


# ==========================================================
# TEST 2: MOCK INTERVIEW SESSION (FULL FLOW)
# ==========================================================
print("\n=== Testing Mock Interview Session ===")

interview_session = CIPHERSessionManagerWithInterview()

# --- Start Interview ---
interview_session.start_mock_interview(
    candidate_name="Les",
    job_role="Cybersecurity Analyst",
    experience_level="intermediate",
    personality_enabled=True
)

# --- Ask Questions ---
q1 = interview_session.ask_question(
    "Explain the difference between symmetric and asymmetric encryption."
)
print("\nQuestion 1:")
print(q1)

interview_session.record_answer(
    "Symmetric encryption uses one shared key, while asymmetric encryption uses a public and private key pair."
)

q2 = interview_session.ask_question(
    "How would you respond to a suspected phishing incident?"
)
print("\nQuestion 2:")
print(q2)

interview_session.record_answer(
    "I would isolate the affected system, analyze email headers, reset credentials, and educate the user."
)

# --- Provide Feedback ---
feedback = interview_session.provide_feedback()
print("\n=== Interview Feedback ===")
print(feedback)

# --- End Interview ---
summary = interview_session.end_mock_interview()
print("\n=== Interview Session Summary ===")
print(summary)


print("\n=== ALL TESTS COMPLETED SUCCESSFULLY ===")
