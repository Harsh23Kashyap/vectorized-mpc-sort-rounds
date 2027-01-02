import "./base.css";
import "./site.css";
import { loadData, type StudyData } from "./data";
import { readPrefs, writePrefs } from "./prefs";
import { Playback, reducedMotion } from "./playback";
import { downloadJson } from "./export";

interface Form { rounds: number; bytes: number; sorted: boolean }
interface Case { seed: number; k: number; n: number; pass: boolean; mechanism_ok: boolean; predicted_vectorized_rounds: number; vectorized: Form; elementwise: Form }
type Data = StudyData & { cases: Case[]; validation: { passed: boolean; primary_endpoint: number; of: number } };

const PREFS_KEY = "study-032-bench";
const status = document.querySelector<HTMLElement>("#status")!;
const errorBox = document.querySelector<HTMLElement>("#error")!;
const app = document.querySelector<HTMLElement>("#app")!;
const SVG = "http://www.w3.org/2000/svg";

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const fmt = (v: number) => v.toLocaleString("en-US");

function claim(data: Data, id: string): string {
  const c = data.claims.find((x) => x.id === id);
  if (!c) throw new Error(`claim ${id} missing`);
  return esc(c.text);
}

// Bitonic network layers for n wires: one layer per (block size, distance) pair, k(k+1)/2 layers in all.
function bitonicLayers(n: number): { j: number; pairs: [number, number][] }[] {
  const layers: { j: number; pairs: [number, number][] }[] = [];
  for (let s = 2; s <= n; s *= 2) {
    for (let j = s / 2; j >= 1; j /= 2) {
      const pairs: [number, number][] = [];
      for (let i = 0; i < n; i++) { const l = i ^ j; if (l > i) pairs.push([i, l]); }
      layers.push({ j, pairs });
    }
  }
  return layers;
}

function el(tag: string, attrs: Record<string, string | number>): SVGElement {
  const e = document.createElementNS(SVG, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
  return e;
}

function drawNetwork(host: HTMLElement, n: number): SVGGElement[] {
  const layers = bitonicLayers(n);
  const gapY = 16, padY = 12, colW = 12, layerGap = 14;
  const width = layers.reduce((w, L) => w + L.j * colW + layerGap, layerGap);
  const height = padY * 2 + gapY * (n - 1);
  const svg = el("svg", { viewBox: `0 0 ${width} ${height}`, class: "network", "aria-hidden": "true", focusable: "false" }) as SVGSVGElement;
  for (let w = 0; w < n; w++) svg.appendChild(el("line", { x1: 0, x2: width, y1: padY + w * gapY, y2: padY + w * gapY, class: "wire" }));
  const groups: SVGGElement[] = [];
  let x = layerGap;
  for (const L of layers) {
    const g = el("g", { class: "layer" }) as SVGGElement;
    g.appendChild(el("rect", { x: x - 5, y: 2, width: L.j * colW, height: height - 4, rx: 3, class: "layer-band" }));
    for (const [a, b] of L.pairs) {
      const cx = x + (a % L.j) * colW;
      g.appendChild(el("line", { x1: cx, x2: cx, y1: padY + a * gapY, y2: padY + b * gapY, class: "link" }));
      g.appendChild(el("circle", { cx, cy: padY + a * gapY, r: 2.6, class: "node" }));
      g.appendChild(el("circle", { cx, cy: padY + b * gapY, r: 2.6, class: "node" }));
    }
    svg.appendChild(g);
    groups.push(g);
    x += L.j * colW + layerGap;
  }
  host.appendChild(svg);
  return groups;
}

// The round clock: one tick per 8-round cmp-swp call, both forms on one scale.
function drawClock(host: HTMLElement, elemCalls: number, vecCalls: number): { vec: SVGElement[]; elem: SVGElement[] } {
  const width = 600, tickW = width / elemCalls;
  const svg = el("svg", { viewBox: `0 0 ${width} 44`, class: "clock", "aria-hidden": "true", focusable: "false" });
  const elem: SVGElement[] = [], vec: SVGElement[] = [];
  for (let i = 0; i < elemCalls; i++) { const t = el("rect", { x: i * tickW + 0.5, y: 2, width: Math.max(tickW - 1.5, 1), height: 16, class: "tick tick-elem" }); svg.appendChild(t); elem.push(t); }
  for (let i = 0; i < vecCalls; i++) { const t = el("rect", { x: i * tickW + 0.5, y: 26, width: Math.max(tickW - 1.5, 1), height: 16, class: "tick tick-vec" }); svg.appendChild(t); vec.push(t); }
  host.appendChild(svg);
  return { vec, elem };
}

function drawChart(host: HTMLElement, data: Data): void {
  const sizes = [...new Set(data.cases.map((c) => c.n))].sort((a, b) => a - b);
  const pick = (n: number) => data.cases.find((c) => c.n === n)!;
  const W = 640, H = 320, L = 72, R = 120, T = 20, B = 48;
  const xs = (n: number) => L + ((Math.log2(n) - Math.log2(sizes[0])) / (Math.log2(sizes.at(-1)!) - Math.log2(sizes[0]))) * (W - L - R);
  const lo = Math.log10(50), hi = Math.log10(50000);
  const ys = (v: number) => T + (1 - (Math.log10(v) - lo) / (hi - lo)) * (H - T - B);
  const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, class: "chart", role: "img", "aria-labelledby": "chart-title" });
  for (const n of sizes) {
    svg.appendChild(el("line", { x1: xs(n), x2: xs(n), y1: T, y2: H - B, class: "grid" }));
    const t = el("text", { x: xs(n), y: H - B + 20, "text-anchor": "middle", class: "axis" }); t.textContent = String(n); svg.appendChild(t);
  }
  const xl = el("text", { x: (L + W - R) / 2, y: H - 6, "text-anchor": "middle", class: "axis" }); xl.textContent = "values sorted, n (log scale)"; svg.appendChild(xl);
  const yl = el("text", { x: 14, y: (T + H - B) / 2, "text-anchor": "middle", class: "axis", transform: `rotate(-90 14 ${(T + H - B) / 2})` }); yl.textContent = "rounds (log scale)"; svg.appendChild(yl);
  for (const [form, cls, label] of [["elementwise", "series-elem", "element-wise"], ["vectorized", "series-vec", "vectorized"]] as const) {
    const pts = sizes.map((n) => [xs(n), ys(pick(n)[form].rounds)] as const);
    svg.appendChild(el("polyline", { points: pts.map((p) => p.join(",")).join(" "), class: `line ${cls}` }));
    sizes.forEach((n, i) => {
      svg.appendChild(el("circle", { cx: pts[i][0], cy: pts[i][1], r: 4, class: `dot ${cls}` }));
      const v = el("text", { x: pts[i][0], y: pts[i][1] - 10, "text-anchor": "middle", class: `val ${cls}` }); v.textContent = fmt(pick(n)[form].rounds); svg.appendChild(v);
    });
    const last = pts.at(-1)!;
    const name = el("text", { x: last[0] + 12, y: last[1] + 4, class: `name ${cls}` }); name.textContent = label; svg.appendChild(name);
  }
  host.appendChild(svg);
}

