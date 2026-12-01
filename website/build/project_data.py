"""Write public/data.json from validated results only. Fails if a validation did not pass or its input hash changed."""
import hashlib
import json
import os

PKG = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "data.json")


def sha256(path):
    return hashlib.sha256(open(path, "rb").read()).hexdigest()


EVAL = os.path.join(PKG, "results", "eval", "run-1", "eval.jsonl")
CASE_FIELDS = ("seed", "k", "n", "pass", "mechanism_ok")
FORM_FIELDS = ("rounds", "bytes", "sorted")


def load_cases():
    cases = []
    for line in open(EVAL):
        row = json.loads(line)
        case = {f: row[f] for f in CASE_FIELDS}
        case["predicted_vectorized_rounds"] = row["predicted"]["vectorized_rounds"]
        for form in ("vectorized", "elementwise"):
            case[form] = {f: row[form][f] for f in FORM_FIELDS}
        cases.append(case)
    return sorted(cases, key=lambda c: (c["n"], c["seed"]))


def main():
    validations = [f for f in os.listdir(os.path.join(PKG, "results")) if f.endswith("-validation.json")]
    assert validations, "no validation results"
    for name in validations:
        rec = json.load(open(os.path.join(PKG, "results", name)))
        assert rec["passed"] is True, f"{name} did not pass"
        for rel, digest in rec["inputs"].items():
            assert sha256(os.path.join(PKG, rel)) == digest, f"{rel} changed after {name}"
    claims = json.load(open(os.path.join(PKG, "claims.json")))["claims"]
    data = {"schema": 1, "package_version": "1.0.0", "claims": [{k: c[k] for k in ("id", "text", "display_values")} for c in claims]}
    data["cases"] = load_cases()
    val = json.load(open(os.path.join(PKG, "results", "eval-validation.json")))
    data["validation"] = {"passed": val["passed"], "primary_endpoint": val["recomputed"]["primary_endpoint"], "of": val["recomputed"]["of"]}
    body = json.dumps(data, sort_keys=True)
    data["data_sha256"] = hashlib.sha256(body.encode()).hexdigest()
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w") as f:
        json.dump(data, f, indent=1)
    print("wrote", os.path.relpath(OUT, PKG))


if __name__ == "__main__":
    main()
