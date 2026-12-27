"""Evaluate Logic-LM++ Backtracking Pairwise Judge on Claude Sonnet 5.5 and Haiku 5.5
using exact same bootstrap CI 95% (B=1000, seed=0) as scripts/09b_llm_improvements.py."""
import collections, csv, json, math, re, sys, types
from dataclasses import dataclass, field
from pathlib import Path
import numpy as np
from nltk import pos_tag, word_tokenize
from nltk.stem import WordNetLemmatizer

_pd_stub = types.ModuleType("pandas")
_pd_stub.isna = lambda x: x is None or (isinstance(x, float) and math.isnan(x))
sys.modules.setdefault("pandas", _pd_stub)

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from lexnli.parse import parse_response
from lexnli.scoring import per_item_scores
from lexnli.evalx import compare

ANNOTATORS = ["Ettore_KB", "Jorryt_KB", "Lasha_KB", "Stefan_KB"]
ALT = "Alternative_KB"
_PAIR = re.compile(r"\(\s*([^(),]+?)\s*,\s*([^()]+?)\s*\)")


def norm_text(s: str) -> str:
    return re.sub(r"\s+", " ", s.strip().strip("?").strip().strip("'\"").lower())


def parse_lex_cell(cell):
    if cell is None: return None
    cell = str(cell).strip()
    if not cell or cell.lower() == "nan": return None
    if cell == "NO_RELATION": return frozenset()
    return frozenset((norm_text(a), norm_text(b)) for a, b in _PAIR.findall(cell))


@dataclass
class Item:
    id: str; dataset: str; split: str; premise: str; hypothesis: str; gold_label: str
    refs: dict = field(default_factory=dict)
    @property
    def ref_sets(self): return list(self.refs.values())


items = []
with open(ROOT / "data" / "all_usable_items_362.csv", encoding="utf-8-sig", newline="") as f:
    for r in csv.DictReader(f):
        it = Item(r["ID"], r["dataset"], r["split"], r["premise"], r["hypothesis"], r["gold_label"])
        for col in [ALT] + ANNOTATORS:
            lex = parse_lex_cell(r.get(col))
            if lex is not None: it.refs[col] = lex
        items.append(it)
byid = {it.id: it for it in items}

_WNL = WordNetLemmatizer()
_TAG_CACHE = {}
DET = {"a", "an", "the", "this", "that", "these", "those"}
AUX = {"is", "are", "was", "were", "be", "been", "being", "am", "will", "would", "'s"}
PREP = {
    "in", "on", "at", "with", "of", "for", "by", "from", "into", "onto", "under", "near", "behind", "beside",
    "between", "through", "inside", "against", "among", "around", "across", "during", "without", "within",
}


def _tag_sent(s):
    if s not in _TAG_CACHE:
        _TAG_CACHE[s] = tuple((w.lower(), t) for w, t in pos_tag(word_tokenize(s)))
    return _TAG_CACHE[s]


def lem_arg(arg, it):
    toks = [w.lower() for w in word_tokenize(arg)]
    if not toks: return arg
    tag_seqs = []
    for sent in (it.premise, it.hypothesis):
        tagged = _tag_sent(sent); words = [w for w, _ in tagged]; n = len(toks)
        tag_seqs += [tuple(t for _, t in tagged[i : i + n]) for i in range(len(words) - n + 1) if words[i : i + n] == toks]
    if tag_seqs and all(s == tag_seqs[0] for s in tag_seqs):
        return " ".join(_WNL.lemmatize(w, {"J": "a", "V": "v", "N": "n", "R": "r"}[t[:1]]) if t[:1] in "JVNR" else w for w, t in zip(toks, tag_seqs[0]))
    return arg


