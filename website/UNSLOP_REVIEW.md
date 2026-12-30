# Unslop review

## Follow-up, 2026-12-30

The opening now states the saved study size and one concrete large-input comparison. A three-cell result strip shows a small example, prediction agreement and equal byte counts before the interactive bench. The paper explanation and whole-sort figures moved into two labeled disclosures, with direct links that open them. The page states that it is a Python round-and-byte model and that the paper's Section 7 timing comparison remains unrun. Reading depth is stated as seven of 22 pages read in full.

The scope disclosure is visible before the bench, and the case selector still drives the network, saved-run values and export. The three-cell strip stacks on narrow screens. This pass kept the network illustration, the one-accent palette and the user-started playback. No gradient, decorative animation or claim of CryptDough C++ performance was added.

Reviewed screenshots: `qa/refresh-2026-12-30-review/desktop-home.png`, `phone-home.png`, `phone-text-250.png`, `tablet-text-200.png`. Local interaction and accessibility results are in `qa/refresh-2026-12-30-review/results.json`. Nine axe states reported zero violations. A screen-reader session and human usability study were not run.

Checked against the Unslop signs list (Damir Sokolovsky, CC BY 4.0, commit 620163e) on 2026-12-01, from 3 QA screenshots: qa/screenshots/desktop-home.png, tablet-text-200.png and phone-text-250.png.

## Verdict

Light slop. The first build had no gradients, glows, emoji, badges, uppercase tracked labels, pulsing elements or hype copy. The fixes below are polish; the direction in UI-SPEC.md (network sheet, one ink accent, round clock signature) is kept.

## Signs found and fixed

- Copy: the masthead repeated the footer's "independent study" line. Removed from the masthead.
- Copy: the hero carried a scope sentence that repeated the finding kicker. Folded into the kicker as "What our Python model measured".
- Components: the bench stacked two extra headings (evidence sheet, side by side) over panels whose labels already name them. Removed; the evidence sheet keeps an aria-label.
- Components: the evidence sheet had separate rows for the sealed prediction, the ratio and two byte counts. Merged into the rows they qualify (rounds as sealed, element-wise rounds n/2 times, bytes for both forms), 10 rows down to 6.
- Spacing and enlarged text: the phone capture at 250% text was 22533 px tall, past Chrome's capture limit, so the screenshot repeated its top from row 16424 (checked by matching pixel rows). Copy was tightened, body line height set to 1.45 and the chart's minimum width set in px inside its scroll region. The page is now 16073 px at 250% on a phone and 7350 px at 200% on a tablet, both under the limit.

## Signs checked and not present

Hue gradients, gradient text, glows, neon borders, glass cards, weight 800 or 900 headings, uppercase tracked labels, emoji, pills, rainbow charts, sparklines on stat cards, hero badges, floating blobs, parallax, load animations, hover scale. The chart uses one neutral series (element-wise control) and the accent for the method only.

## Kept on purpose

- The two bench panels share a width because the comparison table needs the room; their content differs.
- Chart point labels in PT Mono, since they are the measured values from claims C2 and C3.

## Not checked

A screen-reader session and a usability study with people were not run.
