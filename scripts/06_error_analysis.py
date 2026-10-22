"""Quantitative error analysis of predicted LEX sets (basis for the improvement proposals)."""
import sys, json, collections
sys.path.insert(0, "/home/user/kpdl")
import numpy as np, pandas as pd
from lexnli.data import load_items
from lexnli.parse import parse_response
from lexnli.lemma import ContextLemmatizer
from lexnli.scoring import score_item, unordered, evaluate_run

items = {it.id: it for it in load_items()}
lem = ContextLemmatizer()
df = pd.read_csv("/home/user/kpdl/data/authors_saved_outputs_8llms_5runs.csv", encoding="utf-8-sig")
df = df[df.error.isna()]
rows = []
cat_counts = collections.Counter(); cat_models = collections.defaultdict(collections.Counter)
for r in df.itertuples(index=False):
    it = items[r.ID]; lab, rel = parse_response(r.raw_response)
    if rel is None: continue
    refs_l = {k: lem.lex(v, it) for k, v in it.refs.items()}
    pred_l = lem.lex(rel, it)
    sc = score_item(pred_l, refs_l)
    best = refs_l[sc.best_ref]
    allref = set().union(*refs_l.values())
    for (a, b) in pred_l:
        if (a, b) in best: continue
        if (b, a) in best: c = "direction_swapped"
        elif (a, b) in allref: c = "valid_in_other_reference"
        elif b in a.split() and len(a.split()) > len(b.split()): c = "modifier_dropping(a=…b)"
        elif " " in b and not any(" " in x for x, _ in best): c = "phrasal/multiword_over-specific"
        elif not best: c = "unneeded_when_LEX_empty"
        else: c = "other_semantic_or_extra"
        cat_counts[c] += 1; cat_models[r.model][c] += 1
    rows.append(dict(model=r.model, run=r.repeat, n_pred=len(pred_l), n_best=len(best), label=lab, empty_ref=any(len(x)==0 for x in refs_l.values())))
d = pd.DataFrame(rows)
print("avg predicted relations per problem (entailment answers):\n", d[d.label=='entailment'].groupby('model').n_pred.mean().round(2).to_string())
print("\nshare predicted non-entailment (gold: 360/362 entailment):\n", (d.label=='non-entailment').groupby(d.model).mean().mul(100).round(1).to_string())
print("\nshare of problems with a gold-empty ref where model outputs >=1 relation:\n",
      d[(d.empty_ref)&(d.label=='entailment')].assign(any=lambda x:x.n_pred>0).groupby('model')['any'].mean().mul(100).round(1).to_string())
tot = sum(cat_counts.values())
print("\nFalse-positive relation types (all models, lemmatized):")
for k, v in cat_counts.most_common(): print(f"  {k:36s} {v:6d}  {100*v/tot:5.1f}%")
json.dump({"fp_types": cat_counts, "per_model": {m: dict(c) for m, c in cat_models.items()},
           "avg_pred": d[d.label=='entailment'].groupby('model').n_pred.mean().to_dict(),
           "non_ent_pct": (d.label=='non-entailment').groupby(d.model).mean().mul(100).to_dict()},
          open("/home/user/kpdl/results/error_analysis.json", "w"), indent=1)

# preliminary evidence for "self-consistency" proposal: keep a relation only if predicted in >= k of the 5 runs
print("\nSelf-consistency probe (vote over 5 runs, strict POS-lemma scoring off):")
out = []
for model, g in df.groupby("model"):
    byrun = collections.defaultdict(dict)
    for r in g.itertuples(index=False):
        lab, rel = parse_response(r.raw_response)
        if rel is not None: byrun[r.repeat][r.ID] = (lab, rel)
    for k in (1, 3, 5):
        preds, labels = {}, {}
        for iid in items:
            votes = collections.Counter(); labs = []
            for run in byrun.values():
                if iid in run: labs.append(run[iid][0]); votes.update(run[iid][1])
            if not labs: continue
            preds[iid] = frozenset(x for x, c in votes.items() if c >= k); labels[iid] = collections.Counter(labs).most_common(1)[0][0]
        m = evaluate_run(list(items.values()), preds, labels=labels)
        out.append((model, k, round(100*m.em,1), round(100*m.precision,1), round(100*m.recall,1), round(100*m.f1,1)))
print(pd.DataFrame(out, columns=["model","min_votes","EM","P","R","F1"]).query("model in ['anthropic/claude-sonnet-4.5','google/gemini-3.5-flash','openai/gpt-5.4-mini','anthropic/claude-haiku-4.5']").to_string(index=False))
