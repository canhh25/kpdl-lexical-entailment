import json, pandas as pd, os
R = "/home/user/kpdl/results/"
S = {}
S["table2"] = json.load(open(R + "table2_ours.json"))
S["t3"] = pd.read_csv(R + "table3_replay_authors_outputs.csv").to_dict("records")
S["t5"] = pd.read_csv(R + "table5_replay_authors_outputs.csv").to_dict("records")
S["base"] = pd.read_csv(R + "table3_baselines.csv").to_dict("records")
S["claude"] = pd.read_csv(R + "table3_ours_claude.csv").to_dict("records")
S["err"] = json.load(open(R + "error_analysis.json"))
wn = json.load(open(R + "langpro_wordnet_only_1000.json"))
S["wn_only"] = {"proved": sum(r["status"] == "entailment" for r in wn), "n": len(wn),
                "parse_error": sum(r["status"] == "parse_error" for r in wn), "prover_error": sum(r["status"] == "prover_error" for r in wn)}
if os.path.exists(R + "extrinsic_haiku.json"):
    e = json.load(open(R + "extrinsic_haiku.json")); S["ext"] = {"n": e["n"], "proved": {k: len(v) for k, v in e["proved"].items()}, "status": e["status_counts"]}
json.dump(S, open(R + "summary.json", "w"), indent=1, default=float)
print(json.dumps({k: (v if k in ("wn_only", "ext") else "ok") for k, v in S.items()}, indent=1))
