"""
C.I.P.H.E.R. v3.0 - Jupyter Notebook Study Hub Analysis Engine
Module: concept_extractor.py

Extracts concepts, topics, and structural elements from parsed notebooks.
Identifies imports, functions, classes, algorithms, formulas, data structures,
and techniques used across all cells.
"""

import re
from dataclasses import dataclass, field
from typing import Optional
from collections import Counter

from server.integrations.notebook.notebook_parser import ParsedNotebook, Cell


# ---------------------------------------------------------------------------
# Category enum-style constants
# ---------------------------------------------------------------------------

CATEGORY_LIBRARY = "library"
CATEGORY_FUNCTION = "function"
CATEGORY_CLASS = "class"
CATEGORY_ALGORITHM = "algorithm"
CATEGORY_FORMULA = "formula"
CATEGORY_DATA_STRUCTURE = "data_structure"
CATEGORY_TECHNIQUE = "technique"

ALL_CATEGORIES = (
    CATEGORY_LIBRARY,
    CATEGORY_FUNCTION,
    CATEGORY_CLASS,
    CATEGORY_ALGORITHM,
    CATEGORY_FORMULA,
    CATEGORY_DATA_STRUCTURE,
    CATEGORY_TECHNIQUE,
)


@dataclass
class Concept:
    """A single concept identified within a notebook."""
    name: str
    category: str  # One of ALL_CATEGORIES
    description: str
    cell_indices: list[int] = field(default_factory=list)
    importance_score: float = 0.0  # 0.0 to 1.0
    related_concepts: list[str] = field(default_factory=list)

    def __hash__(self):
        return hash((self.name, self.category))

    def __eq__(self, other):
        if not isinstance(other, Concept):
            return NotImplemented
        return self.name == other.name and self.category == other.category


# ---------------------------------------------------------------------------
# Well-known library descriptions and relationships
# ---------------------------------------------------------------------------

_LIBRARY_DESCRIPTIONS: dict[str, str] = {
    "numpy": "Numerical computing library for array operations and linear algebra",
    "np": "NumPy alias - numerical computing library",
    "pandas": "Data manipulation and analysis library with DataFrame structures",
    "pd": "Pandas alias - data manipulation library",
    "matplotlib": "Comprehensive 2D/3D plotting library",
    "plt": "Matplotlib.pyplot alias - plotting interface",
    "seaborn": "Statistical data visualization built on matplotlib",
    "sns": "Seaborn alias - statistical visualization",
    "sklearn": "Scikit-learn - machine learning algorithms and tools",
    "scipy": "Scientific computing: optimization, integration, interpolation",
    "tensorflow": "Deep learning framework by Google",
    "tf": "TensorFlow alias",
    "torch": "PyTorch deep learning framework by Meta",
    "keras": "High-level neural network API",
    "cv2": "OpenCV - computer vision and image processing",
    "nltk": "Natural Language Toolkit for text processing",
    "spacy": "Industrial-strength NLP library",
    "requests": "HTTP library for making web requests",
    "flask": "Lightweight web application framework",
    "django": "Full-featured web framework",
    "sqlalchemy": "SQL toolkit and ORM",
    "sympy": "Symbolic mathematics library",
    "statsmodels": "Statistical models and hypothesis testing",
    "xgboost": "Gradient boosting framework",
    "lightgbm": "Light Gradient Boosting Machine",
    "plotly": "Interactive graphing library",
    "bokeh": "Interactive visualization library for browsers",
    "pillow": "Python Imaging Library fork",
    "pil": "Python Imaging Library",
    "networkx": "Network/graph analysis library",
    "os": "Operating system interface utilities",
    "sys": "System-specific parameters and functions",
    "re": "Regular expression operations",
    "json": "JSON encoder and decoder",
    "math": "Mathematical functions",
    "random": "Random number generation",
    "collections": "Specialized container datatypes",
    "itertools": "Iterator building blocks",
    "functools": "Higher-order functions and operations on callables",
    "datetime": "Date and time handling",
    "pathlib": "Object-oriented filesystem paths",
    "typing": "Type hints support",
    "dataclasses": "Data class decorator and functions",
    "asyncio": "Asynchronous I/O framework",
    "logging": "Logging facility",
    "unittest": "Unit testing framework",
    "pytest": "Testing framework",
}

