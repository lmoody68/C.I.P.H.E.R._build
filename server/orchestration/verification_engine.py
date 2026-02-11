"""
C.I.P.H.E.R. v3.0 - Verification Engine
Cross-references and fact-checks LLM responses by comparing provider
outputs, detecting contradictions, and scoring claim confidence.
"""

import logging
import re
from dataclasses import dataclass, field
from typing import Any, Optional

from server.integrations.llm_providers.base_provider import ProviderResponse
from server.orchestration.consensus_builder import ConsensusResult

logger = logging.getLogger("cipher.orchestration.verification_engine")


# ---------------------------------------------------------------------------
# Contradiction detection patterns
# ---------------------------------------------------------------------------

_NEGATION_PAIRS: list[tuple[str, str]] = [
    ("is", "is not"),
    ("can", "cannot"),
    ("does", "does not"),
    ("will", "will not"),
    ("should", "should not"),
    ("true", "false"),
    ("yes", "no"),
    ("correct", "incorrect"),
    ("possible", "impossible"),
    ("always", "never"),
    ("increase", "decrease"),
    ("enable", "disable"),
    ("allow", "deny"),
    ("accept", "reject"),
    ("valid", "invalid"),
    ("safe", "unsafe"),
    ("secure", "insecure"),
]


@dataclass
class Claim:
    """A factual claim extracted from a response."""
    text: str
    provider: str
    confidence: float = 0.0
    verified_by: list[str] = field(default_factory=list)
    contradicted_by: list[str] = field(default_factory=list)

    @property
    def is_verified(self) -> bool:
        return len(self.verified_by) > 0 and len(self.contradicted_by) == 0

    @property
    def is_contradicted(self) -> bool:
        return len(self.contradicted_by) > 0

    def to_dict(self) -> dict[str, Any]:
        return {
            "text": self.text,
            "provider": self.provider,
            "confidence": round(self.confidence, 3),
            "verified_by": self.verified_by,
            "contradicted_by": self.contradicted_by,
            "is_verified": self.is_verified,
            "is_contradicted": self.is_contradicted,
        }


@dataclass
class Contradiction:
    """A detected contradiction between provider responses."""
    claim_a: str
    provider_a: str
    claim_b: str
    provider_b: str
    contradiction_type: str  # "negation", "numeric", "semantic"
    severity: float = 0.5  # 0-1

    def to_dict(self) -> dict[str, Any]:
        return {
            "claim_a": self.claim_a,
            "provider_a": self.provider_a,
            "claim_b": self.claim_b,
            "provider_b": self.provider_b,
            "contradiction_type": self.contradiction_type,
            "severity": round(self.severity, 2),
        }


@dataclass
class VerificationResult:
    """The outcome of the verification process."""
    is_verified: bool
    confidence: float
    contradictions: list[Contradiction]
    verified_claims: list[Claim]
    unverified_claims: list[Claim]
    total_claims_checked: int
    verification_summary: str

    def to_dict(self) -> dict[str, Any]:
        return {
            "is_verified": self.is_verified,
            "confidence": round(self.confidence, 3),
            "contradictions": [c.to_dict() for c in self.contradictions],
            "verified_claims": [c.to_dict() for c in self.verified_claims],
            "unverified_claims": [c.to_dict() for c in self.unverified_claims],
            "total_claims_checked": self.total_claims_checked,
            "verification_summary": self.verification_summary,
        }


