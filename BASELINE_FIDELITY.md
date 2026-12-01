# Baseline fidelity

Written 2026-12-01 before the baseline ran. Label for everything below: separately implemented local validation. The released C++ engine was not built or run.

## Reported

- CryptDough (arXiv 2608.17529v1), Section 5.2, Listings 1 and 2 (page 9). Listing 1, element-wise compare-and-swap: O(n log|T|) rounds for the compares plus O(n) for the masked swap. Listing 2, vectorized: O(log|T|) rounds for the compare and O(1) for the AND, independent of n, with the same bandwidth.
- Section 5.3, virtual-vector figure (fig:vv-example): V of size 10, w1 = V.limit(7).step(2) is indices 0, 2, 4, 6; w2 = V.offset(3).step(2) is 3, 5, 7, 9; cmp-swp(w1, w2) updates V in place; the 4 pairs split across 2 threads as (0,3), (2,5) and (4,7), (6,9).
- The paper releases no round counts, logs or outputs for these claims. Only the big-O shape is reported, so this baseline is the smallest run that shows the reported ordering, not a replay of released outputs.

## Ours

- Pure-Python 3-party replicated boolean sharing model (src/rss3.py), numpy 2.3.5, CPython 3.13.14, unsigned 64-bit words, |T| = 64 bits.
- Comparison circuit copied in structure from the CryptDough source (protocol_circuits.h `compare` and `bit_same`, commit d7bb01dd): 6 AND levels plus 1 AND, so 7 rounds per compare. CryptDough with signed 64-bit shares adds 1 OR on packed sign bits (8 rounds); this model has no sign step. Masked swap: 1 AND. Model total: 8 rounds per cmp-swp call.
- Bytes: each AND sends one 64-bit word per element from every party, 3 x 8 bytes per element per AND, as in replicated_3pc.h `and_b`.
- Development slice only: n in {16, 64, 256}, 3 seeds each (0, 1, 2), uniform random 64-bit inputs. The virtual-vector example uses the 10 fixed values [9, 3, 7, 1, 8, 2, 0, 6, 5, 4].
- Differences from the paper: no network, no threads (mini-clusters run one after another and rounds are counted per mini-cluster), no signed-share step, no packing of 1-bit values.

## Tolerance

Stated before running. Round and byte counts are deterministic, so tolerance is exact:
- Listing 1 rounds = 8n for every n and seed (0 deviation allowed).
- Listing 2 rounds = 8 for every n and seed.
- Bytes for Listing 1 = bytes for Listing 2 = 192n.
- Opened outputs equal plaintext (min, max) on every element of every run (0 mismatches of 3 x (16 + 64 + 256) = 1008 pairs).
- Virtual-vector example: base V after cmp-swp equals the plaintext reference on 10 of 10 positions, 8 rounds per mini-cluster for both of 2 mini-clusters, and the virtual-vector call sends the same bytes as a copy-based cmp-swp on the 4 gathered pairs.
- Any deviation is a discrepancy, recorded here and not tuned away.

## Verdict

Filled 2026-12-01 after `scripts/baseline.py` ran once (receipt results/baseline/receipt-baseline.json.gz, return code 0, 1.4 s; raw rows results/baseline/dev-slice.jsonl). Label: separately implemented local validation.

- Listing 1 rounds: 128, 512 and 2048 at n = 16, 64 and 256, equal to 8n in 9 of 9 runs.
- Listing 2 rounds: 8 in 9 of 9 runs, flat in n.
- Bytes: Listing 1 equals Listing 2 in 9 of 9 runs (3072, 12288 and 49152 bytes, equal to 192n).
- Output mismatches against plaintext (min, max): 0 of 1008 pairs for each listing.
- Virtual-vector example: w1 = [0, 2, 4, 6], w2 = [3, 5, 7, 9]; V after cmp-swp equals the reference on 10 of 10 positions; 8 rounds in each of 2 mini-clusters; 768 bytes for the virtual-vector call and 768 for the copy-based call, so index translation added 0 bytes in this model.

Verdict: within tolerance on every stated check. The reported ordering (rounds linear in n for Listing 1, flat for Listing 2, equal bandwidth) is reproduced in the model. This does not test the C++ engine, the signed-share sign step (one more round in CryptDough), or any timing.