_ALGORITHM_KEYWORDS: dict[str, str] = {
    "sort": "Sorting algorithm",
    "search": "Search algorithm",
    "binary_search": "Binary search - O(log n) divide-and-conquer search",
    "bfs": "Breadth-First Search graph traversal",
    "dfs": "Depth-First Search graph traversal",
    "dijkstra": "Dijkstra's shortest path algorithm",
    "dynamic_programming": "Dynamic programming optimization technique",
    "backtracking": "Backtracking algorithmic paradigm",
    "gradient_descent": "Gradient descent optimization algorithm",
    "kmeans": "K-Means clustering algorithm",
    "knn": "K-Nearest Neighbors classification algorithm",
    "linear_regression": "Linear regression modeling",
    "logistic_regression": "Logistic regression classification",
    "decision_tree": "Decision tree learning algorithm",
    "random_forest": "Random forest ensemble method",
    "neural_network": "Artificial neural network",
    "svm": "Support Vector Machine classifier",
    "pca": "Principal Component Analysis dimensionality reduction",
    "recursion": "Recursive algorithm pattern",
    "memoization": "Memoization caching optimization",
}

_DATA_STRUCTURE_KEYWORDS: dict[str, str] = {
    "list": "Ordered mutable sequence",
    "dict": "Hash map / dictionary key-value store",
    "set": "Unordered collection of unique elements",
    "tuple": "Ordered immutable sequence",
    "deque": "Double-ended queue",
    "heap": "Heap / priority queue data structure",
    "heapq": "Heap queue algorithm",
    "stack": "Last-In-First-Out (LIFO) data structure",
    "queue": "First-In-First-Out (FIFO) data structure",
    "tree": "Hierarchical tree data structure",
    "graph": "Graph data structure with nodes and edges",
    "linked_list": "Linked list sequential access structure",
    "array": "Contiguous memory array",
    "dataframe": "Pandas DataFrame tabular data structure",
    "series": "Pandas Series one-dimensional labeled array",
    "tensor": "Multi-dimensional array for deep learning",
    "matrix": "Two-dimensional numerical array",
    "ndarray": "NumPy N-dimensional array",
}

# ---------------------------------------------------------------------------
# Regex patterns for extraction
# ---------------------------------------------------------------------------

# import numpy as np | import pandas | from sklearn.model_selection import ...
_IMPORT_PATTERN = re.compile(
    r"^\s*(?:from\s+([\w.]+)\s+)?import\s+([\w.*]+)(?:\s+as\s+(\w+))?",
    re.MULTILINE,
)

# def function_name(...)
_FUNCTION_PATTERN = re.compile(
    r"^\s*(?:async\s+)?def\s+(\w+)\s*\(([^)]*)\)",
    re.MULTILINE,
)

# class ClassName(...)
_CLASS_PATTERN = re.compile(
    r"^\s*class\s+(\w+)\s*(?:\(([^)]*)\))?:",
    re.MULTILINE,
)

# LaTeX-style formulas in markdown: $...$  or  $$...$$
_LATEX_INLINE_PATTERN = re.compile(r"\$([^$]+)\$")
_LATEX_BLOCK_PATTERN = re.compile(r"\$\$([\s\S]+?)\$\$")

# Python math expressions with operators like **, /, sqrt, log, sum
_MATH_EXPRESSION_PATTERN = re.compile(
    r"(?:math\.\w+|np\.\w+|scipy\.\w+|sympy\.\w+)\s*\(", re.IGNORECASE
)