class VerificationEngine:
    """
    Verifies and fact-checks LLM responses by cross-referencing between
    provider outputs, detecting contradictions, and computing confidence.

    Args:
        min_verifiers:         Minimum number of providers that must agree for a claim
                               to be considered verified.
        contradiction_threshold: Severity threshold above which a contradiction is flagged.
    """

    def __init__(
        self,
        min_verifiers: int = 2,
        contradiction_threshold: float = 0.4,
    ):
        self.min_verifiers = min_verifiers
        self.contradiction_threshold = contradiction_threshold

    # ------------------------------------------------------------------
    # Main verification entry point
    # ------------------------------------------------------------------

    def verify(
        self,
        response: str,
        topic: str,
        individual_responses: Optional[list[ProviderResponse]] = None,
        consensus: Optional[ConsensusResult] = None,
    ) -> VerificationResult:
        """
        Verify a response by cross-referencing against individual provider responses.

        Args:
            response:             The synthesized response text to verify.
            topic:                The topic category (for context-aware checking).
            individual_responses: List of original provider responses for cross-reference.
            consensus:            Optional ConsensusResult for additional context.

        Returns:
            VerificationResult with verification status and details.
        """
        if not individual_responses:
            return VerificationResult(
                is_verified=False,
                confidence=0.0,
                contradictions=[],
                verified_claims=[],
                unverified_claims=[],
                total_claims_checked=0,
                verification_summary="No provider responses available for verification.",
            )

        # Step 1: Extract claims from the synthesized response
        claims = self._extract_claims(response, "synthesized")

        # Step 2: Cross-reference claims against individual responses
        self._cross_reference_claims(claims, individual_responses)

        # Step 3: Detect contradictions between provider responses
        contradictions = self._detect_contradictions(individual_responses)

        # Step 4: Separate verified and unverified claims
        verified_claims = [c for c in claims if c.is_verified]
        unverified_claims = [c for c in claims if not c.is_verified]

        # Step 5: Compute overall confidence
        confidence = self._compute_verification_confidence(
            claims, contradictions, consensus
        )

        # Step 6: Determine verification status
        significant_contradictions = [
            c for c in contradictions if c.severity >= self.contradiction_threshold
        ]
        is_verified = (
            confidence >= 0.6
            and len(significant_contradictions) == 0
            and (len(verified_claims) > 0 or len(claims) == 0)
        )

        # Step 7: Build summary
        summary = self._build_verification_summary(
            is_verified, confidence, verified_claims, unverified_claims,
            significant_contradictions, len(individual_responses)
        )

        result = VerificationResult(
            is_verified=is_verified,
            confidence=confidence,
            contradictions=significant_contradictions,
            verified_claims=verified_claims,
            unverified_claims=unverified_claims,
            total_claims_checked=len(claims),
            verification_summary=summary,
        )

        logger.info(
            "Verification complete: verified=%s  confidence=%.2f  claims=%d  contradictions=%d",
            is_verified,
            confidence,
            len(claims),
            len(significant_contradictions),
        )

        return result

    # ------------------------------------------------------------------
    # Claim extraction
    # ------------------------------------------------------------------

    def _extract_claims(self, text: str, source: str) -> list[Claim]:
        """
        Extract factual claims from text.
        Claims are declarative sentences that assert something verifiable.
        """
        sentences = re.split(r"(?<=[.!?])\s+", text)
        claims: list[Claim] = []

        for sentence in sentences:
            sentence = sentence.strip()
            if not sentence:
                continue

            # Skip questions, short fragments, and meta-text
            if sentence.endswith("?"):
                continue
            if len(sentence) < 15:
                continue
            if sentence.startswith(("Note:", "Additional", "---", "*", ">")):
                continue

            # Check if sentence is a factual assertion (contains a verb and subject)
            if self._is_factual_claim(sentence):
                claims.append(
                    Claim(
                        text=sentence,
                        provider=source,
                        confidence=0.0,
                    )
                )

        return claims

    @staticmethod
    def _is_factual_claim(sentence: str) -> bool:
        """
        Heuristically determine if a sentence is a factual claim.
        Factual claims typically contain "is", "are", "has", "does",
        numbers, or technical terms.
        """
        claim_indicators = [
            r"\b(is|are|was|were|has|have|does|do|can|will|should)\b",
            r"\b\d+(\.\d+)?(%|ms|gb|mb|kb|hz|ghz|mhz)\b",
            r"\b(always|never|must|requires|provides|supports|uses|enables)\b",
            r"\b(means|defined as|refers to|consists of|known as)\b",
        ]
        sentence_lower = sentence.lower()
        return any(re.search(pattern, sentence_lower) for pattern in claim_indicators)

    # ------------------------------------------------------------------
    # Cross-referencing
    # ------------------------------------------------------------------

    def _cross_reference_claims(
        self,
        claims: list[Claim],
        responses: list[ProviderResponse],
    ) -> None:
        """
        Cross-reference each claim against individual provider responses.
        Updates claim.verified_by and claim.confidence in place.
        """
        for claim in claims:
            claim_keywords = self._extract_keywords(claim.text)

            for resp in responses:
                provider = resp.metadata.get("provider", resp.model)
                resp_keywords = self._extract_keywords(resp.text)

                # Check keyword overlap between claim and response
                overlap = claim_keywords & resp_keywords
                overlap_ratio = (
                    len(overlap) / len(claim_keywords) if claim_keywords else 0.0
                )

                if overlap_ratio >= 0.5:
                    # Check for negation (claim says X, response says NOT X)
                    if self._contains_negation_of(claim.text, resp.text):
                        claim.contradicted_by.append(provider)
                    else:
                        claim.verified_by.append(provider)

            # Compute claim confidence based on verification count
            total_checkers = len(claim.verified_by) + len(claim.contradicted_by)
            if total_checkers > 0:
                claim.confidence = len(claim.verified_by) / total_checkers
            else:
                claim.confidence = 0.3  # Low confidence if no cross-reference found

    @staticmethod
    def _extract_keywords(text: str) -> set[str]:
        """Extract significant keywords from text (words > 3 chars, lowered)."""
        words = re.findall(r"[a-z0-9]+(?:'[a-z]+)?", text.lower())
        # Filter stop words and very short words
        stop_words = {
            "the", "and", "for", "are", "but", "not", "you", "all",
            "can", "had", "her", "was", "one", "our", "out", "has",
            "its", "that", "this", "with", "from", "they", "been",
            "have", "will", "what", "when", "make", "like", "each",
            "just", "over", "such", "also", "more", "some", "than",
            "them", "then", "into", "only", "very", "about", "which",
            "would", "there", "their", "could", "other", "these",
        }
        return {w for w in words if len(w) > 3 and w not in stop_words}

    def _contains_negation_of(self, claim: str, reference: str) -> bool:
        """Check if the reference text negates the claim."""
        claim_lower = claim.lower()
        ref_lower = reference.lower()

        for positive, negative in _NEGATION_PAIRS:
            # If claim says positive and reference says negative (or vice versa)
            if positive in claim_lower and negative in ref_lower:
                # Verify they're talking about the same thing
                claim_kw = self._extract_keywords(claim)
                ref_sentences = re.split(r"(?<=[.!?])\s+", reference)
                for sent in ref_sentences:
                    if negative in sent.lower():
                        sent_kw = self._extract_keywords(sent)
                        overlap = claim_kw & sent_kw
                        if len(overlap) >= 2:
                            return True

        return False

    # ------------------------------------------------------------------
    # Contradiction detection
    # ------------------------------------------------------------------

    def _detect_contradictions(
        self,
        responses: list[ProviderResponse],
    ) -> list[Contradiction]:
        """Detect contradictions between different provider responses."""
        contradictions: list[Contradiction] = []

        for i in range(len(responses)):
            for j in range(i + 1, len(responses)):
                provider_i = responses[i].metadata.get("provider", responses[i].model)
                provider_j = responses[j].metadata.get("provider", responses[j].model)

                # Check for negation contradictions
                neg_contradictions = self._find_negation_contradictions(
                    responses[i].text, provider_i,
                    responses[j].text, provider_j,
                )
                contradictions.extend(neg_contradictions)

                # Check for numeric contradictions
                num_contradictions = self._find_numeric_contradictions(
                    responses[i].text, provider_i,
                    responses[j].text, provider_j,
                )
                contradictions.extend(num_contradictions)

        return contradictions

    def _find_negation_contradictions(
        self,
        text_a: str,
        provider_a: str,
        text_b: str,
        provider_b: str,
    ) -> list[Contradiction]:
        """Find contradictions where one text negates what another asserts."""
        contradictions: list[Contradiction] = []
        sentences_a = re.split(r"(?<=[.!?])\s+", text_a)
        sentences_b = re.split(r"(?<=[.!?])\s+", text_b)

        for sent_a in sentences_a:
            for sent_b in sentences_b:
                if self._sentences_contradict(sent_a, sent_b):
                    contradictions.append(
                        Contradiction(
                            claim_a=sent_a.strip()[:200],
                            provider_a=provider_a,
                            claim_b=sent_b.strip()[:200],
                            provider_b=provider_b,
                            contradiction_type="negation",
                            severity=0.7,
                        )
                    )

        return contradictions

    def _sentences_contradict(self, sent_a: str, sent_b: str) -> bool:
        """Check if two sentences express contradictory claims."""
        a_lower = sent_a.lower()
        b_lower = sent_b.lower()

        # Must share significant keywords (same topic)
        kw_a = self._extract_keywords(sent_a)
        kw_b = self._extract_keywords(sent_b)
        shared = kw_a & kw_b
        if len(shared) < 2:
            return False

        # Check for negation pattern differences
        for positive, negative in _NEGATION_PAIRS:
            if (positive in a_lower and negative in b_lower) or \
               (negative in a_lower and positive in b_lower):
                return True

        return False

    @staticmethod
    def _find_numeric_contradictions(
        text_a: str,
        provider_a: str,
        text_b: str,
        provider_b: str,
    ) -> list[Contradiction]:
        """Find contradictions where providers cite different numbers for the same thing."""
        contradictions: list[Contradiction] = []

        # Extract "context: number" patterns
        num_pattern = r"(\b\w+(?:\s+\w+){0,3})\s*(?:is|are|=|:)\s*(\d+(?:\.\d+)?)\s*(%|ms|gb|mb|kb|hz|mhz|ghz|seconds?|minutes?|hours?|days?|bytes?)?"

        matches_a = re.findall(num_pattern, text_a.lower())
        matches_b = re.findall(num_pattern, text_b.lower())

        for ctx_a, num_a, unit_a in matches_a:
            for ctx_b, num_b, unit_b in matches_b:
                # Same context, same unit, different number
                ctx_overlap = set(ctx_a.split()) & set(ctx_b.split())
                if len(ctx_overlap) >= 1 and unit_a == unit_b and num_a != num_b:
                    try:
                        val_a = float(num_a)
                        val_b = float(num_b)
                        # Only flag if difference is significant (>20%)
                        avg = (val_a + val_b) / 2
                        if avg > 0 and abs(val_a - val_b) / avg > 0.2:
                            contradictions.append(
                                Contradiction(
                                    claim_a=f"{ctx_a}: {num_a}{unit_a}",
                                    provider_a=provider_a,
                                    claim_b=f"{ctx_b}: {num_b}{unit_b}",
                                    provider_b=provider_b,
                                    contradiction_type="numeric",
                                    severity=0.5,
                                )
                            )
                    except ValueError:
                        pass

        return contradictions

    # ------------------------------------------------------------------
    # Confidence computation
    # ------------------------------------------------------------------

    @staticmethod
    def _compute_verification_confidence(
        claims: list[Claim],
        contradictions: list[Contradiction],
        consensus: Optional[ConsensusResult] = None,
    ) -> float:
        """Compute overall verification confidence."""
        if not claims:
            # No claims to verify; rely on consensus if available
            if consensus:
                return consensus.confidence * 0.8
            return 0.5

        # Factor 1: Ratio of verified claims
        verified_count = sum(1 for c in claims if c.is_verified)
        verification_ratio = verified_count / len(claims)

        # Factor 2: Average claim confidence
        avg_claim_confidence = sum(c.confidence for c in claims) / len(claims)

        # Factor 3: Contradiction penalty
        high_severity = sum(1 for c in contradictions if c.severity >= 0.5)
        contradiction_penalty = min(high_severity * 0.15, 0.5)

        # Factor 4: Consensus agreement (if available)
        consensus_factor = 0.0
        if consensus:
            consensus_factor = consensus.agreement_score / 100.0 * 0.2

        confidence = (
            verification_ratio * 0.35
            + avg_claim_confidence * 0.25
            + consensus_factor
            - contradiction_penalty
        )

        # Ensure bounds
        return min(max(confidence, 0.0), 1.0)

    # ------------------------------------------------------------------
    # Summary
    # ------------------------------------------------------------------

    @staticmethod
    def _build_verification_summary(
        is_verified: bool,
        confidence: float,
        verified_claims: list[Claim],
        unverified_claims: list[Claim],
        contradictions: list[Contradiction],
        num_providers: int,
    ) -> str:
        """Build a human-readable verification summary."""
        total = len(verified_claims) + len(unverified_claims)

        if is_verified:
            status = "VERIFIED"
        elif contradictions:
            status = "CONTRADICTIONS DETECTED"
        else:
            status = "PARTIALLY VERIFIED"

        summary = (
            f"[{status}] Confidence: {confidence:.0%}. "
            f"Checked {total} claim(s) across {num_providers} provider(s). "
            f"{len(verified_claims)} verified, {len(unverified_claims)} unverified."
        )

        if contradictions:
            summary += (
                f" {len(contradictions)} contradiction(s) found between providers."
            )

        return summary
