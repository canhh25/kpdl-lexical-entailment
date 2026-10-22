"""Baselines of Table 3 (Empty LEX, WordNet&Rules, WordNet&Oracle) re-implemented and compared with the paper."""
import sys
sys.path.insert(0, "/home/user/kpdl")
import pandas as pd
from lexnli.data import load_items
from lexnli.scoring import score_item, aggregate, unordered
from lexnli.lemma import ContextLemmatizer
from lexnli import baselines as B

items = load_items()
lem = ContextLemmatizer()

def run(name, predictor, oracle=False):
    sc, sc_l = [], []
    for it in items:
        if oracle:
            cands = predictor(it)
            best = max(cands, key=lambda c: (lambda s: (2*s.tp/(2*s.tp+s.fp+s.fn) if 2*s.tp+s.fp+s.fn else 1.0, s.tp, -s.fp, -s.fn))(score_item(c, it.refs)))
            pred = best
        else:
            pred = predictor(it)
        sc.append(score_item(pred, it.refs))
        sc_l.append(score_item(lem.lex(pred, it), {k: lem.lex(v, it) for k, v in it.refs.items()}))
    m, ml = aggregate(sc), aggregate(sc_l)
    return dict(system=name, EM=100*m.em, F1=100*m.f1, P=100*m.precision, R=100*m.recall, dLem=100*(ml.f1-m.f1))

rows = [run("Empty LEX", B.empty_lex),
        run("WordNet & Rules", B.wordnet_and_rules),
        run("WordNet & Oracle", B.wordnet_oracle_candidates, oracle=True)]
df = pd.DataFrame(rows)
df["paper_EM"] = [37.0, 50.0, 64.1]; df["paper_F1"] = [0.0, 51.0, 70.5]; df["paper_P"] = [100.0, 70.2, 100.0]; df["paper_R"] = [0.0, 40.0, 54.4]
print(df.round(1).to_string(index=False))
df.to_csv("/home/user/kpdl/results/table3_baselines.csv", index=False)
