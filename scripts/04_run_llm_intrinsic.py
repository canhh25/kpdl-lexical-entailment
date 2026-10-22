import sys
sys.path.insert(0, "/home/user/kpdl")
from pathlib import Path
from lexnli.data import load_items
from lexnli.llm import run_model
model, nruns, workers = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
run_model(load_items(), model, list(range(1, nruns + 1)), Path(f"/home/user/kpdl/results/llm_{model}_intrinsic.jsonl"), workers=workers)
print("DONE", model)
