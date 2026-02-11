"""
C.I.P.H.E.R. v3.0 - Jupyter Notebook Study Hub Analysis Engine
Module: code_explainer.py

Provides AI-powered explanations of code cells, line-by-line breakdowns,
and function-level documentation using the multi-LLM professor orchestrator.
"""

import re
import asyncio
from dataclasses import dataclass, field
from typing import Optional

from server.orchestration.multi_llm_professor import MultiLLMProfessor
from server.integrations.notebook.notebook_parser import ParsedNotebook, Cell


@dataclass
class CodeExplanation:
    """Structured explanation of a code cell or code block."""
    summary: str
    detailed_explanation: str
    key_concepts: list[str] = field(default_factory=list)
    complexity: str = "intermediate"  # beginner, intermediate, advanced
    inputs: list[str] = field(default_factory=list)
    outputs: list[str] = field(default_factory=list)
    line_count: int = 0
    has_side_effects: bool = False


@dataclass
class LineExplanation:
    """Explanation for a single line of code."""
    line_number: int
    code: str
    explanation: str
    concept: Optional[str] = None
    is_significant: bool = True


@dataclass
class FunctionExplanation:
    """Detailed explanation of a function definition."""
    function_name: str
    summary: str
    parameters: list[dict[str, str]] = field(default_factory=list)
    return_description: str = ""
    detailed_explanation: str = ""
    example_usage: str = ""
    complexity_analysis: str = ""
    related_concepts: list[str] = field(default_factory=list)


