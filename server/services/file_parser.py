import base64
import io
import re
from typing import Optional

def parse_pdf(content_base64: str) -> str:
    """Extract text from a base64-encoded PDF file using pypdf."""
    raw = base64.b64decode(content_base64)
    from pypdf import PdfReader
    reader = PdfReader(io.BytesIO(raw))
    text_parts = []
    for page in reader.pages:
        extracted = page.extract_text()
        if extracted:
            text_parts.append(extracted)
    full_text = "\n\n".join(text_parts).strip()
    if not full_text:
        raise ValueError("Could not extract text from PDF. The file may be image-based. Try a text-based PDF or paste the text directly.")
    return full_text

def parse_docx(content_base64: str) -> str:
    """Extract text from a base64-encoded DOCX file using python-docx."""
    raw = base64.b64decode(content_base64)
    from docx import Document
    doc = Document(io.BytesIO(raw))
    paragraphs = [p.text for p in doc.paragraphs if p.text.strip()]
    full_text = "\n".join(paragraphs).strip()
    if not full_text:
        raise ValueError("Could not extract text from DOCX file. The document appears to be empty.")
    return full_text

def parse_txt(content_base64: str) -> str:
    """Decode a base64-encoded plain text file."""
    raw = base64.b64decode(content_base64)
    for encoding in ['utf-8', 'latin-1', 'cp1252']:
        try:
            return raw.decode(encoding).strip()
        except UnicodeDecodeError:
            continue
    raise ValueError("Could not decode text file. Unsupported encoding.")

def parse_rtf(content_base64: str) -> str:
    """Extract plain text from a base64-encoded RTF file by stripping RTF control words."""
    raw = base64.b64decode(content_base64)
    text = raw.decode('utf-8', errors='ignore')
    # Remove RTF header/footer
    text = re.sub(r'\\[a-z]+[-]?\d*\s?', '', text)
    text = re.sub(r'[{}]', '', text)
    text = re.sub(r'\\\'[0-9a-fA-F]{2}', '', text)
    text = re.sub(r'\s+', ' ', text).strip()
    if not text:
        raise ValueError("Could not extract text from RTF file.")
    return text

def parse_file(content_base64: str, file_type: str) -> str:
    """Route to the correct parser based on file type."""
    ft = file_type.lower().strip().lstrip('.')
    parsers = {
        'pdf': parse_pdf,
        'docx': parse_docx,
        'doc': parse_docx,  # Try docx parser; will fail gracefully for legacy .doc
        'txt': parse_txt,
        'rtf': parse_rtf,
        'text': parse_txt,
    }
    parser = parsers.get(ft)
    if not parser:
        raise ValueError(f"Unsupported file type: .{ft}. Supported: PDF, DOCX, DOC, TXT, RTF")
    return parser(content_base64)
