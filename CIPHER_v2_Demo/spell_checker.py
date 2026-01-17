import os
import re
from typing import List, Dict, Tuple

try:
    from spellchecker import SpellChecker as PySpellChecker
except Exception:
    PySpellChecker = None


TERMS_PATH = os.path.join(os.path.dirname(__file__), "data", "technical_terms.txt")


class SpellCheckService:
    """
    Lightweight spell-check service tailored for technical text.

    - Uses pyspellchecker when available.
    - Loads a domain-specific dictionary of technical terms/jargon.
    - Skips acronyms, code-like tokens, numbers, and mixed-case identifiers.
    - Provides suggestions without auto-correcting unless requested.
    """

    def __init__(self):
        self._available = PySpellChecker is not None
        self._spell = PySpellChecker(language="en") if self._available else None

        # Load custom technical terms into frequency dictionary
        self.custom_terms = set()
        if os.path.exists(TERMS_PATH):
            try:
                with open(TERMS_PATH, "r", encoding="utf-8") as f:
                    for line in f:
                        w = line.strip()
                        if w:
                            self.custom_terms.add(w)
            except Exception:
                pass

        if self._available and self.custom_terms:
            # Teach the spell checker these are valid words
            self._spell.word_frequency.load_words(self.custom_terms)

        # Precompiled regex for tokenization
        self._tokenizer = re.compile(r"[A-Za-z][A-Za-z\-']+")

    def is_available(self) -> bool:
        return self._available

    @staticmethod
    def _is_code_like(token: str) -> bool:
        # Skip tokens that look like code identifiers or acronyms
        if token.isupper() and len(token) >= 2:
            return True  # ACRONYMS like CPU, TLS, JWT
        if any(ch.isdigit() for ch in token):
            return True  # versions like Python3, IPv6
        if "_" in token or "." in token:
            return True  # snake_case.module
        # CamelCase or kebab-case often appear in tech terms; allow kebab-case
        if re.search(r"[a-z][A-Z]", token):
            return True  # camelCase or PascalCase identifiers
        return False

    def tokenize(self, text: str) -> List[str]:
        return self._tokenizer.findall(text)

    def find_misspellings(self, text: str) -> List[Dict[str, List[str]]]:
        """
        Return a list of misspelled words with suggestions.
        [{"word": "mispeled", "suggestions": ["misspelled", "misapplied"]}, ...]
        """
        if not self._available:
            return []

        tokens = self.tokenize(text)
        candidates = []
        for tok in tokens:
            # Normalize token for checking but keep original for replacement
            base = tok.strip("-'")
            if not base:
                continue
            if self._is_code_like(base):
                continue
            if base in self.custom_terms or base.lower() in {t.lower() for t in self.custom_terms}:
                continue
            if base.lower() in (self._spell.word_frequency.words() if self._available else []):
                continue

            if base.lower() in self._spell:  # Known correct
                continue

            # If predicted as misspelled
            if base.lower() in self._spell.unknown([base]):
                suggestions = []
                try:
                    # Top suggestions via candidates() and correction()
                    # Exclude suggestions that are in custom terms
                    suggestion_set = list(self._spell.candidates(base))
                    # Put the single best correction first
                    best = self._spell.correction(base)
                    if best and best not in suggestion_set:
                        suggestion_set.insert(0, best)
                    # Filter and limit
                    suggestions = [s for s in suggestion_set if s and s.lower() not in {t.lower() for t in self.custom_terms}][:5]
                except Exception:
                    suggestions = []

                # Heuristic: prefer nearest known technical term if within edit distance
                nearest = self._nearest_custom_term(base)
                if nearest and nearest.lower() not in [s.lower() for s in suggestions]:
                    suggestions.insert(0, nearest)

                candidates.append({"word": tok, "suggestions": suggestions})

        # Deduplicate by original token
        dedup: Dict[str, List[str]] = {}
        for item in candidates:
            w = item["word"]
            if w not in dedup:
                dedup[w] = item["suggestions"]
        return [{"word": w, "suggestions": dedup[w]} for w in dedup]

    def apply_corrections(self, text: str, mapping: Dict[str, str]) -> str:
        """
        Apply a mapping of {original_word: corrected_word} to the text.
        Preserves simple punctuation around tokens.
        """
        def replacer(match: re.Match) -> str:
            token = match.group(0)
            base = token.strip("-'")
            replacement = mapping.get(token) or mapping.get(base)
            return token if not replacement else token.replace(base, replacement)

        pattern = re.compile(r"[A-Za-z][A-Za-z\-']+")
        return pattern.sub(replacer, text)

    def review_text(self, text: str) -> Tuple[str, List[Dict[str, List[str]]]]:
        """
        Return (corrected_text, findings). No auto-correction unless mapping applied.
        """
        findings = self.find_misspellings(text)
        return text, findings

    # --- internal helpers ---
    @staticmethod
    def _levenshtein(a: str, b: str) -> int:
        # Simple dynamic programming Levenshtein distance
        n, m = len(a), len(b)
        if n == 0:
            return m
        if m == 0:
            return n
        dp = [[0] * (m + 1) for _ in range(n + 1)]
        for i in range(n + 1):
            dp[i][0] = i
        for j in range(m + 1):
            dp[0][j] = j
        for i in range(1, n + 1):
            for j in range(1, m + 1):
                cost = 0 if a[i - 1].lower() == b[j - 1].lower() else 1
                dp[i][j] = min(
                    dp[i - 1][j] + 1,      # deletion
                    dp[i][j - 1] + 1,      # insertion
                    dp[i - 1][j - 1] + cost  # substitution
                )
        return dp[n][m]

    def _nearest_custom_term(self, word: str) -> str | None:
        if not self.custom_terms:
            return None
        best_term = None
        best_dist = 10**9
        wl = word.lower()
        for term in self.custom_terms:
            d = self._levenshtein(wl, term.lower())
            if d < best_dist:
                best_dist = d
                best_term = term
                if best_dist == 0:
                    break
        # Only accept close matches
        if best_term and best_dist <= 2:
            return best_term
        return None


def get_default_service() -> SpellCheckService:
    return SpellCheckService()
