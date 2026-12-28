import json
from pathlib import Path

CAND_PATH = Path(r"D:\KPDL\kbprojection\kpdl-lexical-entailment\results\backtracking_candidates.json")
OUT_PATH = Path(r"D:\KPDL\kbprojection\kpdl-lexical-entailment\results\backtracking_decisions.json")

pairs = json.loads(CAND_PATH.read_text(encoding="utf-8"))
log(f"Loaded {len(pairs)} candidate pairs for Logic-LM++ pairwise backtracking judge.")

# Split into 6 batches (~14 pairs each) and randomize/alternate A/B order to prevent position bias
BATCH_SIZE = 14
batches = []
for b_idx in range(0, len(pairs), BATCH_SIZE):
    chunk = pairs[b_idx : b_idx + BATCH_SIZE]
    items_for_prompt = []
    meta = []
    for j, p in enumerate(chunk):
        idx = b_idx + j
        swap = (idx % 2 == 1)  # even: A=S1, B=S4; odd: A=S4, B=S1
        cand_a = {"label": p["s4_label"], "relations": p["s4_rels"]} if swap else {"label": p["s1_label"], "relations": p["s1_rels"]}
        cand_b = {"label": p["s1_label"], "relations": p["s1_rels"]} if swap else {"label": p["s4_label"], "relations": p["s4_rels"]}
        items_for_prompt.append({
            "idx": idx,
            "premise": p["premise"],
            "hypothesis": p["hypothesis"],
            "A": cand_a,
            "B": cand_b,
        })
        meta.append({"idx": idx, "model": p["model"], "run": p["run"], "id": p["id"], "swap": swap})
    batches.append((b_idx // BATCH_SIZE + 1, items_for_prompt, meta))

SCHEMA = {
    "type": "object",
    "properties": {
        "decisions": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "idx": {"type": "integer"},
                    "winner": {"type": "string", "enum": ["A", "B"]},
                    "reason": {"type": "string"},
                },
                "required": ["idx", "winner", "reason"],
            },
        }
    },
    "required": ["decisions"],
}

SYSTEM_GUIDE = """You are a strict semantic judge for the LEX-NLI (Lexical Entailment Explanation) task, implementing the pairwise Backtracking Agent from Logic-LM++.
Given an entailment pair (Premise P, Hypothesis H) and two candidate structured explanations A and B (each has an NLI label and a set of directed lexical entailment relations [a, b] meaning a ⊑ b, i.e., a is semantically more specific than or equivalent to b):
Choose which candidate (A or B) is BETTER according to the LEX-NLI criteria:
1. Label correctness: P entails H, so 'entailment' is preferred over 'non-entailment' when P clearly entails H.
2. Semantic soundness: every relation [a, b] must be commonsense-valid in the direction a ⊑ b (e.g., [chinchilla, small animal] is valid; [person, cook] is invalid unless reversed under negation).
3. Minimality & completeness: include all lexical relations strictly needed to bridge P to H, WITHOUT redundant/unnecessary relations (empty set [] is best when H follows purely syntactically from P).
4. Format cleanliness: lemmatized phrases, no determiners, no auxiliaries, no prepositional phrases, no trivial modifier-dropping.
Do not use any tools. Return your decisions for EVERY item idx in the batch via the finish tool."""

phase("Pairwise Judging (6 parallel batches)")

def make_batch_agent(batch_tuple):
    b_num, items_list, _ = batch_tuple
    prompt = (
        f"{SYSTEM_GUIDE}\n\n"
        f"Evaluate all {len(items_list)} pairs below and return one decision (winner: 'A' or 'B' + brief 1-sentence reason) per idx:\n\n"
        f"{json.dumps(items_list, ensure_ascii=False, indent=2)}"
    )
    return agent(prompt, SCHEMA, role=f"Pairwise Judge Batch {b_num}", model="flash")

results = await parallel(batches, make_batch_agent)

all_decisions = {}
for (_, _, meta), res in zip(batches, results):
    meta_by_idx = {m["idx"]: m for m in meta}
    for d in res["decisions"]:
        idx = d["idx"]
        if idx not in meta_by_idx:
            continue
        m = meta_by_idx[idx]
        w = d["winner"]
        # Map back to S1 vs S4
        chosen = ("S4" if w == "A" else "S1") if m["swap"] else ("S1" if w == "A" else "S4")
        all_decisions[f"{m['model']}|{m['run']}|{m['id']}"] = {
            "model": m["model"],
            "run": m["run"],
            "id": m["id"],
            "chosen": chosen,
            "reason": d["reason"],
        }

OUT_PATH.write_text(json.dumps(all_decisions, ensure_ascii=False, indent=2), encoding="utf-8")
s4_cnt = sum(1 for v in all_decisions.values() if v["chosen"] == "S4")
s1_cnt = sum(1 for v in all_decisions.values() if v["chosen"] == "S1")
log(f"Completed {len(all_decisions)}/{len(pairs)} judgments: S4 chosen={s4_cnt}, S1 (backtrack) chosen={s1_cnt}")
print(json.dumps({"judged": len(all_decisions), "S4": s4_cnt, "S1_backtrack": s1_cnt}))
