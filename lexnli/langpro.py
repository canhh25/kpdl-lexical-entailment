"""Thin local wrapper around LangPro (SWI-Prolog) + EasyCCG for the extrinsic evaluation.

Pipeline per NLI problem (paper §5-6.2):
    sentences --spaCy POS/NER--> EasyCCG (java) --CCG->Prolog adapter--> ccg/2 facts
    ccg/2 + sen_id/5 + injected KB --LangPro online_demo--> JSON with tableau proofs
    label "entailment" <=> the tableau for "P and not H" closes ('closed' in proofs.entailment.info)

The CCG->Prolog adapter (third_party/local_easyccg.py) is MIT-licensed code taken from the authors'
kbprojection repository; everything else here is our own glue.
"""
from __future__ import annotations

import hashlib
import json
import re
import subprocess
import sys
import tempfile
from dataclasses import dataclass, field
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
LANGPRO_DIR = ROOT / "vendor" / "LangPro"
EASYCCG_DIR = ROOT / "vendor" / "easyccg"
CCG_CACHE = ROOT / "work" / "ccg_cache.json"

sys.path.insert(0, str(Path(__file__).parent / "third_party"))
import local_easyccg as _ec  # noqa: E402

_SPACY = "en_core_web_sm"


# ---------------------------------------------------------------- CCG parsing (cached, batched)
def _load_cache() -> dict:
    if CCG_CACHE.exists():
        return json.loads(CCG_CACHE.read_text())
    return {}


def _easyccg_batch(part: list[str]) -> dict[str, str]:
    tagged = "\n".join(_ec._tag_sentence(s, _SPACY) for s in part)
    proc = subprocess.run(
        ["java", "-jar", str(EASYCCG_DIR / "easyccg.jar"), "--model", str(EASYCCG_DIR / "model_rebank"),
         "--inputFormat", "POSandNERtagged", "--outputFormat", "prolog", "--nbest", "1"],
        input=tagged, capture_output=True, text=True, timeout=1800)
    # split the batch output into per-sentence blocks:  ccg(N, ... ).  w(N, ...). ...
    blocks: dict[int, list[str]] = {}
    cur = None
    for line in proc.stdout.splitlines():
        m = re.match(r"^(?:ccg|w)\((\d+),", line)
        if m:
            cur = int(m.group(1))
        if cur is not None:
            blocks.setdefault(cur, []).append(line)
    out = {}
    for idx, s in enumerate(part, start=1):
        term = ""
        if idx in blocks:
            try:
                term = _ec.process_single_output("\n".join(blocks[idx])) or ""
            except Exception:  # noqa: BLE001 - adapter failure == parse failure
                term = ""
        out[s] = term
    return out


def parse_sentences(sentences: list[str], chunk: int = 400) -> dict[str, str]:
    """Return {sentence: prolog CCG term}. Failed sentences are retried once with `, : ;` removed (EasyCCG
    cannot derive the NOISE rule for them - same workaround as in the authors' glue); still failing -> ''."""
    cache = _load_cache()
    todo = [s for s in dict.fromkeys(sentences) if s not in cache or not cache[s]]
    for i in range(0, len(todo), chunk):
        part = todo[i : i + chunk]
        res = _easyccg_batch(part)
        failed = [s for s in part if not res[s]]
        if failed:
            norm = {s: _ec._normalize_easyccg_noise_sentence(s) for s in failed}
            res2 = _easyccg_batch(sorted(set(norm.values())))
            for s in failed:
                res[s] = res2.get(norm[s], "")
        cache.update(res)
        CCG_CACHE.parent.mkdir(exist_ok=True)
        CCG_CACHE.write_text(json.dumps(cache))
    return {s: cache.get(s, "") for s in sentences}


# ---------------------------------------------------------------- KB relation -> Prolog atom
def kb_atom(rel: str) -> str:
    """'isa_wn(zoo keeper, person)'  ->  "isa_wn('zoo keeper', person)"."""
    m = re.fullmatch(r"([A-Za-z_]\w*)\((.*)\)", rel.strip())
    if not m:
        raise ValueError(rel)
    functor, args = m.groups()
    parts = [a.strip() for a in args.split(",")]
    q = []
    for a in parts:
        if re.fullmatch(r"[A-Za-z0-9_@\-]+", a):
            q.append(a)
        else:
            q.append("'" + a.replace("\\", "\\\\").replace("'", "\\'") + "'")
    return f"{functor}({', '.join(q)})"


@dataclass
class Problem:
    pid: str
    premises: list[str]
    hypothesis: str
    kb: list[str] = field(default_factory=list)   # e.g. ["isa_wn(zoo keeper, person)"]


@dataclass
class ProofResult:
    pid: str
    status: str                 # 'entailment' | 'contradiction' | 'neutral' | 'parse_error' | 'prover_error' | 'timeout'
    kb_used: list[str]
    detail: str = ""


def _esc(s: str) -> str:
    return s.replace("\\", "\\\\").replace("'", "\\'")


