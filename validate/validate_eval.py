"""Independent validator for the sealed evaluation (PROTOCOL.md).

Reads only raw outputs (eval.jsonl, progress.jsonl, the gzip receipt) and recomputes the
primary endpoint from the protocol's formulas. Imports nothing from src/ or scripts/.
"""
import copy
import gzip
import hashlib
import json
import os
import sys

PKG = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
COHORT = list(range(1000, 1060))
SIZES = (16, 32, 64, 128, 256)


def sha256(path):
    with open(path, "rb") as f:
        return hashlib.sha256(f.read()).hexdigest()


def load_jsonl(path):
    with open(path) as f:
        return [json.loads(line) for line in f if line.strip()]


def formula(k):
    """PROTOCOL.md Hypothesis: k(k+1)/2 sub-stages, 8 rounds each, 192 bytes per pair per sub-stage."""
    s = k * (k + 1) // 2
    n = 2 ** k
    return {"sub_stages": s, "vectorized_rounds": 8 * s, "elementwise_rounds": 8 * (n // 2) * s,
            "bytes": 192 * (n // 2) * s}


def check_rows(rows, progress):
    """Return (checks, recomputed). Every check is a protocol rule recomputed from the row's seed."""
    checks = []

    def add(name, ok, detail=""):
        checks.append({"name": name, "ok": bool(ok), "detail": detail})

    seeds = [r.get("seed") for r in rows]
    add("row count is 60", len(rows) == 60, f"{len(rows)} rows")
    add("cohort membership is seeds 1000 to 1059, no duplicates",
        sorted(seeds) == COHORT and len(set(seeds)) == len(seeds), "")
    add("rows in seed order", seeds == COHORT, "")
    add("progress.jsonl seeds and pass flags equal eval.jsonl in order",
        [(p.get("seed"), p.get("pass")) for p in progress] == [(r.get("seed"), r.get("pass")) for r in rows],
        f"{len(progress)} progress rows")

    split_bad, pred_bad, pass_bad, mech_bad, elem_bad, ratio_bad = [], [], [], [], [], []
    passed = 0
    per_size = {n: [0, 0] for n in SIZES}
    for r in rows:
        seed = r.get("seed")
        k = 4 + (seed % 5)
        n = 2 ** k
        f = formula(k)
        if r.get("k") != k or r.get("n") != n:
            split_bad.append(seed)
        if r.get("predicted") != f:
            pred_bad.append(seed)
        v, e = r["vectorized"], r["elementwise"]
        ok = (v["sorted"] is True and e["sorted"] is True
              and v["rounds"] == f["vectorized_rounds"]
              and v["bytes"] == e["bytes"] == f["bytes"])
        if ok != r.get("pass"):
            pass_bad.append(seed)
        mech = v["cmp_swp_calls"] == f["sub_stages"] and v["rounds_per_call"] == [8]
        if mech != r.get("mechanism_ok"):
            mech_bad.append(seed)
        if (e["rounds"] != f["elementwise_rounds"] or e["cmp_swp_calls"] != (n // 2) * f["sub_stages"]
                or e["rounds_per_call"] != [8]):
            elem_bad.append(seed)
        if e["rounds"] != v["rounds"] * (n // 2):
            ratio_bad.append(seed)
        passed += ok
        if n in per_size:
            per_size[n][0] += ok
            per_size[n][1] += 1

    add("k = 4 + (seed mod 5) and n = 2^k on every row", not split_bad, f"bad seeds {split_bad}")
    add("12 rows at each n in {16, 32, 64, 128, 256}", all(c[1] == 12 for c in per_size.values()),
        str({n: c[1] for n, c in per_size.items()}))
    add("stored predictions equal the protocol formula", not pred_bad, f"bad seeds {pred_bad}")
    add("stored pass flag equals recomputed pass", not pass_bad, f"bad seeds {pass_bad}")
    add("stored mechanism_ok equals recomputed mechanism check", not mech_bad, f"bad seeds {mech_bad}")
    add("element-wise rounds and calls equal 8 x (n/2) x k(k+1)/2 and (n/2) x k(k+1)/2", not elem_bad,
        f"bad seeds {elem_bad}")
    add("round ratio element-wise over vectorized equals n/2", not ratio_bad, f"bad seeds {ratio_bad}")
    add("recomputed primary endpoint meets target 60 of 60", passed == 60, f"{passed} of {len(rows)}")
    recomputed = {"primary_endpoint": passed, "of": len(rows),
                  "per_size": {str(n): f"{c[0]} of {c[1]}" for n, c in per_size.items()},
                  "mechanism_ok": sum(1 for r in rows if r["vectorized"]["cmp_swp_calls"] == formula(4 + r["seed"] % 5)["sub_stages"] and r["vectorized"]["rounds_per_call"] == [8]),
                  "elementwise_formula_ok": len(rows) - len(elem_bad),
                  "ratio_ok": len(rows) - len(ratio_bad)}
    return checks, recomputed


def corruptions(rows, progress):
    """Planted corruptions; each must make at least one check fail."""
    tests = []

    def run(name, mutate):
        r2, p2 = copy.deepcopy(rows), copy.deepcopy(progress)
        mutate(r2, p2)
        checks, _ = check_rows(r2, p2)
        failed = [c["name"] for c in checks if not c["ok"]]
        tests.append({"name": name, "rejected": bool(failed), "failed_checks": failed})

    def reorder(r, p):
        r[0], r[1] = r[1], r[0]

    def score_change(r, p):
        r[5]["vectorized"]["rounds"] += 8

    def bytes_change(r, p):
        r[7]["elementwise"]["bytes"] -= 192

    def membership_drop(r, p):
        r.pop(10)
        p.pop(10)

    def membership_swap(r, p):
        r[3] = copy.deepcopy(r[3])
        r[3]["seed"] = 2003
        p[3]["seed"] = 2003

    def label_flip(r, p):
        r[20]["pass"] = False
        p[20]["pass"] = False

    def sorted_flip(r, p):
        r[30]["elementwise"]["sorted"] = False

    def split_change(r, p):
        r[12]["k"] = 5

    run("reorder two rows", reorder)
    run("vectorized rounds score change (+8)", score_change)
    run("element-wise bytes change (-192)", bytes_change)
    run("membership change: drop one seed", membership_drop)
    run("membership change: replace seed 1003 with 2003", membership_swap)
    run("label flip: pass true to false", label_flip)
    run("label flip: sorted true to false without pass change", sorted_flip)
    run("split change: wrong k for one row", split_change)
    return tests


def main(run_dir="results/eval/run-1", out="results/eval-validation.json"):
    ev = os.path.join(PKG, run_dir, "eval.jsonl")
    pr = os.path.join(PKG, run_dir, "progress.jsonl")
    rc = os.path.join(PKG, run_dir, "receipt-eval.json.gz")
    rows, progress = load_jsonl(ev), load_jsonl(pr)
    checks, recomputed = check_rows(rows, progress)

    with gzip.open(rc, "rt") as f:
        receipt = json.load(f)
    checks.append({"name": "receipt exit code 0, not timed out",
                   "ok": receipt.get("returncode") == 0 and receipt.get("timed_out") is False, "detail": ""})
    freeze = json.load(open(os.path.join(PKG, "results", "freeze.json")))["files"]
    rin = receipt.get("input_sha256") or {}
    if isinstance(rin, str):
        rin = json.loads(rin.replace("'", '"'))
    mism = [rel for rel, h in freeze.items() if rel.endswith(".py") and rel.startswith(("src/", "scripts/"))
            and rin.get(os.path.join(PKG, rel)) != h]
    checks.append({"name": "receipt input hashes equal sealed hashes for src/ and scripts/",
                   "ok": not mism, "detail": f"mismatched {mism}"})
    now = [rel for rel, h in freeze.items() if sha256(os.path.join(PKG, rel)) != h]
    checks.append({"name": "sealed files unchanged on disk", "ok": not now, "detail": f"changed {now}"})

    ext = json.load(open(os.path.join(PKG, "results", "extension-run.json")))["primary_endpoint"]
    checks.append({"name": "extension-run.json endpoint equals recomputed",
                   "ok": ext.get("passed") == recomputed["primary_endpoint"] and ext.get("of") == recomputed["of"],
                   "detail": f"reported {ext.get('passed')} of {ext.get('of')}"})

    tests = corruptions(rows, progress)
    rec = {"validator": "validate/validate_eval.py",
           "inputs": {os.path.relpath(p, PKG): sha256(p) for p in (ev, pr, rc)},
           "passed": all(c["ok"] for c in checks) and all(t["rejected"] for t in tests),
           "checks": checks, "corruption_tests": tests, "recomputed": recomputed,
           "not_checked": "sortedness is a stored boolean; eval.jsonl holds no output vectors, so the "
                          "validator cannot re-open the sort output itself"}
    with open(os.path.join(PKG, out), "w") as f:
        json.dump(rec, f, indent=1)
    print(("PASS" if rec["passed"] else "FAIL"), recomputed["primary_endpoint"], "of", recomputed["of"],
          f"{sum(t['rejected'] for t in tests)} of {len(tests)} corruptions rejected")
    return 0 if rec["passed"] else 1


if __name__ == "__main__":
    sys.exit(main(*sys.argv[1:]))
