# UI spec: study-032 site

## Audience and job

A reader who knows secure multiparty computation, most likely the paper's authors or a student in their group. In under a minute they should see the question (does a vectorized compare-and-swap keep secure sorting rounds flat in n), what CryptDough argued, what our Python model measured, and where the model stops. The page's single job is to let them pick one saved sort run, read its round and byte counts, set it beside a second run, and export that comparison with provenance.

## Direction

- Product: an independent check of CryptDough's round argument (Sections 5.2 and 5.3) in a three-party replicated boolean sharing model, for readers of the paper.
- Character: exact, patient, a little like a lab notebook.
- World: a sorting network drawn on a sheet, ink on cool paper. Rounds are ticks of a shared clock that all three parties wait on.
- Moment: the bitonic network of the saved n = 16 run, wires left to right, comparators as short vertical links, with a round clock under it that shows how many ticks the element-wise form spends against the vectorized form.
- Signature: the round clock, a strip of ticks under the network, one tick per 8-round call. It appears once on the first screen and once in the bench as a tick count bar.

## Type pairing

PT Serif for headings and text (weights 400 and 700 only where the face has them; headings at 400 with size for hierarchy). PT Mono for round counts, byte counts, seed ids and formula fragments. Both ship with macOS; fallbacks are Georgia, serif and ui-monospace, Menlo, monospace. No web fonts are downloaded.

## Palette with contrast

Cool ink-tinted neutrals, one accent (deep ink blue `#1f1f5f`) used for the vectorized series, the primary action and the selected case. The element-wise control is drawn in the neutral secondary ink, so the accent marks only the method. All text pairs are declared in palette.json and checked with `prt contrast`; every text pair is at least 4.5:1 and every line pair at least 3:1.

| Role | Light | Dark |
|---|---|---|
| Page | #f5f5f8 | #14141c |
| Raised surface | #ffffff | #1d1d28 |
| Primary text | #1b1b29 | #ececf3 |
| Secondary text | #4a4a5c | #b8b8c8 |
| Accent | #1f1f5f | #b4b6f2 |
| Hairline | #1b1b29 at 10% | #ececf3 at 12% |

## Spacing

4px grid; steps 4, 8, 12, 16, 24, 32, 48. Cards pad 24. Inside a group 8 to 12, between sections 48.

## Layout archetype

Network sheet. First screen is a split: on the left the question, the paper's claim, our finding with its denominator and the control result; on the right the saved n = 16 run drawn as its bitonic network with the round clock and one Play action. Under it the paper half and our half sit side by side at desktop width and stack on narrow screens, each under a heading naming its own setting (primitive level for the paper's listings, whole sort for our extension). Then the sort bench (one application view): case list, evidence sheet, compare picker, export. Then the one measured chart (rounds against n, both forms, log scale). Then closed disclosures: methods, limits, evidence files, sources and licenses.

## Signature visualisation

An SVG bitonic network for n = 16: 16 horizontal wires, 10 layers of 8 comparators. Below it, the round clock: two strips, one with 80 element-wise call ticks and one with 10 vectorized ticks, scaled to the same width so the vectorized strip is visibly short. Playback walks the 10 layers one at a time, highlighting the layer and filling the vectorized strip; it is user-started, ends after the last layer, pauses on hidden tabs, and under reduced motion the Play button is hidden and the full network is shown at rest.

## Control states

Buttons and selects at least 44px, 3px focus ring in the text color. Selected case row uses the accent at low opacity with a 3px left rule. Play shows Play, Pause and Replay; the state text reads playing, paused or done. Loading uses `aria-busy`; failure shows an explained error with Retry.

## Motion

Only the user-started layer walk, 400 ms per layer, 10 steps, then it stops. No load animation, no hover scale.

## Copy tone

Plain sentences with denominators. The model is named as a Python model every time a result is stated, and the C++ engine and the Section 7 timings are called unrun where they come up. No hype, no exclamation marks, no em or en dashes.

## Numbers

Every measured figure on the page is a claims.json display value, read from data.json at run time. Seed ids, k and the per-case fields come from results/eval/run-1/eval.jsonl through build/project_data.py, which asserts the validation passed and the input hashes still match; build/check_projection.py compares every projected case field back to eval.jsonl.

## References used

1. Unslop by Damir Sokolovsky (CC BY 4.0, commit 620163e), signs list: decided one accent used for the method only, sentence-case labels, no glows or gradients, one main chart.
2. Knuth's drawing convention for sorting networks (wires horizontal, comparators vertical): decided the network layout of the signature.
3. CryptDough Section 5.2 Listings 1 and 2: decided the two forms the page compares and the vocabulary (element-wise, vectorized, cmp-swp).
4. The /ui skill's design-lead method: decided to spend boldness only on the network and keep the chrome neutral, and to avoid the cream plus terracotta default.
