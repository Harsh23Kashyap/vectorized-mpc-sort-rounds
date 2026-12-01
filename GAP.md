# Gap

## Demonstrated

- Section 5.2 (Listings 1 and 2) argues, with big-O captions and no measurement, that a vectorized compare-and-swap takes O(log|T|) rounds independent of n, while the element-wise loop takes O(n log|T|) rounds, at the same bandwidth.
- Section 5.3 shows one worked example (the virtual-vector figure): a 10-element base vector, two strided views, cmp-swp applied in place and split across 2 threads.
- Section 7 measures wall-clock time on a 4-machine 96-core cluster and AWS GPU instances (for example an average 1.5x speedup over ORQ on 9 queries at scale factor 1). None of those numbers isolate round counts.
- Assumptions for the round claim: replicated secret sharing where one AND costs one round, data-independent (oblivious) access patterns.

## Reproducible here

- The round and byte counts for Listings 1 and 2 and the virtual-vector example, in a pure-Python 3-party model with a comparison circuit that follows the CryptDough source (BASELINE_FIDELITY.md, within tolerance on the development slice).
- Not reproducible here: every Section 7 timing figure and table (C++ build with Open MPI, libsodium and OpenBLAS; multi-machine cluster). These stay unrun.

## Weakness

- The paper gives the round claim only as big-O, for one primitive. It does not state the round count of a full operator built from vectorized virtual-vector calls, such as the bitonic sort it evaluates in Sections 7.2 and 7.3.
- The exact constant comes from the circuit: in the source, compare is 6 AND levels plus 1 AND for 64-bit words, plus 1 OR for signed shares, so 8 or 9 rounds per cmp-swp with the swap. The paper does not give these constants.
- Section 5.4 says nothing checks that developers use virtual vectors correctly; a wrong view gives silent wrong output.

## Prior work

- Bitonic sort has k(k+1)/2 compare-exchange stages for n = 2^k, a textbook result; that a vectorized secure sort costs a round count proportional to the number of stages is the standard argument in MPC sorting work. Quick depth: no search was run, so later work that states the exact count for this engine is unknown.
- ORQ (SOSP 2025, same lab), met during screening, also builds oblivious sorts from vectorized primitives; its round analysis was not read.

## Outcomes

- Useful: an exact, checked round and byte formula for a full bitonic sort built from virtual-vector cmp-swp, with a per-call mechanism check, on 60 of 60 cohort inputs.
- Tie: the formula holds, which confirms the paper's argument at operator level without adding a new effect. This is the expected outcome and is still worth recording because the paper gives no number.
- Failure: rounds grow with n beyond k(k+1)/2 calls, bytes differ between the vectorized and element-wise versions, or any output is not sorted. Any of these would point at a model or view bug, recorded as found.
