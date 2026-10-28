"""The LEX-NLI prompt: task definition + formatting rules + nine worked examples + precision calibration.

Transcribed from Appendix B of the paper ("few-shot precision" condition of Appendix C). The relation
symbol  phrase_1 ⊑ phrase_2  is serialised as  entails(phrase_1, phrase_2).
"""

HEADER = '''You are an expert in linguistic semantics and logic. You will receive a Natural Language Inference (NLI) problem in English, consisting of a premise sentence and a hypothesis sentence.
You will reason carefully and decide whether the premise entails the hypothesis, which means that if the premise is true, then the hypothesis must also be true under ordinary English meaning and widely accepted background knowledge.
If the answer is "entailment", output a structured explanation that is a set of lexical entailment relations over short phrases that explain why the hypothesis is entailed from the premise.
Lexical entailment should be defined over short phrases that are lemmatized or normalized versions of short phrases occurring in the premise and the hypothesis, e.g., entails(phrase_1, phrase_2), and it means that phrase_1 is a type of phrase_2, for example, entails(woman, person), entails(dog, domestic animal), entails(huge, very big), and entails(run, move fast).
Use lexical entailment relations only when they are needed to explain the entailment. If the entailment follows without any non-trivial lexical relation, output an empty set.

Relation formatting rules:
The meaning of a lexical entailment relation has to be acceptable based on common sense, e.g., entails(woman, blond person) is not acceptable.
A lexical entailment may not express a trivial relation that is obtainable by discarding modifiers, e.g., entails(blond woman, woman) is not acceptable.
A lexical entailment may not contain redundant words such as auxiliary verbs and the infinitive "to", e.g., entails(will walk, will move), entails(is red, is colored), and entails(to walk, to move) are not acceptable.
Phrases in a lexical entailment have to contain lemmatized words, e.g., entails(dogs, domestic animals) is not acceptable.
Phrases in a lexical entailment may not contain determiners, e.g., entails(a dog, a domestic animal) is not acceptable.
Phrases in a lexical entailment may not contain prepositional phrases, e.g., entails(dog with spots, a domestic animal) is not acceptable.
'''

# (premise, hypothesis, correct output, unwanted output + explanation or None)
EXAMPLES = [
    ("Young ladies are playing the guitar.", "A musical instrument is being played by girls.",
     "answer: entailment\n\t\trelations: { entails(young lady, girl), entails(guitar, musical instrument) }",
     'relations: { entails(young ladies, girls), entails(the guitar, a musical instrument) }\n\t\texplanation: phrases in relations may not have determiners, e.g., "a" and "the". "ladies" and "girls" have to use lemmas "lady" and "girl", respectively.'),
    ("A female swimmer getting out of the pool still dripping wet.", "A woman gets out of the pool.",
     "answer: entailment\n\t\trelations: { entails(female swimmer, woman) }",
     "relations: { entails(swimmer, woman) }\n\t\texplanation: it is a factually wrong relation because not every swimmer is a woman"),
    ("A young girl wearing a pink coat plays with a yellow toy.", "A kid is swinging a toy golf club.",
     "answer: non-entailment", None),
    ("A black race car starts up in front of a crowd of people.", "A car is running.",
     "answer: entailment\n\t\trelations: { entails(start up, run) }",
     'relations: { entails(starts up, is running) }\n\t\texplanation: "starts up" and "is running" do not contain lemmatized words, and "is" is unnecessary in "is running".'),
    ("A woman dressed in red clothing is dancing inside a crowd of people.", "A woman in red is dancing in a crowd.",
     "answer: entailment\n\t\trelations: { }",
     'relations: { entails(in red clothing, in red) }\n\t\texplanation: The phrases in the relation may not include prepositional phrases, e.g., "in red clothing"'),
    ("A tall man with a cap is climbing a cord.", "The man in a hat is climbing a rope.",
     "answer: entailment\n\t\trelations: { entails(cap, hat), entails(cord, rope) }",
     'relations: { entails(cap, hat), entails(tall man, man) }\n\t\texplanation: "entails(cord, rope)" is missing. entails(tall man, man) is trivial since it includes dropping the adjective "tall".'),
    ("No person is cooking.", "No cook is cooking in the kitchen.",
     "answer: entailment\n\t\trelations: { entails(cook, person) }",
     "relations: { entails(person, cook) }\n\t\texplanation: The relation does not help to explain \"entailment\", taking into account that negation reverses a lexical entailment direction. It is also a factually wrong relation because not every person is a cook."),
    ("A person who is obese is holding a chinchilla.", "A fat person is holding a small animal.",
     "answer: entailment\n\t\trelations: { entails(chinchilla, small animal), entails(obese, fat) }",
     'relations: { entails(fat, obese), entails(chinchilla, animal) }\n\t\texplanation: "entails(fat, obese)" needs to reverse its arguments to align with the entailment direction. "entails(chinchilla, animal)" is not sufficient to explain "entailment" since it misses "small", which is crucial.'),
    ("A little boy is laughing and happily bouncing on a trampoline outside.", "The child is jumping outdoors.",
     "answer: entailment\n\t\trelations: { entails(little boy, child), entails(bounce, jump), entails(outside, outdoors) }",
     'relations: { entails(boy, child), entails(outdoors, outside) }\n\t\texplanation: "entails(bounce, jump)" is missing. "entails(little boy, child)" is preferred over "entails(boy, child)" as the former is more acceptable. "entails(outdoors, outside)" needs to reverse its arguments to align it to the entailment direction.'),
]

