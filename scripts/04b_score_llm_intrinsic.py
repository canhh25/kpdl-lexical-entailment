"""Score our fresh Claude runs exactly like Table 3 (raw / +lemma / +unordered / both) and Table 5."""
import sys, json
sys.path.insert(0, "/home/user/kpdl")
import pandas as pd
from lexnli.data import load_items
from lexnli.parse import parse_response
from lexnli.lemma import ContextLemmatizer
from lexnli.scoring import evaluate_run
items = load_items(); lem = ContextLemmatizer()
rows = []
for name in sys.argv[1:]:
    rs = [json.loads(l) for l in open(f"/home/user/kpdl/results/llm_{name}_intrinsic.jsonl")]
    served = {r["served_model"] for r in rs if r["served_model"]}
    runs = {}
    for r in rs:
        runs.setdefault(r["run"], []).append(r)
    per = []
    for run, rr in sorted(runs.items()):
        preds, labels = {}, {}
        for r in rr:
            if r["error"]: continue
            lab, rel = parse_response(r["raw"])
            if rel is None: continue
            preds[r["id"]], labels[r["id"]] = rel, lab
        if len(preds) < 300: continue                         # incomplete run (still in progress)
        raw = evaluate_run(items, preds, labels=labels)
        t5 = evaluate_run(items, preds, labels=labels, drop_non_entailment=True)
        lm = evaluate_run(items, preds, labels=labels, lemmatize=lem)
        un = evaluate_run(items, preds, labels=labels, order_agnostic=True)
        bo = evaluate_run(items, preds, labels=labels, lemmatize=lem, order_agnostic=True)
        per.append(dict(n=raw.n, EM=raw.em*100, F1=raw.f1*100, P=raw.precision*100, R=raw.recall*100, dLem=(lm.f1-raw.f1)*100,
                        dUn=(un.f1-raw.f1)*100, dBoth=(bo.f1-raw.f1)*100, t5_support=100*t5.n/len(items), t5_EM=t5.em*100, t5_F1=t5.f1*100,
                        t5_P=t5.precision*100, t5_R=t5.recall*100, non_ent=100*sum(v=="non-entailment" for v in labels.values())/len(labels)))
    d = pd.DataFrame(per); m, s = d.mean(), d.std(ddof=1)
    rows.append(dict(model="/".join(served), runs=len(d), **{k: round(m[k],1) for k in d.columns}, EM_sd=round(s.EM,1), F1_sd=round(s.F1,1)))
out = pd.DataFrame(rows); pd.set_option("display.width", 250); print(out.T.to_string())
out.to_csv("/home/user/kpdl/results/table3_ours_claude.csv", index=False)
