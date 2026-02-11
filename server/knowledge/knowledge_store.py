"""
C.I.P.H.E.R. v3.0 - Knowledge Store
JSON-file-based persistent knowledge storage.
Each profile gets its own JSON file; a global file stores cross-profile knowledge.
Uses atomic writes (temp file + rename) for safety.
"""

import os
import json
import uuid
import tempfile
from datetime import datetime, timezone
from typing import List, Optional, Dict, Any

# ---------------------------------------------------------------------------
# Storage directory — relative to this file's location
# ---------------------------------------------------------------------------
_BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STORAGE_DIR = os.path.join(_BASE_DIR, "data", "knowledge")

# Ensure the storage directory exists on import
os.makedirs(STORAGE_DIR, exist_ok=True)

# ---------------------------------------------------------------------------
# Valid categories and source modules
# ---------------------------------------------------------------------------
VALID_CATEGORIES = {
    "it_concepts",
    "user_skills",
    "career_goals",
    "learning_history",
    "domain_expertise",
}

VALID_SOURCE_MODULES = {
    "resume_lab",
    "study_hub",
    "ojt",
    "interview",
    "job_intel",
    "help_desk",
    "manual",
}


# ---------------------------------------------------------------------------
# Internal helpers
# ---------------------------------------------------------------------------

def _file_path(profile_id: str) -> str:
    """Return the JSON file path for a given profile."""
    safe_id = "".join(c for c in profile_id if c.isalnum() or c in ("_", "-"))
    return os.path.join(STORAGE_DIR, f"{safe_id}_knowledge.json")


def _load_store(profile_id: str) -> List[Dict[str, Any]]:
    """Load all knowledge entries for a profile from its JSON file."""
    path = _file_path(profile_id)
    if not os.path.exists(path):
        return []
    try:
        with open(path, "r", encoding="utf-8") as f:
            data = json.load(f)
        if isinstance(data, list):
            return data
        return []
    except (json.JSONDecodeError, IOError):
        return []


def _save_store(profile_id: str, entries: List[Dict[str, Any]]) -> None:
    """Atomically write entries to the profile's JSON file."""
    path = _file_path(profile_id)
    dir_name = os.path.dirname(path)

    # Write to a temporary file first, then rename for atomicity
    fd, tmp_path = tempfile.mkstemp(dir=dir_name, suffix=".tmp", prefix=".kb_")
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as f:
            json.dump(entries, f, indent=2, ensure_ascii=False)
        # On Windows, os.rename fails if destination exists — remove first
        if os.path.exists(path):
            os.replace(tmp_path, path)
        else:
            os.rename(tmp_path, path)
    except Exception:
        # Clean up temp file on failure
        if os.path.exists(tmp_path):
            os.remove(tmp_path)
        raise


# ---------------------------------------------------------------------------
# Public API
# ---------------------------------------------------------------------------

def store_knowledge(
    profile_id: str,
    category: str,
    source_module: str,
    content: Dict[str, Any],
    confidence: float = 0.8,
) -> str:
    """
    Store a new knowledge entry for a profile.

    Args:
        profile_id: The user profile identifier.
        category: One of VALID_CATEGORIES.
        source_module: One of VALID_SOURCE_MODULES.
        content: Flexible payload dict.
        confidence: Confidence score 0.0-1.0.

    Returns:
        The UUID string of the newly created entry.
    """
    now = datetime.now(timezone.utc).isoformat()
    entry_id = str(uuid.uuid4())

    entry = {
        "id": entry_id,
        "profile_id": profile_id,
        "category": category if category in VALID_CATEGORIES else "learning_history",
        "source_module": source_module if source_module in VALID_SOURCE_MODULES else "manual",
        "content": content,
        "confidence": max(0.0, min(1.0, confidence)),
        "created_at": now,
        "updated_at": now,
        "access_count": 0,
    }

    entries = _load_store(profile_id)
    entries.append(entry)
    _save_store(profile_id, entries)

    # Also append to global store for cross-profile analytics
    global_entries = _load_store("global")
    global_entries.append(entry)
    _save_store("global", global_entries)

    return entry_id


def recall_knowledge(
    profile_id: str,
    category: Optional[str] = None,
    query: Optional[str] = None,
    limit: int = 20,
) -> List[Dict[str, Any]]:
    """
    Recall knowledge entries for a profile with optional filtering.

    Args:
        profile_id: The user profile identifier.
        category: Optional category filter.
        query: Optional text query to search within content.
        limit: Maximum number of results to return.

    Returns:
        A list of matching knowledge entry dicts, most recent first.
    """
    entries = _load_store(profile_id)

    # Filter by category if specified
    if category:
        entries = [e for e in entries if e.get("category") == category]

    # Filter by text query if specified (search in content values)
    if query:
        query_lower = query.lower()
        filtered = []
        for e in entries:
            content = e.get("content", {})
            # Search through all string values in the content dict
            content_text = " ".join(
                str(v) for v in content.values() if isinstance(v, (str, int, float))
            ).lower()
            if query_lower in content_text:
                filtered.append(e)
        entries = filtered

    # Increment access count for returned entries
    all_entries = _load_store(profile_id)
    returned_ids = set()
    for e in entries:
        returned_ids.add(e.get("id"))

    modified = False
    for e in all_entries:
        if e.get("id") in returned_ids:
            e["access_count"] = e.get("access_count", 0) + 1
            modified = True

    if modified:
        _save_store(profile_id, all_entries)

    # Sort by most recent first, apply limit
    entries.sort(key=lambda e: e.get("created_at", ""), reverse=True)
    return entries[:limit]


def get_stats(profile_id: str) -> Dict[str, Any]:
    """
    Compute knowledge statistics for a profile.

    Returns a dict with:
        - total_entries: Total number of knowledge entries.
        - categories: Count per category.
        - last_activity: ISO timestamp of the most recent entry.
        - level: Every 10 entries = 1 level (minimum 1).
        - xp: total_entries * 10.
    """
    entries = _load_store(profile_id)
    total = len(entries)

    # Count per category
    categories: Dict[str, int] = {}
    for e in entries:
        cat = e.get("category", "unknown")
        categories[cat] = categories.get(cat, 0) + 1

    # Last activity
    last_activity = None
    if entries:
        sorted_entries = sorted(entries, key=lambda e: e.get("created_at", ""), reverse=True)
        last_activity = sorted_entries[0].get("created_at")

    # Level and XP
    level = max(1, total // 10)
    xp = total * 10

    return {
        "total_entries": total,
        "categories": categories,
        "last_activity": last_activity,
        "level": level,
        "xp": xp,
    }
