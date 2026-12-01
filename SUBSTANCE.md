# Substance: study-032

## What an expert learns

In a 3-party replicated boolean sharing model, the Section 5.2 primitive argument carries to a full bitonic sort with an exact count: 8 x k(k+1)/2 rounds for the vectorized sort against 8 x (n/2) x k(k+1)/2 for the element-wise sort, at equal bytes, on 60 of 60 inputs from n = 16 to 256.

## Strongest objection

The result is close to arithmetic. Once each cmp-swp call costs a fixed 8 rounds and the sort makes k(k+1)/2 calls, the formula follows, so the run mostly confirms that the model counts its own circuit correctly. It says nothing about wall time in CryptDough, where packing, threads, the network and the signed-share sign step (1 more round per call) decide cost, and the Section 7 timings are unrun.

## Auditor verdict


Accept. All 11 claims in claims.json trace to existing evidence files and JSON paths (11 of 11), the stated formulas recompute (8 x k(k+1)/2 gives 80, 120, 168, 224, 288; times n/2 gives 640 to 36864), and the validator and rerun outputs agree with the claim text. The objection above stands and is stated on the site (C11): the study confirms the model's own accounting of the Section 5.2 argument at the whole-sort level, not CryptDough timings. It is narrow but not thin, because it adds a sealed whole-sort prediction, an element-wise control and an independent validator with 8 of 8 corruptions rejected. Auditor, stage 17, 2026-12-01.
