"""
C.I.P.H.E.R. v3.0 - Consensus Builder
Builds consensus from multiple LLM provider responses using semantic
similarity, agreement scoring, and provider reliability weighting.
"""

import logging
import re
from collections import Counter
from dataclasses import dataclass, field
from typing import Any, Optional

from server.integrations.llm_providers.base_provider import ProviderResponse

logger = logging.getLogger("cipher.orchestration.consensus_builder")


# ---------------------------------------------------------------------------
# Provider reliability weights (higher = more trusted for consensus)
# ---------------------------------------------------------------------------

DEFAULT_RELIABILITY_WEIGHTS: dict[str, float] = {
    "claude": 0.95,
    "gpt-4": 0.93,
    "gemini": 0.88,
    "deepseek": 0.85,
    "perplexity": 0.83,
    "groq": 0.78,
    "together": 0.75,
    "gemini-flash": 0.72,
    "wolfram": 0.98,   # Very high for math (authoritative)
    "arxiv": 0.90,     # High for research (primary sources)
}


@dataclass
class Dissent:
    """A response that significantly differs from the consensus."""
    provider: str
    model: str
    text: str
    divergence_score: float
    key_differences: list[str] = field(default_factory=list)

    def to_dict(self) -> dict[str, Any]:
        return {
            "provider": self.provider,
            "model": self.model,
            "text": self.text[:500],
            "divergence_score": round(self.divergence_score, 3),
            "key_differences": self.key_differences,
        }


@dataclass
class ConsensusResult:
    """The outcome of consensus building across provider responses."""
    consensus_text: str
    agreement_score: float  # 0-100
    supporting_providers: list[str]
    dissenting_views: list[Dissent]
    confidence: float  # 0-1
    response_count: int
    method: str = "weighted_overlap"

    def to_dict(self) -> dict[str, Any]:
        return {
            "consensus_text": self.consensus_text,
            "agreement_score": round(self.agreement_score, 1),
            "supporting_providers": self.supporting_providers,
            "dissenting_views": [d.to_dict() for d in self.dissenting_views],
            "confidence": round(self.confidence, 3),
            "response_count": self.response_count,
            "method": self.method,
        }


