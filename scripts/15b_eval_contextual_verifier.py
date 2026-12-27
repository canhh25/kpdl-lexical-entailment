"""Evaluate Contextual Semantic Verifier (LLM-based, SymbCoT/Faithful-Refiner inspired)
on Claude Sonnet 5.5 (3 runs) and Claude Sonnet 4.5 (5 runs) with bootstrap CI 95% (B=1000, seed=0),
ablation (drop_unsound only vs drop_redundant only vs drop both), and FP breakdown."""
import collections, csv, json, math, re, sys, types
from dataclasses import dataclass, field
from pathlib import Path
from nltk import pos_tag, word_tokenize
from nltk.stem import WordNetLemmatizer

_pd_stub = types.ModuleType("pandas")
_pd_stub.isna = lambda x: x is None or (isinstance(x, float) and math.isnan(x))
sys.modules.setdefault("pandas", _pd_stub)

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from lexnli.parse import parse_response
from lexnli.scoring import per_item_scores, score_item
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


def lem_lex(lex, it):
    return frozenset((lem_arg(a, it), lem_arg(b, it)) for a, b in lex)


def load_sonnet55():
    runs = collections.defaultdict(dict)
    with open(ROOT / "results" / "llm_sonnet_intrinsic.jsonl", encoding="utf-8") as f:
        for line in f:
            r = json.loads(line)
            if r.get("error"): continue
            lab, rel = parse_response(r["raw"])
            if rel is not None: runs[r["run"]][r["id"]] = (lab, rel)
    return [runs[k] for k in sorted(runs)]


def load_sonnet45():
    runs = collections.defaultdict(dict)
    with open(ROOT / "data" / "authors_saved_outputs_8llms_5runs.csv", encoding="utf-8-sig", newline="") as f:
        for r in csv.DictReader(f):
            if r["model"] != "anthropic/claude-sonnet-4.5": continue
            if r.get("error") and r["error"].strip(): continue
            lab, rel = parse_response(r["raw_response"])
            if rel is not None: runs[int(r["repeat"])][r["ID"]] = (lab, rel)
    return [runs[k] for k in sorted(runs)]


decisions = json.loads((ROOT / "results" / "contextual_verifier_decisions.json").read_text(encoding="utf-8"))


def apply_ctx_filter(lex, it, drop_modes: set[str]):
    s1 = drop_core5(lex, it)
    d = decisions.get(it.id, {})
    return frozenset(r for r in s1 if d.get(f"{r[0]} ||| {r[1]}", "keep") not in drop_modes)


def score_run(run):
    return per_item_scores(items, {i: rel for i, (_, rel) in run.items()}, labels={i: lab for i, (lab, _) in run.items()})


# Compute verifier precision (share of flagged relations that are truly wrong)
flagged_stats = {v: [0, 0] for v in ("drop_unsound", "drop_redundant")}
for iid, d in decisions.items():
    it = byid[iid]
    all_gold = set().union(*it.refs.values())
    all_gold_lem = set().union(*(lem_lex(v, it) for v in it.refs.values()))
    for k, verdict in d.items():
        if verdict not in flagged_stats: continue
        a, b = k.split(" ||| ")
        is_wrong = ((a, b) not in all_gold) and ((lem_arg(a, it), lem_arg(b, it)) not in all_gold_lem)
        flagged_stats[verdict][0] += 1
        if is_wrong: flagged_stats[verdict][1] += 1

print("=== Contextual Verifier Precision on Unique Flagged Relations ===")
tot_f, tot_w = 0, 0
for v, (n, w) in flagged_stats.items():
    tot_f += n; tot_w += w
    pct = 100 * w / n if n else 0.0
    print(f"  {v:16s}: flagged={n:3d} | truly_wrong={w:3d} ({pct:5.1f}%)")
print(f"  {'ALL DROPPED':16s}: flagged={tot_f:3d} | truly_wrong={tot_w:3d} ({100*tot_w/max(tot_f,1):5.1f}%)")

summary = {"verifier_precision": flagged_stats, "models": {}}

for name, runs in [("claude-sonnet-5.5", load_sonnet55()), ("claude-sonnet-4.5", load_sonnet45())]:
    S = {
        "S0 baseline": [score_run(r) for r in runs],
        "S1 5-rules": [score_run({i: (lab, drop_core5(rel, byid[i])) for i, (lab, rel) in r.items()}) for r in runs],
        "S1 + Ctx(unsound)": [score_run({i: (lab, apply_ctx_filter(rel, byid[i], {"drop_unsound"})) for i, (lab, rel) in r.items()}) for r in runs],
        "S1 + Ctx(redundant)": [score_run({i: (lab, apply_ctx_filter(rel, byid[i], {"drop_redundant"})) for i, (lab, rel) in r.items()}) for r in runs],
        "S1 + Ctx(both)": [score_run({i: (lab, apply_ctx_filter(rel, byid[i], {"drop_unsound", "drop_redundant"})) for i, (lab, rel) in r.items()}) for r in runs],
    }
    vs_s0 = compare(items, S, "S0 baseline", B=1000, seed=0)
    vs_s1 = compare(items, S, "S1 5-rules", B=1000, seed=0)
    summary["models"][name] = {"vs_S0": vs_s0, "vs_S1": vs_s1}
    print(f"\n=== {name} ({len(runs)} runs) ===")
    for r0, r1 in zip(vs_s0, vs_s1):
        print(
            f"  {r0['system']:20s} | EM={r0['EM']:4.1f} | P={r0['P']:4.1f} | R={r0['R']:4.1f} | F1={r0['F1']:4.1f} "
            f"| dF1(vs S0)={r0['dF1']:+4.1f} {r0['dF1_CI']} | dF1(vs S1)={r1['dF1']:+4.1f} {r1['dF1_CI']} P>0={r1['P(dF1>0)']}"
        )

out_path = ROOT / "results" / "contextual_verifier_results.json"
out_path.write_text(json.dumps(summary, indent=2), encoding="utf-8")
print(f"\nSaved to {out_path}")
