"""
C.I.P.H.E.R. v3.0 - Response Synthesizer
Synthesizes a final, user-facing response from consensus results and
individual provider responses. Handles formatting, citations, and
presentation of agreement/disagreement.
"""

import logging
import re
from dataclasses import dataclass, field
from typing import Any, Optional

from server.integrations.llm_providers.base_provider import ProviderResponse
from server.orchestration.consensus_builder import ConsensusResult

logger = logging.getLogger("cipher.orchestration.response_synthesizer")


# ---------------------------------------------------------------------------
# Data classes
# ---------------------------------------------------------------------------

@dataclass
class SourceCitation:
    """A source reference from a provider response."""
    provider: str
    model: str
    excerpt: str
    relevance: float = 1.0

    def to_dict(self) -> dict[str, Any]:
        return {
            "provider": self.provider,
            "model": self.model,
            "excerpt": self.excerpt[:200],
            "relevance": round(self.relevance, 2),
        }


@dataclass
class SynthesizedResponse:
    """The final synthesized response ready for display."""
    text: str
    formatted_text: str
    agreement_summary: str
    sources: list[SourceCitation]
    sections: list[dict[str, str]]
    has_code_blocks: bool
    has_disagreements: bool
    provider_count: int
    topic: str

    def to_dict(self) -> dict[str, Any]:
        return {
            "text": self.text,
            "formatted_text": self.formatted_text,
            "agreement_summary": self.agreement_summary,
            "sources": [s.to_dict() for s in self.sources],
            "sections": self.sections,
            "has_code_blocks": self.has_code_blocks,
            "has_disagreements": self.has_disagreements,
            "provider_count": self.provider_count,
            "topic": self.topic,
        }


