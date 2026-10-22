"""Step A of the extrinsic experiment: one-shot LEX generation (paper prompt) for the 1,000 SNLI problems."""
import sys, json
sys.path.insert(0, "/home/user/kpdl")
from pathlib import Path
from types import SimpleNamespace
from lexnli.llm import run_model
model = sys.argv[1]
items = [SimpleNamespace(id=p["id"], premise=p["premise"], hypothesis=p["hypothesis"])
         for p in map(json.loads, open("/home/user/kpdl/data/snli_train_entailment_1k.jsonl"))]
run_model(items, model, [1], Path(f"/home/user/kpdl/results/llm_{model}_extrinsic_oneshot.jsonl"), workers=6)
print("DONE")
