"""
C.I.P.H.E.R. v3.0 - Jupyter Notebook Study Hub Analysis Engine
Module: multi_perspective_explainer.py

Explains concepts from five distinct academic perspectives:
1. Mathematical  - Formulas, proofs, and formal notation
2. Code          - Implementation details and programming patterns
3. Practical     - Real-world applications and use cases
4. Visual        - Diagrams, charts, and visual mental models (described textually)
5. Research      - Academic context, papers, and historical development
"""

import re
import asyncio
from dataclasses import dataclass, field
from typing import Optional

from server.orchestration.multi_llm_professor import MultiLLMProfessor
from server.integrations.notebook.notebook_parser import ParsedNotebook, Cell
from server.integrations.notebook.concept_extractor import Concept


# ---------------------------------------------------------------------------
# Perspective constants
# ---------------------------------------------------------------------------

PERSPECTIVE_MATHEMATICAL = "mathematical"
PERSPECTIVE_CODE = "code"
PERSPECTIVE_PRACTICAL = "practical"
PERSPECTIVE_VISUAL = "visual"
PERSPECTIVE_RESEARCH = "research"

ALL_PERSPECTIVES = (
    PERSPECTIVE_MATHEMATICAL,
    PERSPECTIVE_CODE,
    PERSPECTIVE_PRACTICAL,
    PERSPECTIVE_VISUAL,
    PERSPECTIVE_RESEARCH,
)

# Detailed descriptions used in prompts
_PERSPECTIVE_PROMPTS: dict[str, str] = {
    PERSPECTIVE_MATHEMATICAL: (
        "Explain from a mathematical perspective. Include relevant formulas, "
        "equations, and proofs. Use LaTeX notation where appropriate. Cover "
        "the formal mathematical foundations, theorems, and properties. "
        "Show derivations if applicable."
    ),
    PERSPECTIVE_CODE: (
        "Explain from a programming/implementation perspective. Show how this "
        "concept is implemented in code. Include code snippets, data structures "
        "used, algorithmic patterns, time/space complexity, and common library "
        "functions that implement it. Focus on practical coding patterns."
    ),
    PERSPECTIVE_PRACTICAL: (
        "Explain from a practical, real-world perspective. Give concrete "
        "examples of where this concept is used in industry, everyday "
        "applications, and real projects. Include use cases, scenarios, "
        "and why someone would need this in their work or studies."
    ),
    PERSPECTIVE_VISUAL: (
        "Explain from a visual perspective. Describe diagrams, charts, "
        "graphs, or visual mental models that help understand this concept. "
        "Use ASCII art or textual diagram descriptions where helpful. "
        "Describe what a visualization would look like and what each "
        "component represents."
    ),
    PERSPECTIVE_RESEARCH: (
        "Explain from an academic/research perspective. Cover the historical "
        "development, key papers and researchers, how the concept evolved, "
        "current research frontiers, open problems, and connections to "
        "other academic fields. Include relevant terminology used in the "
        "literature."
    ),
}


@dataclass
class MultiPerspectiveExplanation:
    """An explanation of a concept from all five perspectives."""
    concept: str
    perspectives: dict[str, str] = field(default_factory=dict)
    connections: list[str] = field(default_factory=list)
    summary: str = ""
    recommended_perspective: str = PERSPECTIVE_PRACTICAL

    def get_perspective(self, perspective: str) -> Optional[str]:
        """Get a specific perspective's explanation."""
        return self.perspectives.get(perspective)

    @property
    def available_perspectives(self) -> list[str]:
        """Return list of perspectives that have content."""
        return [p for p in ALL_PERSPECTIVES if p in self.perspectives and self.perspectives[p]]

    def get_all_formatted(self) -> str:
        """Return all perspectives as a single formatted string."""
        parts = [f"## {self.concept}\n", f"**Summary:** {self.summary}\n"]
        for perspective in ALL_PERSPECTIVES:
            if perspective in self.perspectives:
                title = perspective.replace("_", " ").title()
                parts.append(f"### {title} Perspective\n{self.perspectives[perspective]}\n")
        if self.connections:
            parts.append(f"### Connections\n" + "\n".join(f"- {c}" for c in self.connections))
        return "\n".join(parts)


