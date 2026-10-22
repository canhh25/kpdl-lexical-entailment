"""Dataset of the LEX-NLI task: 362 entailment problems, each with 1-4 reference LEX sets (paper §4).

A LEX set is a frozenset of directed binary relations (a, b) meaning  a ⊑ b.  The empty set is a valid LEX
(entailment follows without lexical knowledge); in the CSV it is written NO_RELATION, a missing cell
means that annotator did not annotate the problem.
"""
from __future__ import annotations

import re
from dataclasses import dataclass, field
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
ITEMS_CSV = ROOT / "data" / "all_usable_items_362.csv"
ANNOTATORS = ["Ettore_KB", "Jorryt_KB", "Lasha_KB", "Stefan_KB"]
ALT = "Alternative_KB"          # the optional 4th LEX added during adjudication

Rel = tuple[str, str]
Lex = frozenset


def norm_text(s: str) -> str:
    """Lower-case, collapse whitespace, drop surrounding punctuation noise ('?', quotes)."""
    s = s.strip().strip("?").strip().strip("'\"").lower()
    return re.sub(r"\s+", " ", s)


_PAIR = re.compile(r"\(\s*([^(),]+?)\s*,\s*([^()]+?)\s*\)")


def parse_lex_cell(cell) -> Lex | None:
    """'(a, b); (c, d)' -> {(a,b),(c,d)} ; 'NO_RELATION' -> {} ; NaN -> None (not annotated)."""
    if cell is None or (isinstance(cell, float) and pd.isna(cell)):
        return None
    cell = str(cell).strip()
    if cell == "NO_RELATION":
        return frozenset()
    return frozenset((norm_text(a), norm_text(b)) for a, b in _PAIR.findall(cell))


@dataclass
class Item:
    id: str
    dataset: str
    split: str
    premise: str
    hypothesis: str
    gold_label: str
    refs: dict[str, Lex] = field(default_factory=dict)   # annotator column -> LEX set

    @property
    def ref_sets(self) -> list[Lex]:
        return list(self.refs.values())


def load_items(path: Path = ITEMS_CSV) -> list[Item]:
    df = pd.read_csv(path, encoding="utf-8-sig")
    items = []
    for r in df.itertuples(index=False):
        it = Item(r.ID, r.dataset, r.split, r.premise, r.hypothesis, r.gold_label)
        for col in [ALT] + ANNOTATORS:
            lex = parse_lex_cell(getattr(r, col))
            if lex is not None:
                it.refs[col] = lex
        items.append(it)
    return items


def dataset_statistics(items: list[Item]) -> dict:
    """Left half of paper Table 2."""
    n = len(items)
    all_lex = [lex for it in items for lex in it.refs.values()]
    unique = 0
    for it in items:
        non_alt = [l for k, l in it.refs.items() if k != ALT]
        if len(set(non_alt)) == 1 and ALT not in it.refs:
            unique += 1
    sizes = [len(l) for l in all_lex]
    return {
        "total_problems": n,
        "snli": sum(it.dataset == "snli" for it in items),
        "sick": sum(it.dataset == "sick" for it in items),
        "unique_lex_problems": unique,
        "alt_lex_problems": sum(ALT in it.refs for it in items),
        "total_lex": len(all_lex),
        "size0_pct": 100 * sum(s == 0 for s in sizes) / len(sizes),
        "size1_pct": 100 * sum(s == 1 for s in sizes) / len(sizes),
        "size2_pct": 100 * sum(s == 2 for s in sizes) / len(sizes),
        "size3plus_pct": 100 * sum(s >= 3 for s in sizes) / len(sizes),
        "multi_relation_lex_pct": 100 * sum(s > 1 for s in sizes) / len(sizes),
        "items_with_an_empty_ref_pct": 100 * sum(any(len(l) == 0 for l in it.ref_sets) for it in items) / n,
    }
