"""Experiment: Semantic plausibility filter (DeBERTa-v3-NLI + WordNet guard + variant dedup)
inspired by NLDR (Shi et al., ACL 2025) and ProoFVer (Krishna et al., TACL 2022).

Runs completely offline (0 API cost) across:
- 8 authors' saved LLMs (14,480 raw outputs)
- Claude Haiku 5.5 (5 runs) & Claude Sonnet 5.5 (3 runs)

Uses the exact same scoring, bootstrap CI 95% (B=1000, seed=0), a priori gold-flag <= 3.5%
calibration rule, and 2-way split-half leakage check as scripts/08, 09, 12.
"""
from __future__ import annotations

import collections
import csv
import json
import re
import sys
import time
from dataclasses import dataclass, field
from pathlib import Path

import numpy as np
import torch
from nltk import pos_tag, word_tokenize
from nltk.corpus import wordnet as wn
from nltk.stem import WordNetLemmatizer
from transformers import AutoModelForSequenceClassification, AutoTokenizer

ROOT = Path(__file__).resolve().parents[1]
DATA_DIR = ROOT / "data"
RES_DIR = ROOT / "results"

# --- Minimal standalone copies of lexnli helpers (no pandas dependency) ---
ANNOTATORS = ["Ettore_KB", "Jorryt_KB", "Lasha_KB", "Stefan_KB"]
ALT = "Alternative_KB"
_PAIR = re.compile(r"\(\s*([^(),]+?)\s*,\s*([^()]+?)\s*\)")


def norm_text(s: str) -> str:
    s = s.strip().strip("?").strip().strip("'\"").lower()
    return re.sub(r"\s+", " ", s)


def parse_lex_cell(cell: str | None):
    if cell is None:
        return None
    cell = str(cell).strip()
    if not cell or cell.lower() == "nan":
        return None
    if cell == "NO_RELATION":
        return frozenset()
    return frozenset((norm_text(a), norm_text(b)) for a, b in _PAIR.findall(cell))


@dataclass
class Item:
    id: str
    dataset: str
    split: str
    premise: str
    hypothesis: str
    gold_label: str
    refs: dict[str, frozenset] = field(default_factory=dict)

    @property
    def ref_sets(self):
        return list(self.refs.values())


def load_items() -> list[Item]:
    items = []
    with open(DATA_DIR / "all_usable_items_362.csv", encoding="utf-8-sig", newline="") as f:
        for r in csv.DictReader(f):
            it = Item(r["ID"], r["dataset"], r["split"], r["premise"], r["hypothesis"], r["gold_label"])
            for col in [ALT] + ANNOTATORS:
                lex = parse_lex_cell(r.get(col))
                if lex is not None:
                    it.refs[col] = lex
            items.append(it)
    return items


# Import pure-python lexnli modules directly (mock minimal pandas stub since data.py imports pandas)
import types
_pd_stub = types.ModuleType("pandas")
_pd_stub.isna = lambda x: x is None or (isinstance(x, float) and np.isnan(x))
sys.modules.setdefault("pandas", _pd_stub)
sys.path.insert(0, str(ROOT))
from lexnli.parse import parse_response  # noqa: E402
from lexnli.scoring import ItemScore, per_item_scores, score_item  # noqa: E402
from lexnli.evalx import compare, metrics, to_arrays  # noqa: E402

# Contextual lemmatizer (identical to lexnli/lemma.py)
_WNL = WordNetLemmatizer()
_TAG_CACHE: dict[str, tuple[tuple[str, str], ...]] = {}


def wn_pos(tag: str) -> str | None:
    return {"J": "a", "V": "v", "N": "n", "R": "r"}.get(tag[:1])


def _tag_sent(sentence: str):
    if sentence not in _TAG_CACHE:
        toks = word_tokenize(sentence)
        _TAG_CACHE[sentence] = tuple((w.lower(), t) for w, t in pos_tag(toks))
    return _TAG_CACHE[sentence]


def _find_span(arg_toks: list[str], tagged):
    n, words = len(arg_toks), [w for w, _ in tagged]
    return [tuple(t for _, t in tagged[i : i + n]) for i in range(len(words) - n + 1) if words[i : i + n] == arg_toks]


