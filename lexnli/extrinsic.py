"""Extrinsic evaluation (paper §6.2): LLM-generated lexical relations as a KB for LangPro.

one-shot : LLM(prompt of §B) -> relations -> filter -> LangPro (with / without its built-in WordNet)
agentic  : if the proof fails, a *critic* prompt receives P, H, the attempted KB and the prover outcome and
           diagnoses missing / inappropriate relations; a *refinement* call produces a revised KB; LangPro retries
           (one refinement cycle, as in the paper).
"""
from __future__ import annotations

from .data import norm_text
from .parse import parse_response
from .prompt import build_prompt
from .baselines import analyse

CRITIC = """You are a critic for a natural-language theorem prover (LangPro). The prover tried to prove that the premise entails the hypothesis using the lexical knowledge base (KB) below, but the proof FAILED (the tableau did not close).

Premise: {premise}
Hypothesis: {hypothesis}
KB used (each isa_wn(a, b) means: a is a type of b / a entails b): {kb}
Prover outcome: {outcome}

Diagnose briefly (max 4 sentences) which lexical relation is missing, wrong, in the wrong direction, or not lemmatized, so that the hypothesis would follow from the premise. Do not output a KB."""

REFINE = """You are an expert in linguistic semantics and logic. A theorem prover failed to prove that the premise entails the hypothesis with the KB you proposed.

Premise: {premise}
Hypothesis: {hypothesis}
Previous KB: {kb}
Critic's diagnosis: {analysis}

Output a revised set of lexical entailment relations, following the same formatting rules as before (lemmatized, no determiners, no prepositional phrases, no trivial modifier dropping, direction: phrase_1 is a type of phrase_2).
Output exactly:
	answer: entailment
	relations: {{ entails(phrase_1, phrase_2), ... }}"""


def one_shot_prompt(premise: str, hypothesis: str) -> str:
    return build_prompt(premise, hypothesis)


def relations_from_raw(raw: str) -> list[tuple[str, str]]:
    _, rels = parse_response(raw)
    return sorted(rels or [])


def filter_kb(rels: list[tuple[str, str]], premise: str, hypothesis: str) -> list[str]:
    """Keep relations whose arguments are grounded in the problem: every content word of arg1 occurs (as word or
    lemma) in the premise and every content word of arg2 in the hypothesis. Both the original and the lemma form
    are kept (additive). Identical-argument pairs are dropped. Returns KB strings  isa_wn(a, b)."""
    p, h = analyse(premise), analyse(hypothesis)
    pw = {t[0] for t in p} | {t[1] for t in p}
    hw = {t[0] for t in h} | {t[1] for t in h}
    out: list[str] = []
    for a, b in rels:
        a, b = norm_text(a), norm_text(b)
        if not a or not b or a == b or "," in a or "," in b or "(" in a + b:
            continue
        if all(w in pw for w in a.split()) and all(w in hw for w in b.split()):
            for x in (f"isa_wn({a}, {b})",):
                if x not in out:
                    out.append(x)
    return out
