"""Table 4 baseline: LangPro + WordNet only on 1,000 SNLI entailment problems (paper: 157 proved)."""
import sys, json, time, collections
sys.path.insert(0, "/home/user/kpdl")
from lexnli.langpro import Problem, prove_batch
probs = [json.loads(l) for l in open("/home/user/kpdl/data/snli_train_entailment_1k.jsonl")]
P = [Problem(p["id"], [p["premise"]], p["hypothesis"]) for p in probs]
t = time.time()
res = prove_batch(P, wordnet=True, timeout=30, workers=4)
print("time", round(time.time() - t), "s")
c = collections.Counter(r.status for r in res)
print(c, " proved(entailment) =", c["entailment"])
json.dump([r.__dict__ for r in res], open("/home/user/kpdl/results/langpro_wordnet_only_1000.json", "w"))
