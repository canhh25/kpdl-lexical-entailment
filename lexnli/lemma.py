"""Contextual lemmatization used for the "lemmatized F1" (paper §6.1).

Per the paper: POS-tag the original premise and hypothesis, locate the words of each relation argument in
either sentence, map the tags to WordNet's noun/verb/adjective/adverb categories and obtain the lemma of each
(word, tag) pair with NLTK's WordNet lemmatizer. Arguments for which this fails stay unchanged.
Lemmatization is applied to predictions *and* references (references contain plural-only nouns such as
"glasses", "pants", "shades").
"""
from __future__ import annotations

from functools import lru_cache

import nltk

nltk.data.path.insert(0, "/home/user/kpdl/nltk_data")
from nltk import pos_tag, word_tokenize  # noqa: E402
from nltk.stem import WordNetLemmatizer  # noqa: E402

from .data import Item, Lex  # noqa: E402

_WNL = WordNetLemmatizer()


def wn_pos(tag: str) -> str | None:
    return {"J": "a", "V": "v", "N": "n", "R": "r"}.get(tag[:1])


@lru_cache(maxsize=None)
def _tag(sentence: str) -> tuple[tuple[str, str], ...]:
    toks = word_tokenize(sentence)
    return tuple((w.lower(), t) for w, t in pos_tag(toks))


def _find_span(arg_toks: list[str], tagged: tuple[tuple[str, str], ...]):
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
                tag_seqs += _find_span(toks, _tag(sent))
            # all occurrences must agree on the POS sequence, otherwise keep the original argument
            if tag_seqs and all(s == tag_seqs[0] for s in tag_seqs):
                lem = []
                for w, t in zip(toks, tag_seqs[0]):
                    p = wn_pos(t)
                    lem.append(_WNL.lemmatize(w, p) if p else w)
                out = " ".join(lem)
        self._cache[key] = out
        return out

    def lex(self, lex: Lex, item: Item) -> Lex:
        return frozenset((self.arg(a, item), self.arg(b, item)) for a, b in lex)
