"""
C.I.P.H.E.R. v3.0 - Jupyter Notebook Study Hub Analysis Engine
Module: practice_problem_creator.py

Creates practice problems based on notebook content and extracted concepts.
Supports multiple problem types: code completion, bug fixing, output
prediction, concept questions, and code writing challenges.
"""

import re
import asyncio
import random
from dataclasses import dataclass, field
from typing import Optional

from server.orchestration.multi_llm_professor import MultiLLMProfessor
from server.integrations.notebook.notebook_parser import ParsedNotebook, Cell
from server.integrations.notebook.concept_extractor import Concept


# ---------------------------------------------------------------------------
# Problem type constants
# ---------------------------------------------------------------------------

PROBLEM_CODE_COMPLETION = "code_completion"
PROBLEM_BUG_FIXING = "bug_fixing"
PROBLEM_OUTPUT_PREDICTION = "output_prediction"
PROBLEM_CONCEPT_QUESTION = "concept_question"
PROBLEM_CODE_WRITING = "code_writing"

ALL_PROBLEM_TYPES = (
    PROBLEM_CODE_COMPLETION,
    PROBLEM_BUG_FIXING,
    PROBLEM_OUTPUT_PREDICTION,
    PROBLEM_CONCEPT_QUESTION,
    PROBLEM_CODE_WRITING,
)

DIFFICULTY_EASY = "easy"
DIFFICULTY_MEDIUM = "medium"
DIFFICULTY_HARD = "hard"

ALL_DIFFICULTIES = (DIFFICULTY_EASY, DIFFICULTY_MEDIUM, DIFFICULTY_HARD)


@dataclass
class PracticeProblem:
    """A single practice problem generated from notebook content."""
    question: str
    difficulty: str  # easy, medium, hard
    hints: list[str] = field(default_factory=list)
    solution: str = ""
    explanation: str = ""
    related_cells: list[int] = field(default_factory=list)
    category: str = PROBLEM_CONCEPT_QUESTION
    starter_code: str = ""
    test_cases: list[str] = field(default_factory=list)

    @property
    def hint_count(self) -> int:
        return len(self.hints)

    def get_progressive_hint(self, hint_index: int) -> Optional[str]:
        """
        Return a hint at the given index (progressive reveal).
        Returns None if all hints have been exhausted.
        """
        if 0 <= hint_index < len(self.hints):
            return self.hints[hint_index]
        return None


