"""Development-slice baseline: Listing 1 vs Listing 2 round and byte counts, and the 5.3 example."""
import json
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "src"))
import rss3  # noqa: E402

OUT = os.path.join(HERE, "..", "results", "baseline", "dev-slice.jsonl")


def main():
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    rows = []
    for n in (16, 64, 256):
        for seed in (0, 1, 2):
            rng = np.random.default_rng(seed)
            a = rng.integers(0, 2**64, size=n, dtype=np.uint64)
            b = rng.integers(0, 2**64, size=n, dtype=np.uint64)
            row = {"kind": "cmp_swp", "n": n, "seed": seed}
            for name, fn in (("listing1", rss3.cmp_swp_elementwise), ("listing2", rss3.cmp_swp_vectorized)):
                eng = rss3.Engine(100 + seed)
                lo, hi = fn(eng, eng.share(a), eng.share(b))
                mism = int(np.sum(eng.open(lo) != np.minimum(a, b)) + np.sum(eng.open(hi) != np.maximum(a, b)))
                row[name] = {"rounds": eng.counter.rounds, "bytes": eng.counter.bytes, "mismatches": mism}
            rows.append(row)

    v = np.array([9, 3, 7, 1, 8, 2, 0, 6, 5, 4], dtype=np.uint64)
    ref = v.copy()
    for i, j in zip([0, 2, 4, 6], [3, 5, 7, 9]):
        ref[i], ref[j] = min(ref[i], ref[j]), max(ref[i], ref[j])
    eng = rss3.Engine(7)
    base = eng.share(v)
    w1 = rss3.VirtualVector(base).limit(7).step(2)
    w2 = rss3.VirtualVector(base).offset(3).step(2)
    per_cluster = rss3.cmp_swp_virtual(eng, w1, w2, threads=2)
    vv_bytes = eng.counter.bytes
    eng2 = rss3.Engine(7)
    copy_based = rss3.cmp_swp_vectorized(eng2, eng2.share(v[[0, 2, 4, 6]]), eng2.share(v[[3, 5, 7, 9]]))
    rows.append({"kind": "virtual_vector_example", "w1": [int(i) for i in w1.indices()],
                 "w2": [int(i) for i in w2.indices()], "rounds_per_cluster": per_cluster,
                 "bytes_virtual": vv_bytes, "bytes_copy_based": eng2.counter.bytes,
                 "base_after": [int(x) for x in eng.open(base)], "reference": [int(x) for x in ref],
                 "positions_equal": int(np.sum(eng.open(base) == ref))})
    with open(OUT, "x") as f:
        for r in rows:
            f.write(json.dumps(r) + "\n")
    for r in rows:
        print(json.dumps(r))


if __name__ == "__main__":
    main()
