import os
import sys
from typing import List, Optional

from fastapi import FastAPI, Query
from pydantic import BaseModel

# Ensure CIPHER_v2_Demo is importable
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DEMO_DIR = os.path.join(BASE_DIR, "..", "CIPHER_v2_Demo")
sys.path.append(os.path.normpath(DEMO_DIR))

from technical_resolution_engine import TechnicalResolutionEngine  # type: ignore
from cybersecurity_resolution_engine import CybersecurityResolutionEngine  # type: ignore
from modules.job_intelligence import JobScraperOrchestrator  # type: ignore

app = FastAPI(title="C.I.P.H.E.R. API", version="0.1.0")


class AnalyzeRequest(BaseModel):
    issue_type: str  # "Technical" | "Cybersecurity"
    description: str


class AnalyzeResponse(BaseModel):
    summary: str
    resolution_paths: List[dict]
    session_id: str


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
