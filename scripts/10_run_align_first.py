"""Improvement 3b (Noble et al. 2025, meta-prompting): same prompt + a one-line intermediate alignment before the answer."""
import sys
sys.path.insert(0, "/home/user/kpdl")
from pathlib import Path
from functools import partial
from lexnli.data import load_items
from lexnli.llm import run_model
from lexnli.prompt import build_prompt
model, nruns, workers = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
run_model(load_items(), model, list(range(1, nruns + 1)), Path(f"/home/user/kpdl/results/llm_{model}_align_intrinsic.jsonl"),
          workers=workers, prompt_fn=partial(build_prompt, align_first=True))
print("DONE", model)
