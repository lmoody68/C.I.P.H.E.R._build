"""
C.I.P.H.E.R. v3.0 - Jupyter Notebook Study Hub Analysis Engine
Module: notebook_parser.py

Parses .ipynb Jupyter notebook files (JSON format) into structured
ParsedNotebook objects. Supports both nbformat v3 and v4.
"""

import json
import re
from dataclasses import dataclass, field
from typing import Any, Optional


@dataclass
class Cell:
    """Represents a single cell within a Jupyter notebook."""
    cell_type: str  # "code", "markdown", or "raw"
    source: str
    outputs: list[dict[str, Any]] = field(default_factory=list)
    execution_count: Optional[int] = None
    cell_index: int = 0
    metadata: dict[str, Any] = field(default_factory=dict)

    @property
    def is_code(self) -> bool:
        return self.cell_type == "code"

    @property
    def is_markdown(self) -> bool:
        return self.cell_type == "markdown"

    @property
    def is_empty(self) -> bool:
        return not self.source.strip()

    @property
    def line_count(self) -> int:
        return len(self.source.splitlines()) if self.source.strip() else 0

    def has_error_output(self) -> bool:
        """Check if any output is an error."""
        for output in self.outputs:
            if output.get("output_type") in ("error", "pyerr"):
                return True
        return False

    def get_text_output(self) -> str:
        """Extract plain text from all outputs."""
        text_parts = []
        for output in self.outputs:
            output_type = output.get("output_type", "")
            if output_type in ("stream",):
                text = output.get("text", "")
                if isinstance(text, list):
                    text = "".join(text)
                text_parts.append(text)
            elif output_type in ("execute_result", "display_data", "pyout"):
                data = output.get("data", {})
                if "text/plain" in data:
                    plain = data["text/plain"]
                    if isinstance(plain, list):
                        plain = "".join(plain)
                    text_parts.append(plain)
            elif output_type in ("error", "pyerr"):
                traceback = output.get("traceback", [])
                text_parts.append("\n".join(traceback))
        return "\n".join(text_parts)

    def get_error_info(self) -> Optional[dict[str, str]]:
        """Extract error information from outputs if present."""
        for output in self.outputs:
            if output.get("output_type") in ("error", "pyerr"):
                return {
                    "ename": output.get("ename", "Unknown"),
                    "evalue": output.get("evalue", ""),
                    "traceback": "\n".join(output.get("traceback", [])),
                }
        return None


@dataclass
class ParsedNotebook:
    """Structured representation of a parsed Jupyter notebook."""
    title: str
    cells: list[Cell]
    metadata: dict[str, Any]
    kernel_info: dict[str, str]
    language: str
    total_cells: int
    code_cells_count: int
    markdown_cells_count: int
    raw_cells_count: int = 0
    nbformat_version: int = 4

    def get_code_cells(self) -> list[Cell]:
        """Return only code cells."""
        return [c for c in self.cells if c.is_code]

    def get_markdown_cells(self) -> list[Cell]:
        """Return only markdown cells."""
        return [c for c in self.cells if c.is_markdown]

    def get_cell_by_index(self, index: int) -> Optional[Cell]:
        """Retrieve a cell by its index."""
        for cell in self.cells:
            if cell.cell_index == index:
                return cell
        return None

    def get_cells_with_errors(self) -> list[Cell]:
        """Return cells that produced error outputs."""
        return [c for c in self.cells if c.has_error_output()]

    def get_all_source_code(self) -> str:
        """Concatenate all code cell sources."""
        return "\n\n".join(c.source for c in self.get_code_cells() if c.source.strip())

    def get_execution_order(self) -> list[int]:
        """Return cell indices in execution order based on execution_count."""
        executed = [
            c for c in self.get_code_cells()
            if c.execution_count is not None
        ]
        executed.sort(key=lambda c: c.execution_count)
        return [c.cell_index for c in executed]


