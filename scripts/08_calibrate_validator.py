"""Calibrate the rule validator: how often does each rule flag (i) GOLD relations, (ii) PREDICTED relations,
and what share of the flagged predicted relations are false positives (w.r.t. the best reference, lemma-scored)?
A rule is worth enforcing if it rarely flags gold relations and flags mostly false positives."""
import sys, json, collections
sys.path.insert(0, "/home/user/kpdl")
import pandas as pd
from lexnli.data import load_items
from lexnli.parse import parse_response
from lexnli.lemma import ContextLemmatizer
from lexnli.scoring import score_item
from lexnli.validate import violations, RULES

items = {it.id: it for it in load_items()}
lem = ContextLemmatizer()

gold = collections.Counter(); ngold = 0
for it in items.values():
    seen = set()
    for ref in it.ref_sets:
        for rel in ref:
            if rel in seen: continue
            seen.add(rel); ngold += 1
            for v in violations(rel, it, lem): gold[v] += 1

def load_preds():
    src = {}
    for m in ("haiku", "sonnet"):
        rows = []
        for l in open(f"/home/user/kpdl/results/llm_{m}_intrinsic.jsonl"):
            r = json.loads(l)
            if not r["error"]: rows.append((r["id"], r["raw"]))
        src[f"claude-{m}-5.5 (ours)"] = rows
    d = pd.read_csv("/home/user/kpdl/data/authors_saved_outputs_8llms_5runs.csv", encoding="utf-8-sig")
    d = d[d.error.isna()]
    src["authors' 8 LLMs"] = list(zip(d.ID, d.raw_response))
    return src

res = []
for name, rows in load_preds().items():
    tot = 0; flag = collections.Counter(); flag_fp = collections.Counter(); fp_all = 0
    for iid, raw in rows:
        it = items[iid]; lab, rel = parse_response(raw)
        if not rel: continue
        rl = {k: lem.lex(v, it) for k, v in it.refs.items()}
        sc = score_item(lem.lex(rel, it), rl); best = rl[sc.best_ref]
        for r in rel:
            tot += 1; rlem = (lem.arg(r[0], it), lem.arg(r[1], it)); is_fp = rlem not in best; fp_all += is_fp
            for v in violations(r, it, lem):
                flag[v] += 1; flag_fp[v] += is_fp
    for v in RULES:
        res.append(dict(source=name, rule=v, gold_flag_pct=100 * gold[v] / ngold, pred_flag_pct=100 * flag[v] / tot,
                        fp_share_of_flagged_pct=100 * flag_fp[v] / max(flag[v], 1), base_fp_pct=100 * fp_all / tot))
df = pd.DataFrame(res); pd.set_option("display.width", 200)
print("gold relations (unique):", ngold)
print(df.round(1).to_string(index=False))
df.to_csv("/home/user/kpdl/results/validator_calibration.csv", index=False)