function evidenceRows(c: Case): string {
  return `<dl class="pair-list">
    <dt>Values sorted</dt><dd class="mono">n = ${c.n}</dd>
    <dt>Vectorized rounds</dt><dd class="mono" data-field="vec-rounds">${fmt(c.vectorized.rounds)}, ${c.predicted_vectorized_rounds === c.vectorized.rounds ? "as sealed" : `sealed ${fmt(c.predicted_vectorized_rounds)}`}</dd>
    <dt>Element-wise rounds</dt><dd class="mono">${fmt(c.elementwise.rounds)}${c.elementwise.rounds === (c.n / 2) * c.vectorized.rounds ? ", n/2 times" : ""}</dd>
    <dt>Bytes</dt><dd class="mono">${fmt(c.vectorized.bytes)}${c.vectorized.bytes === c.elementwise.bytes ? ", both forms" : ` vs ${fmt(c.elementwise.bytes)}`}</dd>
    <dt>Output sorted</dt><dd>${c.vectorized.sorted && c.elementwise.sorted ? "yes, both equal numpy" : "no"}</dd>
    <dt>Mechanism check</dt><dd>${c.mechanism_ok ? "passed" : "failed"}</dd>
  </dl>`;
}

function caseLabel(c: Case): string { return `seed ${c.seed}, n = ${c.n}`; }

function caseOptions(data: Data, selected: number): string {
  const sizes = [...new Set(data.cases.map((c) => c.n))].sort((a, b) => a - b);
  return sizes.map((n) => `<optgroup label="n = ${n}">${data.cases.filter((c) => c.n === n).map((c) => `<option value="${c.seed}"${c.seed === selected ? " selected" : ""}>${caseLabel(c)}</option>`).join("")}</optgroup>`).join("");
}

