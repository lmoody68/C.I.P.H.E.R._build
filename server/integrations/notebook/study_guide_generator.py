"""
C.I.P.H.E.R. v3.0 - Jupyter Notebook Study Hub Analysis Engine
Module: study_guide_generator.py

Generates comprehensive study guides from parsed notebooks and extracted
concepts. Produces structured, section-based guides with learning objectives,
prerequisites, estimated study time, and cell cross-references.
"""

import re
import asyncio
from dataclasses import dataclass, field
from typing import Optional

from server.orchestration.multi_llm_professor import MultiLLMProfessor
from server.integrations.notebook.notebook_parser import ParsedNotebook, Cell
from server.integrations.notebook.concept_extractor import Concept, CATEGORY_LIBRARY


@dataclass
class Section:
    """A single section within a study guide."""
    title: str
    content: str
    cell_references: list[int] = field(default_factory=list)
    importance: str = "standard"  # "critical", "high", "standard", "supplementary"
    subsections: list["Section"] = field(default_factory=list)
    key_terms: list[str] = field(default_factory=list)

    @property
    def is_critical(self) -> bool:
        return self.importance == "critical"


@dataclass
class StudyGuide:
    """A complete study guide generated from a notebook."""
    title: str
    sections: list[Section] = field(default_factory=list)
    key_concepts: list[str] = field(default_factory=list)
    prerequisites: list[str] = field(default_factory=list)
    learning_objectives: list[str] = field(default_factory=list)
    estimated_study_time: str = ""
    summary: str = ""
    difficulty_level: str = "intermediate"
    notebook_title: str = ""
    total_sections: int = 0

    def get_critical_sections(self) -> list[Section]:
        """Return only sections marked as critical importance."""
        return [s for s in self.sections if s.is_critical]

    def get_all_cell_references(self) -> list[int]:
        """Collect all cell references across all sections."""
        refs = set()
        for section in self.sections:
            refs.update(section.cell_references)
            for sub in section.subsections:
                refs.update(sub.cell_references)
        return sorted(refs)


