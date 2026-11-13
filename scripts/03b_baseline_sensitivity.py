"""Sensitivity of the WordNet baselines to the choices the paper does not fix:
(a) which WordNet relations the transitive closure follows, (b) maximum span length of WordNet & Rules.
Paper (Table 3): Rules EM 50.0 F1 51.0 P 70.2 R 40.0 | Oracle EM 64.1 F1 70.5 P 100 R 54.4.  No model calls."""
import sys
sys.path.insert(0, "/home/user/kpdl")
from functools import lru_cache
import pandas as pd
from lexnli.data import load_items
from lexnli.scoring import score_item, aggregate
from lexnli import baselines as B

items = load_items()


def make_closure(rels):
    @lru_cache(maxsize=None)
    def clo(syn):
        seen, stack = {syn}, [syn]
        while stack:
            s = stack.pop()
            nx = []
            if "hyp" in rels: nx += s.hypernyms()
            if "inst" in rels: nx += s.instance_hypernyms()
            if "ent" in rels: nx += s.entailments()
            if "sim" in rels: nx += s.similar_tos()
            for t in nx:
                if t not in seen:
                    seen.add(t); stack.append(t)
        return frozenset(seen)
    return clo


def metrics(preds):
    m = aggregate([score_item(p, it.refs) for p, it in zip(preds, items)])
    return 100 * m.em, 100 * m.f1, 100 * m.precision, 100 * m.recall


def oracle_preds():
    out = []
    for it in items:
        def key(c):
            s = score_item(c, it.refs); d = 2 * s.tp + s.fp + s.fn
            return (2 * s.tp / d if d else 1.0, s.tp, -s.fp, -s.fn)
        out.append(max(B.wordnet_oracle_candidates(it), key=key))
    return out


variants = {"hypernym": {"hyp"}, "hypernym+instance": {"hyp", "inst"}, "hypernym+entailment": {"hyp", "ent"},
            "hypernym+entailment+similar (nhóm dùng)": {"hyp", "ent", "sim"}, "tất cả + instance": {"hyp", "inst", "ent", "sim"}}
rows = []
for name, rels in variants.items():
    B.closure = make_closure(frozenset(rels)); B.wn_entails.cache_clear()
    o = metrics(oracle_preds())
    for L in (1, 2, 3):
        r = metrics([B.wordnet_and_rules(it, max_len=L) for it in items])
        rows.append(dict(closure=name, max_span_len=L, rules_EM=r[0], rules_F1=r[1], rules_P=r[2], rules_R=r[3], oracle_EM=o[0], oracle_F1=o[1], oracle_R=o[3]))
df = pd.DataFrame(rows)
df.to_csv("/home/user/kpdl/results/baseline_sensitivity.csv", index=False)
print("paper: Rules EM 50.0 F1 51.0 P 70.2 R 40.0 | Oracle EM 64.1 F1 70.5 R 54.4")
print(df.round(1).to_string(index=False))
