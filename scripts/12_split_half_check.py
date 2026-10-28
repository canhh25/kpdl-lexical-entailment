"""Leakage check for the validator: rules are SELECTED on half A of the problems (gold-flag rate <= 3.5 %) and the
gain is MEASURED on the disjoint half B (and vice versa). Averaged over the 10 models available."""
import sys, json, collections, random
sys.path.insert(0, "/home/user/kpdl")
import numpy as np, pandas as pd
from lexnli.data import load_items
from lexnli.parse import parse_response
from lexnli.lemma import ContextLemmatizer
from lexnli.scoring import per_item_scores, aggregate
from lexnli.validate import violations, filter_lex, RULES

items = load_items(); lem = ContextLemmatizer()
ids = [it.id for it in items]; random.Random(0).shuffle(ids)
half = {"A": set(ids[: len(ids) // 2]), "B": set(ids[len(ids) // 2:])}

def gold_rates(sub):
    c = collections.Counter(); n = 0
    for it in items:
        if it.id not in sub: continue
        seen = set()
        for ref in it.ref_sets:
            for rel in ref:
                if rel in seen: continue
                seen.add(rel); n += 1
                for v in violations(rel, it, lem): c[v] += 1
    return {r: 100 * c[r] / n for r in RULES}

def load(model):
    runs = collections.defaultdict(dict)
    if model in ("haiku", "sonnet"):
        for l in open(f"results/llm_{model}_intrinsic.jsonl"):
            r = json.loads(l)
            if r["error"]: continue
            lab, rel = parse_response(r["raw"])
            if rel is not None: runs[r["run"]][r["id"]] = (lab, rel)
    else:
        d = pd.read_csv("data/authors_saved_outputs_8llms_5runs.csv", encoding="utf-8-sig"); d = d[(d.model == model) & d.error.isna()]
        for r in d.itertuples(index=False):
            lab, rel = parse_response(r.raw_response)
            if rel is not None: runs[r.repeat][r.ID] = (lab, rel)
    return [runs[k] for k in sorted(runs)]

d = pd.read_csv("data/authors_saved_outputs_8llms_5runs.csv", encoding="utf-8-sig")
models = ["haiku", "sonnet"] + sorted(d.model.unique())
rows = []
for sel, ev in (("A", "B"), ("B", "A")):
    rates = gold_rates(half[sel]); enforce = [r for r in RULES if rates[r] <= 3.5]
    print(f"rules selected on half {sel}:", enforce, {r: round(v, 1) for r, v in rates.items()})
    sub = [it for it in items if it.id in half[ev]]
    for m in models:
        runs = load(m); f0, f1, e0, e1 = [], [], [], []
        for run in runs:
            p0 = {i: rel for i, (_, rel) in run.items()}; lab = {i: l for i, (l, _) in run.items()}
            p1 = {it.id: filter_lex(p0[it.id], it, enforce, lem)[0] for it in sub if it.id in p0}
            a0 = aggregate(list(per_item_scores(sub, p0, labels=lab).values())); a1 = aggregate(list(per_item_scores(sub, p1, labels=lab).values()))
            f0.append(a0.f1); f1.append(a1.f1); e0.append(a0.em); e1.append(a1.em)
        rows.append(dict(select=sel, evaluate=ev, model=m, F1_before=100 * np.mean(f0), F1_after=100 * np.mean(f1), dF1=100 * (np.mean(f1) - np.mean(f0)), dEM=100 * (np.mean(e1) - np.mean(e0))))
df = pd.DataFrame(rows); df.to_csv("results/validator_split_half.csv", index=False)
print(df.round(1).to_string(index=False))
print("\nmean dF1 on held-out half: %.2f ; models with dF1>0: %d / %d" % (df.dF1.mean(), (df.dF1 > 0).sum(), len(df)))
