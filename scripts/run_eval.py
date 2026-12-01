"""Sealed evaluation runner (PROTOCOL.md). Refuses to start if the seal is broken or results exist."""
import json
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
PKG = os.path.abspath(os.path.join(HERE, ".."))
TOOLKIT = os.path.abspath(os.path.join(PKG, "..", "..", "toolkit"))
sys.path.insert(0, os.path.join(PKG, "src"))
sys.path.insert(0, TOOLKIT)
import rss3  # noqa: E402
from prt import integrity  # noqa: E402

SEEDS = range(1000, 1060)


def k_for(seed):
    return 4 + (seed % 5)


def predicted(k):
    sub_stages = k * (k + 1) // 2
    n = 1 << k
    return {"vectorized_rounds": 8 * sub_stages, "elementwise_rounds": 8 * (n // 2) * sub_stages,
            "bytes": 192 * (n // 2) * sub_stages, "sub_stages": sub_stages}


def run_one(seed):
    k = k_for(seed)
    n = 1 << k
    v = np.random.default_rng(seed).integers(0, 2**64, size=n, dtype=np.uint64)
    row = {"seed": seed, "k": k, "n": n, "predicted": predicted(k)}
    for name, vec in (("vectorized", True), ("elementwise", False)):
        eng = rss3.Engine(seed + 50000)
        per_sub = []
        orig_cmp = eng.cmp_swp

        def counted(a, b, _orig=orig_cmp, _eng=eng):
            before = _eng.counter.rounds
            out = _orig(a, b)
            per_sub.append(_eng.counter.rounds - before)
            return out

        eng.cmp_swp = counted
        out = rss3.bitonic_sort(eng, eng.share(v), vectorized=vec)
        row[name] = {"rounds": eng.counter.rounds, "bytes": eng.counter.bytes,
                     "sorted": bool(np.array_equal(eng.open(out), np.sort(v))),
                     "cmp_swp_calls": len(per_sub), "rounds_per_call": sorted(set(per_sub))}
    p = row["predicted"]
    row["pass"] = (row["vectorized"]["sorted"] and row["elementwise"]["sorted"]
                   and row["vectorized"]["rounds"] == p["vectorized_rounds"]
                   and row["vectorized"]["bytes"] == row["elementwise"]["bytes"] == p["bytes"])
    row["mechanism_ok"] = (row["vectorized"]["cmp_swp_calls"] == p["sub_stages"]
                           and row["vectorized"]["rounds_per_call"] == [8])
    return row


def main(out_dir):
    problems = integrity.check_seal(PKG)
    if problems:
        sys.exit("seal check failed: " + "; ".join(problems))
    results = os.path.join(out_dir, "eval.jsonl")
    progress = os.path.join(out_dir, "progress.jsonl")
    with integrity.open_new(results, "x") as f:
        for seed in SEEDS:
            row = run_one(seed)
            f.write(json.dumps(row) + "\n")
            f.flush()
            integrity.append_progress(progress, {"seed": seed, "pass": row["pass"]})
    print("done", results)


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else os.path.join(PKG, "results", "eval", "run-1"))
