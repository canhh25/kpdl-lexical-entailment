"""Improvement 3a (CRITIC / Self-Refine with an EXTERNAL tool): outputs that violate a rule get one revision round in
which the LLM sees exactly which relations broke which rule (feedback produced by the deterministic validator)."""
import sys, json
sys.path.insert(0, "/home/user/kpdl")
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from lexnli.data import load_items
from lexnli.parse import parse_response
from lexnli.prompt import build_prompt
from lexnli.llm import call_claude
from lexnli.validate import violations, feedback_text

model = sys.argv[1]
CORE = {"R_det", "R_aux", "R_pp", "R_trivial", "R_self"}
items = {it.id: it for it in load_items()}
out_path = Path(f"/home/user/kpdl/results/llm_{model}_refine_intrinsic.jsonl")
done = {(json.loads(l)["run"], json.loads(l)["id"]) for l in out_path.read_text().splitlines()} if out_path.exists() else set()
todo = []
for l in open(f"/home/user/kpdl/results/llm_{model}_intrinsic.jsonl"):
    r = json.loads(l)
    if r["error"] or (r["run"], r["id"]) in done:
        continue
    lab, rel = parse_response(r["raw"])
    if not rel:
        continue
    it = items[r["id"]]
    bad = [(x, [v for v in violations(x, it) if v in CORE]) for x in sorted(rel)]
    bad = [(x, v) for x, v in bad if v]
    if bad:
        todo.append((r, it, bad))
print(model, "outputs to revise:", len(todo), flush=True)

TAIL = ("\n\nAutomatic checker feedback on the output above (these relations violate the formatting rules):\n{fb}\n\n"
        "Revise the output: remove or correct only the relations listed above, keep all other relations, and follow all rules.\n"
        "Output exactly in one of the following formats:\n\tanswer: entailment\n\trelations: {{ ... }}\n\tor\n\tanswer: non-entailment\n\ncorrect output:")

def work(t):
    r, it, bad = t
    fb = "\n".join("- " + feedback_text(x, v) for x, v in bad)
    prompt = build_prompt(it.premise, it.hypothesis) + " " + r["raw"] + TAIL.format(fb=fb)
    res = call_claude(prompt, model)
    return {"run": r["run"], "id": r["id"], "model": model, "n_violating": len(bad), **res}

with ThreadPoolExecutor(6) as ex, out_path.open("a") as fh:
    for i, res in enumerate(ex.map(work, todo), 1):
        fh.write(json.dumps(res, ensure_ascii=False) + "\n"); fh.flush()
        if i % 40 == 0: print(i, "/", len(todo), flush=True)
print("DONE")
