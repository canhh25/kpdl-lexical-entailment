"""Multi-reference scoring of predicted LEX sets (paper §6.1).

For every problem the predicted LEX set is compared with *all* reference LEX sets and the best-matching
reference determines the score.  Two metrics:

* Exact Match (EM): prediction == one of the references (as sets).
* micro-F1 (+ micro-P / micro-R): TP / FP / FN of the best reference are accumulated over problems.

Variants: lemmatized scoring (lemmas of both sides, `lemma.py`), argument-unordered scoring (a ⊑ b ≡ b ⊑ a).
"""
from __future__ import annotations

from dataclasses import dataclass

import numpy as np

from .data import Item, Lex

NON_ENTAILMENT = ("<non-entailment>", "<non-entailment>")   # pseudo relation, never present in a reference


@dataclass
class ItemScore:
    tp: int
    fp: int
    fn: int
    exact: bool
    best_ref: str | None


def _key(tp: int, fp: int, fn: int):
    """Selection score of one reference. Empty vs. empty counts as a perfect (F1 = 1) match."""
    denom = 2 * tp + fp + fn
    f1 = 1.0 if denom == 0 else 2 * tp / denom
    return (f1, tp, -fp, -fn)


def score_item(pred: Lex, refs: dict[str, Lex]) -> ItemScore:
    best, best_key, best_name = None, None, None
    for name, ref in sorted(refs.items()):
        tp = len(pred & ref)
        fp, fn = len(pred - ref), len(ref - pred)
        k = _key(tp, fp, fn)
        if best_key is None or k > best_key:
            best, best_key, best_name = (tp, fp, fn), k, name
    tp, fp, fn = best
    return ItemScore(tp, fp, fn, any(pred == r for r in refs.values()), best_name)


@dataclass
class Metrics:
    n: int
    em: float
    precision: float
    recall: float
    f1: float

    def as_pct(self) -> dict:
        return {k: (round(100 * v, 2) if k != "n" else v) for k, v in self.__dict__.items()}


def aggregate(scores: list[ItemScore]) -> Metrics:
    tp = sum(s.tp for s in scores)
    fp = sum(s.fp for s in scores)
    fn = sum(s.fn for s in scores)
    # convention of the paper (Table 3): an undefined precision (nothing predicted) is reported as 100
    p = tp / (tp + fp) if tp + fp else 1.0
    r = tp / (tp + fn) if tp + fn else 1.0
    f1 = 2 * tp / (2 * tp + fp + fn) if 2 * tp + fp + fn else 1.0
    em = float(np.mean([s.exact for s in scores])) if scores else float("nan")
    return Metrics(len(scores), em, p, r, f1)


def unordered(lex: Lex) -> Lex:
    return frozenset(tuple(sorted(r)) for r in lex)


def per_item_scores(items: list[Item], preds: dict[str, Lex | None], *, labels: dict[str, str | None] | None = None,
                    lemmatize=None, order_agnostic: bool = False, penalize_non_entailment: bool = True,
                    drop_non_entailment: bool = False) -> dict[str, ItemScore]:
    """Score one run problem by problem (same conventions as `evaluate_run`). Dropped problems are absent."""
    out = {}
    for it in items:
        pred = preds.get(it.id)
        if pred is None:
            continue
        if drop_non_entailment and labels is not None and labels.get(it.id) == "non-entailment":
            continue                                   # Table 5: such problems are excluded instead of penalized
        refs = dict(it.refs)
        if lemmatize is not None:
            pred = lemmatize.lex(pred, it)
            refs = {k: lemmatize.lex(v, it) for k, v in refs.items()}
        if order_agnostic:
            pred = unordered(pred)
            refs = {k: unordered(v) for k, v in refs.items()}
        if penalize_non_entailment and labels is not None and labels.get(it.id) == "non-entailment":
            pred = frozenset({NON_ENTAILMENT})
        out[it.id] = score_item(pred, refs)
    return out


def evaluate_run(items: list[Item], preds: dict[str, Lex | None], **kw) -> Metrics:
    """Score one run (one prediction per problem id).

    preds[id] is None  -> API error / no answer: the problem is dropped from the evaluation ("Support" < 100%).
    labels[id] == 'non-entailment' and penalize_non_entailment -> the LEX is {NON_ENTAILMENT}, i.e. a
        prediction that is *different from every gold LEX, including the empty one* (paper §7.1).
    """
    return aggregate(list(per_item_scores(items, preds, **kw).values()))
