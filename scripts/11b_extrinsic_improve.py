"""Extrinsic before/after: does the improved KB generation make LangPro prove more of the 1,000 SNLI entailment problems?
E0 baseline one-shot (results/extrinsic_haiku.json) | E1 + validator | E2 entailment-given prompt | E3 = E2 + validator.
LangPro results are cached per (problem, KB, WordNet on/off) so unchanged KBs are not re-proved."""
import sys, json
sys.path.insert(0, "/home/user/kpdl")
from pathlib import Path
from types import SimpleNamespace
from lexnli.langpro import Problem, prove_batch
from lexnli.extrinsic import relations_from_raw, filter_kb
from lexnli.validate import filter_lex

R = Path("/home/user/kpdl/results"); model = sys.argv[1]
CORE = ["R_det", "R_aux", "R_pp", "R_trivial", "R_self"]
probs = {p["id"]: p for p in map(json.loads, open("/home/user/kpdl/data/snli_train_entailment_1k.jsonl"))}
ids = list(probs)
raw = {}
for tag, f in (("base", f"llm_{model}_extrinsic_oneshot.jsonl"), ("given", f"llm_{model}_extrinsic_given.jsonl")):
    raw[tag] = {}
    for l in open(R / f):
        r = json.loads(l)
        if not r["error"]: raw[tag][r["id"]] = r["raw"]

def kb(tag, validate):
    out = {}
    for i in ids:
        if i not in raw[tag]: continue
        p = probs[i]; rels = relations_from_raw(raw[tag][i])
        if validate:
            it = SimpleNamespace(id=i, premise=p["premise"], hypothesis=p["hypothesis"])
            rels = sorted(filter_lex(frozenset(rels), it, CORE)[0])
        out[i] = filter_kb(rels, p["premise"], p["hypothesis"])
    return out

old = json.loads((R / f"extrinsic_{model}.json").read_text())
cache = {}                                                    # (pid, kb tuple, wn) -> proved?
for wn, key in ((False, "LLM1"), (True, "LLM1_WN")):
    proved = set(old["proved"][key])
    for i, k in old["kb1"].items():
        cache[(i, tuple(k), wn)] = i in proved

variants = {"E0 baseline one-shot": kb("base", False), "E1 + validator": kb("base", True),
            "E2 entailment-given prompt": kb("given", False), "E3 given + validator": kb("given", True)}
res = {}; proved_sets = {}
for name, kbs in variants.items():
    for wn in (False, True):
        need = [i for i in kbs if (i, tuple(kbs[i]), wn) not in cache]
        if need:
            P = [Problem(i, [probs[i]["premise"]], probs[i]["hypothesis"], kbs[i]) for i in need]
            for r in prove_batch(P, wordnet=wn, timeout=30, workers=4):
                cache[(r.pid, tuple(r.kb_used), wn)] = r.status == "entailment"
        proved = sum(cache[(i, tuple(kbs[i]), wn)] for i in kbs)
        res[(name, wn)] = proved
        proved_sets[f"{name}|wn={wn}"] = sorted(i for i in kbs if cache[(i, tuple(kbs[i]), wn)])
        print(f"{name:32s} WordNet={'on ' if wn else 'off'} proved={proved}  (re-proved {len(need)}; non-empty KB {sum(bool(v) for v in kbs.values())}, avg size {sum(len(v) for v in kbs.values())/len(kbs):.2f})", flush=True)
rows = [{"variant": n, "wordnet": w, "proved": v, "n": len(ids)} for (n, w), v in res.items()]
json.dump({"rows": rows, "proved_sets": proved_sets, "variants_kb": {k: v for k, v in variants.items()}}, open(R / f"extrinsic_improve_{model}.json", "w"), indent=1)
