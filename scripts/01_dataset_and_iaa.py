"""Reproduce paper Table 2: dataset statistics + annotator performance (annotator-vs-rest)."""
import sys, json
sys.path.insert(0, "/home/user/kpdl")
import pandas as pd
from lexnli.data import load_items, dataset_statistics, ANNOTATORS, ALT
from lexnli.scoring import score_item, aggregate

items = load_items()
stats = dataset_statistics(items)
print("== Dataset statistics (ours) ==")
for k, v in stats.items():
    print(f"  {k:32s} {v if isinstance(v, int) else round(v, 1)}")

rows = []
for col in ANNOTATORS:
    sc = []
    for it in items:
        if col not in it.refs:
            continue
        rest = {k: v for k, v in it.refs.items() if k != col}   # other annotators (+ the 4th LEX if present)
        sc.append(score_item(it.refs[col], rest))
    m = aggregate(sc)
    rows.append({"annotator": col.replace("_KB", ""), "n": m.n, "EM": round(100 * m.em, 1), "microF1": round(100 * m.f1, 1)})
df = pd.DataFrame(rows)
paper = pd.read_csv("/home/user/kpdl/data/paper_table2_iaa_scores.csv")[["annotator", "paper_exact_match_percent", "paper_micro_f1_percent"]]
df = df.merge(paper, on="annotator").rename(columns={"paper_exact_match_percent": "paper_EM", "paper_micro_f1_percent": "paper_microF1"})
print("\n== Annotator vs rest: ours vs paper Table 2 ==\n", df.to_string(index=False))
print("mean ours  EM %.1f  F1 %.1f | paper 80.9 / 84.9" % (df.EM.mean(), df.microF1.mean()))
json.dump({"stats": stats, "iaa": df.to_dict("records")}, open("/home/user/kpdl/results/table2_ours.json", "w"), indent=1)