class StudyGuideGenerator:
    """
    Generates structured study guides from parsed Jupyter notebooks.

    Combines notebook structure, extracted concepts, and AI-powered
    content generation to produce educationally sound study materials.
    """

    # Section templates used to structure the guide
    _SECTION_TEMPLATES = [
        ("Overview and Objectives", "critical"),
        ("Prerequisites and Background", "high"),
        ("Key Concepts and Definitions", "critical"),
        ("Code Walkthrough", "high"),
        ("Practical Examples", "standard"),
        ("Common Pitfalls and Tips", "standard"),
        ("Summary and Review", "high"),
        ("Further Reading and Practice", "supplementary"),
    ]

    def __init__(self, professor: Optional[MultiLLMProfessor] = None):
        """
        Initialize the StudyGuideGenerator.

        Args:
            professor: An optional MultiLLMProfessor instance.
        """
        self._professor = professor

    @property
    def professor(self) -> MultiLLMProfessor:
        if self._professor is None:
            self._professor = MultiLLMProfessor()
        return self._professor

    # ------------------------------------------------------------------
    # Public API
    # ------------------------------------------------------------------

    async def generate(
        self,
        parsed_notebook: ParsedNotebook,
        concepts: list[Concept],
        detail_level: str = "standard",
    ) -> StudyGuide:
        """
        Generate a comprehensive study guide from a notebook and its concepts.

        Args:
            parsed_notebook: The ParsedNotebook to build a guide for.
            concepts: List of Concept objects extracted from the notebook.
            detail_level: One of 'brief', 'standard', 'detailed'.

        Returns:
            A fully populated StudyGuide dataclass.
        """
        # Phase 1: Analyze notebook structure and content
        notebook_summary = self._summarize_notebook(parsed_notebook)
        concept_summary = self._summarize_concepts(concepts)

        # Phase 2: Generate high-level guide metadata via LLM
        metadata = await self._generate_metadata(
            parsed_notebook, concepts, notebook_summary, concept_summary
        )

        # Phase 3: Generate each section
        sections = await self._generate_sections(
            parsed_notebook, concepts, notebook_summary, concept_summary, detail_level
        )

        # Phase 4: Estimate study time
        study_time = self._estimate_study_time(parsed_notebook, concepts, detail_level)

        return StudyGuide(
            title=f"Study Guide: {parsed_notebook.title}",
            sections=sections,
            key_concepts=metadata.get("key_concepts", []),
            prerequisites=metadata.get("prerequisites", []),
            learning_objectives=metadata.get("learning_objectives", []),
            estimated_study_time=study_time,
            summary=metadata.get("summary", ""),
            difficulty_level=metadata.get("difficulty_level", "intermediate"),
            notebook_title=parsed_notebook.title,
            total_sections=len(sections),
        )

    # ------------------------------------------------------------------
    # Metadata generation
    # ------------------------------------------------------------------

    async def _generate_metadata(
        self,
        notebook: ParsedNotebook,
        concepts: list[Concept],
        notebook_summary: str,
        concept_summary: str,
    ) -> dict:
        """Use LLM to generate guide-level metadata."""
        prompt = (
            f"You are an expert educator creating a study guide for a "
            f"{notebook.language} Jupyter notebook.\n\n"
            f"Notebook title: {notebook.title}\n"
            f"Notebook summary:\n{notebook_summary}\n\n"
            f"Key concepts found:\n{concept_summary}\n\n"
            f"Generate the following metadata for the study guide. "
            f"Respond in this exact format:\n\n"
            f"SUMMARY: <2-3 sentence overview of what the notebook teaches>\n"
            f"DIFFICULTY: <beginner|intermediate|advanced>\n"
            f"PREREQUISITES: <comma-separated list of prerequisite knowledge>\n"
            f"OBJECTIVES: <newline-separated list of learning objectives, each starting with a verb>\n"
            f"KEY_CONCEPTS: <comma-separated list of the most important concepts>\n"
        )

        response = await self.professor.query(prompt)
        return self._parse_metadata_response(response)

    def _parse_metadata_response(self, response: str) -> dict:
        """Parse the LLM metadata response into a dict."""
        result = {
            "summary": "",
            "difficulty_level": "intermediate",
            "prerequisites": [],
            "learning_objectives": [],
            "key_concepts": [],
        }

        summary = self._extract_section(response, "SUMMARY")
        if summary:
            result["summary"] = summary.strip()

        difficulty = self._extract_section(response, "DIFFICULTY")
        if difficulty:
            d = difficulty.strip().lower()
            if d in ("beginner", "intermediate", "advanced"):
                result["difficulty_level"] = d

        prereqs = self._extract_section(response, "PREREQUISITES")
        if prereqs:
            result["prerequisites"] = [
                p.strip() for p in prereqs.split(",") if p.strip()
            ]

        objectives = self._extract_section(response, "OBJECTIVES")
        if objectives:
            result["learning_objectives"] = [
                o.strip().lstrip("- ").lstrip("* ")
                for o in objectives.strip().splitlines()
                if o.strip()
            ]

        key_concepts = self._extract_section(response, "KEY_CONCEPTS")
        if key_concepts:
            result["key_concepts"] = [
                c.strip() for c in key_concepts.split(",") if c.strip()
            ]

        return result

    # ------------------------------------------------------------------
    # Section generation
    # ------------------------------------------------------------------

    async def _generate_sections(
        self,
        notebook: ParsedNotebook,
        concepts: list[Concept],
        notebook_summary: str,
        concept_summary: str,
        detail_level: str,
    ) -> list[Section]:
        """Generate all study guide sections concurrently."""
        tasks = []
        for section_title, importance in self._SECTION_TEMPLATES:
            task = self._generate_single_section(
                section_title=section_title,
                importance=importance,
                notebook=notebook,
                concepts=concepts,
                notebook_summary=notebook_summary,
                concept_summary=concept_summary,
                detail_level=detail_level,
            )
            tasks.append(task)

        sections = await asyncio.gather(*tasks)
        return list(sections)

    async def _generate_single_section(
        self,
        section_title: str,
        importance: str,
        notebook: ParsedNotebook,
        concepts: list[Concept],
        notebook_summary: str,
        concept_summary: str,
        detail_level: str,
    ) -> Section:
        """Generate a single study guide section via LLM."""
        # Build section-specific context
        relevant_cells = self._find_relevant_cells(section_title, notebook, concepts)
        cell_code_snippets = self._format_cell_snippets(relevant_cells, notebook)

        detail_instructions = {
            "brief": "Keep the section concise, 3-5 sentences.",
            "standard": "Provide a thorough section with clear explanations, 2-3 paragraphs.",
            "detailed": (
                "Provide an in-depth section with detailed explanations, examples, "
                "and cross-references. 3-5 paragraphs."
            ),
        }

        prompt = (
            f"You are an expert educator writing the '{section_title}' section of "
            f"a study guide for a {notebook.language} Jupyter notebook.\n\n"
            f"Notebook: {notebook.title}\n"
            f"Summary: {notebook_summary[:500]}\n"
            f"Concepts: {concept_summary[:500]}\n\n"
            f"Relevant code from the notebook:\n{cell_code_snippets[:2000]}\n\n"
            f"{detail_instructions.get(detail_level, detail_instructions['standard'])}\n\n"
            f"Write the content for this section. Focus on being educational, "
            f"clear, and actionable. Use markdown formatting.\n\n"
            f"CONTENT: <the section content>\n"
            f"KEY_TERMS: <comma-separated key terms in this section>\n"
        )

        response = await self.professor.query(prompt)
        content = self._extract_section(response, "CONTENT") or response
        key_terms_str = self._extract_section(response, "KEY_TERMS") or ""
        key_terms = [t.strip() for t in key_terms_str.split(",") if t.strip()]

        cell_refs = [c.cell_index for c in relevant_cells]

        return Section(
            title=section_title,
            content=content.strip(),
            cell_references=cell_refs,
            importance=importance,
            key_terms=key_terms,
        )

    # ------------------------------------------------------------------
    # Analysis helpers
    # ------------------------------------------------------------------

    def _summarize_notebook(self, notebook: ParsedNotebook) -> str:
        """Create a textual summary of the notebook structure."""
        parts = [
            f"Title: {notebook.title}",
            f"Language: {notebook.language}",
            f"Total cells: {notebook.total_cells} "
            f"({notebook.code_cells_count} code, {notebook.markdown_cells_count} markdown)",
        ]

        # Include first markdown cell content as abstract
        for cell in notebook.cells:
            if cell.is_markdown and cell.source.strip():
                abstract = cell.source[:300].strip()
                parts.append(f"Opening text: {abstract}")
                break

        # Summarize code themes
        all_code = notebook.get_all_source_code()
        if all_code:
            # Count common patterns
            import_count = len(re.findall(r"^\s*(?:from|import)\s+", all_code, re.MULTILINE))
            func_count = len(re.findall(r"^\s*def\s+", all_code, re.MULTILINE))
            class_count = len(re.findall(r"^\s*class\s+", all_code, re.MULTILINE))
            parts.append(
                f"Code structure: {import_count} imports, {func_count} functions, "
                f"{class_count} classes"
            )

        errors = notebook.get_cells_with_errors()
        if errors:
            parts.append(f"Cells with errors: {len(errors)}")

        return "\n".join(parts)

    def _summarize_concepts(self, concepts: list[Concept]) -> str:
        """Create a textual summary of extracted concepts."""
        if not concepts:
            return "No concepts extracted."

        by_category: dict[str, list[str]] = {}
        for concept in concepts:
            by_category.setdefault(concept.category, []).append(concept.name)

        parts = []
        for category, names in by_category.items():
            names_str = ", ".join(names[:10])
            if len(names) > 10:
                names_str += f" (and {len(names) - 10} more)"
            parts.append(f"  {category}: {names_str}")

        return "Concepts by category:\n" + "\n".join(parts)

    def _find_relevant_cells(
        self, section_title: str, notebook: ParsedNotebook, concepts: list[Concept]
    ) -> list[Cell]:
        """
        Find cells most relevant to a given section title.
        Returns a subset of cells that relate to the section's purpose.
        """
        section_lower = section_title.lower()

        if "overview" in section_lower or "objective" in section_lower:
            # First few cells (introductory)
            return [c for c in notebook.cells[:5] if c.source.strip()]

        if "prerequisite" in section_lower or "background" in section_lower:
            # Import cells and early markdown
            return [
                c for c in notebook.cells
                if (c.is_code and re.search(r"^\s*(?:import|from)\s+", c.source, re.MULTILINE))
                or (c.is_markdown and c.cell_index < 3)
            ][:8]

        if "concept" in section_lower or "definition" in section_lower:
            # Cells containing the most important concepts
            important_indices = set()
            for concept in concepts[:15]:
                important_indices.update(concept.cell_indices)
            return [
                c for c in notebook.cells if c.cell_index in important_indices
            ][:10]

        if "walkthrough" in section_lower or "code" in section_lower:
            # All code cells
            return notebook.get_code_cells()[:12]

        if "example" in section_lower or "practical" in section_lower:
            # Code cells with outputs
            return [
                c for c in notebook.get_code_cells()
                if c.outputs
            ][:8]

        if "pitfall" in section_lower or "tip" in section_lower:
            # Cells with errors and complex code
            error_cells = notebook.get_cells_with_errors()
            complex_cells = [
                c for c in notebook.get_code_cells()
                if c.line_count > 10
            ]
            return (error_cells + complex_cells)[:8]

        if "summary" in section_lower or "review" in section_lower:
            # Last few cells
            return [c for c in notebook.cells[-5:] if c.source.strip()]

        if "further" in section_lower or "practice" in section_lower:
            # Cells with the most advanced concepts
            advanced_indices = set()
            for concept in concepts:
                if concept.importance_score > 0.7:
                    advanced_indices.update(concept.cell_indices)
            return [
                c for c in notebook.cells if c.cell_index in advanced_indices
            ][:6]

        # Default: return a sample of cells
        return [c for c in notebook.cells if c.source.strip()][:6]

    @staticmethod
    def _format_cell_snippets(cells: list[Cell], notebook: ParsedNotebook) -> str:
        """Format cells into readable code snippets for the prompt."""
        snippets = []
        for cell in cells:
            cell_type_label = "Code" if cell.is_code else "Markdown"
            header = f"--- Cell {cell.cell_index} ({cell_type_label}) ---"
            source = cell.source[:400]
            if len(cell.source) > 400:
                source += "\n... (truncated)"
            snippets.append(f"{header}\n{source}")
        return "\n\n".join(snippets)

    def _estimate_study_time(
        self,
        notebook: ParsedNotebook,
        concepts: list[Concept],
        detail_level: str,
    ) -> str:
        """
        Estimate study time based on notebook complexity.

        Heuristic:
        - Each code cell: ~3-5 minutes
        - Each markdown cell: ~1-2 minutes
        - Each concept: ~2-3 minutes for understanding
        - Adjust by detail level
        """
        code_time = notebook.code_cells_count * 4  # minutes
        markdown_time = notebook.markdown_cells_count * 1.5
        concept_time = len(concepts) * 2.5

        # Complexity adjustment based on advanced concepts
        advanced_count = sum(1 for c in concepts if c.importance_score > 0.7)
        complexity_bonus = advanced_count * 3

        base_time = code_time + markdown_time + concept_time + complexity_bonus

        detail_multipliers = {
            "brief": 0.6,
            "standard": 1.0,
            "detailed": 1.5,
        }
        multiplier = detail_multipliers.get(detail_level, 1.0)
        total_minutes = int(base_time * multiplier)

        if total_minutes < 15:
            return "10-15 minutes"
        elif total_minutes < 30:
            return "20-30 minutes"
        elif total_minutes < 60:
            return "30-60 minutes"
        elif total_minutes < 120:
            return "1-2 hours"
        elif total_minutes < 240:
            return "2-4 hours"
        else:
            hours = total_minutes // 60
            return f"{hours}-{hours + 2} hours"

    # ------------------------------------------------------------------
    # Utility
    # ------------------------------------------------------------------

    @staticmethod
    def _extract_section(text: str, section_name: str) -> Optional[str]:
        """Extract text following a 'SECTION_NAME:' label."""
        pattern = re.compile(
            rf"{section_name}\s*:\s*(.+?)(?=\n[A-Z_]+\s*:|$)",
            re.DOTALL | re.IGNORECASE,
        )
        match = pattern.search(text)
        return match.group(1).strip() if match else None
