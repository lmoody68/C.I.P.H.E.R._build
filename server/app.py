import os
import sys
import uuid
import json
from typing import List, Optional, Dict, Any
from datetime import datetime, timezone

from fastapi import FastAPI, Query, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

# ---------------------------------------------------------------------------
# Path setup -- keep CIPHER_v2_Demo importable
# ---------------------------------------------------------------------------
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DEMO_DIR = os.path.join(BASE_DIR, "..", "CIPHER_v2_Demo")
sys.path.append(os.path.normpath(DEMO_DIR))

from technical_resolution_engine import TechnicalResolutionEngine  # type: ignore
from cybersecurity_resolution_engine import CybersecurityResolutionEngine  # type: ignore
from modules.job_intelligence import JobScraperOrchestrator  # type: ignore

# ---------------------------------------------------------------------------
# App & CORS
# ---------------------------------------------------------------------------
app = FastAPI(title="C.I.P.H.E.R. API", version="3.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------------------------
# Route modules
# ---------------------------------------------------------------------------
from server.routes.resume_routes import router as resume_router
app.include_router(resume_router)

from server.routes.knowledge_routes import router as knowledge_router
app.include_router(knowledge_router)

from server.routes.chat_routes import router as chat_router
app.include_router(chat_router)

# ---------------------------------------------------------------------------
# In-memory stores (dev / mock)
# ---------------------------------------------------------------------------
_interview_sessions: Dict[str, Dict[str, Any]] = {}
_session_history: List[Dict[str, Any]] = []

# ===================================================================
#  Pydantic models -- existing
# ===================================================================

class AnalyzeRequest(BaseModel):
    issue_type: str  # "Technical" | "Cybersecurity"
    description: str


class AnalyzeResponse(BaseModel):
    summary: str
    resolution_paths: List[dict]
    session_id: str


# ===================================================================
#  Pydantic models -- Interview
# ===================================================================

class InterviewStartRequest(BaseModel):
    candidate_name: str = Field(..., description="Name of the candidate")
    role: str = Field(..., description="Target role, e.g. 'Network Engineer'")
    difficulty: str = Field("intermediate", description="easy | intermediate | hard")
    num_questions: int = Field(5, ge=1, le=20)


class InterviewStartResponse(BaseModel):
    session_id: str
    candidate_name: str
    role: str
    difficulty: str
    total_questions: int
    current_question_index: int
    current_question: str
    started_at: str


class InterviewAnswerRequest(BaseModel):
    session_id: str
    question_index: int
    answer: str


class InterviewAnswerResponse(BaseModel):
    session_id: str
    question_index: int
    feedback: str
    score: float
    next_question: Optional[str]
    is_complete: bool


class InterviewGradeResponse(BaseModel):
    session_id: str
    candidate_name: str
    role: str
    total_questions: int
    answers_submitted: int
    overall_score: float
    grade: str
    strengths: List[str]
    improvements: List[str]
    summary: str


# ===================================================================
#  Pydantic models -- Resume
# ===================================================================

class ResumeAnalyzeRequest(BaseModel):
    resume_text: str = Field(..., description="Raw text of the resume")
    target_role: Optional[str] = Field(None, description="Role to evaluate against")


class ResumeAnalyzeResponse(BaseModel):
    candidate_name: str
    email: Optional[str]
    skills_detected: List[str]
    experience_years: float
    education: List[str]
    certifications: List[str]
    role_fit_score: float
    target_role: Optional[str]
    suggestions: List[str]
    analyzed_at: str


# ===================================================================
#  Pydantic models -- Skills Gap
# ===================================================================

class SkillsGapRequest(BaseModel):
    current_skills: List[str] = Field(..., description="Skills the candidate has")
    target_role: str = Field(..., description="Desired job role")
    experience_years: float = Field(0, ge=0)


class SkillsGapResponse(BaseModel):
    target_role: str
    matching_skills: List[str]
    missing_skills: List[str]
    recommended_certifications: List[str]
    recommended_courses: List[str]
    gap_score: float
    summary: str


# ===================================================================
#  Pydantic models -- LLM
# ===================================================================

class LLMProvider(BaseModel):
    id: str
    name: str
    status: str
    models: List[str]


class LLMQueryRequest(BaseModel):
    provider: str = Field("openai", description="Provider id")
    model: str = Field("gpt-4", description="Model identifier")
    prompt: str = Field(..., description="User prompt")
    temperature: float = Field(0.7, ge=0.0, le=2.0)
    max_tokens: int = Field(1024, ge=1, le=8192)


class LLMQueryResponse(BaseModel):
    id: str
    provider: str
    model: str
    response_text: str
    tokens_used: int
    latency_ms: float
    created_at: str


# ===================================================================
#  Pydantic models -- Sessions
# ===================================================================

class SessionHistoryEntry(BaseModel):
    session_id: str
    session_type: str
    started_at: str
    ended_at: Optional[str]
    summary: str


# ===================================================================
#  Pydantic models -- OJT
# ===================================================================

class OJTAskRequest(BaseModel):
    question: str = Field(..., description="On-the-job training question")
    domain: str = Field("general", description="IT domain context")


class OJTAskResponse(BaseModel):
    answer: str
    domain: str
    confidence: float
    references: List[str]


class ITDomain(BaseModel):
    id: str
    name: str
    description: str


# ===================================================================
#  Pydantic models -- Notebook
# ===================================================================

class NotebookUploadRequest(BaseModel):
    filename: str
    content_base64: str = Field(..., description="Base64-encoded file content")


class NotebookUploadResponse(BaseModel):
    notebook_id: str
    filename: str
    status: str
    uploaded_at: str


class NotebookAnalyzeRequest(BaseModel):
    notebook_id: str
    analysis_type: str = Field("summary", description="summary | deep | security")


class NotebookAnalyzeResponse(BaseModel):
    notebook_id: str
    analysis_type: str
    results: Dict[str, Any]
    analyzed_at: str


# ===================================================================
#  EXISTING ENDPOINTS (unchanged)
# ===================================================================

@app.get("/health")
async def health():
    return {"status": "ok"}


@app.post("/analyze", response_model=AnalyzeResponse)
async def analyze(req: AnalyzeRequest):
    if req.issue_type.lower().startswith("tech"):
        engine = TechnicalResolutionEngine()
    else:
        engine = CybersecurityResolutionEngine()

    result = engine.analyze_issue(req.description)
    return {
        "summary": result.summary,
        "resolution_paths": result.resolution_paths,
        "session_id": engine.session_id,
    }


@app.get("/jobs/search")
async def jobs_search(
    title: str = Query(..., description="Job title to search for"),
    location: str = Query("Remote", description="Location or 'Remote'"),
    max_results: int = Query(10, ge=1, le=50),
):
    orchestrator = JobScraperOrchestrator()
    jobs = orchestrator.scrape_jobs("indeed.com", title, location, max_results=max_results)
    return {"count": len(jobs), "jobs": jobs}


# ===================================================================
#  INTERVIEW ENDPOINTS
# ===================================================================

_MOCK_QUESTIONS: Dict[str, List[str]] = {
    "default": [
        "Describe the OSI model and explain the role of each layer.",
        "What is the difference between TCP and UDP? When would you choose one over the other?",
        "Explain how DNS resolution works step by step.",
        "What are the key differences between symmetric and asymmetric encryption?",
        "Describe a time you troubleshot a complex technical issue. What was your approach?",
    ],
}


@app.post("/api/interview/start", response_model=InterviewStartResponse)
async def interview_start(req: InterviewStartRequest):
    session_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()

    questions = _MOCK_QUESTIONS.get(req.role.lower(), _MOCK_QUESTIONS["default"])
    # Trim or pad to requested count
    while len(questions) < req.num_questions:
        questions.append(f"Follow-up question #{len(questions) + 1} for {req.role}.")
    questions = questions[: req.num_questions]

    session = {
        "session_id": session_id,
        "candidate_name": req.candidate_name,
        "role": req.role,
        "difficulty": req.difficulty,
        "questions": questions,
        "answers": {},
        "scores": {},
        "started_at": now,
        "ended_at": None,
    }
    _interview_sessions[session_id] = session

    _session_history.append({
        "session_id": session_id,
        "session_type": "interview",
        "started_at": now,
        "ended_at": None,
        "summary": f"Interview for {req.role} - {req.candidate_name}",
    })

    return InterviewStartResponse(
        session_id=session_id,
        candidate_name=req.candidate_name,
        role=req.role,
        difficulty=req.difficulty,
        total_questions=len(questions),
        current_question_index=0,
        current_question=questions[0],
        started_at=now,
    )


@app.post("/api/interview/answer", response_model=InterviewAnswerResponse)
async def interview_answer(req: InterviewAnswerRequest):
    session = _interview_sessions.get(req.session_id)
    if session is None:
        raise HTTPException(status_code=404, detail="Interview session not found")

    questions = session["questions"]
    if req.question_index < 0 or req.question_index >= len(questions):
        raise HTTPException(status_code=400, detail="Invalid question index")

    # Mock scoring: score based on answer length as a simple heuristic
    word_count = len(req.answer.split())
    mock_score = min(round(word_count / 20.0, 2), 1.0)

    session["answers"][req.question_index] = req.answer
    session["scores"][req.question_index] = mock_score

    next_idx = req.question_index + 1
    is_complete = next_idx >= len(questions)
    next_question = None if is_complete else questions[next_idx]

    if is_complete:
        session["ended_at"] = datetime.now(timezone.utc).isoformat()
        # Update history
        for entry in _session_history:
            if entry["session_id"] == req.session_id:
                entry["ended_at"] = session["ended_at"]
                break

    return InterviewAnswerResponse(
        session_id=req.session_id,
        question_index=req.question_index,
        feedback=f"Mock feedback: Your answer contained {word_count} words. "
                 f"{'Good depth.' if word_count > 15 else 'Consider elaborating further.'}",
        score=mock_score,
        next_question=next_question,
        is_complete=is_complete,
    )


@app.get("/api/interview/{session_id}/grade", response_model=InterviewGradeResponse)
async def interview_grade(session_id: str):
    session = _interview_sessions.get(session_id)
    if session is None:
        raise HTTPException(status_code=404, detail="Interview session not found")

    scores = list(session["scores"].values())
    overall = round(sum(scores) / max(len(scores), 1), 2)

    if overall >= 0.85:
        grade = "A"
    elif overall >= 0.70:
        grade = "B"
    elif overall >= 0.55:
        grade = "C"
    elif overall >= 0.40:
        grade = "D"
    else:
        grade = "F"

    return InterviewGradeResponse(
        session_id=session_id,
        candidate_name=session["candidate_name"],
        role=session["role"],
        total_questions=len(session["questions"]),
        answers_submitted=len(session["answers"]),
        overall_score=overall,
        grade=grade,
        strengths=[
            "Demonstrated technical vocabulary",
            "Structured responses",
        ],
        improvements=[
            "Provide more real-world examples",
            "Expand on security considerations",
        ],
        summary=f"Candidate {session['candidate_name']} scored {overall:.0%} "
                f"on the {session['role']} interview ({grade}).",
    )


# ===================================================================
#  RESUME ENDPOINT
# ===================================================================

@app.post("/api/resume/analyze", response_model=ResumeAnalyzeResponse)
async def resume_analyze(req: ResumeAnalyzeRequest):
    now = datetime.now(timezone.utc).isoformat()

    # Mock extraction from resume text
    words = req.resume_text.lower().split()
    mock_skills = []
    skill_keywords = [
        "python", "java", "javascript", "sql", "aws", "azure", "docker",
        "kubernetes", "linux", "networking", "security", "firewalls",
        "tcp/ip", "cisco", "wireshark", "html", "css", "react", "node",
        "git", "terraform", "ansible", "powershell", "bash",
    ]
    for kw in skill_keywords:
        if kw in words or kw in req.resume_text.lower():
            mock_skills.append(kw)

    if not mock_skills:
        mock_skills = ["communication", "problem-solving"]

    return ResumeAnalyzeResponse(
        candidate_name="Extracted Candidate",
        email="candidate@example.com",
        skills_detected=mock_skills,
        experience_years=3.0,
        education=["B.S. Computer Science"],
        certifications=["CompTIA Security+"] if "security" in req.resume_text.lower() else [],
        role_fit_score=round(len(mock_skills) / 10.0, 2),
        target_role=req.target_role,
        suggestions=[
            "Add measurable achievements to each role",
            "Include relevant certifications for the target position",
            "Quantify impact (e.g., 'reduced downtime by 30%')",
        ],
        analyzed_at=now,
    )


# ===================================================================
#  SKILLS GAP ENDPOINT
# ===================================================================

_ROLE_REQUIRED_SKILLS: Dict[str, List[str]] = {
    "network engineer": [
        "tcp/ip", "routing", "switching", "firewalls", "vpn",
        "cisco", "subnetting", "dns", "dhcp", "wireshark",
    ],
    "cybersecurity analyst": [
        "siem", "ids/ips", "firewalls", "incident response",
        "vulnerability assessment", "penetration testing",
        "encryption", "compliance", "risk assessment", "linux",
    ],
    "cloud engineer": [
        "aws", "azure", "gcp", "terraform", "docker",
        "kubernetes", "ci/cd", "networking", "linux", "iam",
    ],
    "default": [
        "linux", "networking", "python", "security fundamentals",
        "troubleshooting", "documentation", "communication",
    ],
}


@app.post("/api/skills-gap/analyze", response_model=SkillsGapResponse)
async def skills_gap_analyze(req: SkillsGapRequest):
    role_key = req.target_role.lower()
    required = _ROLE_REQUIRED_SKILLS.get(role_key, _ROLE_REQUIRED_SKILLS["default"])

    current_lower = [s.lower() for s in req.current_skills]
    matching = [s for s in required if s.lower() in current_lower]
    missing = [s for s in required if s.lower() not in current_lower]

    gap_score = round(len(matching) / max(len(required), 1), 2)

    cert_map = {
        "network engineer": ["CCNA", "CCNP", "CompTIA Network+"],
        "cybersecurity analyst": ["CompTIA Security+", "CEH", "CISSP"],
        "cloud engineer": ["AWS Solutions Architect", "Azure Administrator", "CKA"],
    }
    course_map = {
        "network engineer": ["Cisco Networking Academy", "Juniper Open Learning"],
        "cybersecurity analyst": ["SANS SEC401", "TryHackMe SOC Path"],
        "cloud engineer": ["A Cloud Guru", "Linux Academy"],
    }

    return SkillsGapResponse(
        target_role=req.target_role,
        matching_skills=matching,
        missing_skills=missing,
        recommended_certifications=cert_map.get(role_key, ["CompTIA A+"]),
        recommended_courses=course_map.get(role_key, ["IT Fundamentals"]),
        gap_score=gap_score,
        summary=f"You match {len(matching)}/{len(required)} skills for {req.target_role}. "
                f"Focus on: {', '.join(missing[:3]) if missing else 'N/A'}.",
    )


# ===================================================================
#  LLM ENDPOINTS
# ===================================================================

@app.get("/api/llm/providers", response_model=List[LLMProvider])
async def llm_providers():
    return [
        LLMProvider(
            id="openai",
            name="OpenAI",
            status="available",
            models=["gpt-4", "gpt-4-turbo", "gpt-3.5-turbo"],
        ),
        LLMProvider(
            id="anthropic",
            name="Anthropic",
            status="available",
            models=["claude-opus-4-6", "claude-sonnet-4", "claude-haiku"],
        ),
        LLMProvider(
            id="local",
            name="Local (Ollama)",
            status="offline",
            models=["llama3", "mistral", "codellama"],
        ),
    ]


@app.post("/api/llm/query", response_model=LLMQueryResponse)
async def llm_query(req: LLMQueryRequest):
    now = datetime.now(timezone.utc).isoformat()
    query_id = str(uuid.uuid4())

    # Mock response -- placeholder until real LLM integration
    mock_response = (
        f"[Mock {req.provider}/{req.model}] This is a placeholder response to: "
        f"\"{req.prompt[:80]}{'...' if len(req.prompt) > 80 else ''}\". "
        "Connect a real LLM provider to get actual completions."
    )

    return LLMQueryResponse(
        id=query_id,
        provider=req.provider,
        model=req.model,
        response_text=mock_response,
        tokens_used=len(req.prompt.split()) + len(mock_response.split()),
        latency_ms=42.0,
        created_at=now,
    )


# ===================================================================
#  SESSION HISTORY ENDPOINT
# ===================================================================

@app.get("/api/sessions/history", response_model=List[SessionHistoryEntry])
async def sessions_history():
    if not _session_history:
        # Return a seeded example so the frontend has something to render
        return [
            SessionHistoryEntry(
                session_id="demo-0001",
                session_type="interview",
                started_at="2026-02-10T08:00:00+00:00",
                ended_at="2026-02-10T08:30:00+00:00",
                summary="Demo interview session for Network Engineer",
            ),
        ]
    return [SessionHistoryEntry(**entry) for entry in _session_history]


# ===================================================================
#  OJT STUB ENDPOINTS
# ===================================================================

@app.post("/api/ojt/ask", response_model=OJTAskResponse)
async def ojt_ask(req: OJTAskRequest):
    return OJTAskResponse(
        answer=(
            f"[OJT Stub] For the domain '{req.domain}': "
            f"Your question was: \"{req.question}\". "
            "This is a placeholder answer. The OJT module will provide "
            "contextual, domain-specific training guidance once integrated."
        ),
        domain=req.domain,
        confidence=0.75,
        references=[
            "https://docs.example.com/ojt/placeholder",
            "CompTIA IT Fundamentals Study Guide",
        ],
    )


@app.get("/api/ojt/it-domains", response_model=List[ITDomain])
async def ojt_it_domains():
    return [
        ITDomain(
            id="networking",
            name="Networking",
            description="TCP/IP, routing, switching, DNS, DHCP, subnetting, and network design.",
        ),
        ITDomain(
            id="cybersecurity",
            name="Cybersecurity",
            description="Threat analysis, incident response, SIEM, firewalls, and compliance.",
        ),
        ITDomain(
            id="cloud",
            name="Cloud Computing",
            description="AWS, Azure, GCP, IaC, containers, and serverless architecture.",
        ),
        ITDomain(
            id="sysadmin",
            name="Systems Administration",
            description="Linux/Windows server management, Active Directory, scripting, and automation.",
        ),
        ITDomain(
            id="devops",
            name="DevOps",
            description="CI/CD pipelines, containerization, monitoring, and infrastructure as code.",
        ),
        ITDomain(
            id="helpdesk",
            name="Help Desk / Desktop Support",
            description="Troubleshooting, ticketing systems, hardware diagnostics, and user support.",
        ),
    ]


# ===================================================================
#  NOTEBOOK STUB ENDPOINTS
# ===================================================================

@app.post("/api/notebook/upload", response_model=NotebookUploadResponse)
async def notebook_upload(req: NotebookUploadRequest):
    notebook_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()

    return NotebookUploadResponse(
        notebook_id=notebook_id,
        filename=req.filename,
        status="uploaded",
        uploaded_at=now,
    )


@app.post("/api/notebook/analyze", response_model=NotebookAnalyzeResponse)
async def notebook_analyze(req: NotebookAnalyzeRequest):
    now = datetime.now(timezone.utc).isoformat()

    mock_results: Dict[str, Any] = {
        "summary": {
            "total_cells": 12,
            "code_cells": 8,
            "markdown_cells": 4,
            "languages_detected": ["python"],
            "libraries_used": ["pandas", "numpy", "matplotlib"],
            "description": "Placeholder analysis. Upload a real notebook for detailed results.",
        },
        "deep": {
            "total_cells": 12,
            "complexity_score": 0.65,
            "functions_defined": 5,
            "classes_defined": 1,
            "potential_issues": [
                "Unused import detected",
                "Missing docstrings in 3 functions",
            ],
            "description": "Deep analysis placeholder.",
        },
        "security": {
            "total_cells": 12,
            "hardcoded_secrets": 0,
            "unsafe_operations": 1,
            "external_connections": 2,
            "risk_level": "low",
            "description": "Security scan placeholder.",
        },
    }

    return NotebookAnalyzeResponse(
        notebook_id=req.notebook_id,
        analysis_type=req.analysis_type,
        results=mock_results.get(req.analysis_type, mock_results["summary"]),
        analyzed_at=now,
    )
