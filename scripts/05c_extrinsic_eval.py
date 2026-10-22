"""Steps B-C of the extrinsic experiment (paper Table 4), for one LLM.

B. one-shot: LLM-generated LEX -> filter -> LangPro   (LLM_1 : WordNet off ;  LLM_1^WN : WordNet on)
C. agentic : if the proof failed -> critic -> refinement -> filter -> LangPro   (LLM_a, LLM_a^WN)
Baseline   : LangPro + WordNet only (results/langpro_wordnet_only_1000.json)
"""
import sys, json
sys.path.insert(0, "/home/user/kpdl")
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from lexnli.langpro import Problem, prove_batch
from lexnli.llm import call_claude
from lexnli.extrinsic import relations_from_raw, filter_kb, CRITIC, REFINE

model = sys.argv[1]
R = Path("/home/user/kpdl/results")
probs = {p["id"]: p for p in map(json.loads, open("/home/user/kpdl/data/snli_train_entailment_1k.jsonl"))}
gen = {}
for line in open(R / f"llm_{model}_extrinsic_oneshot.jsonl"):
    r = json.loads(line)
    if not r["error"]:
        gen[r["id"]] = r["raw"]
ids = [i for i in probs if i in gen]
print("problems with a generated KB:", len(ids))

def kb_of(raw, pid):
    return filter_kb(relations_from_raw(raw), probs[pid]["premise"], probs[pid]["hypothesis"])

kb1 = {i: kb_of(gen[i], i) for i in ids}
print("non-empty one-shot KBs:", sum(bool(v) for v in kb1.values()), " avg size", sum(len(v) for v in kb1.values()) / len(kb1))

def prove(kbs, wordnet):
    P = [Problem(i, [probs[i]["premise"]], probs[i]["hypothesis"], kbs[i]) for i in ids]
    return {r.pid: r for r in prove_batch(P, wordnet=wordnet, timeout=30, workers=4)}

out = {"model": model, "n": len(ids), "kb1": kb1}
res = {}
for wn in (False, True):
    key = "LLM1_WN" if wn else "LLM1"
    res[key] = prove(kb1, wn)
    print(key, "proved:", sum(r.status == "entailment" for r in res[key].values()), flush=True)

# ---- agentic refinement for problems whose proof failed ----
cache_path = R / f"llm_{model}_extrinsic_agentic_calls.json"
cache = json.loads(cache_path.read_text()) if cache_path.exists() else {}

def agent_kb(pid, prev_kb, outcome):
    key = f"{pid}|{'; '.join(prev_kb)}|{outcome}"
    if key in cache:
        return cache[key]
    p = probs[pid]
    crit = call_claude(CRITIC.format(premise=p["premise"], hypothesis=p["hypothesis"], kb="; ".join(prev_kb) or "(empty)", outcome=outcome), model)
    ref = call_claude(REFINE.format(premise=p["premise"], hypothesis=p["hypothesis"], kb="; ".join(prev_kb) or "(empty)", analysis=crit["raw"]), model)
    cache[key] = {"analysis": crit["raw"], "raw": ref["raw"], "error": crit["error"] or ref["error"]}
    return cache[key]

for wn in (False, True):
    base_key = "LLM1_WN" if wn else "LLM1"
    key = "LLMa_WN" if wn else "LLMa"
    failed = [i for i in ids if res[base_key][i].status != "entailment"]
    print(f"{key}: refining {len(failed)} failed problems", flush=True)
    with ThreadPoolExecutor(6) as ex:
        refined = dict(zip(failed, ex.map(lambda i: agent_kb(i, kb1[i], res[base_key][i].status), failed)))
    cache_path.write_text(json.dumps(cache))
    kb2 = dict(kb1)
    for i, r in refined.items():
        if not r["error"]:
            kb2[i] = kb_of(r["raw"], i)
    only_failed = {i: kb2[i] for i in ids}
    rr = prove(only_failed, wn)
    # a problem solved in the first attempt stays solved
    res[key] = {i: (res[base_key][i] if res[base_key][i].status == "entailment" else rr[i]) for i in ids}
    print(key, "proved:", sum(r.status == "entailment" for r in res[key].values()), flush=True)
    out[f"kb2_{key}"] = {i: kb2[i] for i in failed}

out["proved"] = {k: sorted(i for i, r in v.items() if r.status == "entailment") for k, v in res.items()}
out["status_counts"] = {k: {s: sum(r.status == s for r in v.values()) for s in {r.status for r in v.values()}} for k, v in res.items()}
(R / f"extrinsic_{model}.json").write_text(json.dumps(out, indent=1))
print({k: len(v) for k, v in out["proved"].items()})
