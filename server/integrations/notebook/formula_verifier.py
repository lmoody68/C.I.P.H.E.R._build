"""
C.I.P.H.E.R. v3.0 - Jupyter Notebook Study Hub Analysis Engine
Module: formula_verifier.py

Verifies, simplifies, and solves mathematical formulas with WolframAlpha
integration. Provides step-by-step solutions and LaTeX rendering support.
"""

import re
import asyncio
from dataclasses import dataclass, field
from typing import Optional

from server.orchestration.multi_llm_professor import MultiLLMProfessor
from server.integrations.llm_providers import get_provider


@dataclass
class VerificationResult:
    """Result of a formula verification operation."""
    is_correct: bool
    verification: str
    simplified_form: str = ""
    notes: list[str] = field(default_factory=list)
    latex_form: str = ""
    domain_restrictions: list[str] = field(default_factory=list)
    original_formula: str = ""

    @property
    def has_restrictions(self) -> bool:
        return len(self.domain_restrictions) > 0


@dataclass
class SimplificationResult:
    """Result of a formula simplification."""
    original: str
    simplified: str
    steps: list[str] = field(default_factory=list)
    equivalent: bool = True
    latex_original: str = ""
    latex_simplified: str = ""


@dataclass
class SolutionResult:
    """Result of solving an equation."""
    equation: str
    solutions: list[str] = field(default_factory=list)
    steps: list[str] = field(default_factory=list)
    method: str = ""
    is_exact: bool = True
    variable: str = "x"
    latex_equation: str = ""
    latex_solutions: list[str] = field(default_factory=list)


