"""Compare the clean rerun (run-2) with run-1 under PROTOCOL.md Rerun tolerance: identical rows, 0 differences."""
import hashlib
import json
import os
import sys

PKG = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))


def rows(path):
    with open(path) as f:
        return [json.loads(line) for line in f if line.strip()]


def flatten(obj, prefix=""):
    if isinstance(obj, dict):
        out = {}
        for k, v in obj.items():
            out.update(flatten(v, f"{prefix}.{k}" if prefix else k))
        return out
    return {prefix: obj}


def sha(path):
    with open(path, "rb") as f:
        return hashlib.sha256(f.read()).hexdigest()


def main(a="results/eval/run-1", b="results/eval/run-2"):
    diffs, fields = [], set()
    for name in ("eval.jsonl", "progress.jsonl"):
        ra, rb = rows(os.path.join(PKG, a, name)), rows(os.path.join(PKG, b, name))
        if len(ra) != len(rb):
            diffs.append(f"{name}: {len(ra)} rows vs {len(rb)} rows")
        for i, (x, y) in enumerate(zip(ra, rb)):
            fx, fy = flatten(x), flatten(y)
            fields |= {f"{name}:{k}" for k in fx}
            for k in sorted(set(fx) | set(fy)):
                if fx.get(k) != fy.get(k):
                    diffs.append(f"{name} row {i} {k}: {fx.get(k)} vs {fy.get(k)}")
    same_bytes = {n: sha(os.path.join(PKG, a, n)) == sha(os.path.join(PKG, b, n)) for n in ("eval.jsonl", "progress.jsonl")}
    print(json.dumps({"differences": diffs, "fields": sorted(fields), "byte_identical": same_bytes}))
    return 0 if not diffs else 1


if __name__ == "__main__":
    sys.exit(main(*sys.argv[1:]))
