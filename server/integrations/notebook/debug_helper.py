"""
C.I.P.H.E.R. v3.0 - Jupyter Notebook Study Hub Analysis Engine
Module: debug_helper.py

Helps students debug code from Jupyter notebooks using a progressive
hint system. Provides guided assistance rather than direct answers,
encouraging learning through discovery.
"""

import re
import asyncio
from dataclasses import dataclass, field
from typing import Optional

from server.orchestration.multi_llm_professor import MultiLLMProfessor
from server.integrations.notebook.notebook_parser import ParsedNotebook, Cell


# ---------------------------------------------------------------------------
# Common error categories
# ---------------------------------------------------------------------------

ERROR_SYNTAX = "syntax_error"
ERROR_NAME = "name_error"
ERROR_TYPE = "type_error"
ERROR_VALUE = "value_error"
ERROR_INDEX = "index_error"
ERROR_KEY = "key_error"
ERROR_ATTRIBUTE = "attribute_error"
ERROR_IMPORT = "import_error"
ERROR_RUNTIME = "runtime_error"
ERROR_LOGIC = "logic_error"
ERROR_UNKNOWN = "unknown_error"

_ERROR_TYPE_MAP = {
    "SyntaxError": ERROR_SYNTAX,
    "IndentationError": ERROR_SYNTAX,
    "TabError": ERROR_SYNTAX,
    "NameError": ERROR_NAME,
    "UnboundLocalError": ERROR_NAME,
    "TypeError": ERROR_TYPE,
    "ValueError": ERROR_VALUE,
    "IndexError": ERROR_INDEX,
    "KeyError": ERROR_KEY,
    "AttributeError": ERROR_ATTRIBUTE,
    "ImportError": ERROR_IMPORT,
    "ModuleNotFoundError": ERROR_IMPORT,
    "RuntimeError": ERROR_RUNTIME,
    "ZeroDivisionError": ERROR_VALUE,
    "FileNotFoundError": ERROR_RUNTIME,
    "PermissionError": ERROR_RUNTIME,
    "StopIteration": ERROR_RUNTIME,
    "RecursionError": ERROR_RUNTIME,
    "MemoryError": ERROR_RUNTIME,
    "OverflowError": ERROR_VALUE,
    "AssertionError": ERROR_LOGIC,
}


@dataclass
class Fix:
    """A single suggested fix for a code issue."""
    description: str
    code_change: str
    explanation: str
    confidence: float = 0.0  # 0.0 to 1.0

    @property
    def is_high_confidence(self) -> bool:
        return self.confidence >= 0.8


@dataclass
class DebugResult:
    """Complete result of debugging analysis."""
    error_type: str
    explanation: str
    hints: list[str] = field(default_factory=list)
    suggested_fixes: list[Fix] = field(default_factory=list)
    common_causes: list[str] = field(default_factory=list)
    related_documentation: list[str] = field(default_factory=list)
    severity: str = "error"  # "warning", "error", "critical"

    @property
    def hint_count(self) -> int:
        return len(self.hints)

    def get_progressive_hint(self, level: int) -> Optional[str]:
        """
        Return a hint at the requested level (0-indexed).
        Progressive system: level 0 is vaguest, higher = more specific.
        Returns None when all hints are exhausted.
        """
        if 0 <= level < len(self.hints):
            return self.hints[level]
        return None

    def get_all_hints_up_to(self, level: int) -> list[str]:
        """Return all hints from level 0 up to and including the given level."""
        return self.hints[:min(level + 1, len(self.hints))]


