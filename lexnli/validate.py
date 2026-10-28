"""Deterministic validator for predicted lexical entailments ("the external tool" of a CRITIC-style loop).

Each rule re-states one formatting rule of the paper's prompt (Appendix B) as an executable check, so that
violations can be (a) dropped (post-filter) or (b) fed back to the LLM for one revision round.

    R_det    : phrase contains a determiner                        ("a dog")
    R_aux    : phrase contains an auxiliary verb / infinitive "to"  ("is red", "to walk")
    R_pp     : multi-word phrase contains a preposition             ("dog with spots", "in red clothing")
    R_lemma  : phrase is not lemmatized w.r.t. its sentence context ("starts up" -> "start up")
    R_trivial: arg2 is just arg1 with modifiers dropped             ("old woman ⊑ woman")
    R_self   : both arguments are the same after lemmatization
    R_ground : arg1 is not made of words/lemmas of P or arg2 not of words/lemmas of H

Which rules are *enforced* is decided by `calibrate` (scripts/08): a rule is kept only if it flags few gold
relations (a rule that rejects human-annotated relations would hurt recall).
"""
from __future__ import annotations

from .baselines import analyse
from .data import Item
from .lemma import ContextLemmatizer

DET = {"a", "an", "the", "this", "that", "these", "those"}
AUX = {"is", "are", "was", "were", "be", "been", "being", "am", "will", "would", "'s"}
PREP = {"in", "on", "at", "with", "of", "for", "by", "from", "into", "onto", "under", "near", "behind", "beside",
        "between", "through", "inside", "against", "among", "around", "across", "during", "without", "within"}

RULES = ["R_det", "R_aux", "R_pp", "R_lemma", "R_trivial", "R_self", "R_ground"]

_LEM = ContextLemmatizer()


def _toks(s: str) -> list[str]:
    return s.lower().split()


def violations(rel: tuple[str, str], item: Item, lem: ContextLemmatizer = _LEM) -> list[str]:
    a, b = rel
    ta, tb = _toks(a), _toks(b)
    out = []
    if any(t in DET for t in ta + tb):
        out.append("R_det")
    if any(t in AUX for t in ta + tb) or (ta and ta[0] == "to") or (tb and tb[0] == "to"):
        out.append("R_aux")
    if (len(ta) >= 2 and any(t in PREP for t in ta)) or (len(tb) >= 2 and any(t in PREP for t in tb)):
        out.append("R_pp")
    la, lb = lem.arg(a, item), lem.arg(b, item)
    if la != a or lb != b:
        out.append("R_lemma")
    xa, xb = _toks(la), _toks(lb)
    if len(xb) < len(xa) and any(xa[i : i + len(xb)] == xb for i in range(len(xa) - len(xb) + 1)):
        out.append("R_trivial")
    if xa == xb:
        out.append("R_self")
    p, h = analyse(item.premise), analyse(item.hypothesis)
    pw = {t[0] for t in p} | {t[1] for t in p}
    hw = {t[0] for t in h} | {t[1] for t in h}
    if not all(t in pw for t in ta + xa) or not all(t in hw for t in tb + xb):
        out.append("R_ground")
    return out


def feedback_text(rel: tuple[str, str], viol: list[str]) -> str:
    msg = {
        "R_det": "contains a determiner (a/an/the/...)",
        "R_aux": "contains an auxiliary verb or the infinitive 'to'",
        "R_pp": "contains a prepositional phrase",
        "R_lemma": "is not lemmatized (use the base form of every word)",
        "R_trivial": "only drops a modifier (the second phrase is contained in the first)",
        "R_self": "both phrases are identical after lemmatization",
        "R_ground": "its first phrase must come from the premise and its second phrase from the hypothesis",
    }
    return f"entails({rel[0]}, {rel[1]}): " + "; ".join(msg[v] for v in viol)


def filter_lex(lex, item: Item, enforce: list[str], lem: ContextLemmatizer = _LEM):
    """Drop every relation that violates an enforced rule. Returns (kept, dropped_with_reasons)."""
    kept, dropped = set(), {}
    for rel in lex:
        v = [r for r in violations(rel, item, lem) if r in enforce]
        if v:
            dropped[rel] = v
        else:
            kept.add(rel)
    return frozenset(kept), dropped
