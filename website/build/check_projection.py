"""Compare every field in dist/data.json back to claims.json and results/. Exit 1 on any difference."""
import hashlib
import json
import os
import sys

PKG = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
DIST = os.path.join(os.path.dirname(__file__), "..", "dist", "data.json")


def main():
    data = json.load(open(DIST))
    claims = {c["id"]: c for c in json.load(open(os.path.join(PKG, "claims.json")))["claims"]}
    problems = []
    for c in data["claims"]:
        src = claims.get(c["id"])
        if not src:
            problems.append(f"claim {c['id']} not in claims.json")
        elif src["text"] != c["text"] or src["display_values"] != c["display_values"]:
            problems.append(f"claim {c['id']} differs from claims.json")
    rows = {}
    for line in open(os.path.join(PKG, "results", "eval", "run-1", "eval.jsonl")):
        r = json.loads(line)
        rows[r["seed"]] = r
    if len(data.get("cases", [])) != len(rows):
        problems.append(f"{len(data.get('cases', []))} cases projected, {len(rows)} rows in eval.jsonl")
    for c in data.get("cases", []):
        r = rows.get(c["seed"])
        if r is None:
            problems.append(f"seed {c['seed']} not in eval.jsonl")
            continue
        for f in ("k", "n", "pass", "mechanism_ok"):
            if c[f] != r[f]:
                problems.append(f"seed {c['seed']} field {f} differs")
        if c["predicted_vectorized_rounds"] != r["predicted"]["vectorized_rounds"]:
            problems.append(f"seed {c['seed']} predicted rounds differ")
        for form in ("vectorized", "elementwise"):
            for f in ("rounds", "bytes", "sorted"):
                if c[form][f] != r[form][f]:
                    problems.append(f"seed {c['seed']} {form}.{f} differs")
    val = json.load(open(os.path.join(PKG, "results", "eval-validation.json")))
    if data["validation"] != {"passed": val["passed"], "primary_endpoint": val["recomputed"]["primary_endpoint"], "of": val["recomputed"]["of"]}:
        problems.append("validation summary differs")
    body = {k: v for k, v in data.items() if k != "data_sha256"}
    if hashlib.sha256(json.dumps(body, sort_keys=True).encode()).hexdigest() != data["data_sha256"]:
        problems.append("data_sha256 does not match the projected body")
    for p in problems:
        print("FAIL", p)
    print("projection check", "FAIL" if problems else "PASS")
    sys.exit(1 if problems else 0)


if __name__ == "__main__":
    main()
