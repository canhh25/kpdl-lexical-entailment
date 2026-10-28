import sys, json
sys.path.insert(0, "/home/user/kpdl")
from pathlib import Path
from functools import partial
from types import SimpleNamespace
from lexnli.llm import run_model
from lexnli.prompt import build_prompt
model = sys.argv[1]
items = [SimpleNamespace(id=p["id"], premise=p["premise"], hypothesis=p["hypothesis"])
         for p in map(json.loads, open("/home/user/kpdl/data/snli_train_entailment_1k.jsonl"))]
run_model(items, model, [1], Path(f"/home/user/kpdl/results/llm_{model}_extrinsic_given.jsonl"), workers=6,
          prompt_fn=partial(build_prompt, given_entailment=True))
print("DONE")
