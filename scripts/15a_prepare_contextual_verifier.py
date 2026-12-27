"""Prepare deduplicated (id, S1_rels) items for the Contextual Semantic Verifier
on Claude Sonnet 5.5 (all 3 runs) and Claude Sonnet 4.5 (all 5 runs)."""
import collections, csv, json, math, re, sys, types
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


def _tag_sent(s):
    if s not in _TAG_CACHE:
        _TAG_CACHE[s] = tuple((w.lower(), t) for w, t in pos_tag(word_tokenize(s)))
    return _TAG_CACHE[s]


def lem_arg(arg, P, H):
    toks = [w.lower() for w in word_tokenize(arg)]
    if not toks: return arg
    tag_seqs = []
    for sent in (P, H):
        tagged = _tag_sent(sent); words = [w for w, _ in tagged]; n = len(toks)
        tag_seqs += [tuple(t for _, t in tagged[i : i + n]) for i in range(len(words) - n + 1) if words[i : i + n] == toks]
    if tag_seqs and all(s == tag_seqs[0] for s in tag_seqs):
        return " ".join(_WNL.lemmatize(w, {"J": "a", "V": "v", "N": "n", "R": "r"}[t[:1]]) if t[:1] in "JVNR" else w for w, t in zip(toks, tag_seqs[0]))
    return arg


def drop_core5(lex, P, H):
    kept = set()
    for a, b in lex:
        ta, tb = a.lower().split(), b.lower().split()
        if any(t in DET for t in ta + tb): continue
        if any(t in AUX for t in ta + tb) or (ta and ta[0] == "to") or (tb and tb[0] == "to"): continue
        if (len(ta) >= 2 and any(t in PREP for t in ta)) or (len(tb) >= 2 and any(t in PREP for t in tb)): continue
        xa, xb = lem_arg(a, P, H).lower().split(), lem_arg(b, P, H).lower().split()
        if len(xb) < len(xa) and any(xa[i : i + len(xb)] == xb for i in range(len(xa) - len(xb) + 1)): continue
        if xa == xb: continue
        kept.add((a, b))
    return frozenset(kept)


items = {}
with open(ROOT / "data" / "all_usable_items_362.csv", encoding="utf-8-sig", newline="") as f:
    for r in csv.DictReader(f):
        items[r["ID"]] = (r["premise"], r["hypothesis"])

# Collect unique (id, rel) pairs across Sonnet 5.5 (3 runs) and Sonnet 4.5 (5 runs)
# Note: verifying per-relation within its (P, H) context allows sharing cache across runs AND models!
by_item = collections.defaultdict(set)

# 1. Sonnet 5.5 (3 runs)
s55_cnt = 0
with open(ROOT / "results" / "llm_sonnet_intrinsic.jsonl", encoding="utf-8") as f:
    for line in f:
        r = json.loads(line)
        if r.get("error"): continue
        lab, rel = parse_response(r["raw"])
        if rel is None or lab != "entailment" or r["id"] not in items: continue
        P, H = items[r["id"]]
        rel_s1 = drop_core5(rel, P, H)
        if rel_s1:
            s55_cnt += 1
            for x in rel_s1:
                by_item[r["id"]].add(x)

# 2. Sonnet 4.5 (5 runs)
s45_cnt = 0
with open(ROOT / "data" / "authors_saved_outputs_8llms_5runs.csv", encoding="utf-8-sig", newline="") as f:
    for r in csv.DictReader(f):
        if r["model"] != "anthropic/claude-sonnet-4.5": continue
        if r.get("error") and r["error"].strip(): continue
        lab, rel = parse_response(r["raw_response"])
        if rel is None or lab != "entailment" or r["ID"] not in items: continue
        P, H = items[r["ID"]]
        rel_s1 = drop_core5(rel, P, H)
        if rel_s1:
            s45_cnt += 1
            for x in rel_s1:
                by_item[r["ID"]].add(x)

tasks = []
total_rels = 0
for idx, (iid, rels) in enumerate(sorted(by_item.items())):
    P, H = items[iid]
    rel_list = sorted([list(x) for x in rels])
    total_rels += len(rel_list)
    tasks.append({
        "idx": idx,
        "id": iid,
        "premise": P,
        "hypothesis": H,
        "relations": rel_list,
    })

out = ROOT / "results" / "contextual_verifier_inputs.json"
out.write_text(json.dumps(tasks, ensure_ascii=False, indent=2), encoding="utf-8")
print(f"Sonnet 5.5 non-empty S1 runs: {s55_cnt} | Sonnet 4.5 non-empty S1 runs: {s45_cnt}")
print(f"Deduplicated unique items to verify: {len(tasks)} | Total unique (item, rel) pairs: {total_rels}")
print(f"Saved to {out}")
