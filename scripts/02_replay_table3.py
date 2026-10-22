"""Re-score the authors' saved raw LLM answers (8 LLMs x 5 runs x 362 problems) with OUR parser + scorer
and compare with paper Table 3. No model calls."""
import sys, json
sys.path.insert(0, "/home/user/kpdl")
import numpy as np, pandas as pd
from lexnli.data import load_items
from lexnli.parse import parse_response
from lexnli.lemma import ContextLemmatizer
from lexnli.scoring import evaluate_run

items = load_items()
df = pd.read_csv("/home/user/kpdl/data/authors_saved_outputs_8llms_5runs.csv", encoding="utf-8-sig")
lem = ContextLemmatizer()

PAPER = {  # Table 3: EM, rawF1, dLem, dUn, dLemUn, P, R
 "anthropic/claude-sonnet-4.5": (58.2, 73.1, .9, .6, 1.5, 64.5, 84.2),
 "google/gemini-3.1-flash-lite": (57.9, 72.3, .4, .0, .4, 64.4, 82.6),
 "google/gemini-3.5-flash": (58.1, 71.9, 1.0, .4, 1.4, 63.6, 82.6),
 "openai/gpt-5.4": (57.5, 69.3, .7, .4, 1.1, 61.0, 80.2),
 "anthropic/claude-haiku-4.5": (50.6, 67.2, 1.6, .0, 1.6, 57.1, 81.8),
 "openai/gpt-5.4-mini": (38.7, 56.0, 7.3, .3, 7.8, 46.3, 71.0),
 "openai/gpt-oss-20b": (44.0, 55.0, 4.5, .2, 4.7, 48.8, 63.0),
 "google/gemma-3-4b-it": (14.1, 30.6, 11.5, .1, 12.1, 21.4, 53.8),
}
rows = []
for model, g in df.groupby("model"):
    per_run = []
    for rep, gr in g.groupby("repeat"):
        preds, labels = {}, {}
        for r in gr.itertuples(index=False):
            if isinstance(r.error, str) and r.error.strip():
                continue                                    # API error -> not evaluated (Support < 100)
            lab, rel = parse_response(r.raw_response)
            if rel is None:
                continue
            preds[r.ID], labels[r.ID] = rel, lab
        raw = evaluate_run(items, preds, labels=labels)
        lm = evaluate_run(items, preds, labels=labels, lemmatize=lem)
        un = evaluate_run(items, preds, labels=labels, order_agnostic=True)
        both = evaluate_run(items, preds, labels=labels, lemmatize=lem, order_agnostic=True)
        # sanity variant: score only the relation set (ignore the label), as in the repo's REPORT.md
        nolab = evaluate_run(items, preds, labels=None)
        per_run.append(dict(support=100 * raw.n / len(items), em=raw.em * 100, f1=raw.f1 * 100, p=raw.precision * 100,
                            r=raw.recall * 100, dlem=(lm.f1 - raw.f1) * 100, dun=(un.f1 - raw.f1) * 100,
                            dboth=(both.f1 - raw.f1) * 100, em_nolab=nolab.em * 100, f1_nolab=nolab.f1 * 100, p_nolab=nolab.precision*100))
    d = pd.DataFrame(per_run)
    m, s = d.mean(), d.std(ddof=1)
    rows.append(dict(model=model, support=m.support, EM=m.em, EM_sd=s.em, F1=m.f1, F1_sd=s.f1, dLem=m.dlem, dUn=m.dun,
                     dLemUn=m.dboth, P=m.p, R=m.r, EM_nolabel=m.em_nolab, F1_nolabel=m.f1_nolab, P_nolabel=m.p_nolab))
res = pd.DataFrame(rows).sort_values("F1", ascending=False)
res["paper_EM"] = res.model.map(lambda k: PAPER[k][0]); res["paper_F1"] = res.model.map(lambda k: PAPER[k][1])
res["paper_P"] = res.model.map(lambda k: PAPER[k][5]); res["paper_R"] = res.model.map(lambda k: PAPER[k][6])
res["paper_dLemUn"] = res.model.map(lambda k: PAPER[k][4])
pd.set_option("display.width", 250)
print(res[["model","support","EM","paper_EM","F1","paper_F1","P","paper_P","R","paper_R","dLemUn","paper_dLemUn"]].round(1).to_string(index=False))
print("\n-- label ignored (score relations only) --")
print(res[["model","EM_nolabel","F1_nolabel","P_nolabel"]].round(1).to_string(index=False))
res.to_csv("/home/user/kpdl/results/table3_replay_authors_outputs.csv", index=False)
