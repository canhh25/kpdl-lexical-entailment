"""Parse a raw LLM answer into (label, predicted LEX set).

Expected format (Appendix B):
    answer: entailment                      answer: non-entailment
    relations: { entails(a, b), ... }
Only relations present in the raw text are used - no automatic repair of word forms (paper §6.1).
Tolerated surface variants: case, '⊑' / '->' notation, other functor names, bullet lists, code fences.
"""
from __future__ import annotations

import re

from .data import Lex, norm_text

_ANSWER = re.compile(r"answer\s*:\s*\**\s*(non[\s_-]*entailment|entailment|contradiction|neutral)", re.I)
_REL_BLOCK = re.compile(r"relations\s*:\s*\**\s*\{(.*)\}", re.I | re.S)
_FUNCTOR = re.compile(r"[A-Za-z_]\w*\(\s*([^(),]+?)\s*,\s*([^()]+?)\s*\)")
_ARROW = re.compile(r"([^,{}()⊑→]+?)\s*(?:⊑|->|→)\s*([^,{}()⊑→]+)")


def parse_response(raw: str) -> tuple[str | None, Lex | None]:
    """Return (label, relations).  label in {'entailment','non-entailment',None}.  relations None = unparsable."""
    if raw is None or not str(raw).strip():
        return None, None
    text = str(raw).replace("```", "")
    m = _ANSWER.search(text)
    label = None
    if m:
        a = m.group(1).lower()
        label = "entailment" if a == "entailment" else "non-entailment"
    if label == "non-entailment":
        return label, frozenset()
    b = _REL_BLOCK.search(text)
    if not b:
        # a bare "relations:" line without braces
        b2 = re.search(r"relations\s*:\s*(.*)", text, re.I | re.S)
        if not b2:
            return label, (frozenset() if label == "entailment" else None)
        body = b2.group(1)
    else:
        body = b.group(1)
    pairs = _FUNCTOR.findall(body) or _ARROW.findall(body)
    rels = frozenset((norm_text(x), norm_text(y)) for x, y in pairs if norm_text(x) and norm_text(y))
    return label, rels