class MultiPerspectiveExplainer:
    """
    Explains concepts from five distinct academic perspectives.

    Each perspective is generated independently (and concurrently)
    to provide a rich, multi-faceted understanding of any concept.
    A synthesis step then identifies connections across perspectives.
    """

    def __init__(self, professor: Optional[MultiLLMProfessor] = None):
        self._professor = professor

    @property
    def professor(self) -> MultiLLMProfessor:
        if self._professor is None:
            self._professor = MultiLLMProfessor()
        return self._professor

    # ------------------------------------------------------------------
    # Public API
    # ------------------------------------------------------------------

    async def explain(
        self,
        concept: str,
        context: Optional[ParsedNotebook] = None,
        perspectives: Optional[list[str]] = None,
    ) -> MultiPerspectiveExplanation:
        """
        Generate a multi-perspective explanation of a concept.

        Args:
            concept: The concept name or description to explain.
            context: Optional ParsedNotebook for domain context.
            perspectives: Optional list of specific perspectives to
                          generate. If None, all five are generated.

        Returns:
            A MultiPerspectiveExplanation with all requested perspectives.
        """
        if perspectives is None:
            perspectives = list(ALL_PERSPECTIVES)

        # Validate requested perspectives
        perspectives = [p for p in perspectives if p in ALL_PERSPECTIVES]
        if not perspectives:
            perspectives = list(ALL_PERSPECTIVES)

        # Build shared context
        context_text = self._build_context(context) if context else ""

        # Generate all perspectives concurrently
        tasks = {
            perspective: self._generate_perspective(
                concept=concept,
                perspective=perspective,
                context_text=context_text,
                language=context.language if context else "python",
            )
            for perspective in perspectives
        }

        # Await all perspective generations concurrently
        keys = list(tasks.keys())
        results = await asyncio.gather(*tasks.values())
        perspective_texts = dict(zip(keys, results))

        # Generate cross-perspective connections and summary
        connections, summary = await self._synthesize(
            concept, perspective_texts
        )

        # Determine recommended starting perspective
        recommended = self._recommend_perspective(concept, context)

        return MultiPerspectiveExplanation(
            concept=concept,
            perspectives=perspective_texts,
            connections=connections,
            summary=summary,
            recommended_perspective=recommended,
        )

    async def explain_concept_object(
        self,
        concept: Concept,
        context: Optional[ParsedNotebook] = None,
    ) -> MultiPerspectiveExplanation:
        """
        Generate a multi-perspective explanation from a Concept dataclass.

        Provides richer context by using the concept's metadata.

        Args:
            concept: A Concept object from the concept extractor.
            context: Optional ParsedNotebook.

        Returns:
            A MultiPerspectiveExplanation.
        """
        # Build an enriched concept description
        enriched = f"{concept.name} ({concept.category}): {concept.description}"
        if concept.related_concepts:
            enriched += f"\nRelated to: {', '.join(concept.related_concepts[:5])}"

        return await self.explain(enriched, context)

    async def explain_single_perspective(
        self,
        concept: str,
        perspective: str,
        context: Optional[ParsedNotebook] = None,
    ) -> str:
        """
        Generate a single perspective explanation.

        Args:
            concept: The concept to explain.
            perspective: Which perspective to use.
            context: Optional notebook context.

        Returns:
            The explanation text for the requested perspective.
        """
        if perspective not in ALL_PERSPECTIVES:
            perspective = PERSPECTIVE_PRACTICAL

        context_text = self._build_context(context) if context else ""
        language = context.language if context else "python"

        return await self._generate_perspective(
            concept=concept,
            perspective=perspective,
            context_text=context_text,
            language=language,
        )

    # ------------------------------------------------------------------
    # Perspective generation
    # ------------------------------------------------------------------

    async def _generate_perspective(
        self,
        concept: str,
        perspective: str,
        context_text: str,
        language: str,
    ) -> str:
        """Generate a single perspective explanation via LLM."""
        perspective_instruction = _PERSPECTIVE_PROMPTS.get(
            perspective,
            f"Explain this concept from the {perspective} perspective.",
        )

        context_section = ""
        if context_text.strip():
            context_section = (
                f"\nContext from the student's notebook:\n{context_text[:1000]}\n"
            )

        prompt = (
            f"You are an expert educator explaining the concept '{concept}' "
            f"to a student working in {language}.\n\n"
            f"{perspective_instruction}\n"
            f"{context_section}\n"
            f"Provide a thorough, educational explanation from this specific "
            f"perspective. Use markdown formatting. Be clear, precise, and "
            f"engaging. Include concrete examples where appropriate.\n\n"
            f"EXPLANATION:\n"
        )

        response = await self.professor.query(prompt)

        # Clean up: remove the EXPLANATION: prefix if echoed back
        cleaned = re.sub(r"^EXPLANATION\s*:\s*", "", response.strip(), flags=re.IGNORECASE)
        return cleaned.strip()

    # ------------------------------------------------------------------
    # Synthesis
    # ------------------------------------------------------------------

    async def _synthesize(
        self,
        concept: str,
        perspectives: dict[str, str],
    ) -> tuple[list[str], str]:
        """
        Synthesize connections across perspectives and produce
        an overall summary.

        Returns:
            A tuple of (connections list, summary string).
        """
        # Build a condensed view of all perspectives for the synthesis prompt
        perspective_summaries = []
        for name, text in perspectives.items():
            # Take first 200 chars of each perspective as a snapshot
            snippet = text[:200].strip()
            if len(text) > 200:
                snippet += "..."
            perspective_summaries.append(f"- {name.upper()}: {snippet}")

        perspectives_text = "\n".join(perspective_summaries)

        prompt = (
            f"You have explained '{concept}' from {len(perspectives)} perspectives:\n\n"
            f"{perspectives_text}\n\n"
            f"Now provide:\n"
            f"SUMMARY: <A 2-3 sentence summary that integrates insights from all perspectives>\n"
            f"CONNECTIONS: <3-5 connections between the perspectives, one per line, "
            f"each showing how insights from one perspective relate to another>\n"
        )

        response = await self.professor.query(prompt)

        # Parse summary
        summary = self._extract_section(response, "SUMMARY") or ""

        # Parse connections
        connections_text = self._extract_section(response, "CONNECTIONS") or ""
        connections = [
            line.strip().lstrip("- ").lstrip("* ")
            for line in connections_text.strip().splitlines()
            if line.strip()
        ]

        # Ensure we have at least some connections
        if not connections:
            connections = [
                f"The {PERSPECTIVE_MATHEMATICAL} and {PERSPECTIVE_CODE} perspectives "
                f"complement each other: theory informs implementation.",
                f"The {PERSPECTIVE_PRACTICAL} perspective grounds the {PERSPECTIVE_RESEARCH} "
                f"perspective in real-world applications.",
                f"The {PERSPECTIVE_VISUAL} perspective helps bridge the gap between "
                f"abstract math and concrete code.",
            ]

        return connections, summary.strip()

    # ------------------------------------------------------------------
    # Context and utility helpers
    # ------------------------------------------------------------------

    def _build_context(self, notebook: ParsedNotebook) -> str:
        """Build context text from a notebook for prompt enrichment."""
        parts = [
            f"Notebook: {notebook.title}",
            f"Language: {notebook.language}",
        ]

        # Include first markdown cell as topic context
        for cell in notebook.cells:
            if cell.is_markdown and cell.source.strip():
                parts.append(f"Topic: {cell.source[:300]}")
                break

        # Include a sample of code patterns
        code_cells = notebook.get_code_cells()
        if code_cells:
            sample = code_cells[0].source[:300]
            parts.append(f"Sample code:\n```\n{sample}\n```")

        return "\n".join(parts)

    @staticmethod
    def _recommend_perspective(
        concept: str, context: Optional[ParsedNotebook]
    ) -> str:
        """
        Recommend the best starting perspective based on the concept
        and notebook context.
        """
        concept_lower = concept.lower()

        # Mathematical concepts benefit from the math perspective
        math_keywords = [
            "formula", "equation", "theorem", "proof", "derivative",
            "integral", "matrix", "vector", "probability", "statistics",
            "regression", "gradient", "optimization", "convergence",
        ]
        if any(kw in concept_lower for kw in math_keywords):
            return PERSPECTIVE_MATHEMATICAL

        # Programming patterns benefit from the code perspective
        code_keywords = [
            "function", "class", "algorithm", "data structure",
            "recursion", "iteration", "decorator", "generator",
            "comprehension", "inheritance", "polymorphism",
        ]
        if any(kw in concept_lower for kw in code_keywords):
            return PERSPECTIVE_CODE

        # ML/AI concepts benefit from practical perspective
        ml_keywords = [
            "neural", "machine learning", "deep learning", "model",
            "training", "prediction", "classification", "clustering",
        ]
        if any(kw in concept_lower for kw in ml_keywords):
            return PERSPECTIVE_PRACTICAL

        # Data visualization concepts benefit from visual perspective
        visual_keywords = [
            "plot", "chart", "graph", "visualization", "diagram",
            "histogram", "scatter", "heatmap",
        ]
        if any(kw in concept_lower for kw in visual_keywords):
            return PERSPECTIVE_VISUAL

        # Default to practical for general concepts
        return PERSPECTIVE_PRACTICAL

    @staticmethod
    def _extract_section(text: str, section_name: str) -> Optional[str]:
        """Extract text following a section label."""
        pattern = re.compile(
            rf"{section_name}\s*:\s*(.+?)(?=\n[A-Z_]+\s*:|$)",
            re.DOTALL | re.IGNORECASE,
        )
        match = pattern.search(text)
        return match.group(1).strip() if match else None
