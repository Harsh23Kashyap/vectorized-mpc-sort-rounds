# Round counts of a vectorized MPC bitonic sort

An independent study of one claim in CryptDough (arXiv 2608.17529v1), Sections 5.2 and 5.3. Section 5.2 argues that running every compare-and-swap of a sorting stage as one vectorized call keeps the round count independent of n, while one call per pair makes it grow with n, at the same bandwidth. This package checks that argument in a separately written pure-Python model of 3-party replicated boolean sharing (`src/rss3.py`) that counts rounds and bytes.

Study site: https://harsh23kashyap.github.io/vectorized-mpc-sort-rounds/
Repository: https://github.com/Harsh23Kashyap/vectorized-mpc-sort-rounds

## Question

Does a vectorized bitonic sort take 8 x k(k+1)/2 rounds for n = 2^k inputs, with the same bytes as the element-wise sort, on a sealed cohort of 60 inputs?

## Finding

- The vectorized sort matched the sealed prediction on 60 of 60 inputs (target 60 of 60), 12 of 12 at each n in {16, 32, 64, 128, 256}. Rounds: 80, 120, 168, 224, 288.
- Control: the element-wise sort took 640, 1920, 5376, 14336, 36864 rounds, a ratio of n/2 on 60 of 60 inputs.
- Bytes were equal for both sorts: 15360, 46080, 129024, 344064, 884736.
- Both outputs equal the numpy sort on 60 of 60 inputs.
- Main limit: it checks a Python model's round and byte accounting, not the CryptDough C++ engine. The Section 7 timings are unrun.

## What was reproduced, extended and measured

- Reproduced (primitive level, before the seal): Listing 1 took 8n rounds and Listing 2 took 8 rounds in 9 of 9 baseline runs, with equal bytes and 0 of 1008 output mismatches. The Section 5.3 virtual-vector example matched the plaintext reference on 10 of 10 positions.
- Extended and measured: the same argument for a whole bitonic sort, on 60 sealed inputs, against the element-wise control.
- Application: the site at `website/` lets a reader replay the saved n = 16 network layer by layer, compare any two of the 60 sealed runs and export a comparison with provenance.

## Install and run

Requires uv and Python 3.12 or newer; the toolkit sits at `../../toolkit`.

```
cd environment && uv sync && cd ..
environment/.venv/bin/python -B -m pytest -q -p no:cacheprovider tests
environment/.venv/bin/python -B validate/validate_eval.py results/eval/run-1 "$(mktemp -d)/validation.json"
python3 -B validate/compare_rerun.py results/eval/run-1 results/eval/run-2
PYTHONPATH=../../toolkit python3 -B -m prt check-seal .
```

Expected: 8 passed; `PASS 60 of 60 8 of 8 corruptions rejected`; `"differences": []`; `PASS seal`.

The sealed evaluation itself (`scripts/run_eval.py <new run dir>`) refuses to overwrite an existing run directory.

## Site

```
cd website
npm ci
npm run build      # packages the checked-in data projection in website/dist/
npm run check      # compares that projection with the validated results
npm run data       # regenerates website/public/data.json when all sealed files are present
npm run preview    # serves on 127.0.0.1
```

`SITE_BASE` sets the base path (default `./`).

The public checkout is missing `results/eval/run-1/receipt-eval.json.gz`. The checked-in projection still passes the projection check and builds as-is. `npm run data` stops at the missing receipt. It has not been recreated or inferred.

## Evidence labels

Every result above is `separately implemented local validation`, except the rerun (`clean rerun`) and the C++ timings (`unrun`). See `CLAIMS.md` and `claims.json`.

## Limits

- 8 rounds per call follow the CryptDough source's unsigned 64-bit compare (7 AND levels) plus 1 masked swap. Signed shares add 1 round per call in CryptDough; the model does not test that.
- Packing, threads, networking and the C++ engine are outside the model.
- The validator reads sortedness as a stored boolean; the result rows hold no output vectors.
- Run 2 has a run log but no gzip receipt.
- Reading depth: 7 of 22 pages in full.

## Licenses and credits

Our code is MIT (`LICENSE`). CryptDough is AGPL-3.0; its comparison circuit was read for structure only and no CryptDough code is copied here. See `THIRD_PARTY_NOTICES.md` and `DATA_AND_LICENSES.md`.

Built by Harsh Kashyap.

An independent study of CryptDough; not affiliated with or endorsed by its authors.
