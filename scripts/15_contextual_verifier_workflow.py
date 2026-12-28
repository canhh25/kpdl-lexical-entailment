import json
from pathlib import Path

IN_PATH = Path(r"D:\KPDL\kbprojection\kpdl-lexical-entailment\results\contextual_verifier_inputs.json")
OUT_PATH = Path(r"D:\KPDL\kbprojection\kpdl-lexical-entailment\results\contextual_verifier_decisions.json")

tasks = json.loads(IN_PATH.read_text(encoding="utf-8"))
log(f"Loaded {len(tasks)} unique items for Contextual Semantic Verifier.")

BATCH_SIZE = 18
batches = []
for b_idx in range(0, len(tasks), BATCH_SIZE):
    chunk = tasks[b_idx : b_idx + BATCH_SIZE]
    batches.append((b_idx // BATCH_SIZE + 1, chunk))

SCHEMA = {
    "type": "object",
    "properties": {
        "results": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "idx": {"type": "integer"},
                    "verdicts": {
                        "type": "array",
                        "items": {
                            "type": "object",
                            "properties": {
                                "a": {"type": "string"},
                                "b": {"type": "string"},
                                "verdict": {
                                    "type": "string",
                                    "enum": ["keep", "drop_unsound", "drop_redundant"],
                                },
                            },
                            "required": ["a", "b", "verdict"],
                        },
                    },
                },
                "required": ["idx", "verdicts"],
            },
        }
    },
    "required": ["results"],
}

GUIDE = """You are a Contextual Semantic Verifier for the LEX-NLI (Lexical Entailment Explanation) task, inspired by SymbCoT and Faithful-Refiner.
For each entailment pair (Premise P, Hypothesis H) and a list of candidate directed lexical entailment relations [a, b] (meaning a ⊑ b, i.e., 'a' is semantically more specific than or equivalent to 'b'):
Classify EVERY candidate relation [a, b] into one of three verdicts:
1. "keep": The relation a ⊑ b is BOTH commonsense-valid in the given direction (note: negation like 'no/not' reverses direction, e.g., [cook, person] for "No person is cooking -> No cook is cooking") AND genuinely needed to bridge a lexical gap between P and H.
2. "drop_unsound": The relation is semantically false, reversed in direction, or not generally true by commonsense (e.g., conflating unrelated scene elements, or claiming a broader term entails a narrower term).
3. "drop_redundant": The relation is NOT needed to entail H from P because:
   - H already follows syntactically/structurally from P (e.g., passive/active voice, dropping modifiers/clauses/details, existential generalization like "A man X -> There is a man X"), OR
   - The pair [a, b] is an over-specific multi-word phrase or an unnecessary duplicate when a simpler lexical bridge already covers it, OR
   - The words in [a, b] are practically identical/trivial in context.

Be careful and calibrated: ONLY choose "drop_unsound" or "drop_redundant" when you are confident the relation is genuinely wrong or unnecessary; if it is a valid, useful lexical bridge between P and H, choose "keep".
Do not call any tools. Return verdicts for EVERY item idx and EVERY candidate [a, b] via the finish tool."""

phase("Contextual Semantic Verification (16 parallel batches)")

def make_agent(batch_tuple):
    b_num, chunk = batch_tuple
    prompt_items = [
        {"idx": t["idx"], "premise": t["premise"], "hypothesis": t["hypothesis"], "relations": t["relations"]}
        for t in chunk
    ]
    prompt = (
        f"{GUIDE}\n\n"
        f"Evaluate all {len(prompt_items)} items below:\n\n"
        f"{json.dumps(prompt_items, ensure_ascii=False, indent=2)}"
    )
    return agent(prompt, SCHEMA, role=f"Semantic Verifier Batch {b_num}", model="flash")

batch_results = await parallel(batches, make_agent)

idx_to_id = {t["idx"]: t["id"] for t in tasks}
decisions = {}
counts = {"keep": 0, "drop_unsound": 0, "drop_redundant": 0}
for (_, chunk), res in zip(batches, batch_results):
    for item_res in res["results"]:
        iid = idx_to_id.get(item_res["idx"])
        if not iid:
            continue
        decisions[iid] = {}
        for v in item_res["verdicts"]:
            key = f"{v['a']} ||| {v['b']}"
            decisions[iid][key] = v["verdict"]
            counts[v["verdict"]] = counts.get(v["verdict"], 0) + 1

OUT_PATH.write_text(json.dumps(decisions, ensure_ascii=False, indent=2), encoding="utf-8")
log(f"Verified {len(decisions)}/{len(tasks)} items | verdicts: {counts}")
print(json.dumps({"items_verified": len(decisions), "verdicts": counts}))
