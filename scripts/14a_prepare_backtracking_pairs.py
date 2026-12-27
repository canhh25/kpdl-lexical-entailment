"""Extract only the (run, id) cases where S1 (5-rule drop) and S4b (LLM refine + 5-rule drop) differ,
so the Logic-LM++ Backtracking Pairwise Judge only evaluates non-trivial pairs."""
import csv, json, math, re, sys, types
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

_WNL = WordNetLemmatizer()
_TAG_CACHE = {}
DET = {"a", "an", "the", "this", "that", "these", "those"}
AUX = {"is", "are", "was", "were", "be", "been", "being", "am", "will", "would", "'s"}
PREP = {
    "in", "on", "at", "with", "of", "for", "by", "from", "into", "onto", "under", "near", "behind", "beside",
    "between", "through", "inside", "against", "among", "around", "across", "during", "without", "within",
}


def _tag_sent(sentence: str):
    if sentence not in _TAG_CACHE:
        toks = word_tokenize(sentence)
        _TAG_CACHE[sentence] = tuple((w.lower(), t) for w, t in pos_tag(toks))
    return _TAG_CACHE[sentence]


def lem_arg(arg: str, premise: str, hypothesis: str) -> str:
    toks = [w.lower() for w in word_tokenize(arg)]
    if not toks:
        return arg
    tag_seqs = []
    for sent in (premise, hypothesis):
        tagged = _tag_sent(sent)
        words = [w for w, _ in tagged]
        n = len(toks)
        tag_seqs += [tuple(t for _, t in tagged[i : i + n]) for i in range(len(words) - n + 1) if words[i : i + n] == toks]
    if tag_seqs and all(s == tag_seqs[0] for s in tag_seqs):
        out = []
        for w, t in zip(toks, tag_seqs[0]):
            p = {"J": "a", "V": "v", "N": "n", "R": "r"}.get(t[:1])
            out.append(_WNL.lemmatize(w, p) if p else w)
        return " ".join(out)
    return arg


def filter_core5(lex, premise: str, hypothesis: str):
    kept = set()
    for a, b in lex:
        ta, tb = a.lower().split(), b.lower().split()
        if any(t in DET for t in ta + tb): continue
        if any(t in AUX for t in ta + tb) or (ta and ta[0] == "to") or (tb and tb[0] == "to"): continue
        if (len(ta) >= 2 and any(t in PREP for t in ta)) or (len(tb) >= 2 and any(t in PREP for t in tb)): continue
        la, lb = lem_arg(a, premise, hypothesis), lem_arg(b, premise, hypothesis)
        xa, xb = la.lower().split(), lb.lower().split()
        if len(xb) < len(xa) and any(xa[i : i + len(xb)] == xb for i in range(len(xa) - len(xb) + 1)): continue
        if xa == xb: continue
        kept.add((a, b))
    return frozenset(kept)


items = {}
with open(ROOT / "data" / "all_usable_items_362.csv", encoding="utf-8-sig", newline="") as f:
    for r in csv.DictReader(f):
        items[r["ID"]] = (r["premise"], r["hypothesis"])

pairs = []
for model in ("sonnet", "haiku"):
    base = {}
    with open(ROOT / "results" / f"llm_{model}_intrinsic.jsonl", encoding="utf-8") as f:
        for line in f:
            r = json.loads(line)
            if r.get("error"): continue
            lab, rel = parse_response(r["raw"])
            if rel is not None:
                base[(r["run"], r["id"])] = (lab, rel)
    total_ref, diff_cnt = 0, 0
    with open(ROOT / "results" / f"llm_{model}_refine_intrinsic.jsonl", encoding="utf-8") as f:
        for line in f:
            r = json.loads(line)
            if r.get("error"): continue
            total_ref += 1
            key = (r["run"], r["id"])
            if key not in base or r["id"] not in items: continue
            P, H = items[r["id"]]
            lab_b, rel_b = base[key]
            rel_s1 = filter_core5(rel_b, P, H)
            lab_r, rel_r = parse_response(r["raw"])
            if rel_r is None: continue
            rel_s4b = filter_core5(rel_r, P, H)
            if (lab_b, rel_s1) != (lab_r, rel_s4b):
                diff_cnt += 1
                pairs.append({
                    "model": model,
                    "run": r["run"],
                    "id": r["id"],
                    "premise": P,
                    "hypothesis": H,
                    "s1_label": lab_b,
                    "s1_rels": sorted([list(x) for x in rel_s1]),
                    "s4_label": lab_r,
                    "s4_rels": sorted([list(x) for x in rel_s4b]),
                })
    print(f"{model}: total refined={total_ref}, differing (S1 vs S4b)={diff_cnt}")

out = ROOT / "results" / "backtracking_candidates.json"
json.dump(pairs, open(out, "w", encoding="utf-8"), indent=2)
print(f"Total non-trivial pairs to judge: {len(pairs)} -> saved to {out}")