class DebugHelper:
    """
    AI-powered debugging assistant for Jupyter notebook code.

    Uses a progressive hint system that guides students toward the
    solution without immediately revealing the answer. Each hint
    level provides increasingly specific guidance.

    Hint progression:
    - Level 0: General area where the issue lies
    - Level 1: What type of problem to look for
    - Level 2: Specific construct or line to examine
    - Level 3: Near-explicit guidance on the fix
    - Level 4: The direct explanation (last resort)
    """

    HINT_LEVELS = 5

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

    async def analyze_error(
        self,
        code: str,
        error_message: str,
        context: Optional[ParsedNotebook] = None,
        language: str = "python",
    ) -> DebugResult:
        """
        Analyze an error and provide progressive debugging hints.

        Args:
            code: The code that produced the error.
            error_message: The error message or traceback.
            context: Optional ParsedNotebook for surrounding context.
            language: Programming language (default: python).

        Returns:
            A DebugResult with hints, fixes, and explanation.
        """
        # Classify the error
        error_type = self._classify_error(error_message)
        common_causes = self._get_common_causes(error_type)

        # Build context from notebook if available
        context_code = ""
        if context:
            context_code = self._gather_context(code, context)

        # Generate progressive hints and explanation via LLM
        prompt = self._build_analysis_prompt(
            code=code,
            error_message=error_message,
            error_type=error_type,
            context_code=context_code,
            language=language,
        )

        response = await self.professor.query(prompt)
        result = self._parse_analysis_response(response, error_type, common_causes)
        return result

    async def suggest_fixes(
        self,
        code: str,
        error_type: str,
        error_message: str = "",
        language: str = "python",
    ) -> list[Fix]:
        """
        Generate specific fix suggestions for a code error.

        Args:
            code: The code that needs fixing.
            error_type: The classified error type.
            error_message: The error message for context.
            language: Programming language.

        Returns:
            A list of Fix objects sorted by confidence.
        """
        prompt = (
            f"You are a {language} debugging expert helping a student.\n\n"
            f"Code with error:\n```{language}\n{code[:2000]}\n```\n\n"
            f"Error type: {error_type}\n"
            f"Error message: {error_message[:500]}\n\n"
            f"Suggest up to 3 specific fixes. For each fix, provide:\n"
            f"FIX_START\n"
            f"DESCRIPTION: <what the fix does>\n"
            f"CODE: <the corrected code snippet>\n"
            f"EXPLANATION: <why this fix resolves the issue>\n"
            f"CONFIDENCE: <0.0 to 1.0>\n"
            f"FIX_END\n\n"
            f"Order from most likely fix to least likely."
        )

        response = await self.professor.query(prompt)
        return self._parse_fixes_response(response)

    async def analyze_cell_error(
        self,
        cell: Cell,
        notebook: ParsedNotebook,
    ) -> Optional[DebugResult]:
        """
        Analyze errors in a specific notebook cell.

        Args:
            cell: The Cell that contains error output.
            notebook: The full ParsedNotebook for context.

        Returns:
            A DebugResult if the cell has errors, None otherwise.
        """
        error_info = cell.get_error_info()
        if error_info is None:
            return None

        error_message = (
            f"{error_info['ename']}: {error_info['evalue']}\n"
            f"{error_info['traceback']}"
        )

        return await self.analyze_error(
            code=cell.source,
            error_message=error_message,
            context=notebook,
            language=notebook.language,
        )

    async def analyze_all_errors(
        self, notebook: ParsedNotebook
    ) -> list[tuple[int, DebugResult]]:
        """
        Analyze all cells with errors in a notebook.

        Returns:
            A list of (cell_index, DebugResult) tuples.
        """
        error_cells = notebook.get_cells_with_errors()
        if not error_cells:
            return []

        tasks = [
            self.analyze_cell_error(cell, notebook)
            for cell in error_cells
        ]
        results = await asyncio.gather(*tasks)

        return [
            (cell.cell_index, result)
            for cell, result in zip(error_cells, results)
            if result is not None
        ]

    async def explain_concept_behind_error(
        self,
        error_type: str,
        code: str,
        language: str = "python",
    ) -> str:
        """
        Explain the underlying concept that caused the error, helping
        the student understand *why* the error occurs, not just how
        to fix it.

        Args:
            error_type: The classified error type.
            code: The code that caused the error.
            language: Programming language.

        Returns:
            An educational explanation of the concept.
        """
        prompt = (
            f"You are a patient {language} tutor. A student encountered a "
            f"{error_type} in their code.\n\n"
            f"Code:\n```{language}\n{code[:1500]}\n```\n\n"
            f"Explain the underlying concept that caused this type of error. "
            f"Do NOT explain the fix. Instead, teach the student:\n"
            f"1. What {error_type} means conceptually\n"
            f"2. When and why it typically occurs\n"
            f"3. The mental model they should have to avoid it in the future\n\n"
            f"Be encouraging and educational."
        )

        return await self.professor.query(prompt)

    # ------------------------------------------------------------------
    # Error classification
    # ------------------------------------------------------------------

    def _classify_error(self, error_message: str) -> str:
        """
        Classify an error message into a known error category.
        """
        # Try to match the Python exception class name
        error_class_match = re.search(
            r"\b([A-Z]\w*Error|[A-Z]\w*Exception|[A-Z]\w*Warning)\b",
            error_message,
        )
        if error_class_match:
            error_class = error_class_match.group(1)
            if error_class in _ERROR_TYPE_MAP:
                return _ERROR_TYPE_MAP[error_class]

        # Heuristic fallback based on message content
        msg_lower = error_message.lower()
        if "syntax" in msg_lower or "unexpected" in msg_lower or "invalid" in msg_lower:
            return ERROR_SYNTAX
        if "not defined" in msg_lower or "is not defined" in msg_lower:
            return ERROR_NAME
        if "type" in msg_lower and ("expected" in msg_lower or "unsupported" in msg_lower):
            return ERROR_TYPE
        if "index" in msg_lower and "range" in msg_lower:
            return ERROR_INDEX
        if "key" in msg_lower and "not found" in msg_lower:
            return ERROR_KEY
        if "no attribute" in msg_lower or "has no attribute" in msg_lower:
            return ERROR_ATTRIBUTE
        if "no module" in msg_lower or "cannot import" in msg_lower:
            return ERROR_IMPORT

        return ERROR_UNKNOWN

    @staticmethod
    def _get_common_causes(error_type: str) -> list[str]:
        """Return common causes for a given error type."""
        causes = {
            ERROR_SYNTAX: [
                "Missing or extra parentheses, brackets, or braces",
                "Missing colon after if/for/while/def/class statement",
                "Incorrect indentation",
                "Using a reserved keyword as a variable name",
                "Missing quotes around strings",
            ],
            ERROR_NAME: [
                "Variable used before assignment",
                "Typo in variable or function name",
                "Forgetting to import a module or function",
                "Variable defined in a different scope",
                "Using a variable from a cell that was not executed",
            ],
            ERROR_TYPE: [
                "Operating on incompatible types (e.g., string + integer)",
                "Passing wrong argument type to a function",
                "Missing required function arguments",
                "Calling a non-callable object",
                "Iterating over a non-iterable",
            ],
            ERROR_VALUE: [
                "Passing an invalid value to a function",
                "Converting a string to a number when the string is not numeric",
                "Division by zero",
                "Incorrect number of values to unpack",
                "Empty sequence where a value was expected",
            ],
            ERROR_INDEX: [
                "Accessing a list index that is out of range",
                "Off-by-one error in loop bounds",
                "Empty list/array when index access is attempted",
                "Using negative indices incorrectly",
                "Loop modifying list length while iterating by index",
            ],
            ERROR_KEY: [
                "Accessing a dictionary key that does not exist",
                "Typo in the key name",
                "Key was deleted before access",
                "Using a mutable object as a dictionary key",
                "Expecting a default value that was not set",
            ],
            ERROR_ATTRIBUTE: [
                "Calling a method that does not exist on the object",
                "Typo in method or attribute name",
                "Object is None when an attribute was expected",
                "Wrong object type for the intended method",
                "Module API changed between versions",
            ],
            ERROR_IMPORT: [
                "Module not installed in the current environment",
                "Typo in module name",
                "Circular import between modules",
                "Wrong Python version for the module",
                "Virtual environment not activated",
            ],
            ERROR_RUNTIME: [
                "File or resource not found at the expected path",
                "Infinite recursion exceeding the recursion limit",
                "Insufficient memory for the operation",
                "Permission denied for file or network operation",
                "Unexpected system state or environment issue",
            ],
            ERROR_LOGIC: [
                "Incorrect conditional logic (wrong comparison operator)",
                "Off-by-one error in calculations",
                "Wrong variable used in an expression",
                "Incorrect order of operations",
                "Missing or incorrect return statement",
            ],
        }
        return causes.get(error_type, [
            "Review the error message carefully for clues",
            "Check variable names and types",
            "Verify all cells have been executed in order",
        ])

    # ------------------------------------------------------------------
    # Prompt building
    # ------------------------------------------------------------------

    def _build_analysis_prompt(
        self,
        code: str,
        error_message: str,
        error_type: str,
        context_code: str,
        language: str,
    ) -> str:
        """Build the LLM prompt for error analysis with progressive hints."""
        context_section = ""
        if context_code.strip():
            context_section = (
                f"\nPreceding code context:\n"
                f"```{language}\n{context_code[:1000]}\n```\n"
            )

        return (
            f"You are a patient {language} debugging tutor using a progressive "
            f"hint system. Do NOT give the answer directly.\n\n"
            f"Student's code:\n```{language}\n{code[:2000]}\n```\n\n"
            f"Error:\n{error_message[:1000]}\n\n"
            f"Error category: {error_type}\n"
            f"{context_section}\n"
            f"Provide a progressive hint system (vaguest to most specific):\n\n"
            f"EXPLANATION: <what kind of error this is, in student-friendly terms>\n"
            f"SEVERITY: <warning|error|critical>\n"
            f"HINT0: <Very vague - just the general area to look at>\n"
            f"HINT1: <Slightly more specific - the type of issue>\n"
            f"HINT2: <More specific - narrow down to a line or construct>\n"
            f"HINT3: <Quite specific - nearly identifies the problem>\n"
            f"HINT4: <Direct guidance - explicitly states what is wrong, but lets student fix it>\n"
            f"DOCS: <comma-separated relevant documentation topics to read>\n"
        )

    # ------------------------------------------------------------------
    # Response parsing
    # ------------------------------------------------------------------

    def _parse_analysis_response(
        self,
        response: str,
        error_type: str,
        common_causes: list[str],
    ) -> DebugResult:
        """Parse LLM response into a DebugResult."""
        explanation = self._extract_section(response, "EXPLANATION") or response[:300]
        severity = (self._extract_section(response, "SEVERITY") or "error").strip().lower()
        if severity not in ("warning", "error", "critical"):
            severity = "error"

        # Extract progressive hints
        hints = []
        for i in range(self.HINT_LEVELS):
            hint = self._extract_section(response, f"HINT{i}")
            if hint:
                hints.append(hint.strip())

        # If no structured hints found, try to parse generic hints
        if not hints:
            hint_pattern = re.compile(r"(?:hint|tip)\s*\d*\s*:\s*(.+)", re.IGNORECASE)
            for match in hint_pattern.finditer(response):
                hints.append(match.group(1).strip())

        # Ensure we always have at least one hint
        if not hints:
            hints = ["Review the error message carefully and check the line number indicated."]

        # Documentation references
        docs_str = self._extract_section(response, "DOCS") or ""
        docs = [d.strip() for d in docs_str.split(",") if d.strip()]

        return DebugResult(
            error_type=error_type,
            explanation=explanation.strip(),
            hints=hints,
            suggested_fixes=[],  # Fixes are generated separately via suggest_fixes()
            common_causes=common_causes,
            related_documentation=docs,
            severity=severity,
        )

    def _parse_fixes_response(self, response: str) -> list[Fix]:
        """Parse the fix suggestions response."""
        fixes = []

        # Split by FIX_START / FIX_END markers
        fix_blocks = re.findall(
            r"FIX_START\s*\n(.*?)\nFIX_END",
            response,
            re.DOTALL | re.IGNORECASE,
        )

        if not fix_blocks:
            # Fallback: try numbered fix pattern
            fix_blocks = re.findall(
                r"(?:Fix\s*\d+|DESCRIPTION)\s*:\s*(.+?)(?=(?:Fix\s*\d+|DESCRIPTION)\s*:|$)",
                response,
                re.DOTALL | re.IGNORECASE,
            )

        for block in fix_blocks:
            description = self._extract_section(block, "DESCRIPTION") or block[:100]
            code = self._extract_section(block, "CODE") or ""
            explanation = self._extract_section(block, "EXPLANATION") or ""
            confidence_str = self._extract_section(block, "CONFIDENCE") or "0.5"

            try:
                confidence = float(confidence_str.strip())
                confidence = max(0.0, min(1.0, confidence))
            except (ValueError, TypeError):
                confidence = 0.5

            fixes.append(Fix(
                description=description.strip(),
                code_change=code.strip(),
                explanation=explanation.strip(),
                confidence=confidence,
            ))

        # Sort by confidence descending
        fixes.sort(key=lambda f: f.confidence, reverse=True)
        return fixes

    # ------------------------------------------------------------------
    # Context and utility helpers
    # ------------------------------------------------------------------

    @staticmethod
    def _gather_context(code: str, notebook: ParsedNotebook) -> str:
        """
        Gather relevant preceding code from the notebook as context
        for debugging.
        """
        # Find the cell containing this code
        target_index = -1
        for cell in notebook.cells:
            if cell.source.strip() == code.strip():
                target_index = cell.cell_index
                break

        if target_index < 0:
            # Try partial match
            for cell in notebook.cells:
                if code.strip()[:100] in cell.source:
                    target_index = cell.cell_index
                    break

        if target_index < 0:
            return ""

        # Gather preceding code cells
        preceding = [
            c.source for c in notebook.cells
            if c.is_code and c.cell_index < target_index and c.source.strip()
        ]

        return "\n\n".join(preceding[-3:])  # Last 3 preceding code cells

    @staticmethod
    def _extract_section(text: str, section_name: str) -> Optional[str]:
        """Extract text following a section label."""
        pattern = re.compile(
            rf"{section_name}\s*:\s*(.+?)(?=\n[A-Z][A-Z_0-9]*\s*:|$)",
            re.DOTALL | re.IGNORECASE,
        )
        match = pattern.search(text)
        return match.group(1).strip() if match else None
