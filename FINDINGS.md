# Findings: round count of virtual-vector bitonic sort (study-032)

Paper: CryptDough (arXiv 2608.17529v1), Sections 5.2 and 5.3. Label for every result here: separately implemented local validation. It checks a pure-Python 3-party replicated boolean sharing model (src/rss3.py) against the paper's round argument. It does not check the CryptDough C++ engine.

## Primary result

The vectorized bitonic sort matched the sealed prediction on 60 of 60 cohort inputs (target 60 of 60), with 12 of 12 passing at each n in {16, 32, 64, 128, 256}. On each input both sorted outputs equal the numpy sort, the vectorized sort takes exactly 8 x k(k+1)/2 rounds, and both sorts send exactly 192 x (n/2) x k(k+1)/2 bytes.

- Vectorized rounds: 80, 120, 168, 224, 288 at n = 16, 32, 64, 128, 256.
- Bytes, the same for both sorts: 15360, 46080, 129024, 344064, 884736.
- Mechanism: k(k+1)/2 cmp-swp calls at 8 rounds per call on 60 of 60 inputs.

## Control

The element-wise sort (one cmp-swp call per pair, Listing 1 style) on the same inputs and the same circuit took 640, 1920, 5376, 14336, 36864 rounds. That equals 8 x (n/2) x k(k+1)/2 on 60 of 60 inputs. The element-wise to vectorized round ratio is n/2 (8 to 128) on 60 of 60. This is the ordering Section 5.2 argues for a single primitive: rounds grow with n for the element-wise form and not for the vectorized form, at equal bandwidth.

Before the seal, the primitive-level baseline gave 8n rounds for Listing 1 and 8 rounds for Listing 2 in 9 of 9 runs, equal bytes, and 0 of 1008 output mismatches. The Section 5.3 virtual-vector example matched the reference on 10 of 10 positions.

## Checks on the result

- An independent validator (validate/validate_eval.py, which imports nothing from src/ or scripts/) passed 16 of 16 checks, recomputed 60 of 60, and rejected 8 of 8 planted corruptions.
- A clean rerun in results/eval/run-2 gave 0 differences over 21 field paths. Both output files were byte identical to run 1.

## Precision

The counts are deterministic, so the endpoint is a pass count. With 0 failures in 60 inputs, the rule of three puts the 95% upper bound on the failure rate at 3 of 60, or 5%. That sits exactly at the sealed 5% floor, so the result clears it with no margin.

## What failed

Nothing in the sealed run failed. The second preliminary review candidate (ORQ) failed the screen earlier for lack of a pip or npm install and of timing output, and was not studied.

## Limits

- The 8 rounds per call follow the CryptDough source's unsigned 64-bit compare (7 AND levels) plus 1 masked swap. Signed shares add 1 round per call in CryptDough, and the model does not test that.
- Packing, threads, networking and the C++ engine are outside the model.
- The validator reads sortedness as a stored boolean; the rows hold no output vectors.
- Run 2 has a run log but no gzip receipt.
- Reading depth was express: 7 of 22 pages read in full.

## Unrun

- Every Section 7 timing figure and table (C++/MPI build, 96-core cluster): not attempted.
- IDEAS candidates 2 and 3: proposed, unrun.