class ContextLemmatizer:
    def __init__(self):
        self._cache: dict[tuple[str, str], str] = {}

    def arg(self, arg: str, item: Item) -> str:
        key = (item.id, arg)
        if key in self._cache:
            return self._cache[key]
        toks = [w.lower() for w in word_tokenize(arg)]
        out = arg
        if toks:
            tag_seqs = []
            for sent in (item.premise, item.hypothesis):
                tag_seqs += _find_span(toks, _tag_sent(sent))
            if tag_seqs and all(s == tag_seqs[0] for s in tag_seqs):
                lem = []
                for w, t in zip(toks, tag_seqs[0]):
                    p = wn_pos(t)
                    lem.append(_WNL.lemmatize(w, p) if p else w)
                out = " ".join(lem)
        self._cache[key] = out
        return out

    def lex(self, lex: frozenset, item: Item) -> frozenset:
        return frozenset((self.arg(a, item), self.arg(b, item)) for a, b in lex)


# Core 5 deterministic rules (identical to lexnli/validate.py)
DET = {"a", "an", "the", "this", "that", "these", "those"}
AUX = {"is", "are", "was", "were", "be", "been", "being", "am", "will", "would", "'s"}
PREP = {
    "in", "on", "at", "with", "of", "for", "by", "from", "into", "onto", "under", "near", "behind", "beside",
    "between", "through", "inside", "against", "among", "around", "across", "during", "without", "within",
}


def violates_core5(rel: tuple[str, str], item: Item, lem: ContextLemmatizer) -> bool:
    a, b = rel
    ta, tb = a.lower().split(), b.lower().split()
    if any(t in DET for t in ta + tb):
        return True
    if any(t in AUX for t in ta + tb) or (ta and ta[0] == "to") or (tb and tb[0] == "to"):
        return True
    if (len(ta) >= 2 and any(t in PREP for t in ta)) or (len(tb) >= 2 and any(t in PREP for t in tb)):
        return True
    la, lb = lem.arg(a, item), lem.arg(b, item)
    xa, xb = la.lower().split(), lb.lower().split()
    if len(xb) < len(xa) and any(xa[i : i + len(xb)] == xb for i in range(len(xa) - len(xb) + 1)):
        return True
    if xa == xb:
        return True
    return False


def filter_core5(lex: frozenset, item: Item, lem: ContextLemmatizer) -> frozenset:
    return frozenset(r for r in lex if not violates_core5(r, item, lem))


# WordNet guard (ProoFVer-style lexical knowledge check)
_WN_CACHE: dict[tuple[str, str], bool] = {}


def wn_entails(a: str, b: str) -> bool:
    key = (a, b)
    if key in _WN_CACHE:
        return _WN_CACHE[key]
    sa = wn.synsets(a.replace(" ", "_"))
    sb = set(wn.synsets(b.replace(" ", "_")))
    ok = False
    if sa and sb:
        for s in sa:
            if s in sb:
                ok = True
                break
            # hypernym / instance_hypernym / entailment / similar_to closure (depth <= 6)
            frontier = {s}
            seen = {s}
            for _ in range(6):
                nxt = set()
                for cur in frontier:
                    for rel_s in cur.hypernyms() + cur.instance_hypernyms() + cur.entailments() + cur.similar_tos():
                        if rel_s in sb:
                            ok = True
                            break
                        if rel_s not in seen:
                            seen.add(rel_s)
                            nxt.add(rel_s)
                    if ok:
                        break
                if ok or not nxt:
                    break
                frontier = nxt
            if ok:
                break
    _WN_CACHE[key] = ok
    return ok


def dedup_variants(lex: frozenset, item: Item, lem: ContextLemmatizer) -> frozenset:
    """Remove duplicate variants of the same relation that collapse after lemmatization."""
    seen: dict[tuple[str, str], tuple[str, str]] = {}
    for a, b in sorted(lex, key=lambda x: (len(x[0]) + len(x[1]), x)):
        k = (lem.arg(a, item), lem.arg(b, item))
        if k not in seen:
            seen[k] = (a, b)
    return frozenset(seen.values())


