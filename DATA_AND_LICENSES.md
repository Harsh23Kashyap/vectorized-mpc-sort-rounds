# Data and licenses

## Data

- No external dataset. Every input is a vector of uniform random unsigned 64-bit integers from numpy `default_rng(seed)`.
- Sealed cohort: seeds 1000 to 1059 (60 inputs), k = 4 + (seed mod 5), 12 inputs at each n in {16, 32, 64, 128, 256}. Engine randomness seed: cohort seed + 50000.
- Development slice, used before the seal: seeds 0 to 6 (results/exposure-ledger.md).
- Outputs in `results/` are produced by this package's code and released under the same MIT license as the code.

## Code

| Component | License | Notes |
|---|---|---|
| `src/`, `scripts/`, `tests/`, `validate/`, `website/` (our code) | MIT | `LICENSE` |
| numpy 2.3.5, pytest 8.4.2 | BSD-3-Clause, MIT | installed from `environment/uv.lock`, not vendored |
| Vite, TypeScript | MIT | dev dependencies in `website/package.json`, not vendored |
| CryptDough (HEAD d7bb01dd) | AGPL-3.0 | read for structure only; no code copied |

## Paper

CryptDough, arXiv 2608.17529v1, under the arXiv default license (not checked further). The paper PDF and source are kept in the shared cache, not in the public release. See SOURCES.md.
