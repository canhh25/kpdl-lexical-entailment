"""Improvements that needed new model calls: validator-feedback refine (CRITIC/Self-Refine) and align-first prompt
(Noble et al.), compared with the baseline and with the offline improvements. Bootstrap CIs over problems."""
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

items = load_items(); byid = {it.id: it for it in items}; lem = ContextLemmatizer()
CORE = ["R_det", "R_aux", "R_pp", "R_trivial", "R_self"]

def read(path, key="raw"):
    runs = collections.defaultdict(dict)
    for l in open(path):
        r = json.loads(l)
        if r["error"]: continue
        lab, rel = parse_response(r[key])
        if rel is not None: runs[r["run"]][r["id"]] = (lab, rel)
    return runs

def score(run): return per_item_scores(items, {i: rel for i, (_, rel) in run.items()}, labels={i: lab for i, (lab, _) in run.items()})
def drop(run, enforce=CORE): return {i: (lab, filter_lex(rel, byid[i], enforce, lem)[0]) for i, (lab, rel) in run.items()}
def vote_run(runs, enforce=None):
    out = {}
    for it in items:
        o = [r[it.id] for r in runs if it.id in r]
        if o:
            lab, rel = vote(o)
            out[it.id] = (lab, filter_lex(rel, it, enforce, lem)[0] if enforce else rel)
    return out

rows_all = []
for model, n_base in (("haiku", 5), ("sonnet", 3)):
    base = read(f"results/llm_{model}_intrinsic.jsonl"); base = [base[k] for k in sorted(base)]
    ref_path = f"results/llm_{model}_refine_intrinsic.jsonl"
    ref = read(ref_path)                                   # (run, id) -> revised output, only for violating outputs
    refined, refined_drop = [], []
    for k, b in enumerate(base, start=1):
        r = {i: (ref[k][i] if i in ref.get(k, {}) else v) for i, v in b.items()}
        refined.append(r); refined_drop.append(drop(r))
    S = {"S0 baseline": [score(r) for r in base],
         "S1 drop violating (validator)": [score(drop(r)) for r in base],
         "S4 refine with validator feedback (LLM revises)": [score(r) for r in refined],
         "S4b refine + drop remaining violations": [score(r) for r in refined_drop]}
    al = read(f"results/llm_{model}_align_intrinsic.jsonl")
    if al:
        al = [al[k] for k in sorted(al)]
        S[f"S5 align-first prompt ({len(al)} runs)"] = [score(r) for r in al]
        S["S5b align-first + drop violating"] = [score(drop(r)) for r in al]
        if len(al) >= 3:
            S["S5c align-first + vote + drop"] = [score(vote_run(al, CORE))]
    S["S2/S3 baseline vote + drop"] = [score(vote_run(base, CORE))]
    df = pd.DataFrame(compare(items, S, "S0 baseline")); df.insert(0, "model", model); rows_all.append(df)
    print("\n===", model); print(df.drop(columns="model").to_string(index=False))
pd.concat(rows_all).to_csv("results/improve_llm_claude.csv", index=False)