class CodeExplainer:
    """
    Explains code cells from Jupyter notebooks using AI assistance.

    Uses the MultiLLMProfessor orchestrator to generate educational,
    student-friendly explanations with varying levels of detail.
    """

    def __init__(self, professor: Optional[MultiLLMProfessor] = None):
        """
        Initialize the CodeExplainer.

        Args:
            professor: An optional MultiLLMProfessor instance. If not
                       provided, one will be created on first use.
        """
        self._professor = professor
        self._explanation_cache: dict[str, CodeExplanation] = {}

    @property
    def professor(self) -> MultiLLMProfessor:
        if self._professor is None:
            self._professor = MultiLLMProfessor()
        return self._professor

    # ------------------------------------------------------------------
    # Public API
    # ------------------------------------------------------------------

    async def explain_cell(
        self,
        cell: Cell,
        context: ParsedNotebook,
        detail_level: str = "standard",
    ) -> CodeExplanation:
        """
        Generate a comprehensive explanation for a notebook cell.

        Args:
            cell: The Cell to explain.
            context: The full ParsedNotebook for surrounding context.
            detail_level: One of 'brief', 'standard', 'detailed'.

        Returns:
            A CodeExplanation with summary, detailed breakdown, key
            concepts, complexity assessment, and I/O identification.
        """
        if not cell.source.strip():
            return CodeExplanation(
                summary="Empty cell with no code to explain.",
                detailed_explanation="This cell contains no executable code.",
                complexity="beginner",
                line_count=0,
            )

        # Build the context window from surrounding cells
        context_code = self._build_context_window(cell, context)
        cell_output = cell.get_text_output()

        prompt = self._build_cell_explanation_prompt(
            code=cell.source,
            context_code=context_code,
            output=cell_output,
            language=context.language,
            detail_level=detail_level,
        )

        response = await self.professor.query(prompt)
        return self._parse_cell_explanation(response, cell)

    async def explain_line_by_line(
        self,
        code: str,
        language: str = "python",
    ) -> list[LineExplanation]:
        """
        Generate a line-by-line explanation of a code snippet.

        Args:
            code: The source code to explain.
            language: Programming language (default: python).

        Returns:
            A list of LineExplanation instances, one per significant line.
        """
        lines = code.splitlines()
        if not lines:
            return []

        prompt = self._build_line_by_line_prompt(code, language)
        response = await self.professor.query(prompt)
        return self._parse_line_explanations(response, lines)

    async def explain_function(
        self,
        code: str,
        function_name: str,
        language: str = "python",
    ) -> FunctionExplanation:
        """
        Generate a detailed explanation of a specific function.

        Args:
            code: The full source code containing the function.
            function_name: The name of the function to explain.
            language: Programming language (default: python).

        Returns:
            A FunctionExplanation with parameters, return info, examples,
            and complexity analysis.
        """
        # Extract the function body if the full code is larger
        func_code = self._extract_function_code(code, function_name)
        if func_code is None:
            func_code = code  # Fallback: explain the whole block

        prompt = self._build_function_explanation_prompt(
            func_code, function_name, language
        )
        response = await self.professor.query(prompt)
        return self._parse_function_explanation(response, function_name)

    async def explain_output(
        self,
        cell: Cell,
        context: ParsedNotebook,
    ) -> str:
        """
        Explain the output produced by a cell.

        Args:
            cell: The Cell whose output to explain.
            context: The full ParsedNotebook.

        Returns:
            A plain-text explanation of what the output means.
        """
        output_text = cell.get_text_output()
        if not output_text.strip():
            return "This cell produced no visible output."

        error_info = cell.get_error_info()
        if error_info:
            prompt = (
                f"A student ran this {context.language} code:\n"
                f"```\n{cell.source}\n```\n\n"
                f"It produced this error:\n"
                f"Error type: {error_info['ename']}\n"
                f"Error message: {error_info['evalue']}\n\n"
                f"Explain what this error means in simple, educational terms. "
                f"Do not give the fix directly — guide the student to understand it."
            )
        else:
            prompt = (
                f"A student ran this {context.language} code:\n"
                f"```\n{cell.source}\n```\n\n"
                f"It produced this output:\n```\n{output_text[:2000]}\n```\n\n"
                f"Explain what this output means and how it relates to the code. "
                f"Be educational and clear."
            )

        return await self.professor.query(prompt)

    # ------------------------------------------------------------------
    # Prompt builders
    # ------------------------------------------------------------------

    def _build_cell_explanation_prompt(
        self,
        code: str,
        context_code: str,
        output: str,
        language: str,
        detail_level: str,
    ) -> str:
        detail_instructions = {
            "brief": "Provide a concise 2-3 sentence explanation.",
            "standard": (
                "Provide a clear explanation with: a summary paragraph, "
                "key concepts used, and what the code produces."
            ),
            "detailed": (
                "Provide a thorough explanation including: summary, "
                "step-by-step walkthrough, key concepts, complexity analysis, "
                "inputs/outputs, and any subtle behaviors."
            ),
        }

        output_section = ""
        if output.strip():
            output_section = f"\nThe cell produced this output:\n```\n{output[:1500]}\n```\n"

        context_section = ""
        if context_code.strip():
            context_section = (
                f"\nPreceding code for context:\n```{language}\n{context_code[:1500]}\n```\n"
            )

        return (
            f"You are an expert {language} tutor. Explain this code cell from a "
            f"Jupyter notebook to a student.\n\n"
            f"{detail_instructions.get(detail_level, detail_instructions['standard'])}\n"
            f"{context_section}"
            f"\nCode to explain:\n```{language}\n{code}\n```\n"
            f"{output_section}\n"
            f"Structure your response as:\n"
            f"SUMMARY: <one-paragraph summary>\n"
            f"DETAILED: <detailed explanation>\n"
            f"KEY_CONCEPTS: <comma-separated list>\n"
            f"COMPLEXITY: <beginner|intermediate|advanced>\n"
            f"INPUTS: <comma-separated list of variables/data used>\n"
            f"OUTPUTS: <comma-separated list of variables/data produced>\n"
        )

    def _build_line_by_line_prompt(self, code: str, language: str) -> str:
        numbered_lines = "\n".join(
            f"L{i + 1}: {line}" for i, line in enumerate(code.splitlines())
        )
        return (
            f"You are an expert {language} tutor. Explain this code line by line.\n\n"
            f"```{language}\n{numbered_lines}\n```\n\n"
            f"For each line, provide:\n"
            f"LINE <number>: <explanation>\n"
            f"CONCEPT: <relevant concept if any>\n\n"
            f"Skip blank lines and comments that are self-explanatory. "
            f"Focus on what each line does and why."
        )

    def _build_function_explanation_prompt(
        self, code: str, function_name: str, language: str
    ) -> str:
        return (
            f"You are an expert {language} tutor. Explain this function in detail.\n\n"
            f"```{language}\n{code}\n```\n\n"
            f"Structure your response as:\n"
            f"FUNCTION: {function_name}\n"
            f"SUMMARY: <what it does in one paragraph>\n"
            f"PARAMETERS: <name: description> (one per line)\n"
            f"RETURNS: <what it returns>\n"
            f"DETAILED: <step-by-step walkthrough>\n"
            f"EXAMPLE: <example usage code>\n"
            f"COMPLEXITY: <time/space complexity analysis>\n"
            f"CONCEPTS: <comma-separated related concepts>\n"
        )

    # ------------------------------------------------------------------
    # Response parsers
    # ------------------------------------------------------------------

    def _parse_cell_explanation(self, response: str, cell: Cell) -> CodeExplanation:
        """Parse the LLM response into a CodeExplanation dataclass."""
        summary = self._extract_section(response, "SUMMARY", response[:200])
        detailed = self._extract_section(response, "DETAILED", response)
        concepts_str = self._extract_section(response, "KEY_CONCEPTS", "")
        complexity = self._extract_section(response, "COMPLEXITY", "intermediate").strip().lower()
        inputs_str = self._extract_section(response, "INPUTS", "")
        outputs_str = self._extract_section(response, "OUTPUTS", "")

        key_concepts = [c.strip() for c in concepts_str.split(",") if c.strip()]
        inputs = [i.strip() for i in inputs_str.split(",") if i.strip()]
        outputs = [o.strip() for o in outputs_str.split(",") if o.strip()]

        if complexity not in ("beginner", "intermediate", "advanced"):
            complexity = "intermediate"

        return CodeExplanation(
            summary=summary.strip(),
            detailed_explanation=detailed.strip(),
            key_concepts=key_concepts,
            complexity=complexity,
            inputs=inputs,
            outputs=outputs,
            line_count=cell.line_count,
            has_side_effects=self._detect_side_effects(cell.source),
        )

    def _parse_line_explanations(
        self, response: str, original_lines: list[str]
    ) -> list[LineExplanation]:
        """Parse line-by-line LLM response into LineExplanation list."""
        explanations = []

        # Match patterns like "LINE 1: explanation" or "L1: explanation"
        line_pattern = re.compile(
            r"(?:LINE|L)\s*(\d+)\s*:\s*(.+?)(?=\n(?:LINE|L)\s*\d+|CONCEPT:|$)",
            re.DOTALL | re.IGNORECASE,
        )
        concept_pattern = re.compile(r"CONCEPT:\s*(.+)", re.IGNORECASE)

        matches = list(line_pattern.finditer(response))

        for i, match in enumerate(matches):
            line_num = int(match.group(1))
            explanation_text = match.group(2).strip()

            # Check for concept tag between this match and the next
            end_pos = matches[i + 1].start() if i + 1 < len(matches) else len(response)
            between_text = response[match.end():end_pos]
            concept_match = concept_pattern.search(between_text)
            concept = concept_match.group(1).strip() if concept_match else None

            # Get original code line
            code_line = ""
            if 1 <= line_num <= len(original_lines):
                code_line = original_lines[line_num - 1]

            explanations.append(LineExplanation(
                line_number=line_num,
                code=code_line,
                explanation=explanation_text.split("\n")[0].strip(),
                concept=concept,
                is_significant=bool(code_line.strip()),
            ))

        # If parsing failed, create a single explanation with the full response
        if not explanations and original_lines:
            explanations.append(LineExplanation(
                line_number=1,
                code=original_lines[0] if original_lines else "",
                explanation=response[:500],
                is_significant=True,
            ))

        return explanations

    def _parse_function_explanation(
        self, response: str, function_name: str
    ) -> FunctionExplanation:
        """Parse function explanation LLM response."""
        summary = self._extract_section(response, "SUMMARY", response[:200])
        returns = self._extract_section(response, "RETURNS", "")
        detailed = self._extract_section(response, "DETAILED", response)
        example = self._extract_section(response, "EXAMPLE", "")
        complexity = self._extract_section(response, "COMPLEXITY", "")
        concepts_str = self._extract_section(response, "CONCEPTS", "")

        # Parse parameters section
        params_text = self._extract_section(response, "PARAMETERS", "")
        parameters = []
        for line in params_text.strip().splitlines():
            line = line.strip().lstrip("- ")
            if ":" in line:
                name, desc = line.split(":", 1)
                parameters.append({"name": name.strip(), "description": desc.strip()})

        related = [c.strip() for c in concepts_str.split(",") if c.strip()]

        return FunctionExplanation(
            function_name=function_name,
            summary=summary.strip(),
            parameters=parameters,
            return_description=returns.strip(),
            detailed_explanation=detailed.strip(),
            example_usage=example.strip(),
            complexity_analysis=complexity.strip(),
            related_concepts=related,
        )

    # ------------------------------------------------------------------
    # Utility helpers
    # ------------------------------------------------------------------

    def _build_context_window(
        self, cell: Cell, notebook: ParsedNotebook, window_size: int = 3
    ) -> str:
        """
        Gather source code from preceding cells to provide context.
        """
        preceding_cells = [
            c for c in notebook.cells
            if c.is_code
            and c.cell_index < cell.cell_index
            and c.source.strip()
        ]
        # Take the last `window_size` preceding code cells
        relevant = preceding_cells[-window_size:]
        return "\n\n".join(c.source for c in relevant)

    @staticmethod
    def _extract_section(text: str, section_name: str, default: str = "") -> str:
        """
        Extract text following a 'SECTION_NAME:' label up to the next label
        or end of text.
        """
        pattern = re.compile(
            rf"{section_name}\s*:\s*(.+?)(?=\n[A-Z_]+\s*:|$)",
            re.DOTALL | re.IGNORECASE,
        )
        match = pattern.search(text)
        return match.group(1).strip() if match else default

    @staticmethod
    def _extract_function_code(code: str, function_name: str) -> Optional[str]:
        """
        Extract a function definition from a larger code block.
        """
        pattern = re.compile(
            rf"((?:async\s+)?def\s+{re.escape(function_name)}\s*\(.*?\).*?:.*?)(?=\n(?:def |class |$))",
            re.DOTALL,
        )
        match = pattern.search(code)
        if match:
            return match.group(1)

        # Fallback: try to get everything from the def line to the end
        simple_pattern = re.compile(
            rf"((?:async\s+)?def\s+{re.escape(function_name)}\s*\(.*)",
            re.DOTALL,
        )
        match = simple_pattern.search(code)
        return match.group(1) if match else None

    @staticmethod
    def _detect_side_effects(code: str) -> bool:
        """Detect if code has visible side effects (file I/O, prints, etc.)."""
        side_effect_patterns = [
            r"\bprint\s*\(",
            r"\bopen\s*\(",
            r"\.write\s*\(",
            r"\.save\s*\(",
            r"\.to_csv\s*\(",
            r"\.to_excel\s*\(",
            r"\.to_json\s*\(",
            r"\bos\.\w+",
            r"\brequests\.\w+",
            r"\.plot\s*\(",
            r"\.show\s*\(",
            r"plt\.\w+",
            r"\bdisplay\s*\(",
        ]
        for pattern in side_effect_patterns:
            if re.search(pattern, code):
                return True
        return False
