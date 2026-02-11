import os
from io import BytesIO
from typing import Optional

try:
    from pypdf import PdfReader
except Exception:
    PdfReader = None

try:
    import requests
except Exception:
    requests = None

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, "data", "resumes")


class ResumeLoadError(Exception):
    pass


def _read_txt(path: str) -> str:
    with open(path, "r", encoding="utf-8") as f:
        return f.read()


def _read_pdf(path_or_bytes) -> str:
    if PdfReader is None:
        raise ResumeLoadError("PDF support not available. Install pypdf.")
    reader = PdfReader(path_or_bytes)
    texts = []
    for page in reader.pages:
        try:
            txt = page.extract_text() or ""
        except Exception:
            txt = ""
        texts.append(txt)
    return "\n".join(texts).strip()


def load_resume_from_file(path: str) -> str:
    if not path:
        raise ResumeLoadError("No file path provided.")
    if not os.path.isfile(path):
        raise ResumeLoadError("File not found.")
    ext = os.path.splitext(path)[1].lower()
    if ext == ".txt":
        return _read_txt(path)
    if ext == ".pdf":
        return _read_pdf(path)
    raise ResumeLoadError("Unsupported file type. Use .txt or .pdf.")


def load_resume_from_url(url: str, allow_remote: bool = True) -> str:
    if not allow_remote:
        raise ResumeLoadError("Remote fetch disabled.")
    if requests is None:
        raise ResumeLoadError("requests not installed; cannot fetch remote.")
    try:
        resp = requests.get(url, timeout=10)
        resp.raise_for_status()
    except Exception as exc:
        raise ResumeLoadError(f"Failed to fetch URL: {exc}") from exc

    content_type = resp.headers.get("Content-Type", "").lower()
    if "pdf" in content_type:
        return _read_pdf(BytesIO(resp.content))
    try:
        return resp.text
    except Exception as exc:
        raise ResumeLoadError(f"Failed to decode response: {exc}") from exc


def load_sample_resume(name: str) -> str:
    if not name:
        raise ResumeLoadError("No sample name provided.")
    filename = f"sample_{name}.txt"
    path = os.path.join(DATA_DIR, filename)
    if not os.path.isfile(path):
        raise ResumeLoadError("Sample resume not found.")
    return _read_txt(path)


def clamp_length(text: str, max_len: int = 20000) -> str:
    if len(text) > max_len:
        return text[:max_len]
    return text