class ConceptExtractor:
    """
    Extracts concepts and topics from a ParsedNotebook.

    Scans code and markdown cells to identify libraries, functions, classes,
    algorithms, formulas, data structures, and techniques.
    """

    def extract(self, parsed_notebook: ParsedNotebook) -> list[Concept]:
        """
        Extract all identifiable concepts from the notebook.

        Args:
            parsed_notebook: A ParsedNotebook produced by NotebookParser.

        Returns:
            A list of Concept dataclass instances, sorted by importance_score
            descending.
        """
        concepts: dict[tuple[str, str], Concept] = {}

        for cell in parsed_notebook.cells:
            if cell.is_code:
                self._extract_from_code_cell(cell, concepts)
            elif cell.is_markdown:
                self._extract_from_markdown_cell(cell, concepts)

        concept_list = list(concepts.values())

        # Compute importance scores
        self._compute_importance_scores(concept_list, parsed_notebook)

        # Build related-concept links
        self._build_relationships(concept_list)

        # Sort by importance descending
        concept_list.sort(key=lambda c: c.importance_score, reverse=True)

        return concept_list

    # ------------------------------------------------------------------
    # Code cell extraction
    # ------------------------------------------------------------------

    def _extract_from_code_cell(
        self, cell: Cell, concepts: dict[tuple[str, str], Concept]
    ) -> None:
        """Extract concepts from a single code cell."""
        source = cell.source
        self._extract_imports(source, cell.cell_index, concepts)
        self._extract_functions(source, cell.cell_index, concepts)
        self._extract_classes(source, cell.cell_index, concepts)
        self._extract_algorithms(source, cell.cell_index, concepts)
        self._extract_data_structures(source, cell.cell_index, concepts)
        self._extract_techniques_from_code(source, cell.cell_index, concepts)

    def _extract_imports(
        self, source: str, cell_index: int, concepts: dict[tuple[str, str], Concept]
    ) -> None:
        """Identify import statements and register library concepts."""
        for match in _IMPORT_PATTERN.finditer(source):
            from_module = match.group(1)
            imported = match.group(2)
            alias = match.group(3)

            # Determine the library name
            if from_module:
                lib_name = from_module.split(".")[0]
            else:
                lib_name = imported.split(".")[0]

            display_name = alias if alias else lib_name
            key = (lib_name, CATEGORY_LIBRARY)

            if key not in concepts:
                description = _LIBRARY_DESCRIPTIONS.get(
                    lib_name,
                    _LIBRARY_DESCRIPTIONS.get(
                        display_name,
                        f"Imported library: {lib_name}",
                    ),
                )
                concepts[key] = Concept(
                    name=lib_name,
                    category=CATEGORY_LIBRARY,
                    description=description,
                    cell_indices=[cell_index],
                )
            else:
                if cell_index not in concepts[key].cell_indices:
                    concepts[key].cell_indices.append(cell_index)

    def _extract_functions(
        self, source: str, cell_index: int, concepts: dict[tuple[str, str], Concept]
    ) -> None:
        """Identify function definitions."""
        for match in _FUNCTION_PATTERN.finditer(source):
            func_name = match.group(1)
            params = match.group(2).strip()

            # Skip dunder/private helpers unless they are significant
            if func_name.startswith("__") and func_name.endswith("__"):
                if func_name not in ("__init__", "__call__", "__iter__", "__next__"):
                    continue

            key = (func_name, CATEGORY_FUNCTION)
            param_desc = f"({params})" if params else "()"

            if key not in concepts:
                concepts[key] = Concept(
                    name=func_name,
                    category=CATEGORY_FUNCTION,
                    description=f"Function definition: {func_name}{param_desc}",
                    cell_indices=[cell_index],
                )
            else:
                if cell_index not in concepts[key].cell_indices:
                    concepts[key].cell_indices.append(cell_index)

    def _extract_classes(
        self, source: str, cell_index: int, concepts: dict[tuple[str, str], Concept]
    ) -> None:
        """Identify class definitions."""
        for match in _CLASS_PATTERN.finditer(source):
            class_name = match.group(1)
            bases = match.group(2)
            base_desc = f" inheriting from {bases}" if bases else ""

            key = (class_name, CATEGORY_CLASS)

            if key not in concepts:
                concepts[key] = Concept(
                    name=class_name,
                    category=CATEGORY_CLASS,
                    description=f"Class definition: {class_name}{base_desc}",
                    cell_indices=[cell_index],
                )
            else:
                if cell_index not in concepts[key].cell_indices:
                    concepts[key].cell_indices.append(cell_index)

    def _extract_algorithms(
        self, source: str, cell_index: int, concepts: dict[tuple[str, str], Concept]
    ) -> None:
        """Detect algorithmic patterns in code."""
        source_lower = source.lower()
        for keyword, description in _ALGORITHM_KEYWORDS.items():
            # Check as identifier boundary (not substring of larger word)
            pattern = re.compile(r"\b" + re.escape(keyword) + r"\b", re.IGNORECASE)
            if pattern.search(source_lower):
                key = (keyword, CATEGORY_ALGORITHM)
                if key not in concepts:
                    concepts[key] = Concept(
                        name=keyword,
                        category=CATEGORY_ALGORITHM,
                        description=description,
                        cell_indices=[cell_index],
                    )
                else:
                    if cell_index not in concepts[key].cell_indices:
                        concepts[key].cell_indices.append(cell_index)

    def _extract_data_structures(
        self, source: str, cell_index: int, concepts: dict[tuple[str, str], Concept]
    ) -> None:
        """Detect data structure usage in code."""
        source_lower = source.lower()
        for keyword, description in _DATA_STRUCTURE_KEYWORDS.items():
            pattern = re.compile(r"\b" + re.escape(keyword) + r"\b", re.IGNORECASE)
            if pattern.search(source_lower):
                key = (keyword, CATEGORY_DATA_STRUCTURE)
                if key not in concepts:
                    concepts[key] = Concept(
                        name=keyword,
                        category=CATEGORY_DATA_STRUCTURE,
                        description=description,
                        cell_indices=[cell_index],
                    )
                else:
                    if cell_index not in concepts[key].cell_indices:
                        concepts[key].cell_indices.append(cell_index)

    def _extract_techniques_from_code(
        self, source: str, cell_index: int, concepts: dict[tuple[str, str], Concept]
    ) -> None:
        """Detect coding techniques like list comprehensions, decorators, etc."""
        technique_patterns = {
            "list_comprehension": (
                r"\[.+\bfor\b.+\bin\b.+\]",
                "List comprehension - concise list construction",
            ),
            "dict_comprehension": (
                r"\{.+:.+\bfor\b.+\bin\b.+\}",
                "Dictionary comprehension - concise dict construction",
            ),
            "generator_expression": (
                r"\(.+\bfor\b.+\bin\b.+\)",
                "Generator expression - lazy evaluation pattern",
            ),
            "decorator": (
                r"^\s*@\w+",
                "Decorator pattern - function/class modification",
            ),
            "context_manager": (
                r"\bwith\b\s+.+\bas\b",
                "Context manager - resource management pattern",
            ),
            "lambda": (
                r"\blambda\b\s+",
                "Lambda function - anonymous inline function",
            ),
            "exception_handling": (
                r"\btry\b\s*:",
                "Exception handling - try/except error management",
            ),
            "f_string": (
                r'f["\']',
                "F-string - formatted string literal",
            ),
            "unpacking": (
                r"\*\w+|\*\*\w+",
                "Unpacking operator - argument/iterable expansion",
            ),
            "walrus_operator": (
                r":=",
                "Walrus operator - assignment expression (Python 3.8+)",
            ),
            "type_hints": (
                r":\s*(?:int|str|float|bool|list|dict|Optional|Union|Any)\b",
                "Type hints - static type annotations",
            ),
        }

        for technique_name, (pattern, description) in technique_patterns.items():
            if re.search(pattern, source, re.MULTILINE):
                key = (technique_name, CATEGORY_TECHNIQUE)
                if key not in concepts:
                    concepts[key] = Concept(
                        name=technique_name,
                        category=CATEGORY_TECHNIQUE,
                        description=description,
                        cell_indices=[cell_index],
                    )
                else:
                    if cell_index not in concepts[key].cell_indices:
                        concepts[key].cell_indices.append(cell_index)

    # ------------------------------------------------------------------
    # Markdown cell extraction
    # ------------------------------------------------------------------

    def _extract_from_markdown_cell(
        self, cell: Cell, concepts: dict[tuple[str, str], Concept]
    ) -> None:
        """Extract formulas and referenced concepts from markdown."""
        source = cell.source
        self._extract_formulas(source, cell.cell_index, concepts)
        self._extract_algorithms_from_text(source, cell.cell_index, concepts)

    def _extract_formulas(
        self, source: str, cell_index: int, concepts: dict[tuple[str, str], Concept]
    ) -> None:
        """Extract LaTeX formulas from markdown cells."""
        # Block formulas ($$...$$) first
        for match in _LATEX_BLOCK_PATTERN.finditer(source):
            formula = match.group(1).strip()
            formula_name = self._derive_formula_name(formula)
            key = (formula_name, CATEGORY_FORMULA)
            if key not in concepts:
                concepts[key] = Concept(
                    name=formula_name,
                    category=CATEGORY_FORMULA,
                    description=f"Mathematical formula: {formula[:120]}",
                    cell_indices=[cell_index],
                )
            else:
                if cell_index not in concepts[key].cell_indices:
                    concepts[key].cell_indices.append(cell_index)

        # Inline formulas ($...$) — skip those already captured as blocks
        cleaned = _LATEX_BLOCK_PATTERN.sub("", source)
        for match in _LATEX_INLINE_PATTERN.finditer(cleaned):
            formula = match.group(1).strip()
            if len(formula) < 3:
                continue  # Skip trivial single-variable references
            formula_name = self._derive_formula_name(formula)
            key = (formula_name, CATEGORY_FORMULA)
            if key not in concepts:
                concepts[key] = Concept(
                    name=formula_name,
                    category=CATEGORY_FORMULA,
                    description=f"Mathematical expression: {formula[:120]}",
                    cell_indices=[cell_index],
                )
            else:
                if cell_index not in concepts[key].cell_indices:
                    concepts[key].cell_indices.append(cell_index)

    def _extract_algorithms_from_text(
        self, source: str, cell_index: int, concepts: dict[tuple[str, str], Concept]
    ) -> None:
        """Detect algorithm mentions in markdown explanations."""
        source_lower = source.lower()
        for keyword, description in _ALGORITHM_KEYWORDS.items():
            pattern = re.compile(r"\b" + re.escape(keyword.replace("_", " ")) + r"\b", re.IGNORECASE)
            if pattern.search(source_lower):
                key = (keyword, CATEGORY_ALGORITHM)
                if key not in concepts:
                    concepts[key] = Concept(
                        name=keyword,
                        category=CATEGORY_ALGORITHM,
                        description=description,
                        cell_indices=[cell_index],
                    )
                else:
                    if cell_index not in concepts[key].cell_indices:
                        concepts[key].cell_indices.append(cell_index)

    # ------------------------------------------------------------------
    # Scoring and relationship building
    # ------------------------------------------------------------------

    def _compute_importance_scores(
        self, concepts: list[Concept], notebook: ParsedNotebook
    ) -> None:
        """
        Assign importance scores based on:
        - Number of cells the concept appears in (frequency)
        - Category weight (classes/algorithms > techniques)
        - Position in notebook (earlier = possibly more foundational)
        """
        category_weights = {
            CATEGORY_LIBRARY: 0.6,
            CATEGORY_FUNCTION: 0.7,
            CATEGORY_CLASS: 0.85,
            CATEGORY_ALGORITHM: 0.9,
            CATEGORY_FORMULA: 0.8,
            CATEGORY_DATA_STRUCTURE: 0.65,
            CATEGORY_TECHNIQUE: 0.5,
        }

        max_cells = max((len(c.cell_indices) for c in concepts), default=1)

        for concept in concepts:
            frequency_score = len(concept.cell_indices) / max(max_cells, 1)
            category_weight = category_weights.get(concept.category, 0.5)

            # Position bonus: concepts appearing early get a small boost
            if concept.cell_indices:
                earliest = min(concept.cell_indices)
                position_bonus = max(0.0, 0.1 * (1.0 - earliest / max(notebook.total_cells, 1)))
            else:
                position_bonus = 0.0

            raw_score = (0.4 * frequency_score) + (0.5 * category_weight) + (0.1 * position_bonus)
            concept.importance_score = round(min(1.0, raw_score), 3)

    def _build_relationships(self, concepts: list[Concept]) -> None:
        """
        Build related_concepts links between concepts that co-occur
        in the same cells.
        """
        # Build cell_index -> concept names mapping
        cell_to_concepts: dict[int, list[str]] = {}
        for concept in concepts:
            for idx in concept.cell_indices:
                cell_to_concepts.setdefault(idx, []).append(concept.name)

        for concept in concepts:
            related: Counter = Counter()
            for idx in concept.cell_indices:
                for other_name in cell_to_concepts.get(idx, []):
                    if other_name != concept.name:
                        related[other_name] += 1

            # Keep top related concepts
            concept.related_concepts = [
                name for name, _ in related.most_common(10)
            ]

    # ------------------------------------------------------------------
    # Helpers
    # ------------------------------------------------------------------

    @staticmethod
    def _derive_formula_name(formula: str) -> str:
        """Create a short name for a formula from its LaTeX content."""
        # Try to find a recognizable pattern
        known_patterns = {
            r"\\sum": "summation",
            r"\\int": "integral",
            r"\\frac": "fraction",
            r"\\sqrt": "square_root",
            r"\\lim": "limit",
            r"\\prod": "product",
            r"\\partial": "partial_derivative",
            r"\\nabla": "gradient",
            r"\\log": "logarithm",
            r"\\exp": "exponential",
            r"\\sigma": "sigma",
            r"\\mu": "mean",
            r"\\theta": "theta",
            r"\\alpha": "alpha",
            r"\\beta": "beta",
            r"E\[": "expected_value",
            r"P\(": "probability",
            r"\\hat": "estimator",
            r"\\vec": "vector",
            r"\\matrix": "matrix_operation",
            r"\\det": "determinant",
        }

        for pattern, name in known_patterns.items():
            if re.search(re.escape(pattern) if not pattern.startswith("\\") else pattern, formula):
                return f"formula_{name}"

        # Fallback: use first 30 chars cleaned up
        clean = re.sub(r"[\\{}\s]", "_", formula[:30]).strip("_")
        clean = re.sub(r"_+", "_", clean)
        return f"formula_{clean}" if clean else "formula_unknown"