def drop_core5(lex, it):
    kept = set()
    for a, b in lex:
        ta, tb = a.lower().split(), b.lower().split()
        if any(t in DET for t in ta + tb): continue
        if any(t in AUX for t in ta + tb) or (ta and ta[0] == "to") or (tb and tb[0] == "to"): continue
        if (len(ta) >= 2 and any(t in PREP for t in ta)) or (len(tb) >= 2 and any(t in PREP for t in tb)): continue
        xa, xb = lem_arg(a, it).lower().split(), lem_arg(b, it).lower().split()
        if len(xb) < len(xa) and any(xa[i : i + len(xb)] == xb for i in range(len(xa) - len(xb) + 1)): continue
        if xa == xb: continue
        kept.add((a, b))
    return frozenset(kept)


def read_jsonl(path):
    runs = collections.defaultdict(dict)
    with open(path, encoding="utf-8") as f:
        for line in f:
            r = json.loads(line)
            if r.get("error"): continue
            lab, rel = parse_response(r["raw"])
            if rel is not None: runs[r["run"]][r["id"]] = (lab, rel)
    return runs


def score_run(run):
    return per_item_scores(items, {i: rel for i, (_, rel) in run.items()}, labels={i: lab for i, (lab, _) in run.items()})


decisions = json.loads((ROOT / "results" / "backtracking_decisions.json").read_text(encoding="utf-8"))
print("=== Backtracked cases (Judge chose S1 over S4b) ===")
for k, v in decisions.items():
    if v["chosen"] == "S1":
        print(f"  {k}: {v['reason']}")

summary = {}
for model in ("sonnet", "haiku"):
    base_d = read_jsonl(ROOT / "results" / f"llm_{model}_intrinsic.jsonl")
    ref_d = read_jsonl(ROOT / "results" / f"llm_{model}_refine_intrinsic.jsonl")
    run_keys = sorted(base_d)
    s0_runs, s1_runs, s4_runs, s4b_runs, bt_runs = [], [], [], [], []
    n_bt = 0
    for rk in run_keys:
        b = base_d[rk]
        s1 = {i: (lab, drop_core5(rel, byid[i])) for i, (lab, rel) in b.items()}
        s4 = {i: (ref_d[rk][i] if i in ref_d.get(rk, {}) else v) for i, v in b.items()}
        s4b = {i: (lab, drop_core5(rel, byid[i])) for i, (lab, rel) in s4.items()}
        bt = {}
        for i in b:
            dk = f"{model}|{rk}|{i}"
            if dk in decisions and decisions[dk]["chosen"] == "S1":
                bt[i] = s1[i]
                n_bt += 1
            else:
                bt[i] = s4b[i]
        s0_runs.append(score_run(b))
        s1_runs.append(score_run(s1))
        s4_runs.append(score_run(s4))
        s4b_runs.append(score_run(s4b))
        bt_runs.append(score_run(bt))

    S = {
        "S0 baseline": s0_runs,
        "S1 drop (5 rules)": s1_runs,
        "S4 refine": s4_runs,
        "S4b refine + drop": s4b_runs,
        "S4c refine + drop + Backtrack": bt_runs,
    }
    rows_s0 = compare(items, S, "S0 baseline", B=1000, seed=0)
    rows_s4b = compare(items, S, "S4b refine + drop", B=1000, seed=0)
    summary[model] = {"n_backtracked": n_bt, "vs_S0": rows_s0, "vs_S4b": rows_s4b}
    print(f"\n=== {model} (backtracked {n_bt} outputs) ===")
    for r in rows_s0:
        print(f"  {r['system']:30s} | EM={r['EM']:4.1f} | P={r['P']:4.1f} | R={r['R']:4.1f} | F1={r['F1']:4.1f} | dF1={r['dF1']:+4.1f} {r['dF1_CI']}")
    bt_vs_s4b = rows_s4b[-1]
    print(f"  -> S4c vs S4b: dF1={bt_vs_s4b['dF1']:+4.1f} {bt_vs_s4b['dF1_CI']}, dEM={bt_vs_s4b['dEM']:+4.1f} {bt_vs_s4b['dEM_CI']}, P(dF1>0)={bt_vs_s4b['P(dF1>0)']}")

out_path = ROOT / "results" / "backtracking_eval_results.json"
out_path.write_text(json.dumps(summary, indent=2), encoding="utf-8")
print(f"\nSaved to {out_path}")
