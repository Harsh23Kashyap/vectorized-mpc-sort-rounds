# Feasibility

- Machine: Apple laptop, darwin, CPU only. No GPU, no network use during runs.
- Tools: uv 0.11.31 (Homebrew), CPython 3.13.14 (picked by uv for requires-python >= 3.12), numpy 2.3.5, pytest 8.4.2.
- Install commands used: `cd environment && uv lock && uv sync`. Lockfile: environment/uv.lock (8 packages resolved).
- Pinned inputs: CryptDough paper arXiv 2608.17529v1, PDF sha256 214dd322a1555bbd417fceff0aaf765b3c9a810213566101b00fe6554e121c7a. CryptDough repo shallow clone at commit d7bb01dd3191f78a0e3785e6bd53a7906dd5745d in cache/study-032/repo (AGPL-3.0); files read: include/core/protocols/interface/protocol_circuits.h lines 303 to 450 (bit_same, linear_compare start, compare), include/core/containers/b_shared_vector.h lines 615 to 705 (comparison operators), include/core/protocols/replicated_3pc.h lines 280 to 305 (and_b). No code was copied; src/rss3.py is a separate reimplementation.
- No data download: inputs are random 64-bit integers from numpy default_rng with fixed seeds.
- Preflight: `environment/.venv/bin/python -m pytest -q tests` printed 8 passed. Baseline (scripts/baseline.py) ran in 1.4 s. Smoke test of the runner logic on development seed 0 (k = 4) passed. Estimated cohort cost: under 5 minutes CPU (largest element-wise sort, n = 256, is 4608 cmp-swp calls).
- Not feasible here: building or running the C++ engine, and every Section 7 timing figure.
