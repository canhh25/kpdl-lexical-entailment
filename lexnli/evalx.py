"""Before/after comparison with problem-level bootstrap.

A *system* = list of runs; each run = {problem id -> ItemScore}. Reported numbers are means over runs (a voted
system has one run). Confidence intervals resample the 362 problems (same resample for every system), so the CI of a
paired difference (system - baseline) is meaningful even when the systems are strongly correlated.
"""
from __future__ import annotations

import numpy as np

from .data import Item


def to_arrays(items: list[Item], runs: list[dict]):
    """-> arrays tp, fp, fn, em, valid of shape (R, N)."""
    R, N = len(runs), len(items)
    a = {k: np.zeros((R, N)) for k in ("tp", "fp", "fn", "em", "valid")}
    for r, run in enumerate(runs):
        for j, it in enumerate(items):
            s = run.get(it.id)
            if s is None:
                continue
            a["tp"][r, j], a["fp"][r, j], a["fn"][r, j], a["em"][r, j], a["valid"][r, j] = s.tp, s.fp, s.fn, float(s.exact), 1.0
    return a


def metrics(a: dict, idx: np.ndarray | None = None) -> dict:
    """Mean over runs of EM / P / R / F1 (in %). idx = resampled problem indices."""
    g = (lambda x: x) if idx is None else (lambda x: x[:, idx])
    tp, fp, fn, em, v = (g(a[k]) for k in ("tp", "fp", "fn", "em", "valid"))
    TP, FP, FN = tp.sum(1), fp.sum(1), fn.sum(1)
    P = np.where(TP + FP > 0, TP / np.maximum(TP + FP, 1), 1.0)
    R = np.where(TP + FN > 0, TP / np.maximum(TP + FN, 1), 1.0)
    F = np.where(2 * TP + FP + FN > 0, 2 * TP / np.maximum(2 * TP + FP + FN, 1), 1.0)
    EM = (em * v).sum(1) / np.maximum(v.sum(1), 1)
    return {"EM": 100 * EM.mean(), "P": 100 * P.mean(), "R": 100 * R.mean(), "F1": 100 * F.mean()}


def compare(items: list[Item], systems: dict[str, list[dict]], baseline: str, B: int = 1000, seed: int = 0):
    """Return rows: system, EM, P, R, F1, F1 CI, dF1 vs baseline with CI, share of resamples where dF1 > 0."""
    arr = {k: to_arrays(items, runs) for k, runs in systems.items()}
    rng = np.random.default_rng(seed)
    idxs = rng.integers(0, len(items), size=(B, len(items)))
    boot = {k: np.array([metrics(a, ix)["F1"] for ix in idxs]) for k, a in arr.items()}
    boot_em = {k: np.array([metrics(a, ix)["EM"] for ix in idxs]) for k, a in arr.items()}
    rows = []
    for k, a in arr.items():
        m = metrics(a)
        d = boot[k] - boot[baseline]
        de = boot_em[k] - boot_em[baseline]
        rows.append({"system": k, **{x: round(m[x], 1) for x in ("EM", "P", "R", "F1")},
                     "F1_CI": f"[{np.percentile(boot[k], 2.5):.1f}, {np.percentile(boot[k], 97.5):.1f}]",
                     "dF1": round(m["F1"] - metrics(arr[baseline])["F1"], 1), "dF1_CI": f"[{np.percentile(d, 2.5):.1f}, {np.percentile(d, 97.5):.1f}]",
                     "dEM": round(m["EM"] - metrics(arr[baseline])["EM"], 1), "dEM_CI": f"[{np.percentile(de, 2.5):.1f}, {np.percentile(de, 97.5):.1f}]",
                     "P(dF1>0)": round(float((d > 0).mean()), 3) if k != baseline else None})
    return rows