class ResponseSynthesizer:
    """
    Synthesizes a polished, user-facing response from consensus results
    and individual provider responses.

    Features:
    - Merges best parts of agreeing responses
    - Notes areas of disagreement
    - Adds source citations
    - Formats for display with sections, highlights, and code blocks
    """

    def __init__(self, include_sources: bool = True, max_sections: int = 6):
        self.include_sources = include_sources
        self.max_sections = max_sections

    # ------------------------------------------------------------------
    # Main synthesis entry point
    # ------------------------------------------------------------------

    def synthesize(
        self,
        consensus: ConsensusResult,
        individual_responses: list[ProviderResponse],
        topic: str = "general",
    ) -> SynthesizedResponse:
        """
        Synthesize a final response from consensus and individual responses.

        Args:
            consensus:            ConsensusResult from ConsensusBuilder.
            individual_responses: All individual ProviderResponse objects.
            topic:                The classified topic category.

        Returns:
            SynthesizedResponse ready for display.
        """
        # Step 1: Build source citations
        sources = self._build_citations(individual_responses)

        # Step 2: Extract code blocks from responses
        code_blocks = self._extract_code_blocks(individual_responses)
        has_code = len(code_blocks) > 0

        # Step 3: Build sections
        sections = self._build_sections(consensus, individual_responses, topic, code_blocks)

        # Step 4: Build agreement summary
        agreement_summary = self._build_agreement_summary(consensus)

        # Step 5: Check for disagreements
        has_disagreements = len(consensus.dissenting_views) > 0

        # Step 6: Compose plain text
        plain_text = self._compose_plain_text(consensus, sections, agreement_summary)

        # Step 7: Compose formatted text (Markdown)
        formatted_text = self._compose_formatted_text(
            consensus, sections, agreement_summary, sources, topic
        )

        result = SynthesizedResponse(
            text=plain_text,
            formatted_text=formatted_text,
            agreement_summary=agreement_summary,
            sources=sources,
            sections=sections,
            has_code_blocks=has_code,
            has_disagreements=has_disagreements,
            provider_count=len(individual_responses),
            topic=topic,
        )

        logger.info(
            "Response synthesized: topic=%s  sections=%d  sources=%d  disagreements=%s",
            topic,
            len(sections),
            len(sources),
            has_disagreements,
        )

        return result

    # ------------------------------------------------------------------
    # Citation building
    # ------------------------------------------------------------------

    def _build_citations(
        self,
        responses: list[ProviderResponse],
    ) -> list[SourceCitation]:
        """Build source citations from individual responses."""
        if not self.include_sources:
            return []

        citations: list[SourceCitation] = []
        for resp in responses:
            provider = resp.metadata.get("provider", resp.model)
            # Extract a representative excerpt (first meaningful sentence)
            excerpt = self._extract_excerpt(resp.text)
            citations.append(
                SourceCitation(
                    provider=provider,
                    model=resp.model,
                    excerpt=excerpt,
                    relevance=resp.confidence if resp.confidence > 0 else 0.7,
                )
            )

        # Sort by relevance
        citations.sort(key=lambda c: c.relevance, reverse=True)
        return citations

    @staticmethod
    def _extract_excerpt(text: str, max_length: int = 200) -> str:
        """Extract a meaningful excerpt from response text."""
        # Skip any leading whitespace or formatting
        cleaned = text.strip()
        # Get first sentence
        match = re.match(r"^(.+?[.!?])\s", cleaned)
        if match:
            excerpt = match.group(1)
        else:
            excerpt = cleaned[:max_length]

        if len(excerpt) > max_length:
            excerpt = excerpt[:max_length].rsplit(" ", 1)[0] + "..."

        return excerpt

    # ------------------------------------------------------------------
    # Code block extraction
    # ------------------------------------------------------------------

    @staticmethod
    def _extract_code_blocks(responses: list[ProviderResponse]) -> list[dict[str, str]]:
        """Extract code blocks from all responses."""
        code_blocks: list[dict[str, str]] = []
        seen_code: set[str] = set()

        for resp in responses:
            provider = resp.metadata.get("provider", resp.model)
            # Match fenced code blocks: ```language\ncode\n```
            pattern = r"```(\w*)\n(.*?)```"
            matches = re.findall(pattern, resp.text, re.DOTALL)
            for lang, code in matches:
                code_stripped = code.strip()
                if code_stripped and code_stripped not in seen_code:
                    code_blocks.append({
                        "language": lang or "text",
                        "code": code_stripped,
                        "provider": provider,
                    })
                    seen_code.add(code_stripped)

        return code_blocks

    # ------------------------------------------------------------------
    # Section building
    # ------------------------------------------------------------------

    def _build_sections(
        self,
        consensus: ConsensusResult,
        responses: list[ProviderResponse],
        topic: str,
        code_blocks: list[dict[str, str]],
    ) -> list[dict[str, str]]:
        """Build structured sections for the response."""
        sections: list[dict[str, str]] = []

        # Main answer section
        sections.append({
            "title": "Answer",
            "content": consensus.consensus_text,
            "type": "main",
        })

        # Code section (if applicable)
        if code_blocks:
            code_content = ""
            for block in code_blocks[:3]:  # Limit to 3 code blocks
                lang = block["language"]
                code_content += f"```{lang}\n{block['code']}\n```\n\n"
            sections.append({
                "title": "Code",
                "content": code_content.strip(),
                "type": "code",
            })

        # Key points section (extract from responses)
        key_points = self._extract_key_points(responses)
        if key_points:
            points_text = "\n".join(f"- {point}" for point in key_points[:5])
            sections.append({
                "title": "Key Points",
                "content": points_text,
                "type": "highlights",
            })

        # Disagreements section
        if consensus.dissenting_views:
            dissent_text = ""
            for view in consensus.dissenting_views:
                dissent_text += (
                    f"**{view.provider}** (divergence: {view.divergence_score:.0%}):\n"
                    f"{view.text[:300]}...\n\n"
                )
            sections.append({
                "title": "Alternative Views",
                "content": dissent_text.strip(),
                "type": "disagreement",
            })

        # Confidence section
        confidence_text = (
            f"Agreement: {consensus.agreement_score:.0f}% across "
            f"{consensus.response_count} providers. "
            f"Confidence: {consensus.confidence:.0%}."
        )
        sections.append({
            "title": "Confidence",
            "content": confidence_text,
            "type": "meta",
        })

        return sections[: self.max_sections]

    @staticmethod
    def _extract_key_points(
        responses: list[ProviderResponse],
        max_points: int = 5,
    ) -> list[str]:
        """Extract key points that appear across multiple responses."""
        # Collect sentences from all responses
        all_sentences: list[str] = []
        for resp in responses:
            sentences = re.split(r"(?<=[.!?])\s+", resp.text)
            for s in sentences:
                cleaned = s.strip()
                if 20 < len(cleaned) < 200:  # Meaningful sentence length
                    all_sentences.append(cleaned)

        if not all_sentences:
            return []

        # Find sentences with shared keywords (indicating cross-provider agreement)
        # Score each sentence by how many other sentences share words with it
        scored: list[tuple[str, int]] = []
        for sent in all_sentences:
            words = set(re.findall(r"[a-z]{4,}", sent.lower()))
            overlap_count = 0
            for other in all_sentences:
                if other == sent:
                    continue
                other_words = set(re.findall(r"[a-z]{4,}", other.lower()))
                if len(words & other_words) >= 3:
                    overlap_count += 1
            scored.append((sent, overlap_count))

        scored.sort(key=lambda x: x[1], reverse=True)

        # Deduplicate similar points
        selected: list[str] = []
        selected_lower: list[str] = []
        for sent, _ in scored:
            sent_lower = sent.lower()
            is_dup = any(
                _overlap_ratio(sent_lower, prev) > 0.6 for prev in selected_lower
            )
            if not is_dup:
                selected.append(sent)
                selected_lower.append(sent_lower)
                if len(selected) >= max_points:
                    break

        return selected

    # ------------------------------------------------------------------
    # Agreement summary
    # ------------------------------------------------------------------

    @staticmethod
    def _build_agreement_summary(consensus: ConsensusResult) -> str:
        """Build a human-readable agreement summary."""
        score = consensus.agreement_score
        n_providers = consensus.response_count
        n_supporters = len(consensus.supporting_providers)
        n_dissenters = len(consensus.dissenting_views)

        if score >= 90:
            strength = "Strong consensus"
        elif score >= 70:
            strength = "Good agreement"
        elif score >= 50:
            strength = "Moderate agreement"
        elif score >= 30:
            strength = "Weak agreement"
        else:
            strength = "Low agreement"

        summary = (
            f"{strength} ({score:.0f}%) among {n_providers} providers. "
            f"{n_supporters} provider(s) support the consensus."
        )

        if n_dissenters > 0:
            providers = [d.provider for d in consensus.dissenting_views]
            summary += f" {n_dissenters} dissenting view(s) from: {', '.join(providers)}."

        return summary

    # ------------------------------------------------------------------
    # Text composition
    # ------------------------------------------------------------------

    @staticmethod
    def _compose_plain_text(
        consensus: ConsensusResult,
        sections: list[dict[str, str]],
        agreement_summary: str,
    ) -> str:
        """Compose a plain-text version of the synthesized response."""
        parts: list[str] = []

        for section in sections:
            if section["type"] == "meta":
                continue
            parts.append(section["content"])

        parts.append(f"\n[{agreement_summary}]")
        return "\n\n".join(parts)

    @staticmethod
    def _compose_formatted_text(
        consensus: ConsensusResult,
        sections: list[dict[str, str]],
        agreement_summary: str,
        sources: list[SourceCitation],
        topic: str,
    ) -> str:
        """Compose a Markdown-formatted version of the synthesized response."""
        lines: list[str] = []

        for section in sections:
            title = section["title"]
            content = section["content"]
            section_type = section["type"]

            if section_type == "main":
                lines.append(content)
                lines.append("")
            elif section_type == "code":
                lines.append(f"### {title}")
                lines.append(content)
                lines.append("")
            elif section_type == "highlights":
                lines.append(f"### {title}")
                lines.append(content)
                lines.append("")
            elif section_type == "disagreement":
                lines.append(f"### {title}")
                lines.append(content)
                lines.append("")
            elif section_type == "meta":
                lines.append(f"---\n*{content}*")
                lines.append("")

        # Sources
        if sources:
            lines.append("### Sources")
            for i, src in enumerate(sources, 1):
                lines.append(
                    f"{i}. **{src.provider}** ({src.model}): "
                    f"_{src.excerpt}_"
                )
            lines.append("")

        # Agreement badge
        lines.append(f"> {agreement_summary}")

        return "\n".join(lines)


# ---------------------------------------------------------------------------
# Helper
# ---------------------------------------------------------------------------

def _overlap_ratio(a: str, b: str) -> float:
    """Compute word overlap ratio between two strings."""
    words_a = set(a.split())
    words_b = set(b.split())
    if not words_a or not words_b:
        return 0.0
    intersection = words_a & words_b
    return len(intersection) / min(len(words_a), len(words_b))