def load_all_runs(items: list[Item]):
    all_models: dict[str, list[dict[str, tuple[str, frozenset]]]] = {}
    # 1. Claude 5.5
    for m in ("haiku", "sonnet"):
        runs = collections.defaultdict(dict)
        with open(RES_DIR / f"llm_{m}_intrinsic.jsonl", encoding="utf-8") as f:
            for line in f:
                r = json.loads(line)
                if r.get("error"):
                    continue
                lab, rel = parse_response(r["raw"])
                if rel is not None:
                    runs[r["run"]][r["id"]] = (lab, rel)
        all_models[f"claude-{m}-5.5"] = [runs[k] for k in sorted(runs)]

    # 2. Authors' 8 saved LLMs
    by_model = collections.defaultdict(lambda: collections.defaultdict(dict))
    with open(DATA_DIR / "authors_saved_outputs_8llms_5runs.csv", encoding="utf-8-sig", newline="") as f:
        for r in csv.DictReader(f):
            if r.get("error") and r["error"].strip():
                continue
            lab, rel = parse_response(r["raw_response"])
            if rel is not None:
                by_model[r["model"]][int(r["repeat"])][r["ID"]] = (lab, rel)
    for m in sorted(by_model):
        all_models[m] = [by_model[m][k] for k in sorted(by_model[m])]
    return all_models


def score_nli_pairs(pairs: list[tuple[str, str]], model_name: str = "cross-encoder/nli-deberta-v3-small", batch_size: int = 64):
    """Return {pair: {'ent': max_ent_prob, 'con': min_con_prob, 'ent_raw': ..., 'ent_tpl': ...}}."""
    t0 = time.time()
    print(f"Loading NLI model: {model_name} ...")
    tokenizer = AutoTokenizer.from_pretrained(model_name)
    model = AutoModelForSequenceClassification.from_pretrained(model_name)
    device = "cuda" if torch.cuda.is_available() else "cpu"
    model.to(device).eval()

    # Check label mapping (for cross-encoder/nli-deberta-v3-*: 0=contradiction, 1=entailment, 2=neutral)
    id2label = {int(k): v.lower() for k, v in model.config.id2label.items()}
    print("Model labels:", id2label, "on", device)
    ent_idx = next(i for i, l in id2label.items() if "entail" in l)
    con_idx = next(i for i, l in id2label.items() if "contra" in l)

    def run_batch(Premises: list[str], Hypotheses: list[str]):
        ents, cons = [], []
        with torch.no_grad():
            for i in range(0, len(Premises), batch_size):
                enc = tokenizer(
                    Premises[i : i + batch_size],
                    Hypotheses[i : i + batch_size],
                    padding=True,
                    truncation=True,
                    max_length=64,
                    return_tensors="pt",
                ).to(device)
                logits = model(**enc).logits
                probs = torch.softmax(logits, dim=-1).cpu().numpy()
                ents.extend(probs[:, ent_idx].tolist())
                cons.extend(probs[:, con_idx].tolist())
        return ents, cons

    # Template 1: bare phrase pair (a -> b)
    p1 = [a for a, _ in pairs]
    h1 = [b for _, b in pairs]
    ent1, con1 = run_batch(p1, h1)

    # Template 2: contextualized generic frame ("Something is {a}." -> "Something is {b}.")
    p2 = [f"There is {a}." for a, _ in pairs]
    h2 = [f"There is {b}." for _, b in pairs]
    ent2, con2 = run_batch(p2, h2)

    out = {}
    for pair, e1, c1, e2, c2 in zip(pairs, ent1, con1, ent2, con2):
        # Take max entailment across templates so nouns/verbs/adjectives aren't penalized by a single frame
        out[pair] = {
            "ent": max(e1, e2),
            "con": min(c1, c2),
            "ent_bare": e1,
            "ent_tpl": e2,
        }
    print(f"Scored {len(pairs)} unique pairs in {time.time() - t0:.1f}s")
    return out


