"""Self-consistency for structured outputs (Wang et al., 2023, adapted): aggregate several independent runs.

Chain-of-thought self-consistency takes the majority *answer*; here the answer is a set, so we vote per relation:
a relation is kept if it was produced by at least `min_votes` of the K runs, and the label is the majority label.
"""
from __future__ import annotations

import collections


def vote(run_outputs: list[tuple[str | None, frozenset]], min_votes: int | None = None):
    """run_outputs: [(label, relations)] of K runs for ONE problem -> (label, relations)."""
    k = len(run_outputs)
    if k == 0:
        return None, None
    thr = min_votes if min_votes is not None else k // 2 + 1      # strict majority
    labels = collections.Counter(l for l, _ in run_outputs if l)
    label = "non-entailment" if labels["non-entailment"] * 2 > k else "entailment"
    cnt = collections.Counter(r for _, rels in run_outputs for r in (rels or ()))
    rels = frozenset(r for r, c in cnt.items() if c >= thr)
    return label, (frozenset() if label == "non-entailment" else rels)
