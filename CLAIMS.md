# Claims: study-032

Every sentence and number meant for the site or the email. Machine copy with evidence pointers: claims.json.

| ID | Claim | Label | Evidence |
|---|---|---|---|
| C1 | The vectorized bitonic sort matched the sealed prediction on 60 of 60 inputs, 12 of 12 at each n from 16 to 256. | separately implemented local validation | results/eval-validation.json (recomputed), results/extension-run.json |
| C2 | Vectorized rounds were 80, 120, 168, 224 and 288 at n = 16, 32, 64, 128 and 256, equal to 8 x k(k+1)/2. | separately implemented local validation | results/eval/run-1/eval.jsonl |
| C3 | The element-wise control took 640, 1920, 5376, 14336 and 36864 rounds, a ratio of n/2 over the vectorized sort on 60 of 60 inputs. | separately implemented local validation | results/eval/run-1/eval.jsonl, results/eval-validation.json |
| C4 | Both sorts sent the same bytes: 15360, 46080, 129024, 344064 and 884736. | separately implemented local validation | results/eval/run-1/eval.jsonl |
| C5 | Each vectorized sort made k(k+1)/2 cmp-swp calls at 8 rounds per call on 60 of 60 inputs. | separately implemented local validation | results/eval-validation.json (mechanism_ok) |
| C6 | An independent validator passed 16 of 16 checks and rejected 8 of 8 planted corruptions. | separately implemented local validation | results/eval-validation.json |
| C7 | A clean rerun gave 0 differences over 21 field paths, with byte-identical output files. | clean rerun | results/rerun.json |
| C8 | With 0 failures in 60 inputs, the 95% upper bound on the failure rate is 5%, exactly at the sealed floor. | separately implemented local validation | PROTOCOL.md (analysis plan), results/eval-validation.json |
| C9 | At the primitive level, Listing 1 took 8n rounds and Listing 2 took 8 rounds in 9 of 9 baseline runs, with equal bytes and 0 of 1008 output mismatches. | separately implemented local validation | results/baseline/dev-slice.jsonl, BASELINE_FIDELITY.md |
| C10 | The Section 5.3 virtual-vector example matched the plaintext reference on 10 of 10 positions. | separately implemented local validation | BASELINE_FIDELITY.md |
| C11 | This checks a Python model's round and byte accounting, not the CryptDough C++ engine; the Section 7 timings are unrun. | unrun | PROTOCOL.md (validation scope, unrun) |

The result agrees with the paper's Section 5.2 argument, so no sensitive finding is set.