def fp_breakdown(items_by_id: dict[str, Item], all_models: dict, lem: ContextLemmatizer, filter_fn):
    """Exact same 6 FP categories as scripts/06_error_analysis.py on the 8 authors' LLMs."""
    cats = collections.Counter()
    for m, runs in all_models.items():
        if m.startswith("claude-haiku-5.5") or m.startswith("claude-sonnet-5.5"):
            continue
        for run in runs:
            for iid, (lab, rel) in run.items():
                it = items_by_id[iid]
                rel_f = filter_fn(rel, it)
                refs_l = {k: lem.lex(v, it) for k, v in it.refs.items()}
                pred_l = lem.lex(rel_f, it)
                sc = score_item(pred_l, refs_l)
                best = refs_l[sc.best_ref]
                allref = set().union(*refs_l.values())
                for (a, b) in pred_l:
                    if (a, b) in best:
                        continue
                    if (b, a) in best:
                        c = "direction_swapped"
                    elif (a, b) in allref:
                        c = "valid_in_other_reference"
                    elif b in a.split() and len(a.split()) > len(b.split()):
                        c = "modifier_dropping(a=…b)"
                    elif " " in b and not any(" " in x for x, _ in best):
                        c = "phrasal/multiword_over-specific"
                    elif not best:
                        c = "unneeded_when_LEX_empty"
                    else:
                        c = "other_semantic_or_extra"
                    cats[c] += 1
    return dict(cats)


