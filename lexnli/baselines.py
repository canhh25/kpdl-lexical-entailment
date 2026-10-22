"""Baselines of paper §6.1 / Table 3.

* Empty LEX         : always an empty LEX set.
* WordNet & Rules   : realistic rule-based baseline. spaCy lemmas + POS; candidate arguments are single- or
                      multi-word lemma spans occurring *only* in the premise (first argument) resp. *only* in the
                      hypothesis (second argument); a relation s_p ⊑ s_h is returned if WordNet validates it
                      (transitive closure of hypernymy, entailment and similarity; POS selects the senses).
* WordNet & Oracle  : peeks at the reference LEX sets and keeps all and only those relations that WordNet
                      validates -> perfect precision, recall limited by WordNet coverage.
"""
from __future__ import annotations

from functools import lru_cache

import nltk
import spacy

nltk.data.path.insert(0, "/home/user/kpdl/nltk_data")
from nltk.corpus import wordnet as wn  # noqa: E402

from .data import Item, Lex  # noqa: E402

_NLP = None


def nlp():
    global _NLP
    if _NLP is None:
        _NLP = spacy.load("en_core_web_sm", disable=["ner", "parser"])
    return _NLP


_SPACY2WN = {"NOUN": wn.NOUN, "PROPN": wn.NOUN, "VERB": wn.VERB, "ADJ": wn.ADJ, "ADV": wn.ADV, "AUX": wn.VERB}
_CONTENT = {"NOUN", "PROPN", "VERB", "ADJ", "ADV"}


@lru_cache(maxsize=None)
def analyse(sentence: str):
    """[(surface, lemma, wn_pos or None, is_content)] for each token."""
    return tuple((t.text.lower(), t.lemma_.lower(), _SPACY2WN.get(t.pos_), t.pos_ in _CONTENT) for t in nlp()(sentence))


@lru_cache(maxsize=None)
def closure(syn):
    """All synsets reachable by hypernymy / entailment / similar-to (paper footnote 11), incl. the synset itself."""
    seen, stack = {syn}, [syn]
    while stack:
        s = stack.pop()
        for nxt in s.hypernyms() + s.entailments() + s.similar_tos():
            if nxt not in seen:
                seen.add(nxt)
                stack.append(nxt)
    return frozenset(seen)


@lru_cache(maxsize=None)
def wn_entails(a: str, b: str, pos: str | None) -> bool:
    """Is a ⊑ b in WordNet (a, b = lemma strings; pos = WordNet POS used to pick senses, None = any)."""
    sa = wn.synsets(a.replace(" ", "_"), pos=pos)
    sb = set(wn.synsets(b.replace(" ", "_"), pos=pos))
    if not sa or not sb:
        return False
    return any(closure(s) & sb for s in sa)


def _arg_pos(arg: str, sentence_first: str, sentence_second: str) -> str | None:
    """POS of an argument = POS of its head (last token) where the argument occurs in the sentences."""
    toks = arg.lower().split()
    for sent in (sentence_first, sentence_second):
        an = analyse(sent)
        for i in range(len(an) - len(toks) + 1):
            window = an[i : i + len(toks)]
            if [w[0] for w in window] == toks or [w[1] for w in window] == toks:
                return window[-1][2]
    return None


def _lemma_of(arg: str, sentence_first: str, sentence_second: str) -> str:
    toks = arg.lower().split()
    for sent in (sentence_first, sentence_second):
        an = analyse(sent)
        for i in range(len(an) - len(toks) + 1):
            window = an[i : i + len(toks)]
            if [w[0] for w in window] == toks:
                return " ".join(w[1] for w in window)
    return " ".join(toks)


def empty_lex(item: Item) -> Lex:
    return frozenset()


def wordnet_valid(rel, item: Item) -> bool:
    a, b = rel
    pos = _arg_pos(a, item.premise, item.hypothesis) or _arg_pos(b, item.hypothesis, item.premise)
    la, lb = _lemma_of(a, item.premise, item.hypothesis), _lemma_of(b, item.hypothesis, item.premise)
    # the POS (from spaCy) selects the WordNet senses; if the POS is unknown the relation is not validated
    return pos is not None and wn_entails(la, lb, pos)


def wordnet_oracle_candidates(item: Item) -> list[Lex]:
    """One WordNet-validated subset per reference LEX."""
    return [frozenset(r for r in ref if wordnet_valid(r, item)) for ref in item.ref_sets]


def _spans(tokens, side_only: set[str], max_len: int = 3):
    """Contiguous content-token spans whose tokens all occur only in this sentence."""
    out = []
    n = len(tokens)
    for i in range(n):
        for j in range(i, min(n, i + max_len)):
            span = tokens[i : j + 1]
            if all(t[3] and t[1] in side_only for t in span):
                out.append((" ".join(t[1] for t in span), span[-1][2]))
    return out


def wordnet_and_rules(item: Item, max_len: int = 3) -> Lex:
    p, h = analyse(item.premise), analyse(item.hypothesis)
    lp, lh = {t[1] for t in p}, {t[1] for t in h}
    p_only, h_only = lp - lh, lh - lp
    rels = set()
    for sp, pos_p in _spans(p, p_only, max_len):
        for sh, pos_h in _spans(h, h_only, max_len):
            pos = pos_p if pos_p == pos_h else None
            if pos is not None and wn_entails(sp, sh, pos):
                rels.add((sp, sh))
    return frozenset(rels)