class ConsensusBuilder:
    """
    Builds consensus from multiple LLM provider responses.

    Uses a combination of:
    - Keyword/phrase overlap for semantic similarity
    - Structural similarity (response length, format)
    - Provider reliability weighting
    - Dissent detection for outlier responses

    Args:
        reliability_weights: Custom provider reliability scores.
        dissent_threshold:   Similarity below this value marks a response as dissenting.
        min_agreement:       Minimum agreement score to consider consensus valid.
    """

    def __init__(
        self,
        reliability_weights: Optional[dict[str, float]] = None,
        dissent_threshold: float = 0.35,
        min_agreement: float = 40.0,
    ):
        self.reliability_weights = reliability_weights or dict(DEFAULT_RELIABILITY_WEIGHTS)
        self.dissent_threshold = dissent_threshold
        self.min_agreement = min_agreement

    # ------------------------------------------------------------------
    # Main entry point
    # ------------------------------------------------------------------

    def build_consensus(
        self,
        responses: list[ProviderResponse],
    ) -> ConsensusResult:
        """
        Build consensus from a list of provider responses.

        Args:
            responses: List of ProviderResponse objects from different providers.

        Returns:
            ConsensusResult with consensus text, agreement score, and dissenting views.
        """
        if not responses:
            return ConsensusResult(
                consensus_text="No responses received.",
                agreement_score=0.0,
                supporting_providers=[],
                dissenting_views=[],
                confidence=0.0,
                response_count=0,
            )

        if len(responses) == 1:
            r = responses[0]
            provider_name = r.metadata.get("provider", r.model)
            return ConsensusResult(
                consensus_text=r.text,
                agreement_score=100.0,
                supporting_providers=[provider_name],
                dissenting_views=[],
                confidence=min(r.confidence + 0.3, 1.0) if r.confidence else 0.7,
                response_count=1,
                method="single_provider",
            )

        # Step 1: Compute pairwise similarity matrix
        similarity_matrix = self._compute_similarity_matrix(responses)

        # Step 2: Compute weighted agreement score
        agreement_score = self._compute_agreement_score(
            responses, similarity_matrix
        )

        # Step 3: Identify the "anchor" response (highest weighted similarity to others)
        anchor_idx = self._find_anchor(responses, similarity_matrix)

        # Step 4: Identify dissenters
        dissenting_views, supporting_indices = self._identify_dissent(
            responses, similarity_matrix, anchor_idx
        )

        # Step 5: Build consensus text from supporting responses
        supporting_responses = [responses[i] for i in supporting_indices]
        consensus_text = self._merge_responses(supporting_responses, responses[anchor_idx])

        # Step 6: Supporting providers
        supporting_providers = [
            responses[i].metadata.get("provider", responses[i].model)
            for i in supporting_indices
        ]

        # Step 7: Confidence
        confidence = self._compute_confidence(
            agreement_score, len(supporting_providers), len(responses)
        )

        result = ConsensusResult(
            consensus_text=consensus_text,
            agreement_score=agreement_score,
            supporting_providers=supporting_providers,
            dissenting_views=dissenting_views,
            confidence=confidence,
            response_count=len(responses),
        )

        logger.info(
            "Consensus built: agreement=%.1f%%  supporters=%d  dissenters=%d  confidence=%.2f",
            agreement_score,
            len(supporting_providers),
            len(dissenting_views),
            confidence,
        )

        return result

    # ------------------------------------------------------------------
    # Similarity computation
    # ------------------------------------------------------------------

    def _compute_similarity_matrix(
        self,
        responses: list[ProviderResponse],
    ) -> list[list[float]]:
        """Compute NxN pairwise similarity between all responses."""
        n = len(responses)
        matrix: list[list[float]] = [[0.0] * n for _ in range(n)]

        for i in range(n):
            for j in range(i, n):
                if i == j:
                    matrix[i][j] = 1.0
                else:
                    sim = self._compute_similarity(responses[i].text, responses[j].text)
                    matrix[i][j] = sim
                    matrix[j][i] = sim

        return matrix

    def _compute_similarity(self, text_a: str, text_b: str) -> float:
        """
        Compute semantic similarity between two response texts.
        Uses a combination of keyword overlap, n-gram overlap, and
        structural similarity.
        """
        # Tokenize
        tokens_a = self._tokenize(text_a)
        tokens_b = self._tokenize(text_b)

        if not tokens_a or not tokens_b:
            return 0.0

        # 1. Unigram Jaccard similarity
        set_a = set(tokens_a)
        set_b = set(tokens_b)
        intersection = set_a & set_b
        union = set_a | set_b
        jaccard = len(intersection) / len(union) if union else 0.0

        # 2. Bigram overlap
        bigrams_a = set(zip(tokens_a, tokens_a[1:]))
        bigrams_b = set(zip(tokens_b, tokens_b[1:]))
        bigram_inter = bigrams_a & bigrams_b
        bigram_union = bigrams_a | bigrams_b
        bigram_sim = len(bigram_inter) / len(bigram_union) if bigram_union else 0.0

        # 3. Key phrase extraction overlap
        phrases_a = self._extract_key_phrases(text_a)
        phrases_b = self._extract_key_phrases(text_b)
        phrase_inter = phrases_a & phrases_b
        phrase_union = phrases_a | phrases_b
        phrase_sim = len(phrase_inter) / len(phrase_union) if phrase_union else 0.0

        # 4. Length similarity (penalize very different lengths)
        len_a = len(text_a)
        len_b = len(text_b)
        length_sim = min(len_a, len_b) / max(len_a, len_b) if max(len_a, len_b) > 0 else 1.0

        # Weighted combination
        similarity = (
            jaccard * 0.30
            + bigram_sim * 0.25
            + phrase_sim * 0.30
            + length_sim * 0.15
        )

        return min(similarity, 1.0)

    @staticmethod
    def _tokenize(text: str) -> list[str]:
        """Tokenize text into lowercase words, stripping punctuation."""
        return re.findall(r"[a-z0-9]+(?:'[a-z]+)?", text.lower())

    @staticmethod
    def _extract_key_phrases(text: str, max_phrases: int = 50) -> set[str]:
        """Extract key multi-word phrases and significant single words."""
        text_lower = text.lower()
        # Extract 2-3 word sequences
        words = re.findall(r"[a-z0-9]+(?:'[a-z]+)?", text_lower)
        phrases: set[str] = set()

        for i in range(len(words)):
            # Significant single words (length > 4 to skip stop words)
            if len(words[i]) > 4:
                phrases.add(words[i])
            # Bigram phrases
            if i + 1 < len(words):
                phrases.add(f"{words[i]} {words[i+1]}")

            if len(phrases) >= max_phrases:
                break

        return phrases

    # ------------------------------------------------------------------
    # Agreement scoring
    # ------------------------------------------------------------------

    def _compute_agreement_score(
        self,
        responses: list[ProviderResponse],
        similarity_matrix: list[list[float]],
    ) -> float:
        """
        Compute a 0-100 agreement score weighted by provider reliability.
        """
        n = len(responses)
        if n < 2:
            return 100.0

        weighted_sum = 0.0
        weight_total = 0.0

        for i in range(n):
            for j in range(i + 1, n):
                provider_i = responses[i].metadata.get("provider", "unknown")
                provider_j = responses[j].metadata.get("provider", "unknown")

                weight_i = self.reliability_weights.get(provider_i, 0.7)
                weight_j = self.reliability_weights.get(provider_j, 0.7)
                pair_weight = (weight_i + weight_j) / 2.0

                weighted_sum += similarity_matrix[i][j] * pair_weight
                weight_total += pair_weight

        if weight_total == 0:
            return 0.0

        raw_score = weighted_sum / weight_total
        return round(raw_score * 100, 1)

    # ------------------------------------------------------------------
    # Anchor selection & dissent detection
    # ------------------------------------------------------------------

    def _find_anchor(
        self,
        responses: list[ProviderResponse],
        similarity_matrix: list[list[float]],
    ) -> int:
        """
        Find the response with highest weighted similarity to all others.
        This becomes the "anchor" around which consensus is built.
        """
        n = len(responses)
        best_idx = 0
        best_score = -1.0

        for i in range(n):
            provider = responses[i].metadata.get("provider", "unknown")
            reliability = self.reliability_weights.get(provider, 0.7)

            # Average similarity to all other responses, weighted by reliability
            avg_sim = sum(similarity_matrix[i][j] for j in range(n) if j != i) / max(n - 1, 1)
            score = avg_sim * reliability

            if score > best_score:
                best_score = score
                best_idx = i

        return best_idx

    def _identify_dissent(
        self,
        responses: list[ProviderResponse],
        similarity_matrix: list[list[float]],
        anchor_idx: int,
    ) -> tuple[list[Dissent], list[int]]:
        """
        Identify responses that diverge significantly from the anchor.

        Returns:
            (dissenting_views, supporting_indices)
        """
        dissenting: list[Dissent] = []
        supporting: list[int] = []

        for i, response in enumerate(responses):
            sim_to_anchor = similarity_matrix[i][anchor_idx]

            if sim_to_anchor < self.dissent_threshold and i != anchor_idx:
                provider = response.metadata.get("provider", response.model)
                differences = self._find_key_differences(
                    responses[anchor_idx].text, response.text
                )
                dissenting.append(
                    Dissent(
                        provider=provider,
                        model=response.model,
                        text=response.text,
                        divergence_score=1.0 - sim_to_anchor,
                        key_differences=differences,
                    )
                )
            else:
                supporting.append(i)

        return dissenting, supporting

    def _find_key_differences(
        self,
        anchor_text: str,
        other_text: str,
        max_diffs: int = 5,
    ) -> list[str]:
        """Find key phrases present in other but absent in anchor."""
        anchor_phrases = self._extract_key_phrases(anchor_text)
        other_phrases = self._extract_key_phrases(other_text)

        unique_to_other = other_phrases - anchor_phrases
        # Return most "interesting" differences (longer phrases first)
        sorted_diffs = sorted(unique_to_other, key=len, reverse=True)
        return sorted_diffs[:max_diffs]

    # ------------------------------------------------------------------
    # Response merging
    # ------------------------------------------------------------------

    def _merge_responses(
        self,
        supporting: list[ProviderResponse],
        anchor: ProviderResponse,
    ) -> str:
        """
        Merge supporting responses into a consensus text.
        Uses the anchor as the base and enriches with unique points from others.
        """
        if not supporting:
            return anchor.text

        # Start with anchor text
        base_text = anchor.text

        # Collect unique key phrases from supporting responses not in anchor
        anchor_phrases = self._extract_key_phrases(base_text, max_phrases=100)
        additional_points: list[str] = []

        for resp in supporting:
            if resp is anchor:
                continue
            other_phrases = self._extract_key_phrases(resp.text, max_phrases=100)
            unique = other_phrases - anchor_phrases

            # Find sentences containing unique phrases
            sentences = self._split_sentences(resp.text)
            for sent in sentences:
                sent_lower = sent.lower()
                if any(phrase in sent_lower for phrase in unique):
                    if sent.strip() and sent.strip() not in additional_points:
                        additional_points.append(sent.strip())
                        if len(additional_points) >= 3:
                            break

        if additional_points:
            supplement = "\n\nAdditional insights from supporting providers:\n"
            for point in additional_points[:3]:
                supplement += f"- {point}\n"
            return base_text + supplement

        return base_text

    @staticmethod
    def _split_sentences(text: str) -> list[str]:
        """Split text into sentences."""
        return re.split(r"(?<=[.!?])\s+", text)

    # ------------------------------------------------------------------
    # Confidence calculation
    # ------------------------------------------------------------------

    @staticmethod
    def _compute_confidence(
        agreement_score: float,
        num_supporting: int,
        total_responses: int,
    ) -> float:
        """
        Compute overall confidence in the consensus.

        Factors:
        - Agreement score (0-100 scaled to 0-1)
        - Ratio of supporting vs total providers
        - Minimum of 2 supporters for high confidence
        """
        agreement_factor = agreement_score / 100.0

        support_ratio = num_supporting / total_responses if total_responses > 0 else 0.0

        # Bonus for having multiple supporters
        multi_bonus = min(num_supporting / 3.0, 1.0) * 0.2

        confidence = (agreement_factor * 0.5) + (support_ratio * 0.3) + multi_bonus

        return min(max(confidence, 0.0), 1.0)
