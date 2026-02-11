"""
C.I.P.H.E.R. v3.0 - Knowledge Routes
FastAPI APIRouter for the living/learning knowledge base system.
Prefix: /api/knowledge
"""

from fastapi import APIRouter, Query, HTTPException
from pydantic import BaseModel, Field
from typing import Optional, Dict, Any, List

from server.knowledge.knowledge_store import store_knowledge, recall_knowledge, get_stats

router = APIRouter(prefix="/api/knowledge", tags=["knowledge"])


# ---------------------------------------------------------------------------
# Pydantic Models
# ---------------------------------------------------------------------------

class KnowledgeLearnRequest(BaseModel):
    profile_id: str = Field(..., description="User profile identifier")
    category: str = Field(..., description="Knowledge category: it_concepts, user_skills, career_goals, learning_history, domain_expertise")
    source_module: str = Field(..., description="Source module: resume_lab, study_hub, ojt, interview, job_intel, help_desk")
    content: Dict[str, Any] = Field(..., description="Flexible knowledge payload")


class KnowledgeLearnResponse(BaseModel):
    id: str
    message: str


class KnowledgeRecallResponse(BaseModel):
    entries: List[Dict[str, Any]]
    total: int


class KnowledgeStatsResponse(BaseModel):
    profile_id: str
    total_entries: int
    categories: Dict[str, int]
    last_activity: Optional[str]
    level: int
    xp: int


# ---------------------------------------------------------------------------
# Endpoints
# ---------------------------------------------------------------------------

@router.post("/learn", response_model=KnowledgeLearnResponse)
async def learn(req: KnowledgeLearnRequest):
    """Store a new knowledge entry from any module interaction."""
    try:
        entry_id = store_knowledge(
            profile_id=req.profile_id,
            category=req.category,
            source_module=req.source_module,
            content=req.content,
        )
        return KnowledgeLearnResponse(
            id=entry_id,
            message=f"Knowledge stored successfully for profile '{req.profile_id}' in category '{req.category}'.",
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to store knowledge: {str(e)}")


@router.get("/recall", response_model=KnowledgeRecallResponse)
async def recall(
    profile_id: str = Query(..., description="User profile identifier"),
    category: Optional[str] = Query(None, description="Optional category filter"),
    query: Optional[str] = Query(None, description="Optional text query"),
    limit: int = Query(20, ge=1, le=100, description="Max results to return"),
):
    """Query knowledge entries for a profile with optional filtering."""
    try:
        entries = recall_knowledge(
            profile_id=profile_id,
            category=category,
            query=query,
            limit=limit,
        )
        return KnowledgeRecallResponse(
            entries=entries,
            total=len(entries),
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to recall knowledge: {str(e)}")


@router.get("/stats", response_model=KnowledgeStatsResponse)
async def stats(
    profile_id: str = Query(..., description="User profile identifier"),
):
    """Get knowledge statistics for a profile including level and XP."""
    try:
        profile_stats = get_stats(profile_id=profile_id)
        return KnowledgeStatsResponse(
            profile_id=profile_id,
            total_entries=profile_stats["total_entries"],
            categories=profile_stats["categories"],
            last_activity=profile_stats["last_activity"],
            level=profile_stats["level"],
            xp=profile_stats["xp"],
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get knowledge stats: {str(e)}")
