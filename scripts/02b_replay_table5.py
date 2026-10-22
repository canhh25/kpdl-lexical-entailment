import sys
sys.path.insert(0, "/home/user/kpdl")
import pandas as pd
from lexnli.data import load_items
from lexnli.parse import parse_response
from lexnli.scoring import evaluate_run
items = load_items()
df = pd.read_csv("/home/user/kpdl/data/authors_saved_outputs_8llms_5runs.csv", encoding="utf-8-sig")
PAPER = {"google/gemini-3.1-flash-lite": (89.0, 65.1, 77.8, 70.7, 86.6), "anthropic/claude-sonnet-4.5": (91.7, 63.5, 76.9, 69.2, 86.7),
 "openai/gpt-5.4": (85.7, 67.0, 76.6, 68.8, 86.4), "google/gemini-3.5-flash": (95.2, 61.0, 74.3, 66.0, 85.0),
 "anthropic/claude-haiku-4.5": (89.0, 56.8, 72.1, 62.2, 85.8), "openai/gpt-oss-20b": (77.5, 56.7, 66.9, 60.1, 75.3),
 "openai/gpt-5.4-mini": (86.9, 44.5, 60.9, 50.8, 75.8), "google/gemma-3-4b-it": (92.5, 14.9, 31.3, 21.9, 55.0)}
rows = []
for model, g in df.groupby("model"):
    runs = []
    for rep, gr in g.groupby("repeat"):
        preds, labels = {}, {}
        for r in gr.itertuples(index=False):
            if isinstance(r.error, str) and r.error.strip(): continue
            lab, rel = parse_response(r.raw_response)
            if rel is None: continue
            preds[r.ID], labels[r.ID] = rel, lab
        m = evaluate_run(items, preds, labels=labels, drop_non_entailment=True)
        runs.append((100*m.n/len(items), 100*m.em, 100*m.f1, 100*m.precision, 100*m.recall))
    mm = pd.DataFrame(runs).mean()
    rows.append([model, *mm.round(1).tolist(), *PAPER[model]])
out = pd.DataFrame(rows, columns=["model","support","EM","F1","P","R","p_support","p_EM","p_F1","p_P","p_R"]).sort_values("F1", ascending=False)
print(out.to_string(index=False)); out.to_csv("/home/user/kpdl/results/table5_replay_authors_outputs.csv", index=False)