CALIBRATION = '''Additional calibration while preserving all rules above:
- Only output lexical entailment relations that are both factually acceptable and needed to explain the entailment.
- Do not output relations for entailments that follow without a non-trivial lexical bridge.
- Do not use event or social implications as lexical entailment unless the phrase relation is a direct paraphrase.
- Do not output modifier-dropping relations such as old woman -> woman or military men -> men.
- Do not output both an inflected form and a lemmatized form for the same relation.
- If the best relation would violate any existing formatting rule, omit it instead of approximating it.
'''

FOOTER = '''Now process the following input while strictly following the above instructions and formatting.
Output exactly in one of the following formats:
	answer: entailment
	relations: { ... }
	or
	answer: non-entailment

input:
	premise: {premise}
	hypothesis: {hypothesis}
correct output:'''


ALIGN_INSTRUCTION = (
    'First, on one line starting with "alignment:", list the premise phrases that correspond to differently worded '
    'hypothesis phrases as "premise phrase -> hypothesis phrase", separated by semicolons (write "alignment: none" '
    "if there are none).\nThen output exactly in one of the following formats:"
)


def _examples_block() -> str:
    out = ["Examples:"]
    for i, (p, h, good, bad) in enumerate(EXAMPLES, 1):
        out.append(f"Example {i}:\n\tinput:\n\t\tpremise: {p}\n\t\thypothesis: {h}\n\tcorrect output:\n\t\t{good}")
        if bad:
            out.append(f"\tunwanted output:\n\t\t{bad}")
        out.append("")
    return "\n".join(out)


def build_prompt(premise: str, hypothesis: str, *, few_shot: bool = True, calibration: bool = True,
                 align_first: bool = False, given_entailment: bool = False) -> str:
    """few_shot=False -> 'zero-shot constrained' ; both False -> still contains formatting rules (HEADER)."""
    parts = [HEADER]
    if few_shot:
        parts.append(_examples_block())
    if calibration:
        parts.append(CALIBRATION)
    footer = FOOTER
    if align_first:   # meta-prompting (Noble et al. 2025): write an intermediate alignment before answering
        footer = footer.replace("Output exactly in one of the following formats:", ALIGN_INSTRUCTION)
    if given_entailment:   # the pair is known to be an entailment problem (extrinsic setting: SNLI entailment sample)
        footer = footer.replace(
            "Output exactly in one of the following formats:\n\tanswer: entailment\n\trelations: { ... }\n\tor\n\tanswer: non-entailment",
            "The premise is known to entail the hypothesis. Output exactly:\n\tanswer: entailment\n\trelations: { ... }")
    parts.append(footer.replace("{premise}", premise).replace("{hypothesis}", hypothesis))
    return "\n".join(parts)