def main():
    items = load_items()
    byid = {it.id: it for it in items}
    lem = ContextLemmatizer()
    all_models = load_all_runs(items)

    # Collect all unique relations from gold + all model outputs after core5
    unique_pairs = set()
    gold_rels = []
    for it in items:
        for lex in it.refs.values():
            for r in lex:
                unique_pairs.add(r)
                gold_rels.append((it.id, r))
    for m, runs in all_models.items():
        for run in runs:
            for iid, (_, rel) in run.items():
                for r in rel:
                    unique_pairs.add(r)

    unique_list = sorted(unique_pairs)
    print(f"Total items: {len(items)} | Gold rel instances: {len(gold_rels)} | Unique (a,b) pairs: {len(unique_list)}")

    cache_path = RES_DIR / "nli_pair_scores_deberta_small.json"
    if cache_path.exists():
        raw_cache = json.load(open(cache_path, encoding="utf-8"))
        nli_scores = {tuple(k.split(" ||| ")): v for k, v in raw_cache.items()}
        missing = [p for p in unique_list if p not in nli_scores]
        if missing:
            nli_scores.update(score_nli_pairs(missing))
            json.dump({f"{a} ||| {b}": v for (a, b), v in nli_scores.items()}, open(cache_path, "w", encoding="utf-8"))
    else:
        nli_scores = score_nli_pairs(unique_list)
        json.dump({f"{a} ||| {b}": v for (a, b), v in nli_scores.items()}, open(cache_path, "w", encoding="utf-8"))

    # --- 1. A priori calibration on gold relations (gold flag <= 3.5%) ---
    print("\n=== Calibration curve on gold relations (DeBERTa-v3-small NLI + WordNet guard) ===")
    calib_rows = []
    best_tau_nli = 0.0
    best_tau_nli_wn = 0.0
    for tau in [0.02, 0.05, 0.10, 0.15, 0.20, 0.25, 0.30, 0.40, 0.50, 0.60, 0.70]:
        flag_nli = sum(1 for _, r in gold_rels if nli_scores[r]["ent"] < tau) / len(gold_rels) * 100
        flag_wn = sum(1 for _, r in gold_rels if (nli_scores[r]["ent"] < tau and not wn_entails(*r))) / len(gold_rels) * 100
        # Also compute precision of flagged predicted relations on authors' 8 LLMs (after core5)
        n_flag_pred, n_false_pred = 0, 0
        for m, runs in all_models.items():
            if m.startswith("claude-haiku-5.5") or m.startswith("claude-sonnet-5.5"):
                continue
            for run in runs:
                for iid, (_, rel) in run.items():
                    it = byid[iid]
                    all_gold = set().union(*it.refs.values())
                    for r in filter_core5(rel, it, lem):
                        if nli_scores[r]["ent"] < tau and not wn_entails(*r):
                            n_flag_pred += 1
                            if r not in all_gold:
                                n_false_pred += 1
        err_prec = (100 * n_false_pred / n_flag_pred) if n_flag_pred else 0.0
        calib_rows.append({
            "tau": tau,
            "gold_flag_nli_pct": round(flag_nli, 2),
            "gold_flag_nli_wn_pct": round(flag_wn, 2),
            "pred_flagged_8llms": n_flag_pred,
            "flagged_truly_wrong_pct": round(err_prec, 1),
        })
        if flag_nli <= 3.5:
            best_tau_nli = tau
        if flag_wn <= 3.5:
            best_tau_nli_wn = tau
        print(f"  tau={tau:4.2f} | gold_flag(NLI)={flag_nli:5.2f}% | gold_flag(NLI+WN)={flag_wn:5.2f}% | pred_flagged={n_flag_pred:5d} | truly_wrong={err_prec:5.1f}%")

    print(f"\nSelected a priori thresholds (gold flag <= 3.5%): tau_NLI={best_tau_nli}, tau_NLI+WN={best_tau_nli_wn}")

    # --- 2. Evaluate all 10 models with Bootstrap CI 95% (B=1000, seed=0) ---
    def apply_sys(runs, fn):
        out_runs = []
        for run in runs:
            f_run = {i: (lab, fn(rel, byid[i])) for i, (lab, rel) in run.items()}
            out_runs.append(per_item_scores(items, {i: rel for i, (_, rel) in f_run.items()}, labels={i: lab for i, (lab, _) in f_run.items()}))
        return out_runs

    def f_s0(rel, it): return rel
    def f_s1(rel, it): return filter_core5(rel, it, lem)
    def f_s1_nli(rel, it): return frozenset(r for r in filter_core5(rel, it, lem) if nli_scores[r]["ent"] >= best_tau_nli)
    def f_s1_nli_wn(rel, it): return frozenset(r for r in filter_core5(rel, it, lem) if (nli_scores[r]["ent"] >= best_tau_nli_wn or wn_entails(*r)))
    def f_s1_nli_wn_dedup(rel, it): return dedup_variants(f_s1_nli_wn(rel, it), it, lem)

    results_vs_s0 = []
    results_vs_s1 = []
    print("\n=== Results on all 10 models (B=1000 bootstrap CI 95%) ===")
    for m, runs in all_models.items():
        S = {
            "S0 baseline": apply_sys(runs, f_s0),
            "S1 5-rules": apply_sys(runs, f_s1),
            f"S1+NLI (tau={best_tau_nli})": apply_sys(runs, f_s1_nli),
            f"S1+NLI+WN (tau={best_tau_nli_wn})": apply_sys(runs, f_s1_nli_wn),
            f"S1+NLI+WN+Dedup": apply_sys(runs, f_s1_nli_wn_dedup),
        }
        r_s0 = compare(items, S, "S0 baseline", B=1000, seed=0)
        r_s1 = compare(items, S, "S1 5-rules", B=1000, seed=0)
        for row in r_s0:
            results_vs_s0.append({"model": m, **row})
        for row in r_s1:
            results_vs_s1.append({"model": m, **row})
        s0_f1 = r_s0[0]["F1"]
        s1_f1 = r_s0[1]["F1"]
        nli_wn_row = r_s1[3]
        dedup_row = r_s1[4]
        print(
            f"  {m:30s} | S0={s0_f1:4.1f} | S1={s1_f1:4.1f} | S1+NLI+WN={nli_wn_row['F1']:4.1f} "
            f"(d vs S1: {nli_wn_row['dF1']:+4.1f} {nli_wn_row['dF1_CI']}) | +Dedup={dedup_row['F1']:4.1f} (d vs S1: {dedup_row['dF1']:+4.1f} {dedup_row['dF1_CI']})"
        )

    # --- 3. Split-half leakage check (select tau on half A, measure on half B, both directions) ---
    rng = np.random.default_rng(42)
    perm = rng.permutation(len(items))
    halves = ([items[i] for i in perm[: len(items) // 2]], [items[i] for i in perm[len(items) // 2 :]])
    split_rows = []
    tau_grid = [0.02, 0.05, 0.10, 0.15, 0.20, 0.25, 0.30, 0.40, 0.50]
    for direction, (cal_items, eval_items) in enumerate([(halves[0], halves[1]), (halves[1], halves[0])], start=1):
        cal_gold = [r for it in cal_items for lex in it.refs.values() for r in lex]
        tau_cal = 0.0
        for tau in tau_grid:
            fg = sum(1 for r in cal_gold if (nli_scores[r]["ent"] < tau and not wn_entails(*r))) / len(cal_gold) * 100
            if fg <= 3.5:
                tau_cal = tau
        for m, runs in all_models.items():
            eval_s1 = []
            eval_s1_nli = []
            for run in runs:
                r1 = {it.id: (run[it.id][0], filter_core5(run[it.id][1], it, lem)) for it in eval_items if it.id in run}
                r2 = {
                    it.id: (
                        run[it.id][0],
                        dedup_variants(
                            frozenset(r for r in r1[it.id][1] if (nli_scores[r]["ent"] >= tau_cal or wn_entails(*r))),
                            it,
                            lem,
                        ),
                    )
                    for it in eval_items
                    if it.id in run
                }
                eval_s1.append(per_item_scores(eval_items, {i: rel for i, (_, rel) in r1.items()}, labels={i: lab for i, (lab, _) in r1.items()}))
                eval_s1_nli.append(per_item_scores(eval_items, {i: rel for i, (_, rel) in r2.items()}, labels={i: lab for i, (lab, _) in r2.items()}))
            m1 = metrics(to_arrays(eval_items, eval_s1))["F1"]
            m2 = metrics(to_arrays(eval_items, eval_s1_nli))["F1"]
            split_rows.append({"direction": direction, "tau_cal": tau_cal, "model": m, "F1_S1": round(m1, 2), "F1_S1_NLI": round(m2, 2), "dF1_vs_S1": round(m2 - m1, 2)})

    pos_cnt = sum(1 for r in split_rows if r["dF1_vs_S1"] > 0)
    mean_d = np.mean([r["dF1_vs_S1"] for r in split_rows])
    print(f"\n=== Split-half check (S1+NLI+WN+Dedup vs S1, 20 measurements) ===")
    print(f"  Mean dF1 vs S1: {mean_d:+.2f} | Positive: {pos_cnt}/20")

    # --- 4. FP breakdown (Table IX before S0, after S1, after S1+NLI+WN+Dedup) ---
    fp_s0 = fp_breakdown(byid, all_models, lem, f_s0)
    fp_s1 = fp_breakdown(byid, all_models, lem, f_s1)
    fp_new = fp_breakdown(byid, all_models, lem, f_s1_nli_wn_dedup)
    print("\n=== False-Positive Breakdown on 8 Authors' LLMs ===")
    for k in sorted(fp_s0, key=lambda x: -fp_s0[x]):
        v0, v1, v2 = fp_s0.get(k, 0), fp_s1.get(k, 0), fp_new.get(k, 0)
        red = 100 * (v0 - v2) / v0 if v0 else 0.0
        print(f"  {k:34s} | S0={v0:5d} | S1={v1:5d} | S1+NLI+WN+Dedup={v2:5d} | total reduction={red:5.1f}%")
    print(f"  {'TOTAL FP':34s} | S0={sum(fp_s0.values()):5d} | S1={sum(fp_s1.values()):5d} | S1+NLI+WN+Dedup={sum(fp_new.values()):5d}")

    # Save summary JSON
    out_summary = {
        "nli_model": "cross-encoder/nli-deberta-v3-small",
        "tau_nli": best_tau_nli,
        "tau_nli_wn": best_tau_nli_wn,
        "calibration": calib_rows,
        "results_vs_s0": results_vs_s0,
        "results_vs_s1": results_vs_s1,
        "split_half": {"mean_dF1_vs_S1": round(float(mean_d), 2), "positive_of_20": pos_cnt, "rows": split_rows},
        "fp_breakdown": {"S0": fp_s0, "S1": fp_s1, "S1_NLI_WN_Dedup": fp_new},
    }
    out_path = RES_DIR / "semantic_nli_filter_results.json"
    json.dump(out_summary, open(out_path, "w", encoding="utf-8"), indent=2)
    print(f"\nSaved full results to {out_path}")


if __name__ == "__main__":
    main()