def _run_slice(sl: list[Problem], ccg: dict, wordnet: bool, timeout: float) -> dict[str, ProofResult]:
    """One swipl process for a small list of problems. stdout goes to a file (no pipe deadlock), stdin is closed
    and `-t halt` guarantees the process never falls into the interactive toplevel."""
    with tempfile.TemporaryDirectory(prefix="lexnli-lp-") as td:
        td = Path(td)
        ccg_lines = [":- op(601, xfx, (/)).", ":- op(601, xfx, (\\)).", ":- multifile ccg/2.",
                     ":- dynamic ccg/2.", ":- style_check(-discontiguous).", ""]
        sen_lines, goals, sid = [], [], 0
        for k, p in enumerate(sl):
            prob_id = f"p{k}"
            for role, s_ in [("p", x) for x in p.premises] + [("h", p.hypothesis)]:
                sid += 1
                ccg_lines += [f"ccg({sid},", ccg[s_], ").", ""]
                sen_lines.append(f"sen_id({sid}, '{prob_id}', '{role}', 'unknown', '{_esc(s_)}').")
            kb = ", ".join(kb_atom(r) for r in p.kb)
            call = f"online_demo('{prob_id}',[{kb}],json(80,2,4))" if kb else f"online_demo('{prob_id}',json(80,2,4))"
            goals.append(
                f"( catch(call_with_time_limit({timeout},({call})),E,"
                f"(E=time_limit_exceeded -> format('@@TIMEOUT ~w~n',['{prob_id}']) ; format('@@ERROR ~w~n',['{prob_id}']))) -> true ; format('@@FAIL ~w~n',['{prob_id}']) ), "
                f"format('~n@@END {prob_id}~n')")
        (td / "ccg.pl").write_text("\n".join(ccg_lines), encoding="utf-8")
        (td / "sen.pl").write_text("\n".join(sen_lines) + "\n", encoding="utf-8")
        # defaults of the authors' API: ral=200, strong alignment (aall), intersective modifiers (allInt), mwe
        params = "[ral(200),mwe,aall,allInt]" if wordnet else "[ral(200),mwe,aall,allInt,no_kb,no_wn]"
        goal = (f"['prolog/main.pl'],parList({params}),ensure_loaded('{td / 'ccg.pl'}'),ensure_loaded('{td / 'sen.pl'}'),"
                f"['prolog/task/online_demo.pl']," + ", ".join(goals) + ",halt.")
        outf = td / "out.txt"
        try:
            with outf.open("w") as fo:
                subprocess.run(["swipl", "-q", "-g", goal, "-t", "halt"], cwd=LANGPRO_DIR, stdin=subprocess.DEVNULL,
                               stdout=fo, stderr=subprocess.DEVNULL, timeout=timeout * len(sl) + 120)
        except subprocess.TimeoutExpired:
            pass
        out = outf.read_text(errors="replace")
    return {p.pid: _extract(out, f"p{k}", p) for k, p in enumerate(sl)}


def prove_batch(problems: list[Problem], wordnet: bool = True, timeout: float = 30.0, workers: int = 3,
                batch: int = 20) -> list[ProofResult]:
    """Run LangPro on many problems: small batches in parallel; a batch that yields no output for some problem
    (e.g. a Prolog load error) is re-run problem by problem so a single bad parse cannot hide the others."""
    from concurrent.futures import ThreadPoolExecutor
    sents = [s for p in problems for s in p.premises + [p.hypothesis]]
    ccg = parse_sentences(sents)
    results: dict[str, ProofResult] = {}
    runnable: list[Problem] = []
    for p in problems:
        if any(not ccg[s] for s in p.premises + [p.hypothesis]):
            results[p.pid] = ProofResult(p.pid, "parse_error", p.kb)
        else:
            runnable.append(p)

    def do(sl):
        res = _run_slice(sl, ccg, wordnet, timeout)
        if len(sl) > 1 and any(r.detail == "no output" for r in res.values()):
            for p in [q for q in sl if res[q.pid].detail == "no output"]:
                res[p.pid] = _run_slice([p], ccg, wordnet, timeout)[p.pid]
        return res

    chunks = [runnable[i : i + batch] for i in range(0, len(runnable), batch)]
    with ThreadPoolExecutor(workers) as ex:
        for i, res in enumerate(ex.map(do, chunks), 1):
            results.update(res)
            print(f"  [langpro] {min(i*batch, len(runnable))}/{len(runnable)}", flush=True)
    return [results[p.pid] for p in problems]


def _extract(out: str, prob_id: str, p: Problem) -> ProofResult:
    m = re.search(rf"(.*?)@@END {prob_id}\n", out, re.S)
    # the chunk for this problem = text after previous @@END up to this @@END
    start = 0
    prev = list(re.finditer(r"@@END p\d+\n", out))
    seg = None
    for i, mm in enumerate(re.finditer(rf"@@END {prob_id}\n", out)):
        end = mm.start()
        starts = [x.end() for x in prev if x.end() <= end]
        start = starts[-1] if starts else 0
        seg = out[start:end]
    if seg is None:
        return ProofResult(p.pid, "prover_error", p.kb, "no output")
    if f"@@TIMEOUT {prob_id}" in seg:
        return ProofResult(p.pid, "timeout", p.kb)
    if f"@@ERROR {prob_id}" in seg or f"@@FAIL {prob_id}" in seg:
        return ProofResult(p.pid, "prover_error", p.kb)
    a, b = seg.find("{"), seg.rfind("}")
    if a < 0 or b < a:
        return ProofResult(p.pid, "prover_error", p.kb, seg[-200:])
    try:
        js = json.loads(seg[a : b + 1])
    except json.JSONDecodeError as e:
        return ProofResult(p.pid, "prover_error", p.kb, str(e))
    pr = js.get("proofs", {})
    ent = "closed" in pr.get("entailment", {}).get("info", [])
    con = "closed" in pr.get("contradiction", {}).get("info", [])
    status = "entailment" if ent and not con else "contradiction" if con and not ent else "neutral"
    return ProofResult(p.pid, status, p.kb)
