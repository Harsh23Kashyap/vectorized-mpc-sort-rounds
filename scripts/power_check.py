"""Discriminating-power check on the development slice (seeds 0, 1; n in {16, 32})."""
import json
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "src"))
import rss3  # noqa: E402

OUT = os.path.join(HERE, "..", "results", "baseline", "power-check.jsonl")


def main():
    rows = []
    for k in (4, 5):
        n = 1 << k
        for seed in (0, 1):
            v = np.random.default_rng(seed).integers(0, 2**64, size=n, dtype=np.uint64)
            row = {"k": k, "n": n, "seed": seed}
            for name, vec in (("vectorized", True), ("elementwise", False)):
                eng = rss3.Engine(200 + seed)
                out = rss3.bitonic_sort(eng, eng.share(v), vectorized=vec)
                row[name] = {"rounds": eng.counter.rounds, "bytes": eng.counter.bytes,
                             "sorted": bool(np.array_equal(eng.open(out), np.sort(v)))}
            row["round_ratio"] = row["elementwise"]["rounds"] / row["vectorized"]["rounds"]
            rows.append(row)
    with open(OUT, "x") as f:
        for r in rows:
            f.write(json.dumps(r) + "\n")
            print(json.dumps(r))


if __name__ == "__main__":
    main()
