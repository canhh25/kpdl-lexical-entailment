"""Call a hosted LLM (Claude family, through the headless `claude -p` CLI) with the paper's prompt.

Each (model, run, problem) is one independent, stateless call: no tools, no session persistence, a neutral
system prompt, the paper's prompt as the single user message. Default sampling / reasoning settings of the
model are used (the paper also does not pin top_p, seed or reasoning effort). Results are cached in JSONL
so that long runs can be resumed.
"""
from __future__ import annotations

import json
import os
import subprocess
import threading
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

from .data import Item
from .prompt import build_prompt

SYSTEM = "You are a helpful assistant."
WORKDIR = Path("/home/user/kpdl/work/llm_cwd")
_lock = threading.Lock()


def call_claude(prompt: str, model: str, timeout: float = 180.0, retries: int = 2) -> dict:
    WORKDIR.mkdir(parents=True, exist_ok=True)
    env = {k: v for k, v in os.environ.items() if k != "MAX_THINKING_TOKENS"}   # model defaults, no forced thinking
    cmd = ["claude", "-p", "--model", model, "--tools", "", "--system-prompt", SYSTEM, "--no-session-persistence",
           "--disable-slash-commands", "--output-format", "json"]
    last = ""
    for attempt in range(retries + 1):
        try:
            pr = subprocess.run(cmd, input=prompt, capture_output=True, text=True, timeout=timeout, cwd=WORKDIR, env=env)
            out = json.loads(pr.stdout)
            if out.get("is_error"):
                raise RuntimeError(str(out.get("result"))[:200])
            used = next(iter(out.get("modelUsage", {"?": {}})))
            return {"raw": out["result"], "cost": out.get("total_cost_usd", 0.0), "served_model": used, "error": ""}
        except Exception as e:  # noqa: BLE001
            last = f"{type(e).__name__}: {e}"
            time.sleep(2 * (attempt + 1))
    return {"raw": "", "cost": 0.0, "served_model": "", "error": last}


def run_model(items: list[Item], model: str, runs: list[int], out_path: Path, workers: int = 8, limit: int | None = None,
              prompt_fn=None):
    """Run all (run, item) calls not yet present in out_path. Appends one JSON line per call."""
    done = set()
    if out_path.exists():
        for line in out_path.read_text().splitlines():
            r = json.loads(line)
            if not r["error"]:
                done.add((r["run"], r["id"]))
    todo = [(run, it) for run in runs for it in items[:limit] if (run, it.id) not in done]
    print(f"[{model}] {len(done)} cached, {len(todo)} to run", flush=True)

    def work(run, it):
        res = call_claude((prompt_fn or build_prompt)(it.premise, it.hypothesis), model)
        return {"run": run, "id": it.id, "model": model, **res}

    n = 0
    with ThreadPoolExecutor(workers) as ex, out_path.open("a") as fh:
        futs = [ex.submit(work, run, it) for run, it in todo]
        for f in as_completed(futs):
            r = f.result()
            with _lock:
                fh.write(json.dumps(r, ensure_ascii=False) + "\n")
                fh.flush()
            n += 1
            if n % 50 == 0:
                print(f"[{model}] {n}/{len(todo)}", flush=True)
