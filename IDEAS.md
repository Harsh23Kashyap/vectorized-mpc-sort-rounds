# Ideas

## Candidates

1. Operator-level round formula. Bitonic sort of n = 2^k built only from vectorized virtual-vector cmp-swp takes 8 x k(k+1)/2 rounds in the model (k(k+1)/2 calls of 8 rounds), against 8 x (n/2) x k(k+1)/2 for the element-wise version, with equal bytes. Mechanism: one call per sub-stage, independent of n.
2. Compare-circuit trade-off. The source has a second, linear comparison circuit behind the flag USE_LINEAR_CIRCUIT_FOR_COMPARISON that works on packed bits. Count rounds and bytes for both circuits as n grows; the linear one may send fewer bytes at many more rounds. Not chosen: needs the full linear circuit read (lines not yet read) and a packing model.
3. Mini-cluster split. Splitting the pairs of one cmp-swp across t mini-clusters keeps total bytes fixed and 8 rounds per mini-cluster, with 8t messages in total. Not chosen: it is nearly arithmetic in this model and tests no behaviour the baseline did not already show for t = 2.

## Novelty check

Not searched (quick depth). Closest paper already met in the reading: the CryptDough paper itself (arXiv 2608.17529v1, Sections 5.2 and 7.3), which states the primitive-level claim and evaluates bitonic sort timing but gives no operator round count. Second closest: ORQ (arXiv 2509.10793), met in screening only. Candidate 1 is a check of a consequence of the paper's argument, not a claimed new result.

## Chosen hypothesis

Candidate 1. For every input in the evaluation cohort (n = 2^k, k in {4, ..., 8}), the vectorized virtual-vector bitonic sort in the model sorts correctly, takes exactly 8 x k(k+1)/2 rounds, and sends the same bytes as the element-wise sort, 192 x (n/2) x k(k+1)/2. Mechanism check: exactly k(k+1)/2 cmp-swp calls, each of 8 rounds.

Outcomes that can be told apart:
- Supported: 60 of 60 inputs pass and the mechanism check holds on 60 of 60.
- Refuted, rounds: vectorized rounds differ from the formula on any input (for example growth with n at fixed k(k+1)/2).
- Refuted, bandwidth: vectorized and element-wise bytes differ on any input.
- Model or view bug: any unsorted output, reported as a failure, not as evidence about the paper.