class PracticeProblemCreator:
    """
    Creates practice problems from Jupyter notebook content.

    Generates diverse problem types at various difficulty levels,
    drawn directly from the notebook's code, concepts, and outputs.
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

    async def create_problems(
        self,
        parsed_notebook: ParsedNotebook,
        concepts: list[Concept],
        num_problems: int = 5,
        difficulty: str = "medium",
        problem_types: Optional[list[str]] = None,
    ) -> list[PracticeProblem]:
        """
        Create practice problems based on the notebook content.

        Args:
            parsed_notebook: The ParsedNotebook to draw content from.
            concepts: Extracted concepts for topic targeting.
            num_problems: Number of problems to generate (default 5).
            difficulty: Target difficulty level: easy, medium, hard.
            problem_types: Optional list of specific problem types to
                           generate. If None, a balanced mix is produced.

        Returns:
            A list of PracticeProblem instances.
        """
        if difficulty not in ALL_DIFFICULTIES:
            difficulty = DIFFICULTY_MEDIUM

        if problem_types is None:
            problem_types = self._select_problem_type_mix(
                num_problems, parsed_notebook
            )
        else:
            # Ensure we have enough types to fill the requested count
            while len(problem_types) < num_problems:
                problem_types.append(random.choice(list(ALL_PROBLEM_TYPES)))
            problem_types = problem_types[:num_problems]

        # Generate problems concurrently
        tasks = []
        for i, ptype in enumerate(problem_types):
            task = self._generate_problem(
                problem_type=ptype,
                difficulty=difficulty,
                notebook=parsed_notebook,
                concepts=concepts,
                problem_index=i,
            )
            tasks.append(task)

        problems = await asyncio.gather(*tasks)
        return list(problems)

    async def create_single_problem(
        self,
        parsed_notebook: ParsedNotebook,
        concepts: list[Concept],
        problem_type: str = PROBLEM_CONCEPT_QUESTION,
        difficulty: str = "medium",
        target_concept: Optional[str] = None,
    ) -> PracticeProblem:
        """
        Create a single practice problem, optionally targeting a specific concept.

        Args:
            parsed_notebook: The notebook to draw content from.
            concepts: Extracted concepts.
            problem_type: Type of problem to generate.
            difficulty: Difficulty level.
            target_concept: Optional concept name to focus on.

        Returns:
            A single PracticeProblem.
        """
        if target_concept:
            # Filter concepts to prioritize the target
            target_concepts = [c for c in concepts if c.name == target_concept]
            if target_concepts:
                concepts = target_concepts + [
                    c for c in concepts if c.name != target_concept
                ]

        return await self._generate_problem(
            problem_type=problem_type,
            difficulty=difficulty,
            notebook=parsed_notebook,
            concepts=concepts,
            problem_index=0,
        )

    # ------------------------------------------------------------------
    # Problem generation by type
    # ------------------------------------------------------------------

    async def _generate_problem(
        self,
        problem_type: str,
        difficulty: str,
        notebook: ParsedNotebook,
        concepts: list[Concept],
        problem_index: int,
    ) -> PracticeProblem:
        """Route to the appropriate problem generator by type."""
        generators = {
            PROBLEM_CODE_COMPLETION: self._generate_code_completion,
            PROBLEM_BUG_FIXING: self._generate_bug_fixing,
            PROBLEM_OUTPUT_PREDICTION: self._generate_output_prediction,
            PROBLEM_CONCEPT_QUESTION: self._generate_concept_question,
            PROBLEM_CODE_WRITING: self._generate_code_writing,
        }

        generator = generators.get(problem_type, self._generate_concept_question)
        return await generator(difficulty, notebook, concepts, problem_index)

    async def _generate_code_completion(
        self,
        difficulty: str,
        notebook: ParsedNotebook,
        concepts: list[Concept],
        problem_index: int,
    ) -> PracticeProblem:
        """Generate a fill-in-the-blank code completion problem."""
        code_cells = notebook.get_code_cells()
        if not code_cells:
            return self._fallback_problem(PROBLEM_CODE_COMPLETION, difficulty)

        # Select a code cell with meaningful content
        cell = self._select_cell(code_cells, problem_index)
        concept_names = self._get_relevant_concept_names(concepts, cell)

        prompt = (
            f"You are creating a code completion practice problem for a "
            f"{notebook.language} student.\n\n"
            f"Original code:\n```{notebook.language}\n{cell.source[:1500]}\n```\n\n"
            f"Related concepts: {', '.join(concept_names[:5])}\n"
            f"Difficulty: {difficulty}\n\n"
            f"Create a code completion problem where key parts are replaced with "
            f"blanks (use ___BLANK___ as placeholder). The student must fill them in.\n\n"
            f"Respond in this format:\n"
            f"QUESTION: <the problem statement>\n"
            f"STARTER_CODE: <code with blanks>\n"
            f"HINT1: <first hint - vague>\n"
            f"HINT2: <second hint - more specific>\n"
            f"HINT3: <third hint - nearly gives it away>\n"
            f"SOLUTION: <the completed code>\n"
            f"EXPLANATION: <why this solution is correct>\n"
        )

        response = await self.professor.query(prompt)
        return self._parse_problem_response(
            response, PROBLEM_CODE_COMPLETION, difficulty, [cell.cell_index]
        )

    async def _generate_bug_fixing(
        self,
        difficulty: str,
        notebook: ParsedNotebook,
        concepts: list[Concept],
        problem_index: int,
    ) -> PracticeProblem:
        """Generate a bug-finding/fixing problem."""
        code_cells = notebook.get_code_cells()
        if not code_cells:
            return self._fallback_problem(PROBLEM_BUG_FIXING, difficulty)

        cell = self._select_cell(code_cells, problem_index)
        concept_names = self._get_relevant_concept_names(concepts, cell)

        prompt = (
            f"You are creating a bug-fixing practice problem for a "
            f"{notebook.language} student.\n\n"
            f"Working code:\n```{notebook.language}\n{cell.source[:1500]}\n```\n\n"
            f"Related concepts: {', '.join(concept_names[:5])}\n"
            f"Difficulty: {difficulty}\n\n"
            f"Introduce a realistic bug into this code. The student must find and fix it.\n"
            f"For {difficulty} difficulty:\n"
            f"- easy: syntax error or typo\n"
            f"- medium: logical error or off-by-one\n"
            f"- hard: subtle algorithmic or edge-case bug\n\n"
            f"Respond in this format:\n"
            f"QUESTION: <describe what the code should do and that it has a bug>\n"
            f"STARTER_CODE: <the buggy code>\n"
            f"HINT1: <first hint - which area to look at>\n"
            f"HINT2: <second hint - what type of bug>\n"
            f"HINT3: <third hint - specific line or construct>\n"
            f"SOLUTION: <the fixed code>\n"
            f"EXPLANATION: <what the bug was and why the fix works>\n"
        )

        response = await self.professor.query(prompt)
        return self._parse_problem_response(
            response, PROBLEM_BUG_FIXING, difficulty, [cell.cell_index]
        )

    async def _generate_output_prediction(
        self,
        difficulty: str,
        notebook: ParsedNotebook,
        concepts: list[Concept],
        problem_index: int,
    ) -> PracticeProblem:
        """Generate an output prediction problem."""
        # Prefer cells with actual outputs
        cells_with_output = [c for c in notebook.get_code_cells() if c.outputs]
        if not cells_with_output:
            cells_with_output = notebook.get_code_cells()
        if not cells_with_output:
            return self._fallback_problem(PROBLEM_OUTPUT_PREDICTION, difficulty)

        cell = self._select_cell(cells_with_output, problem_index)
        actual_output = cell.get_text_output()

        prompt = (
            f"You are creating an output prediction problem for a "
            f"{notebook.language} student.\n\n"
            f"Code:\n```{notebook.language}\n{cell.source[:1500]}\n```\n\n"
            f"Actual output: {actual_output[:500]}\n"
            f"Difficulty: {difficulty}\n\n"
            f"Create a problem where the student predicts what this code outputs.\n"
            f"For {difficulty} difficulty, you may simplify or extend the code.\n\n"
            f"Respond in this format:\n"
            f"QUESTION: <present the code and ask what it outputs>\n"
            f"STARTER_CODE: <the code to analyze (may be modified for difficulty)>\n"
            f"HINT1: <first hint>\n"
            f"HINT2: <second hint>\n"
            f"HINT3: <third hint>\n"
            f"SOLUTION: <the correct output>\n"
            f"EXPLANATION: <step-by-step trace of execution>\n"
        )

        response = await self.professor.query(prompt)
        return self._parse_problem_response(
            response, PROBLEM_OUTPUT_PREDICTION, difficulty, [cell.cell_index]
        )

    async def _generate_concept_question(
        self,
        difficulty: str,
        notebook: ParsedNotebook,
        concepts: list[Concept],
        problem_index: int,
    ) -> PracticeProblem:
        """Generate a conceptual understanding question."""
        if not concepts:
            return self._fallback_problem(PROBLEM_CONCEPT_QUESTION, difficulty)

        # Select a concept to focus on
        concept = self._select_concept(concepts, problem_index)
        related_cells = [
            notebook.get_cell_by_index(idx)
            for idx in concept.cell_indices
            if notebook.get_cell_by_index(idx) is not None
        ]
        code_context = "\n\n".join(
            c.source[:300] for c in related_cells[:3] if c.source.strip()
        )

        prompt = (
            f"You are creating a conceptual question for a {notebook.language} student.\n\n"
            f"Concept: {concept.name}\n"
            f"Category: {concept.category}\n"
            f"Description: {concept.description}\n"
            f"Related concepts: {', '.join(concept.related_concepts[:5])}\n\n"
            f"Code context:\n```{notebook.language}\n{code_context[:1500]}\n```\n\n"
            f"Difficulty: {difficulty}\n\n"
            f"Create a conceptual question that tests understanding of '{concept.name}'.\n"
            f"For {difficulty}:\n"
            f"- easy: definition or basic usage\n"
            f"- medium: comparison, trade-offs, when to use\n"
            f"- hard: edge cases, advanced applications, combining concepts\n\n"
            f"Respond in this format:\n"
            f"QUESTION: <the conceptual question>\n"
            f"HINT1: <first hint>\n"
            f"HINT2: <second hint>\n"
            f"HINT3: <third hint>\n"
            f"SOLUTION: <the ideal answer>\n"
            f"EXPLANATION: <thorough explanation with examples>\n"
        )

        response = await self.professor.query(prompt)
        return self._parse_problem_response(
            response, PROBLEM_CONCEPT_QUESTION, difficulty, concept.cell_indices
        )

    async def _generate_code_writing(
        self,
        difficulty: str,
        notebook: ParsedNotebook,
        concepts: list[Concept],
        problem_index: int,
    ) -> PracticeProblem:
        """Generate a code-writing challenge."""
        concept_names = [c.name for c in concepts[:10]]
        code_cells = notebook.get_code_cells()

        # Gather representative patterns from the notebook
        patterns = "\n\n".join(
            c.source[:300] for c in code_cells[:5] if c.source.strip()
        )

        prompt = (
            f"You are creating a code writing challenge for a "
            f"{notebook.language} student.\n\n"
            f"Notebook topic: {notebook.title}\n"
            f"Available concepts: {', '.join(concept_names)}\n\n"
            f"Example patterns from the notebook:\n"
            f"```{notebook.language}\n{patterns[:2000]}\n```\n\n"
            f"Difficulty: {difficulty}\n\n"
            f"Create a coding challenge that requires writing a function or small "
            f"program using the concepts from this notebook.\n"
            f"For {difficulty}:\n"
            f"- easy: simple function, 5-10 lines\n"
            f"- medium: moderate function with edge cases, 10-20 lines\n"
            f"- hard: complex function or class, multiple concepts, 20+ lines\n\n"
            f"Respond in this format:\n"
            f"QUESTION: <clear problem statement with requirements>\n"
            f"STARTER_CODE: <function signature and docstring>\n"
            f"HINT1: <first hint>\n"
            f"HINT2: <second hint>\n"
            f"HINT3: <third hint>\n"
            f"SOLUTION: <complete solution code>\n"
            f"EXPLANATION: <explanation of the approach>\n"
            f"TEST_CASES: <example test cases, one per line>\n"
        )

        response = await self.professor.query(prompt)
        problem = self._parse_problem_response(
            response, PROBLEM_CODE_WRITING, difficulty, []
        )

        # Parse test cases
        test_cases_str = self._extract_section(response, "TEST_CASES")
        if test_cases_str:
            problem.test_cases = [
                tc.strip() for tc in test_cases_str.strip().splitlines()
                if tc.strip()
            ]

        return problem

    # ------------------------------------------------------------------
    # Selection helpers
    # ------------------------------------------------------------------

    def _select_problem_type_mix(
        self, num_problems: int, notebook: ParsedNotebook
    ) -> list[str]:
        """
        Choose a balanced mix of problem types based on notebook content.
        """
        has_code = notebook.code_cells_count > 0
        has_outputs = any(c.outputs for c in notebook.get_code_cells())

        available_types = [PROBLEM_CONCEPT_QUESTION]
        if has_code:
            available_types.extend([
                PROBLEM_CODE_COMPLETION,
                PROBLEM_BUG_FIXING,
                PROBLEM_CODE_WRITING,
            ])
        if has_outputs:
            available_types.append(PROBLEM_OUTPUT_PREDICTION)

        # Distribute evenly, then fill remaining slots randomly
        types = []
        for i in range(num_problems):
            types.append(available_types[i % len(available_types)])

        random.shuffle(types)
        return types

    @staticmethod
    def _select_cell(cells: list[Cell], index: int) -> Cell:
        """Select a cell, cycling through available cells."""
        # Prefer cells with more content
        sorted_cells = sorted(cells, key=lambda c: c.line_count, reverse=True)
        return sorted_cells[index % len(sorted_cells)]

    @staticmethod
    def _select_concept(concepts: list[Concept], index: int) -> Concept:
        """Select a concept by index, preferring high-importance ones."""
        # Concepts are already sorted by importance from the extractor
        return concepts[index % len(concepts)]

    @staticmethod
    def _get_relevant_concept_names(concepts: list[Concept], cell: Cell) -> list[str]:
        """Get concept names relevant to a specific cell."""
        return [
            c.name for c in concepts
            if cell.cell_index in c.cell_indices
        ]

    # ------------------------------------------------------------------
    # Response parsing
    # ------------------------------------------------------------------

    def _parse_problem_response(
        self,
        response: str,
        category: str,
        difficulty: str,
        related_cells: list[int],
    ) -> PracticeProblem:
        """Parse an LLM response into a PracticeProblem."""
        question = self._extract_section(response, "QUESTION") or response[:300]
        starter_code = self._extract_section(response, "STARTER_CODE") or ""
        solution = self._extract_section(response, "SOLUTION") or ""
        explanation = self._extract_section(response, "EXPLANATION") or ""

        hints = []
        for i in range(1, 6):
            hint = self._extract_section(response, f"HINT{i}")
            if hint:
                hints.append(hint.strip())

        return PracticeProblem(
            question=question.strip(),
            difficulty=difficulty,
            hints=hints,
            solution=solution.strip(),
            explanation=explanation.strip(),
            related_cells=related_cells,
            category=category,
            starter_code=starter_code.strip(),
        )

    @staticmethod
    def _extract_section(text: str, section_name: str) -> Optional[str]:
        """Extract a named section from structured LLM output."""
        pattern = re.compile(
            rf"{section_name}\s*:\s*(.+?)(?=\n[A-Z][A-Z_0-9]*\s*:|$)",
            re.DOTALL | re.IGNORECASE,
        )
        match = pattern.search(text)
        return match.group(1).strip() if match else None

    @staticmethod
    def _fallback_problem(category: str, difficulty: str) -> PracticeProblem:
        """Create a minimal fallback problem when generation context is lacking."""
        return PracticeProblem(
            question=(
                "The notebook does not contain sufficient content to generate "
                "a problem of this type. Try uploading a notebook with more "
                "code cells and outputs."
            ),
            difficulty=difficulty,
            hints=["Review the notebook content and try again."],
            solution="N/A",
            explanation="Insufficient notebook content for problem generation.",
            related_cells=[],
            category=category,
        )
