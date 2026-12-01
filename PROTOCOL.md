# Protocol: operator-level round count of virtual-vector bitonic sort

## Status at registration

UNRUN; locally frozen on 2026-12-01 by `python3 -m prt seal` (results/freeze.json). The extension below has not been run. Label for every future result: separately implemented local validation.

## Question

Does the primitive-level claim of CryptDough Section 5.2 (vectorized cmp-swp costs rounds independent of n at equal bandwidth) carry to a full bitonic sort built from virtual-vector cmp-swp, with an exact round count?

## Hypothesis

In the 3-party replicated boolean sharing model (src/rss3.py), sorting n = 2^k values with vectorized virtual-vector cmp-swp takes exactly 8 x k(k+1)/2 rounds and 192 x (n/2) x k(k+1)/2 bytes, the same bytes as the element-wise sort, which takes 8 x (n/2) x k(k+1)/2 rounds. Mechanism: one cmp-swp call per sub-stage, k(k+1)/2 calls, 8 rounds each (7 for the compare circuit that follows the CryptDough source, 1 for the masked swap).

## Data

Uniform random unsigned 64-bit integers from numpy default_rng(seed), one vector per seed. No external data.

## Evaluation cohort

Rule fixed now: seeds 1000 to 1059 (60 inputs), k = 4 + (seed mod 5), so 12 inputs at each n in {16, 32, 64, 128, 256}. Development slice used before the seal: seeds 0 to 6 at n in {4, 10, 16, 32, 64, 256, 500} (results/exposure-ledger.md). No cohort seed was used before the seal.

## Methods

scripts/run_eval.py, for each seed: share the vector, run `bitonic_sort(vectorized=True)` and `bitonic_sort(vectorized=False)` on separate engines, open the outputs, record rounds, bytes, number of cmp-swp calls and rounds per call. Writes results/eval/run-1/eval.jsonl and progress.jsonl, refuses to start if the seal is broken and refuses to overwrite an existing eval.jsonl. Run under `python3 -m prt heavy --` with a gzip receipt.

## Control

The element-wise bitonic sort (Listing 1 style, one cmp-swp call per pair) on the same input and the same circuit. It is the equally informed alternative the paper compares against. Correctness control: numpy sort of the plaintext.

## Primary endpoint

Pass rate: the share of the 60 cohort inputs on which all of these hold: both outputs equal the plaintext sort, vectorized rounds equal 8 x k(k+1)/2, and vectorized bytes equal element-wise bytes equal 192 x (n/2) x k(k+1)/2. Numerical target: 60 of 60.

## Analysis plan

- Independent unit: one seed (one input vector). No clustering beyond the 5 sizes; results are also reported per size (12 inputs each).
- Counts are deterministic given the circuit, so the endpoint is a pass count, not a mean. Precision floor: the 95% upper bound on the failure rate must be at most 5%. With 0 failures in N inputs the rule of three gives 3/N, so N = 60 is the smallest cohort that clears the floor.
- Discriminating power (development slice, results/baseline/power-check.jsonl): at k = 4 and 5 the vectorized sort took 80 and 120 rounds and the element-wise sort 640 and 1920, ratios 8 and 16 (n/2), bytes equal, so the design shows the paper's ordering at the smallest cohort size. A rounds formula that grew with n would differ from the prediction by a factor of up to 16 between k = 4 and k = 8 inputs, which an exact count resolves. Design not changed.
- Discordant pairs and equivalence margin: not applicable to exact counts; any single failing input refutes the formula for that size (equivalence margin 0 rounds, 0 bytes).
- Seeds: input seed = cohort seed; engine randomness seed = cohort seed + 50000.
- Inconclusive: the run does not finish for all 60 inputs, or the seal check fails. Partial rows are reported as partial, not as a pass rate.

## Secondary measures

- Mechanism check: cmp-swp calls = k(k+1)/2 and rounds per call = 8 on every input (mechanism_ok in each row).
- Element-wise rounds against 8 x (n/2) x k(k+1)/2.
- Round ratio element-wise over vectorized, predicted n/2.

## Costs

Estimated under 5 minutes CPU on the laptop, no network, under 10 MB of output.

## Rerun tolerance

A clean rerun in a new directory (results/eval/run-2) must give identical rows: counts and pass flags exact, 0 differences.

## Failure handling

A failing or crashed run is kept with its log and receipt. Fixes go in AMENDMENT-1.md and a new run directory; the first results are never overwritten. A model bug found after the run is reported as a bug, not as evidence about CryptDough.

## Validation scope

Validates the model's round and byte accounting against a formula derived from the paper's Section 5.2 argument and the source's compare circuit. Does not validate the C++ engine, signed-share comparisons (one more round per call in CryptDough), packing, threads, networking or any Section 7 timing.

## Unrun

- The sealed evaluation: `cd <workspace>/toolkit && python3 -m prt heavy -- ./environment/.venv/bin/python ./scripts/run_eval.py`
- Every Section 7 timing figure and table (C++ build, cluster): not attempted.
- IDEAS candidates 2 and 3.
