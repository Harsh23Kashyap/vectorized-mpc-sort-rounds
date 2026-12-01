# Selection

Speed-first selection (Harsh, 1 Dec): at most 2 candidates, first that passes the gate wins. The paper the professor named in his reply (CryptDough) is considered first. The pre-screen at tracker/eligibility/ioannis-liagouris-boston-university.json listed 4 candidates; only the first 2 were verified here, and the other 2 (Koala, Slowpoke) were not re-checked.

Gate as applied: CPU-only Apple laptop, free tools, pip or npm code, public data, primary experiment under 30 minutes on a CPU, no compile-from-source toolchain, no wall-clock timing study. For secure computation the card prefers a correctness or communication-count result in a small Python model.

## Candidate 1: CryptDough: A Unified Analytics Engine for Secure Multiparty Computation

- Venue and year: SOSP 2026 (per the professor's reply as recorded by Harsh; arXiv v1 posted 2026-08-18).
- Open-access URL: https://arxiv.org/abs/2608.17529 (v1, PDF sha256 214dd322a1555bbd417fceff0aaf765b3c9a810213566101b00fe6554e121c7a, 22 pages).
- Authors (arXiv metadata, all with affiliation Boston University): Muhammad Faisal, Alessandra Lanz, Sam Buxbaum, Adam Godel, Vasiliki Kalavri, Mayank Varia, John Liagouris. Professor position: 7 of 7 (last). Authorship verified.
- Code: https://github.com/CASP-Systems-BU/CryptDough, HEAD d7bb01dd3191f78a0e3785e6bd53a7906dd5745d. LICENSE file read: GNU Affero General Public License v3 (34,523 bytes, standard text).
- Data: every evaluation input is generated or public (TPC-H style tables, synthetic time series, a Kaggle X-ray set for VGG16). The result chosen below needs no external data: random 64-bit integers generated locally.
- Feasibility gate:
  - Authorship: pass.
  - Access: pass (arXiv PDF and LaTeX source).
  - Artifact as released: fail for this gate. C++ engine built from source with Open MPI, libsodium and OpenBLAS; no pip or npm package.
  - Every number in the evaluation (Section 7: the mixed-pipeline figure, the ORQ and TVA comparison figures, the thread-scaling figure, and the Pigeon, Piranha and MP-SPDZ tables) is wall-clock time on a 4-machine 96-core cluster or AWS GPU instances: fail for a direct reproduction.
  - Countable result: pass. Section 5.2 states a communication-round claim with no timing: the element-wise compare-and-swap (Listing 1) takes O(n log|T|) rounds, the vectorized one (Listing 2) takes O(log|T|) rounds independent of n, at the same bandwidth. Section 5.3 states a correctness claim: virtual vectors (offset, step, limit) applied to cmp-swp update the base vector in place with the same result as the element-wise version (the virtual-vector figure, label fig:vv-example in the source). Both can be checked in a small pure-Python model of 3-party replicated boolean sharing that counts rounds and bytes, at n up to 2^16 in well under 30 minutes. Label for that work: separately implemented local validation, not a run of the released code.
  - Compute fit and scale: pass for the Python model; the effect (rounds flat in n versus linear in n) shows at any n of 2 or more.
- Substance scores: scientific value 22/30 (the round claim is a design argument the paper does not measure on its own), centrality 20/25 (vectorization and virtual vectors are the paper's stated contribution in Section 5), headroom 14/20 (the paper gives big-O only; exact constants for its comparison circuit and the overhead of virtual-vector index translation are open), scale invariance 14/15 (round counts do not depend on hardware), application and fit 9/10 (the professor named this paper). Total 79/100.

## Candidate 2: ORQ: Complex Analytics on Private Data with Strong Security Guarantees

- Venue and year: SOSP 2025 (arXiv comment: "Extended version, appeared at SOSP 2025").
- Open-access URL: https://arxiv.org/abs/2509.10793 (v2, updated 2026-06-23).
- Authors (arXiv metadata, no affiliations in the record): Eli Baum, Sam Buxbaum, Nitin Mathai, Muhammad Faisal, Vasiliki Kalavri, Mayank Varia, and a seventh author truncated in the fetched output; the pre-screen lists Liagouris as 7 of 7. Position not re-verified in this stage.
- Code: https://github.com/CASP-Systems-BU/orq, HEAD d2c1094b4ba053ad3a555ce8954d14c03b1ef39e. LICENSE file read: GNU Affero General Public License v3.
- Data: TPC-H-shaped tables from an in-repo generator.
- Feasibility gate: artifact is C++ built from source with MPI (fail for pip or npm); headline results are LAN and WAN execution times (fail for no wall-clock study). Not scored further because Candidate 1 passes first.

## Chosen paper

Chosen: CryptDough (Candidate 1). Reason: the professor named it, authorship is verified, and Section 5 gives a communication-round claim and a correctness claim that a pure-Python model can check without the C++ build, MPI or any cluster. What is reproduced is the mechanism, not the paper's timing figures; the timing figures stay unrun.
