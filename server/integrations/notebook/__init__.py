"""
C.I.P.H.E.R. v3.0 - Jupyter Notebook Study Hub Analysis Engine
Module: __init__.py

Central entry point for the Notebook Study Hub integration.
Exports all classes, dataclasses, and the create_study_hub() factory function.
"""

# ---------------------------------------------------------------------------
# notebook_parser.py
# ---------------------------------------------------------------------------
from server.integrations.notebook.notebook_parser import (
    NotebookParser,
    ParsedNotebook,
    Cell,
)

# ---------------------------------------------------------------------------
# concept_extractor.py
# ---------------------------------------------------------------------------
from server.integrations.notebook.concept_extractor import (
    ConceptExtractor,
    Concept,
    CATEGORY_LIBRARY,
    CATEGORY_FUNCTION,
    CATEGORY_CLASS,
    CATEGORY_ALGORITHM,
    CATEGORY_FORMULA,
    CATEGORY_DATA_STRUCTURE,
    CATEGORY_TECHNIQUE,
    ALL_CATEGORIES,
)

# ---------------------------------------------------------------------------
# code_explainer.py
# ---------------------------------------------------------------------------
from server.integrations.notebook.code_explainer import (
    CodeExplainer,
    CodeExplanation,
    LineExplanation,
    FunctionExplanation,
)

# ---------------------------------------------------------------------------
# study_guide_generator.py
# ---------------------------------------------------------------------------
from server.integrations.notebook.study_guide_generator import (
    StudyGuideGenerator,
    StudyGuide,
    Section,
)

# ---------------------------------------------------------------------------
# practice_problem_creator.py
# ---------------------------------------------------------------------------
from server.integrations.notebook.practice_problem_creator import (
    PracticeProblemCreator,
    PracticeProblem,
    PROBLEM_CODE_COMPLETION,
    PROBLEM_BUG_FIXING,
    PROBLEM_OUTPUT_PREDICTION,
    PROBLEM_CONCEPT_QUESTION,
    PROBLEM_CODE_WRITING,
    ALL_PROBLEM_TYPES,
    DIFFICULTY_EASY,
    DIFFICULTY_MEDIUM,
    DIFFICULTY_HARD,
    ALL_DIFFICULTIES,
)

# ---------------------------------------------------------------------------
# debug_helper.py
# ---------------------------------------------------------------------------
from server.integrations.notebook.debug_helper import (
    DebugHelper,
    DebugResult,
    Fix,
    ERROR_SYNTAX,
    ERROR_NAME,
    ERROR_TYPE,
    ERROR_VALUE,
    ERROR_INDEX,
    ERROR_KEY,
    ERROR_ATTRIBUTE,
    ERROR_IMPORT,
    ERROR_RUNTIME,
    ERROR_LOGIC,
    ERROR_UNKNOWN,
)

# ---------------------------------------------------------------------------
# multi_perspective_explainer.py
# ---------------------------------------------------------------------------
from server.integrations.notebook.multi_perspective_explainer import (
    MultiPerspectiveExplainer,
    MultiPerspectiveExplanation,
    PERSPECTIVE_MATHEMATICAL,
    PERSPECTIVE_CODE,
    PERSPECTIVE_PRACTICAL,
    PERSPECTIVE_VISUAL,
    PERSPECTIVE_RESEARCH,
    ALL_PERSPECTIVES,
)

# ---------------------------------------------------------------------------
# formula_verifier.py
# ---------------------------------------------------------------------------
from server.integrations.notebook.formula_verifier import (
    FormulaVerifier,
    VerificationResult,
    SimplificationResult,
    SolutionResult,
)


# ---------------------------------------------------------------------------
# Factory function
# ---------------------------------------------------------------------------

def create_study_hub(professor=None, wolfram_app_id=None):
    """
    Factory function that instantiates all Study Hub components and
    returns them as a dictionary for convenient access.

    Args:
        professor: An optional MultiLLMProfessor instance shared across
                   all components. If None, each component will lazily
                   create its own.
        wolfram_app_id: Optional WolframAlpha App ID for formula
                        verification.

    Returns:
        A dictionary mapping component names to their instances:
        {
            "parser":            NotebookParser,
            "concept_extractor": ConceptExtractor,
            "code_explainer":    CodeExplainer,
            "study_guide":       StudyGuideGenerator,
            "practice_problems": PracticeProblemCreator,
            "debug_helper":      DebugHelper,
            "multi_perspective": MultiPerspectiveExplainer,
            "formula_verifier":  FormulaVerifier,
        }
    """
    return {
        "parser": NotebookParser(),
        "concept_extractor": ConceptExtractor(),
        "code_explainer": CodeExplainer(professor=professor),
        "study_guide": StudyGuideGenerator(professor=professor),
        "practice_problems": PracticeProblemCreator(professor=professor),
        "debug_helper": DebugHelper(professor=professor),
        "multi_perspective": MultiPerspectiveExplainer(professor=professor),
        "formula_verifier": FormulaVerifier(
            professor=professor,
            wolfram_app_id=wolfram_app_id,
        ),
    }


# ---------------------------------------------------------------------------
# Public API surface
# ---------------------------------------------------------------------------

__all__ = [
    # Core classes
    "NotebookParser",
    "ConceptExtractor",
    "CodeExplainer",
    "StudyGuideGenerator",
    "PracticeProblemCreator",
    "DebugHelper",
    "MultiPerspectiveExplainer",
    "FormulaVerifier",
    # Dataclasses
    "ParsedNotebook",
    "Cell",
    "Concept",
    "CodeExplanation",
    "LineExplanation",
    "FunctionExplanation",
    "StudyGuide",
    "Section",
    "PracticeProblem",
    "DebugResult",
    "Fix",
    "MultiPerspectiveExplanation",
    "VerificationResult",
    "SimplificationResult",
    "SolutionResult",
    # Category constants
    "CATEGORY_LIBRARY",
    "CATEGORY_FUNCTION",
    "CATEGORY_CLASS",
    "CATEGORY_ALGORITHM",
    "CATEGORY_FORMULA",
    "CATEGORY_DATA_STRUCTURE",
    "CATEGORY_TECHNIQUE",
    "ALL_CATEGORIES",
    # Problem type constants
    "PROBLEM_CODE_COMPLETION",
    "PROBLEM_BUG_FIXING",
    "PROBLEM_OUTPUT_PREDICTION",
    "PROBLEM_CONCEPT_QUESTION",
    "PROBLEM_CODE_WRITING",
    "ALL_PROBLEM_TYPES",
    "DIFFICULTY_EASY",
    "DIFFICULTY_MEDIUM",
    "DIFFICULTY_HARD",
    "ALL_DIFFICULTIES",
    # Error type constants
    "ERROR_SYNTAX",
    "ERROR_NAME",
    "ERROR_TYPE",
    "ERROR_VALUE",
    "ERROR_INDEX",
    "ERROR_KEY",
    "ERROR_ATTRIBUTE",
    "ERROR_IMPORT",
    "ERROR_RUNTIME",
    "ERROR_LOGIC",
    "ERROR_UNKNOWN",
    # Perspective constants
    "PERSPECTIVE_MATHEMATICAL",
    "PERSPECTIVE_CODE",
    "PERSPECTIVE_PRACTICAL",
    "PERSPECTIVE_VISUAL",
    "PERSPECTIVE_RESEARCH",
    "ALL_PERSPECTIVES",
    # Factory
    "create_study_hub",
]