function render(data: Data): void {
  const first = data.cases.find((c) => c.n === Math.min(...data.cases.map((x) => x.n)))!;
  const largest = data.cases.find((c) => c.n === Math.max(...data.cases.map((x) => x.n)))!;
  const predictionMatches = data.cases.filter((c) => c.predicted_vectorized_rounds === c.vectorized.rounds).length;
  const byteMatches = data.cases.filter((c) => c.vectorized.bytes === c.elementwise.bytes).length;
  const seeds = new Set(data.cases.map((c) => c.seed));
  const prefs = readPrefs(PREFS_KEY, { caseSeed: data.cases.at(-1)!.seed, compareSeed: first.seed });
  if (!seeds.has(prefs.caseSeed)) prefs.caseSeed = data.cases.at(-1)!.seed;
  if (!seeds.has(prefs.compareSeed)) prefs.compareSeed = first.seed;
  const layersN = first.k * (first.k + 1) / 2;
  const elemCalls = first.elementwise.rounds / (first.vectorized.rounds / layersN);

  app.innerHTML = `
  <section class="hero" aria-labelledby="q">
    <div class="hero-text">
      <h1 id="q">Does a vectorized compare-and-swap keep secure sorting rounds flat as n grows?</h1>
      <p class="paper-says"><span class="kicker">The paper's claim</span> CryptDough argues that one vectorized compare-and-swap keeps round depth independent of vector length, at the same bandwidth.</p>
      <p class="finding"><span class="kicker">Study run</span> ${data.cases.length} saved sorts across five input sizes, measured in a local three-party Python model.</p>
      <p class="control"><span class="kicker">At n = ${largest.n}</span> ${fmt(largest.vectorized.rounds)} vectorized rounds versus ${fmt(largest.elementwise.rounds)} element-wise. The byte counts match.</p>
      <p><a class="action" href="#bench">Open the sort bench</a></p>
    </div>
    <figure class="saved" aria-labelledby="saved-cap">
      <figcaption id="saved-cap"><span class="kicker">One saved run</span> Seed ${first.seed}, n = ${first.n}: the bitonic network and its round clock</figcaption>
      <div id="net" class="net-host"></div>
      <div id="clock" class="clock-host"></div>
      <ul class="clock-key">
        <li><span class="sw sw-elem" aria-hidden="true"></span>Element-wise, a tick per call: <span class="mono">${fmt(first.elementwise.rounds)}</span> rounds</li>
        <li><span class="sw sw-vec" aria-hidden="true"></span>Vectorized, a tick per layer: <span class="mono">${fmt(first.vectorized.rounds)}</span> rounds</li>
      </ul>
      <div class="play-row">
        <button id="play" type="button">Play the layers</button>
        <span>Playback: <span id="playstate">paused</span></span>
      </div>
      <p id="motion-note" class="note" hidden>Motion is reduced here, so all layers show at rest.</p>
    </figure>
  </section>

  <section class="glance" aria-labelledby="glance-h">
    <h2 id="glance-h">What the model says</h2>
    <div class="glance-grid">
      <article><span class="kicker">n = ${first.n} rounds</span><strong>${fmt(first.vectorized.rounds)} / ${fmt(first.elementwise.rounds)}</strong><p>Vectorized versus element-wise, with ${fmt(first.vectorized.bytes)} bytes in either run.</p></article>
      <article><span class="kicker">Round prediction</span><strong>${predictionMatches} / ${data.cases.length}</strong><p>Whole-sort runs matched the saved prediction at all five sizes.</p></article>
      <article><span class="kicker">Byte count</span><strong>${byteMatches} / ${data.cases.length} equal</strong><p>Both forms sent the same bytes in every saved run.</p></article>
    </div>
    <p class="note">This is a Python round-and-byte model, not a CryptDough C++ benchmark. Its Section 7 timing comparison remains unrun. The bench below lets you inspect and compare saved runs.</p>
    <p><a href="#paper-details" data-open-details>Paper claim and primitive check</a> · <a href="#extension-details" data-open-details>Full sort results</a></p>
  </section>

  <section id="bench" class="bench" aria-labelledby="bench-h" tabindex="-1">
    <h2 id="bench-h">Sort bench: whole-sort runs from the sealed evaluation</h2>
    <p>Pick a saved run, set a second beside it and export the pair with its data hash and claim ids.</p>
    <div class="bench-grid">
      <div class="bench-col">
        <label for="case">Saved run</label>
        <select id="case">${caseOptions(data, prefs.caseSeed)}</select>
        <div id="evidence" role="region" aria-live="polite" aria-label="Evidence sheet"></div>
      </div>
      <div class="bench-col">
        <label for="compare">Compare with</label>
        <select id="compare">${caseOptions(data, prefs.compareSeed)}</select>
        <div class="scroll-region" role="region" aria-label="Comparison table" tabindex="0">
          <table id="comparison"></table>
        </div>
        <button id="export" type="button" class="primary">Export this comparison</button>
        <p class="note">Check the file with website/tools/check_export.py.</p>
      </div>
    </div>
  </section>

  <section class="chart-sec" aria-labelledby="chart-title">
    <h2 id="chart-title">Rounds against input size, whole sort in the Python model</h2>
    <div id="chart" class="scroll-region" role="region" aria-label="Rounds chart" tabindex="0"></div>
    <p class="chart-hint">On a narrow screen, scroll the chart sideways to see all five input sizes.</p>
    <p class="note">All twelve seeds at a size share each point. Bytes are equal for both forms.</p>
  </section>

  <section class="research-notes" aria-labelledby="research-notes-h">
    <h2 id="research-notes-h">Paper and study details</h2>
    <details id="paper-details"><summary>Paper claim and primitive-level check</summary>
      <p>CryptDough is an analytics engine for secure multiparty computation. Data is split into shares held by three parties, and each AND gate costs one round of messages, so rounds set the pace.</p>
      <p>Listing 1 calls the comparison once per pair, so rounds add up with vector length. Listing 2 passes the whole vector to one call, so all pairs share its rounds. Section 5.3 adds virtual vectors: strided views of one vector, with no copy.</p>
      <h3>One compare-and-swap</h3>
      <p>${claim(data, "C9")} ${claim(data, "C10")}</p>
      <p class="note">The paper gives big-O shapes, so this is not a replay of released numbers.</p>
    </details>
    <details id="extension-details"><summary>Whole-sort extension and detailed results</summary>
      <p>Before the run, the study predicted that a vectorized whole bitonic sort of n = 2^k values would take 8 × k(k+1)/2 rounds, at the element-wise sort's byte count.</p>
      <h3>Five sizes, twelve seeds at each size</h3>
      <p>${claim(data, "C2")}</p>
      <p>${claim(data, "C4")} ${claim(data, "C5")}</p>
      <p>${claim(data, "C6")} ${claim(data, "C7")}</p>
      <p>${claim(data, "C8")}</p>
    </details>
  </section>

  <section class="more" aria-labelledby="more-h">
    <h2 id="more-h">Methods, limits and sources</h2>
    <details id="methods"><summary>Methods</summary>
      <p>The model (src/rss3.py) holds unsigned 64-bit words in three-party replicated boolean shares and counts one round per AND layer. The comparison follows the structure of CryptDough's compare and bit_same circuits: 7 AND levels per compare plus 1 masked-swap AND, so 8 rounds per cmp-swp call. Bytes count one 64-bit word per element from each party per AND. The vectorized sort calls cmp-swp once per network layer through virtual-vector views; the element-wise sort calls it once per pair. Seeds, sizes, the endpoint and the floor were fixed in PROTOCOL.md and sealed before the run.</p>
    </details>
    <details id="limits"><summary>Limits</summary>
      <p>${claim(data, "C11")}</p>
      <p>Signed shares add one round per call in CryptDough, and the model has no sign step. Packing, threads and networking are outside the model. The validator reads sortedness as a stored boolean, since the result rows hold no output vectors. The clean rerun has a run log but no gzip receipt. I read 7 of the paper's 22 pages in full and skimmed the rest.</p>
    </details>
    <details id="evidence-files"><summary>Evidence files</summary>
      <ul>
        <li>results/eval/run-1/eval.jsonl and its receipt: the sealed whole-sort run behind the bench and the chart</li>
        <li>results/eval-validation.json: the independent validator's checks and planted corruptions</li>
        <li>results/rerun.json: the clean rerun comparison</li>
        <li>results/baseline/dev-slice.jsonl and BASELINE_FIDELITY.md: the primitive-level baseline</li>
        <li>claims.json: every figure on this page, with its evidence pointers</li>
      </ul>
      <p class="note">This page loads data.json built from those files (hash <span class="mono" id="hash"></span>, package version <span class="mono" id="ver"></span>).</p>
    </details>
    <details id="sources"><summary>Sources and licenses</summary>
      <ul>
        <li>CryptDough paper, arXiv 2608.17529v1; read for Sections 5.2 and 5.3 under the arXiv license</li>
        <li>CryptDough code, CASP-Systems-BU/CryptDough, AGPL-3.0; the comparison circuit was read for its structure and no code was copied</li>
        <li>Interface review used the Unslop signs list by Damir Sokolovsky, CC BY 4.0</li>
      </ul>
    </details>
  </section>`;

  for (const link of app.querySelectorAll<HTMLAnchorElement>("[data-open-details]")) {
    link.addEventListener("click", () => {
      const target = document.querySelector<HTMLElement>(link.getAttribute("href") || "");
      const details = target?.closest("details");
      if (details) details.open = true;
    });
  }

  document.querySelector("#hash")!.textContent = data.data_sha256.slice(0, 16);
  document.querySelector("#ver")!.textContent = data.package_version;

  const groups = drawNetwork(document.querySelector("#net")!, first.n);
  const clock = drawClock(document.querySelector("#clock")!, elemCalls, layersN);
  const callsPerLayer = elemCalls / layersN;
  const playBtn = document.querySelector<HTMLButtonElement>("#play")!;
  const playState = document.querySelector<HTMLElement>("#playstate")!;
  const showStep = (i: number | null) => {
    groups.forEach((g, gi) => g.classList.toggle("on", i !== null && gi === i));
    clock.vec.forEach((t, ti) => t.classList.toggle("lit", i === null || ti <= i));
    clock.elem.forEach((t, ti) => t.classList.toggle("lit", i === null || ti < (i + 1) * callsPerLayer));
  };
  showStep(null);
  let state = "paused";
  const playback = new Playback(groups.length, 400, (i) => showStep(i), (s) => {
    state = s;
    playState.textContent = s;
    playBtn.textContent = s === "playing" ? "Pause" : s === "done" ? "Replay the layers" : "Play the layers";
    if (s === "done") showStep(null);
  });
  playBtn.addEventListener("click", () => {
    if (state === "playing") { playback.pause(); return; }
    if (state === "done") playback.reset();
    playback.play();
  });
  const applyMotion = () => {
    playBtn.hidden = reducedMotion.matches;
    playBtn.parentElement!.hidden = reducedMotion.matches;
    document.querySelector<HTMLElement>("#motion-note")!.hidden = !reducedMotion.matches;
    if (reducedMotion.matches) { playback.pause(); showStep(null); }
  };
  applyMotion();
  reducedMotion.addEventListener("change", applyMotion);

  drawChart(document.querySelector("#chart")!, data);

  const caseSel = document.querySelector<HTMLSelectElement>("#case")!;
  const cmpSel = document.querySelector<HTMLSelectElement>("#compare")!;
  const bySeed = new Map(data.cases.map((c) => [c.seed, c]));
  const update = () => {
    const a = bySeed.get(Number(caseSel.value))!, b = bySeed.get(Number(cmpSel.value))!;
    document.querySelector("#evidence")!.innerHTML = evidenceRows(a);
    const row = (label: string, f: (c: Case) => string) => `<tr><th scope="row">${label}</th><td class="mono">${f(a)}</td><td class="mono">${f(b)}</td></tr>`;
    document.querySelector("#comparison")!.innerHTML = `<caption class="sr-only">Selected run beside the comparison run</caption>
      <thead><tr><th scope="col">Field</th><th scope="col">${caseLabel(a)}</th><th scope="col">${caseLabel(b)}</th></tr></thead>
      <tbody>${row("Vectorized rounds", (c) => fmt(c.vectorized.rounds))}${row("Element-wise rounds", (c) => fmt(c.elementwise.rounds))}${row("Bytes, each form", (c) => fmt(c.vectorized.bytes))}</tbody>`;
    writePrefs(PREFS_KEY, { caseSeed: a.seed, compareSeed: b.seed });
  };
  caseSel.addEventListener("change", update);
  cmpSel.addEventListener("change", update);
  update();

  document.querySelector("#export")!.addEventListener("click", () => {
    const a = bySeed.get(Number(caseSel.value))!, b = bySeed.get(Number(cmpSel.value))!;
    const cases = a.seed === b.seed ? [a] : [a, b];
    downloadJson(`study-032-comparison-${cases.map((c) => c.seed).join("-")}.json`, { kind: "case-comparison", cases }, data, ["C1", "C2", "C3", "C4", "C5"]);
  });
}

async function start(): Promise<void> {
  status.setAttribute("aria-busy", "true");
  status.textContent = "Loading saved results";
  status.hidden = false;
  errorBox.hidden = true;
  try {
    const data = (await loadData()) as Data;
    if (!Array.isArray(data.cases) || data.cases.length === 0 || !data.validation?.passed) throw new Error("unexpected data shape");
    render(data);
    app.hidden = false;
    app.setAttribute("data-ready", "");
    status.setAttribute("aria-busy", "false");
    status.textContent = "Saved results loaded";
    status.hidden = true;
  } catch {
    status.setAttribute("aria-busy", "false");
    status.textContent = "";
    errorBox.hidden = false;
  }
}

document.querySelector("#retry")!.addEventListener("click", () => void start());
void start();