class NotebookParser:
    """
    Parses .ipynb Jupyter notebook JSON into a structured ParsedNotebook.

    Handles both nbformat v3 (worksheets-based) and v4 (flat cells list)
    formats transparently.
    """

    # Pattern to extract a title from the first markdown cell
    _TITLE_PATTERN = re.compile(r"^#\s+(.+)", re.MULTILINE)

    def parse(self, notebook_json: dict) -> ParsedNotebook:
        """
        Parse a notebook JSON dictionary into a ParsedNotebook.

        Args:
            notebook_json: The full JSON dictionary loaded from an .ipynb file.

        Returns:
            A fully populated ParsedNotebook dataclass.
        """
        nbformat_version = notebook_json.get("nbformat", 4)
        metadata = notebook_json.get("metadata", {})
        kernel_info = self._extract_kernel_info(metadata)
        language = self._extract_language(metadata, kernel_info)

        raw_cells = self._extract_raw_cells(notebook_json, nbformat_version)
        parsed_cells = [
            self._parse_cell(raw_cell, index, nbformat_version)
            for index, raw_cell in enumerate(raw_cells)
        ]

        title = self._extract_title(parsed_cells, metadata)
        code_count = sum(1 for c in parsed_cells if c.is_code)
        markdown_count = sum(1 for c in parsed_cells if c.is_markdown)
        raw_count = sum(1 for c in parsed_cells if c.cell_type == "raw")

        return ParsedNotebook(
            title=title,
            cells=parsed_cells,
            metadata=metadata,
            kernel_info=kernel_info,
            language=language,
            total_cells=len(parsed_cells),
            code_cells_count=code_count,
            markdown_cells_count=markdown_count,
            raw_cells_count=raw_count,
            nbformat_version=nbformat_version,
        )

    def parse_from_string(self, notebook_string: str) -> ParsedNotebook:
        """
        Parse a notebook from its raw JSON string.

        Args:
            notebook_string: The raw JSON string of the .ipynb file.

        Returns:
            A fully populated ParsedNotebook dataclass.
        """
        notebook_json = json.loads(notebook_string)
        return self.parse(notebook_json)

    def parse_from_file(self, file_path: str) -> ParsedNotebook:
        """
        Parse a notebook directly from a file path.

        Args:
            file_path: Path to the .ipynb file on disk.

        Returns:
            A fully populated ParsedNotebook dataclass.
        """
        with open(file_path, "r", encoding="utf-8") as f:
            notebook_json = json.load(f)
        return self.parse(notebook_json)

    # ------------------------------------------------------------------
    # Internal helpers
    # ------------------------------------------------------------------

    def _extract_raw_cells(self, notebook_json: dict, nbformat_version: int) -> list[dict]:
        """
        Extract the raw cell list from the notebook JSON, handling both
        nbformat v3 (worksheets) and v4 (top-level cells).
        """
        if nbformat_version >= 4:
            return notebook_json.get("cells", [])

        # nbformat v3: cells are nested inside worksheets
        worksheets = notebook_json.get("worksheets", [])
        cells = []
        for worksheet in worksheets:
            cells.extend(worksheet.get("cells", []))
        return cells

    def _parse_cell(self, raw_cell: dict, index: int, nbformat_version: int) -> Cell:
        """Parse a single raw cell dict into a Cell dataclass."""
        cell_type = raw_cell.get("cell_type", "code")

        # In nbformat v3, code cells are called "code" but the source
        # field is named "input" instead of "source".
        if nbformat_version < 4:
            source = raw_cell.get("input", raw_cell.get("source", ""))
        else:
            source = raw_cell.get("source", "")

        # Source can be a list of lines or a single string
        if isinstance(source, list):
            source = "".join(source)

        # Outputs
        outputs = self._parse_outputs(raw_cell.get("outputs", []), nbformat_version)

        # Execution count (called prompt_number in v3)
        if nbformat_version < 4:
            execution_count = raw_cell.get("prompt_number", None)
        else:
            execution_count = raw_cell.get("execution_count", None)

        cell_metadata = raw_cell.get("metadata", {})

        return Cell(
            cell_type=cell_type,
            source=source,
            outputs=outputs,
            execution_count=execution_count,
            cell_index=index,
            metadata=cell_metadata,
        )

    def _parse_outputs(self, raw_outputs: list, nbformat_version: int) -> list[dict]:
        """
        Normalize output dicts across nbformat versions.

        In v3, output types use names like 'pyout', 'pyerr', 'stream'.
        In v4, they use 'execute_result', 'error', 'stream', 'display_data'.
        We store them as-is but ensure the text fields are strings.
        """
        normalized = []
        for output in raw_outputs:
            out = dict(output)

            # Normalize text fields that may be lists into strings
            if "text" in out and isinstance(out["text"], list):
                out["text"] = "".join(out["text"])

            # Normalize v3 output type names for easier downstream handling
            if nbformat_version < 4:
                type_map = {
                    "pyout": "execute_result",
                    "pyerr": "error",
                }
                original_type = out.get("output_type", "")
                out["output_type"] = type_map.get(original_type, original_type)

                # v3 pyout stores text directly; map to data dict for consistency
                if original_type == "pyout" and "text" in out and "data" not in out:
                    text_val = out["text"]
                    if isinstance(text_val, list):
                        text_val = "".join(text_val)
                    out["data"] = {"text/plain": text_val}

            normalized.append(out)
        return normalized

    def _extract_kernel_info(self, metadata: dict) -> dict[str, str]:
        """Extract kernel information from notebook metadata."""
        kernelspec = metadata.get("kernelspec", {})
        return {
            "name": kernelspec.get("name", "unknown"),
            "display_name": kernelspec.get("display_name", "Unknown Kernel"),
            "language": kernelspec.get("language", ""),
        }

    def _extract_language(self, metadata: dict, kernel_info: dict[str, str]) -> str:
        """Determine the notebook's programming language."""
        # Try kernel language first
        lang = kernel_info.get("language", "")
        if lang:
            return lang.lower()

        # Try language_info in metadata
        language_info = metadata.get("language_info", {})
        lang = language_info.get("name", "")
        if lang:
            return lang.lower()

        # Fallback: infer from kernel name
        kernel_name = kernel_info.get("name", "").lower()
        if "python" in kernel_name:
            return "python"
        if "julia" in kernel_name:
            return "julia"
        if "r" in kernel_name:
            return "r"

        return "python"  # Default assumption

    def _extract_title(self, cells: list[Cell], metadata: dict) -> str:
        """
        Extract the notebook title. Priority:
        1. First H1 heading in a markdown cell
        2. Metadata title field
        3. Generic fallback
        """
        for cell in cells:
            if cell.is_markdown and cell.source.strip():
                match = self._TITLE_PATTERN.search(cell.source)
                if match:
                    return match.group(1).strip()

        # Fallback to metadata
        title = metadata.get("title", "")
        if title:
            return title

        return "Untitled Notebook"