class FormulaVerifier:
    """
    Verifies, simplifies, and solves mathematical formulas.

    Integrates with WolframAlpha for computational verification and
    uses the multi-LLM professor for educational explanations of
    mathematical concepts.

    The class provides three core operations:
    1. verify()   - Check if a formula is mathematically correct
    2. simplify() - Reduce a formula to its simplest form
    3. solve()    - Find solutions to equations with step-by-step work
    """

    # WolframAlpha provider name in the integrations registry
    _WOLFRAM_PROVIDER = "wolfram_alpha"

    def __init__(
        self,
        professor: Optional[MultiLLMProfessor] = None,
        wolfram_app_id: Optional[str] = None,
    ):
        """
        Initialize the FormulaVerifier.

        Args:
            professor: Optional MultiLLMProfessor for LLM-based explanations.
            wolfram_app_id: Optional WolframAlpha App ID for direct API use.
        """
        self._professor = professor
        self._wolfram_app_id = wolfram_app_id
        self._wolfram_provider = None

    @property
    def professor(self) -> MultiLLMProfessor:
        if self._professor is None:
            self._professor = MultiLLMProfessor()
        return self._professor

    def _get_wolfram_provider(self):
        """
        Lazily initialize the WolframAlpha provider.
        Falls back to LLM-only mode if the provider is unavailable.
        """
        if self._wolfram_provider is None:
            try:
                self._wolfram_provider = get_provider(self._WOLFRAM_PROVIDER)
            except Exception:
                # WolframAlpha provider not configured; LLM fallback will be used
                self._wolfram_provider = None
        return self._wolfram_provider

    # ------------------------------------------------------------------
    # Public API
    # ------------------------------------------------------------------

    async def verify(
        self,
        formula: str,
        context: str = "",
        expected_result: Optional[str] = None,
    ) -> VerificationResult:
        """
        Verify whether a mathematical formula is correct.

        Args:
            formula: The formula to verify (LaTeX, plain text, or code).
            context: Optional context explaining what the formula represents.
            expected_result: Optional expected result to verify against.

        Returns:
            A VerificationResult indicating correctness and details.
        """
        # Normalize the formula
        normalized = self._normalize_formula(formula)

        # Try WolframAlpha first for computational verification
        wolfram_result = await self._verify_with_wolfram(normalized)

        # Use LLM for educational verification and explanation
        llm_result = await self._verify_with_llm(
            formula=formula,
            normalized=normalized,
            context=context,
            expected_result=expected_result,
            wolfram_result=wolfram_result,
        )

        return llm_result

    async def simplify(
        self,
        formula: str,
        assumptions: Optional[list[str]] = None,
    ) -> SimplificationResult:
        """
        Simplify a mathematical formula.

        Args:
            formula: The formula to simplify.
            assumptions: Optional list of assumptions (e.g., "x > 0").

        Returns:
            A SimplificationResult with the simplified form and steps.
        """
        normalized = self._normalize_formula(formula)

        # Try WolframAlpha for exact simplification
        wolfram_simplified = await self._simplify_with_wolfram(normalized)

        # Use LLM for step-by-step explanation
        prompt = self._build_simplification_prompt(
            formula, normalized, assumptions, wolfram_simplified
        )
        response = await self.professor.query(prompt)
        return self._parse_simplification_response(response, formula)

    async def solve(
        self,
        equation: str,
        variable: str = "x",
        domain: Optional[str] = None,
    ) -> SolutionResult:
        """
        Solve an equation with step-by-step work.

        Args:
            equation: The equation to solve.
            variable: The variable to solve for (default: x).
            domain: Optional domain restriction (e.g., "real", "complex",
                    "positive integers").

        Returns:
            A SolutionResult with solutions and solution steps.
        """
        normalized = self._normalize_formula(equation)

        # Try WolframAlpha for exact solutions
        wolfram_solutions = await self._solve_with_wolfram(normalized, variable)

        # Use LLM for step-by-step solution explanation
        prompt = self._build_solve_prompt(
            equation, normalized, variable, domain, wolfram_solutions
        )
        response = await self.professor.query(prompt)
        return self._parse_solve_response(response, equation, variable)

    async def check_equivalence(
        self,
        formula_a: str,
        formula_b: str,
    ) -> VerificationResult:
        """
        Check if two formulas are mathematically equivalent.

        Args:
            formula_a: The first formula.
            formula_b: The second formula.

        Returns:
            A VerificationResult where is_correct indicates equivalence.
        """
        norm_a = self._normalize_formula(formula_a)
        norm_b = self._normalize_formula(formula_b)

        prompt = (
            f"Determine if these two mathematical expressions are equivalent.\n\n"
            f"Expression A: {formula_a}\n"
            f"Normalized A: {norm_a}\n\n"
            f"Expression B: {formula_b}\n"
            f"Normalized B: {norm_b}\n\n"
            f"Respond in this format:\n"
            f"EQUIVALENT: <yes|no>\n"
            f"VERIFICATION: <detailed explanation of why they are or are not equivalent>\n"
            f"SIMPLIFIED_A: <simplified form of A>\n"
            f"SIMPLIFIED_B: <simplified form of B>\n"
            f"NOTES: <any conditions under which equivalence holds or fails>\n"
        )

        response = await self.professor.query(prompt)

        equiv_str = self._extract_section(response, "EQUIVALENT") or "no"
        is_equivalent = equiv_str.strip().lower() in ("yes", "true", "equivalent")
        verification = self._extract_section(response, "VERIFICATION") or response
        simplified = self._extract_section(response, "SIMPLIFIED_A") or ""
        notes_str = self._extract_section(response, "NOTES") or ""
        notes = [n.strip() for n in notes_str.split("\n") if n.strip()]

        return VerificationResult(
            is_correct=is_equivalent,
            verification=verification.strip(),
            simplified_form=simplified.strip(),
            notes=notes,
            original_formula=f"{formula_a} == {formula_b}",
        )

    async def explain_formula(
        self,
        formula: str,
        audience_level: str = "undergraduate",
    ) -> str:
        """
        Provide a detailed educational explanation of a formula.

        Args:
            formula: The formula to explain.
            audience_level: Target audience (high_school, undergraduate, graduate).

        Returns:
            A detailed explanation string.
        """
        prompt = (
            f"You are a mathematics professor explaining a formula to a "
            f"{audience_level} student.\n\n"
            f"Formula: {formula}\n\n"
            f"Provide:\n"
            f"1. What each symbol/variable represents\n"
            f"2. What the formula computes or states\n"
            f"3. When and why this formula is used\n"
            f"4. A simple numerical example\n"
            f"5. Common mistakes when applying this formula\n\n"
            f"Use clear, educational language appropriate for a {audience_level} student."
        )

        return await self.professor.query(prompt)

    # ------------------------------------------------------------------
    # WolframAlpha integration
    # ------------------------------------------------------------------

    async def _verify_with_wolfram(self, formula: str) -> Optional[str]:
        """
        Verify a formula using WolframAlpha.
        Returns the verification text or None if unavailable.
        """
        provider = self._get_wolfram_provider()
        if provider is None:
            return None

        try:
            query = f"verify {formula}"
            result = await provider.query(query)
            return result if isinstance(result, str) else str(result)
        except Exception:
            return None

    async def _simplify_with_wolfram(self, formula: str) -> Optional[str]:
        """Simplify a formula using WolframAlpha."""
        provider = self._get_wolfram_provider()
        if provider is None:
            return None

        try:
            query = f"simplify {formula}"
            result = await provider.query(query)
            return result if isinstance(result, str) else str(result)
        except Exception:
            return None

    async def _solve_with_wolfram(
        self, equation: str, variable: str
    ) -> Optional[str]:
        """Solve an equation using WolframAlpha."""
        provider = self._get_wolfram_provider()
        if provider is None:
            return None

        try:
            query = f"solve {equation} for {variable}"
            result = await provider.query(query)
            return result if isinstance(result, str) else str(result)
        except Exception:
            return None

    # ------------------------------------------------------------------
    # LLM verification
    # ------------------------------------------------------------------

    async def _verify_with_llm(
        self,
        formula: str,
        normalized: str,
        context: str,
        expected_result: Optional[str],
        wolfram_result: Optional[str],
    ) -> VerificationResult:
        """Verify a formula using the LLM professor."""
        wolfram_section = ""
        if wolfram_result:
            wolfram_section = (
                f"\nWolframAlpha verification result:\n{wolfram_result[:500]}\n"
            )

        expected_section = ""
        if expected_result:
            expected_section = f"\nExpected result: {expected_result}\n"

        context_section = ""
        if context:
            context_section = f"\nContext: {context}\n"

        prompt = (
            f"You are a mathematics verification expert. Verify this formula.\n\n"
            f"Formula (original): {formula}\n"
            f"Formula (normalized): {normalized}\n"
            f"{context_section}{expected_section}{wolfram_section}\n"
            f"Respond in this format:\n"
            f"CORRECT: <yes|no|partially>\n"
            f"VERIFICATION: <detailed verification explanation>\n"
            f"SIMPLIFIED: <simplified form if applicable>\n"
            f"LATEX: <LaTeX representation>\n"
            f"DOMAIN: <any domain restrictions, one per line>\n"
            f"NOTES: <additional notes, one per line>\n"
        )

        response = await self.professor.query(prompt)

        correct_str = self._extract_section(response, "CORRECT") or "no"
        is_correct = correct_str.strip().lower() in ("yes", "true", "correct")
        verification = self._extract_section(response, "VERIFICATION") or response
        simplified = self._extract_section(response, "SIMPLIFIED") or ""
        latex = self._extract_section(response, "LATEX") or ""

        domain_str = self._extract_section(response, "DOMAIN") or ""
        domain = [d.strip() for d in domain_str.strip().splitlines() if d.strip()]

        notes_str = self._extract_section(response, "NOTES") or ""
        notes = [n.strip() for n in notes_str.strip().splitlines() if n.strip()]

        if wolfram_result:
            notes.insert(0, f"WolframAlpha: {wolfram_result[:200]}")

        return VerificationResult(
            is_correct=is_correct,
            verification=verification.strip(),
            simplified_form=simplified.strip(),
            notes=notes,
            latex_form=latex.strip(),
            domain_restrictions=domain,
            original_formula=formula,
        )

    # ------------------------------------------------------------------
    # Prompt builders
    # ------------------------------------------------------------------

    def _build_simplification_prompt(
        self,
        formula: str,
        normalized: str,
        assumptions: Optional[list[str]],
        wolfram_result: Optional[str],
    ) -> str:
        assumptions_section = ""
        if assumptions:
            assumptions_section = f"\nAssumptions: {', '.join(assumptions)}\n"

        wolfram_section = ""
        if wolfram_result:
            wolfram_section = f"\nWolframAlpha result: {wolfram_result[:500]}\n"

        return (
            f"You are a mathematics tutor. Simplify this formula step by step.\n\n"
            f"Formula: {formula}\n"
            f"Normalized: {normalized}\n"
            f"{assumptions_section}{wolfram_section}\n"
            f"Respond in this format:\n"
            f"SIMPLIFIED: <the simplified form>\n"
            f"LATEX_ORIGINAL: <LaTeX of original>\n"
            f"LATEX_SIMPLIFIED: <LaTeX of simplified>\n"
            f"STEPS: <step-by-step simplification, one step per line>\n"
            f"EQUIVALENT: <yes|no - are the forms equivalent?>\n"
        )

    def _build_solve_prompt(
        self,
        equation: str,
        normalized: str,
        variable: str,
        domain: Optional[str],
        wolfram_result: Optional[str],
    ) -> str:
        domain_section = ""
        if domain:
            domain_section = f"\nDomain: {domain}\n"

        wolfram_section = ""
        if wolfram_result:
            wolfram_section = f"\nWolframAlpha solution: {wolfram_result[:500]}\n"

        return (
            f"You are a mathematics tutor. Solve this equation step by step.\n\n"
            f"Equation: {equation}\n"
            f"Solve for: {variable}\n"
            f"{domain_section}{wolfram_section}\n"
            f"Respond in this format:\n"
            f"SOLUTIONS: <comma-separated solutions>\n"
            f"METHOD: <solution method used (e.g., factoring, quadratic formula)>\n"
            f"EXACT: <yes|no - are these exact or approximate solutions?>\n"
            f"LATEX_EQUATION: <LaTeX of the equation>\n"
            f"LATEX_SOLUTIONS: <LaTeX of each solution, comma-separated>\n"
            f"STEPS: <step-by-step solution, one step per line>\n"
        )

    # ------------------------------------------------------------------
    # Response parsers
    # ------------------------------------------------------------------

    def _parse_simplification_response(
        self, response: str, original: str
    ) -> SimplificationResult:
        """Parse simplification LLM response."""
        simplified = self._extract_section(response, "SIMPLIFIED") or original
        latex_orig = self._extract_section(response, "LATEX_ORIGINAL") or ""
        latex_simp = self._extract_section(response, "LATEX_SIMPLIFIED") or ""

        steps_str = self._extract_section(response, "STEPS") or ""
        steps = [s.strip() for s in steps_str.strip().splitlines() if s.strip()]

        equiv_str = self._extract_section(response, "EQUIVALENT") or "yes"
        equivalent = equiv_str.strip().lower() in ("yes", "true")

        return SimplificationResult(
            original=original,
            simplified=simplified.strip(),
            steps=steps,
            equivalent=equivalent,
            latex_original=latex_orig.strip(),
            latex_simplified=latex_simp.strip(),
        )

    def _parse_solve_response(
        self, response: str, equation: str, variable: str
    ) -> SolutionResult:
        """Parse solve LLM response."""
        solutions_str = self._extract_section(response, "SOLUTIONS") or ""
        solutions = [s.strip() for s in solutions_str.split(",") if s.strip()]

        method = self._extract_section(response, "METHOD") or ""
        exact_str = self._extract_section(response, "EXACT") or "yes"
        is_exact = exact_str.strip().lower() in ("yes", "true")

        latex_eq = self._extract_section(response, "LATEX_EQUATION") or ""
        latex_sol_str = self._extract_section(response, "LATEX_SOLUTIONS") or ""
        latex_solutions = [s.strip() for s in latex_sol_str.split(",") if s.strip()]

        steps_str = self._extract_section(response, "STEPS") or ""
        steps = [s.strip() for s in steps_str.strip().splitlines() if s.strip()]

        return SolutionResult(
            equation=equation,
            solutions=solutions,
            steps=steps,
            method=method.strip(),
            is_exact=is_exact,
            variable=variable,
            latex_equation=latex_eq.strip(),
            latex_solutions=latex_solutions,
        )

    # ------------------------------------------------------------------
    # Formula normalization
    # ------------------------------------------------------------------

    @staticmethod
    def _normalize_formula(formula: str) -> str:
        """
        Normalize a formula from LaTeX, code, or plain text into
        a consistent plain-text mathematical representation.
        """
        result = formula.strip()

        # Remove LaTeX delimiters
        result = re.sub(r"^\$+|\$+$", "", result)

        # Common LaTeX command replacements
        latex_replacements = {
            r"\\frac\{([^}]+)\}\{([^}]+)\}": r"(\1)/(\2)",
            r"\\sqrt\{([^}]+)\}": r"sqrt(\1)",
            r"\\sqrt\[(\d+)\]\{([^}]+)\}": r"(\2)^(1/\1)",
            r"\\sum_\{([^}]+)\}\^\{([^}]+)\}": r"sum(\1 to \2)",
            r"\\int_\{([^}]+)\}\^\{([^}]+)\}": r"integral(\1 to \2)",
            r"\\log": "log",
            r"\\ln": "ln",
            r"\\exp": "exp",
            r"\\sin": "sin",
            r"\\cos": "cos",
            r"\\tan": "tan",
            r"\\pi": "pi",
            r"\\infty": "infinity",
            r"\\alpha": "alpha",
            r"\\beta": "beta",
            r"\\gamma": "gamma",
            r"\\delta": "delta",
            r"\\theta": "theta",
            r"\\sigma": "sigma",
            r"\\mu": "mu",
            r"\\lambda": "lambda",
            r"\\partial": "d",
            r"\\nabla": "nabla",
            r"\\cdot": "*",
            r"\\times": "*",
            r"\\div": "/",
            r"\\pm": "+-",
            r"\\leq": "<=",
            r"\\geq": ">=",
            r"\\neq": "!=",
            r"\\approx": "~=",
            r"\\left": "",
            r"\\right": "",
        }

        for pattern, replacement in latex_replacements.items():
            result = re.sub(pattern, replacement, result)

        # Remove remaining LaTeX commands
        result = re.sub(r"\\[a-zA-Z]+", "", result)

        # Remove curly braces (used for grouping in LaTeX)
        result = result.replace("{", "(").replace("}", ")")

        # Clean up whitespace
        result = re.sub(r"\s+", " ", result).strip()

        # Handle Python code notation
        result = result.replace("**", "^")
        result = result.replace("math.", "")
        result = result.replace("np.", "")

        return result

    # ------------------------------------------------------------------
    # Utility
    # ------------------------------------------------------------------

    @staticmethod
    def _extract_section(text: str, section_name: str) -> Optional[str]:
        """Extract a named section from structured LLM output."""
        pattern = re.compile(
            rf"{section_name}\s*:\s*(.+?)(?=\n[A-Z][A-Z_0-9]*\s*:|$)",
            re.DOTALL | re.IGNORECASE,
        )
        match = pattern.search(text)
        return match.group(1).strip() if match else None
