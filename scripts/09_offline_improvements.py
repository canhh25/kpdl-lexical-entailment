"""Improvements that need NO new model calls: (1) rule validator filter, (2) self-consistency vote, (3) both.
Applied to our Claude runs and, as a generalization check, to the authors' 8 saved LLMs. Before/after with bootstrap CIs."""
import sys, json, collections
sys.path.insert(0, "/home/user/kpdl")
import pandas as pd
from lexnli.data import load_items
from lexnli.parse import parse_response
from lexnli.lemma import ContextLemmatizer
from lexnli.scoring import per_item_scores
from lexnli.validate import filter_lex
from lexnli.vote import vote
from lexnli.evalx import compare

items = load_items(); byid = {it.id: it for it in items}
lem = ContextLemmatizer()
CORE = ["R_det", "R_aux", "R_pp", "R_trivial", "R_self"]          # chosen a priori from scripts/08 (gold flag <= 3.5 %)
GROUND = CORE + ["R_ground"]                                      # ablation

def load_runs(model):
    """-> {run: {id: (label, rels)}}"""
    runs = collections.defaultdict(dict)
    if model in ("haiku", "sonnet"):
        for l in open(f"/home/user/kpdl/results/llm_{model}_intrinsic.jsonl"):
            r = json.loads(l)
            if r["error"]: continue
            lab, rel = parse_response(r["raw"])
            if rel is not None: runs[r["run"]][r["id"]] = (lab, rel)
    else:
        d = pd.read_csv("/home/user/kpdl/data/authors_saved_outputs_8llms_5runs.csv", encoding="utf-8-sig")
        d = d[(d.model == model) & d.error.isna()]
        for r in d.itertuples(index=False):
            lab, rel = parse_response(r.raw_response)
            if rel is not None: runs[r.repeat][r.ID] = (lab, rel)
    return [runs[k] for k in sorted(runs)]

def apply_filter(run, enforce):
    return {i: (lab, filter_lex(rel, byid[i], enforce, lem)[0]) for i, (lab, rel) in run.items()}

def score(run):
    return per_item_scores(items, {i: rel for i, (_, rel) in run.items()}, labels={i: lab for i, (lab, _) in run.items()})

def vote_run(runs, enforce=None):
    out = {}
    for it in items:
        outs = [r[it.id] for r in runs if it.id in r]
        if not outs: continue
        lab, rel = vote(outs)
        if enforce: rel = filter_lex(rel, it, enforce, lem)[0]
        out[it.id] = (lab, rel)
    return out

def systems_for(model):
    runs = load_runs(model)
    S = {"S0 baseline (single runs)": [score(r) for r in runs],
         "S1 + validator (5 rules)": [score(apply_filter(r, CORE)) for r in runs],
         "S1b + validator (+ground)": [score(apply_filter(r, GROUND)) for r in runs]}
    if len(runs) >= 3:
        S["S2 vote (majority)"] = [score(vote_run(runs))]
        S["S3 vote + validator"] = [score(vote_run(runs, CORE))]
    return S

all_rows = []
for model in ["haiku", "sonnet"]:
    rows = compare(items, systems_for(model), "S0 baseline (single runs)")
    df = pd.DataFrame(rows); df.insert(0, "model", model); all_rows.append(df)
    print("\n===", model); print(df.drop(columns="model").to_string(index=False))
pd.concat(all_rows).to_csv("/home/user/kpdl/results/improve_offline_claude.csv", index=False)

# generalization: the authors' 8 LLMs (5 runs each, saved raw outputs) - only EM/F1 deltas
gen = []
d = pd.read_csv("/home/user/kpdl/data/authors_saved_outputs_8llms_5runs.csv", encoding="utf-8-sig")
for model in sorted(d.model.unique()):
    rows = compare(items, systems_for(model), "S0 baseline (single runs)", B=300)
    for r in rows: gen.append({"model": model, **r})
g = pd.DataFrame(gen); g.to_csv("/home/user/kpdl/results/improve_offline_authors8.csv", index=False)
print("\n=== authors' 8 LLMs (generalization)")
print(g[["model", "system", "EM", "P", "R", "F1", "dF1", "dF1_CI", "dEM"]].to_string(index=False))
