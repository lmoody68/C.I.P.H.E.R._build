from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import Optional

router = APIRouter(prefix="/api/resume", tags=["resume"])

class FileUploadRequest(BaseModel):
    content_base64: str = Field(..., description="Base64-encoded file content")
    filename: str = Field(..., description="Original filename")
    file_type: str = Field(..., description="File extension: pdf, docx, doc, txt, rtf")

class FileUploadResponse(BaseModel):
    extracted_text: str
    filename: str
    char_count: int
    file_type: str

class ResumeRewriteRequest(BaseModel):
    resume_text: str = Field(..., description="Resume text to rewrite")
    job_description: Optional[str] = Field(None, description="Job description to match against")
    target_role: str = Field(..., description="Target IT role")
    rewrite_mode: str = Field("analysis", description="role_based | jd_match | analysis")

class ResumeRewriteResponse(BaseModel):
    summary: str
    skills: list
    experience: list
    education: list
    certifications: list
    improvements: list
    rewrite_mode: str
    target_role: str

@router.post("/upload-file", response_model=FileUploadResponse)
async def upload_resume_file(req: FileUploadRequest):
    """Parse an uploaded file and extract text content."""
    try:
        from server.services.file_parser import parse_file
        extracted = parse_file(req.content_base64, req.file_type)
        return FileUploadResponse(
            extracted_text=extracted,
            filename=req.filename,
            char_count=len(extracted),
            file_type=req.file_type.lower().strip().lstrip('.'),
        )
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error parsing file: {str(e)}")

@router.post("/rewrite", response_model=ResumeRewriteResponse)
async def rewrite_resume(req: ResumeRewriteRequest):
    """AI-powered resume rewriting (mock implementation)."""
    # Mock response -- will be wired to Multi-LLM orchestration later
    role = req.target_role
    mode = req.rewrite_mode

    mock_summary = f"Results-driven {role} with extensive experience in IT infrastructure, cloud services, and security operations. Proven track record of optimizing systems and delivering high-impact solutions."

    mock_skills = ["Python", "Linux", "AWS", "Docker", "Kubernetes", "Terraform", "CI/CD", "Networking", "Security", "SQL"]

    mock_experience = [
        f"Senior {role} | TechCorp Inc. | 2022-Present: Led migration of on-premises infrastructure to AWS cloud, reducing operational costs by 35%. Managed team of 5 engineers.",
        f"{role} | DataSystems LLC | 2019-2022: Implemented automated CI/CD pipelines using Jenkins and Docker, improving deployment frequency by 300%. Maintained 99.9% uptime.",
        f"Junior {role} | StartupXYZ | 2017-2019: Configured and maintained network infrastructure for 200+ users. Resolved 95% of Tier 2 tickets within SLA.",
    ]

    mock_education = ["B.S. Computer Science — State University, 2017", "AWS Solutions Architect Associate — 2021"]

    mock_certs = ["CompTIA Security+", "AWS Solutions Architect", "CCNA"]

    improvements = []
    if mode == "jd_match" and req.job_description:
        improvements = [
            "Aligned skills section with job description keywords",
            "Reordered experience to highlight relevant achievements",
            "Added quantified metrics matching JD requirements",
            "Incorporated role-specific terminology from job posting",
        ]
    elif mode == "role_based":
        improvements = [
            f"Structured resume for {role} position",
            f"Added industry-standard {role} keywords",
            "Organized sections by relevance to target role",
            "Included relevant certifications and training",
        ]
    else:
        improvements = [
            "Strengthened action verbs throughout experience section",
            "Added measurable achievements with specific metrics",
            "Improved skills section organization and keywords",
            "Enhanced professional summary with quantified impact",
        ]

    return ResumeRewriteResponse(
        summary=mock_summary,
        skills=mock_skills,
        experience=mock_experience,
        education=mock_education,
        certifications=mock_certs,
        improvements=improvements,
        rewrite_mode=mode,
        target_role=role,
    )
