"""Check a comparison exported from the sort bench against the site's data.json and the model's round formula.

Usage: python3 website/tools/check_export.py <export.json> [data.json]
Exit 0 when every field ties back; exit 1 with the reasons otherwise.
"""
import hashlib
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))


def find_data(arg):
    if arg:
        return arg
    for rel in ("../dist/data.json", "../public/data.json"):
        path = os.path.join(HERE, rel)
        if os.path.exists(path):
            return path
    sys.exit("no data.json found; pass its path as the second argument")


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    exp = json.load(open(sys.argv[1]))
    data = json.load(open(find_data(sys.argv[2] if len(sys.argv) > 2 else None)))
    problems = []
    body = {k: v for k, v in data.items() if k != "data_sha256"}
    if hashlib.sha256(json.dumps(body, sort_keys=True).encode()).hexdigest() != data["data_sha256"]:
        problems.append("data.json does not match its own data_sha256")
    if exp.get("data_sha256") != data["data_sha256"]:
        problems.append("export data_sha256 differs from data.json")
    if exp.get("package_version") != data["package_version"]:
        problems.append("export package_version differs from data.json")
    known = {c["id"] for c in data["claims"]}
    if not exp.get("claim_ids") or not set(exp["claim_ids"]) <= known:
        problems.append(f"claim ids not in data.json: {sorted(set(exp.get('claim_ids', [])) - known)}")
    if exp.get("kind") != "case-comparison":
        problems.append("export kind is not case-comparison")
    by_seed = {c["seed"]: c for c in data["cases"]}
    cases = exp.get("cases", [])
    if not 1 <= len(cases) <= 2:
        problems.append(f"expected 1 or 2 cases, found {len(cases)}")
    for c in cases:
        ref = by_seed.get(c.get("seed"))
        if ref is None:
            problems.append(f"seed {c.get('seed')} is not a saved case")
            continue
        if c != ref:
            problems.append(f"seed {c['seed']} fields differ from data.json")
        k, n = ref["k"], ref["n"]
        stages = k * (k + 1) // 2
        if ref["vectorized"]["rounds"] != 8 * stages:
            problems.append(f"seed {c['seed']} vectorized rounds are not 8 x k(k+1)/2")
        if ref["elementwise"]["rounds"] != 8 * (n // 2) * stages:
            problems.append(f"seed {c['seed']} element-wise rounds are not 8 x (n/2) x k(k+1)/2")
        if ref["vectorized"]["bytes"] != ref["elementwise"]["bytes"]:
            problems.append(f"seed {c['seed']} bytes differ between the two forms")
    for p in problems:
        print("FAIL", p)
    print("export check", "FAIL" if problems else "PASS", f"({len(cases)} cases)")
    sys.exit(1 if problems else 0)


if __name__ == "__main__":
    main()
