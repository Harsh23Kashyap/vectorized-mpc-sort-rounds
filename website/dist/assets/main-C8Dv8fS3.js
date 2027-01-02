(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))o(s);new MutationObserver(s=>{for(const a of s)if(a.type==="childList")for(const i of a.addedNodes)i.tagName==="LINK"&&i.rel==="modulepreload"&&o(i)}).observe(document,{childList:!0,subtree:!0});function r(s){const a={};return s.integrity&&(a.integrity=s.integrity),s.referrerPolicy&&(a.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?a.credentials="include":s.crossOrigin==="anonymous"?a.credentials="omit":a.credentials="same-origin",a}function o(s){if(s.ep)return;s.ep=!0;const a=r(s);fetch(s.href,a)}})();async function _(){const e=await fetch(new URL("data.json",document.baseURI),{cache:"no-store"});if(!e.ok)throw new Error(`HTTP ${e.status}`);const t=await e.json();if(t.schema!==1||!Array.isArray(t.claims))throw new Error("unexpected data shape");return t}function B(e,t){try{const r=localStorage.getItem(e);if(!r)return t;const o=JSON.parse(r);return typeof o=="object"&&o!==null?{...t,...o}:t}catch{return t}}function R(e,t){try{localStorage.setItem(e,JSON.stringify(t))}catch{}}const M=window.matchMedia("(prefers-reduced-motion: reduce)");class I{constructor(t,r,o,s){this.steps=t,this.intervalMs=r,this.onStep=o,this.onState=s,document.addEventListener("visibilitychange",()=>{document.hidden&&this.pause()})}steps;intervalMs;onStep;onState;timer;step=0;play(){if(M.matches){this.jump(this.steps-1);return}this.timer===void 0&&(this.onState("playing"),this.timer=window.setInterval(()=>{if(this.step>=this.steps-1){this.stop("done");return}this.jump(this.step+1)},this.intervalMs))}pause(){this.timer!==void 0&&this.stop("paused")}reset(){this.stop("paused"),this.jump(0)}jump(t){this.step=Math.max(0,Math.min(t,this.steps-1)),this.onStep(this.step)}stop(t){window.clearInterval(this.timer),this.timer=void 0,this.onState(t)}}function U(e,t,r,o){const s={schema:1,package_version:r.package_version,data_sha256:r.data_sha256,claim_ids:o,exported_at:new Date().toISOString(),...t},a=new Blob([JSON.stringify(s,null,1)],{type:"application/json"}),i=document.createElement("a");i.href=URL.createObjectURL(a),i.download=e,i.click(),URL.revokeObjectURL(i.href)}const A="study-032-bench",L=document.querySelector("#status"),D=document.querySelector("#error"),q=document.querySelector("#app"),F="http://www.w3.org/2000/svg",V=e=>e.replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]),v=e=>e.toLocaleString("en-US");function C(e,t){const r=e.claims.find(o=>o.id===t);if(!r)throw new Error(`claim ${t} missing`);return V(r.text)}function W(e){const t=[];for(let r=2;r<=e;r*=2)for(let o=r/2;o>=1;o/=2){const s=[];for(let a=0;a<e;a++){const i=a^o;i>a&&s.push([a,i])}t.push({j:o,pairs:s})}return t}function h(e,t){const r=document.createElementNS(F,e);for(const[o,s]of Object.entries(t))r.setAttribute(o,String(s));return r}function H(e,t){const r=W(t),o=16,s=12,a=12,i=14,g=r.reduce((m,b)=>m+b.j*a+i,i),p=s*2+o*(t-1),u=h("svg",{viewBox:`0 0 ${g} ${p}`,class:"network","aria-hidden":"true",focusable:"false"});for(let m=0;m<t;m++)u.appendChild(h("line",{x1:0,x2:g,y1:s+m*o,y2:s+m*o,class:"wire"}));const k=[];let z=i;for(const m of r){const b=h("g",{class:"layer"});b.appendChild(h("rect",{x:z-5,y:2,width:m.j*a,height:p-4,rx:3,class:"layer-band"}));for(const[y,$]of m.pairs){const w=z+y%m.j*a;b.appendChild(h("line",{x1:w,x2:w,y1:s+y*o,y2:s+$*o,class:"link"})),b.appendChild(h("circle",{cx:w,cy:s+y*o,r:2.6,class:"node"})),b.appendChild(h("circle",{cx:w,cy:s+$*o,r:2.6,class:"node"}))}u.appendChild(b),k.push(b),z+=m.j*a+i}return e.appendChild(u),k}function Y(e,t,r){const s=600/t,a=h("svg",{viewBox:"0 0 600 44",class:"clock","aria-hidden":"true",focusable:"false"}),i=[],g=[];for(let p=0;p<t;p++){const u=h("rect",{x:p*s+.5,y:2,width:Math.max(s-1.5,1),height:16,class:"tick tick-elem"});a.appendChild(u),i.push(u)}for(let p=0;p<r;p++){const u=h("rect",{x:p*s+.5,y:26,width:Math.max(s-1.5,1),height:16,class:"tick tick-vec"});a.appendChild(u),g.push(u)}return e.appendChild(a),{vec:g,elem:i}}function J(e,t){const r=[...new Set(t.cases.map(l=>l.n))].sort((l,f)=>l-f),o=l=>t.cases.find(f=>f.n===l),s=640,a=320,i=72,g=120,p=20,u=48,k=l=>i+(Math.log2(l)-Math.log2(r[0]))/(Math.log2(r.at(-1))-Math.log2(r[0]))*(s-i-g),z=Math.log10(50),m=Math.log10(5e4),b=l=>p+(1-(Math.log10(l)-z)/(m-z))*(a-p-u),y=h("svg",{viewBox:`0 0 ${s} ${a}`,class:"chart",role:"img","aria-labelledby":"chart-title"});for(const l of r){y.appendChild(h("line",{x1:k(l),x2:k(l),y1:p,y2:a-u,class:"grid"}));const f=h("text",{x:k(l),y:a-u+20,"text-anchor":"middle",class:"axis"});f.textContent=String(l),y.appendChild(f)}const $=h("text",{x:(i+s-g)/2,y:a-6,"text-anchor":"middle",class:"axis"});$.textContent="values sorted, n (log scale)",y.appendChild($);const w=h("text",{x:14,y:(p+a-u)/2,"text-anchor":"middle",class:"axis",transform:`rotate(-90 14 ${(p+a-u)/2})`});w.textContent="rounds (log scale)",y.appendChild(w);for(const[l,f,j]of[["elementwise","series-elem","element-wise"],["vectorized","series-vec","vectorized"]]){const x=r.map(c=>[k(c),b(o(c)[l].rounds)]);y.appendChild(h("polyline",{points:x.map(c=>c.join(",")).join(" "),class:`line ${f}`})),r.forEach((c,d)=>{y.appendChild(h("circle",{cx:x[d][0],cy:x[d][1],r:4,class:`dot ${f}`}));const S=h("text",{x:x[d][0],y:x[d][1]-10,"text-anchor":"middle",class:`val ${f}`});S.textContent=v(o(c)[l].rounds),y.appendChild(S)});const E=x.at(-1),n=h("text",{x:E[0]+12,y:E[1]+4,class:`name ${f}`});n.textContent=j,y.appendChild(n)}e.appendChild(y)}function G(e){return`<dl class="pair-list">
    <dt>Values sorted</dt><dd class="mono">n = ${e.n}</dd>
    <dt>Vectorized rounds</dt><dd class="mono" data-field="vec-rounds">${v(e.vectorized.rounds)}, ${e.predicted_vectorized_rounds===e.vectorized.rounds?"as sealed":`sealed ${v(e.predicted_vectorized_rounds)}`}</dd>
    <dt>Element-wise rounds</dt><dd class="mono">${v(e.elementwise.rounds)}${e.elementwise.rounds===e.n/2*e.vectorized.rounds?", n/2 times":""}</dd>
    <dt>Bytes</dt><dd class="mono">${v(e.vectorized.bytes)}${e.vectorized.bytes===e.elementwise.bytes?", both forms":` vs ${v(e.elementwise.bytes)}`}</dd>
    <dt>Output sorted</dt><dd>${e.vectorized.sorted&&e.elementwise.sorted?"yes, both equal numpy":"no"}</dd>
    <dt>Mechanism check</dt><dd>${e.mechanism_ok?"passed":"failed"}</dd>
  </dl>`}function P(e){return`seed ${e.seed}, n = ${e.n}`}function N(e,t){return[...new Set(e.cases.map(o=>o.n))].sort((o,s)=>o-s).map(o=>`<optgroup label="n = ${o}">${e.cases.filter(s=>s.n===o).map(s=>`<option value="${s.seed}"${s.seed===t?" selected":""}>${P(s)}</option>`).join("")}</optgroup>`).join("")}function K(e){const t=e.cases.find(n=>n.n===Math.min(...e.cases.map(c=>c.n))),r=e.cases.find(n=>n.n===Math.max(...e.cases.map(c=>c.n))),o=e.cases.filter(n=>n.predicted_vectorized_rounds===n.vectorized.rounds).length,s=e.cases.filter(n=>n.vectorized.bytes===n.elementwise.bytes).length,a=new Set(e.cases.map(n=>n.seed)),i=B(A,{caseSeed:e.cases.at(-1).seed,compareSeed:t.seed});a.has(i.caseSeed)||(i.caseSeed=e.cases.at(-1).seed),a.has(i.compareSeed)||(i.compareSeed=t.seed);const g=t.k*(t.k+1)/2,p=t.elementwise.rounds/(t.vectorized.rounds/g);q.innerHTML=`
  <section class="hero" aria-labelledby="q">
    <div class="hero-text">
      <h1 id="q">Does a vectorized compare-and-swap keep secure sorting rounds flat as n grows?</h1>
      <p class="paper-says"><span class="kicker">The paper's claim</span> CryptDough argues that one vectorized compare-and-swap keeps round depth independent of vector length, at the same bandwidth.</p>
      <p class="finding"><span class="kicker">Study run</span> ${e.cases.length} saved sorts across five input sizes, measured in a local three-party Python model.</p>
      <p class="control"><span class="kicker">At n = ${r.n}</span> ${v(r.vectorized.rounds)} vectorized rounds versus ${v(r.elementwise.rounds)} element-wise. The byte counts match.</p>
      <p><a class="action" href="#bench">Open the sort bench</a></p>
    </div>
    <figure class="saved" aria-labelledby="saved-cap">
      <figcaption id="saved-cap"><span class="kicker">One saved run</span> Seed ${t.seed}, n = ${t.n}: the bitonic network and its round clock</figcaption>
      <div id="net" class="net-host"></div>
      <div id="clock" class="clock-host"></div>
      <ul class="clock-key">
        <li><span class="sw sw-elem" aria-hidden="true"></span>Element-wise, a tick per call: <span class="mono">${v(t.elementwise.rounds)}</span> rounds</li>
        <li><span class="sw sw-vec" aria-hidden="true"></span>Vectorized, a tick per layer: <span class="mono">${v(t.vectorized.rounds)}</span> rounds</li>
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
      <article><span class="kicker">n = ${t.n} rounds</span><strong>${v(t.vectorized.rounds)} / ${v(t.elementwise.rounds)}</strong><p>Vectorized versus element-wise, with ${v(t.vectorized.bytes)} bytes in either run.</p></article>
      <article><span class="kicker">Round prediction</span><strong>${o} / ${e.cases.length}</strong><p>Whole-sort runs matched the saved prediction at all five sizes.</p></article>
      <article><span class="kicker">Byte count</span><strong>${s} / ${e.cases.length} equal</strong><p>Both forms sent the same bytes in every saved run.</p></article>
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
        <select id="case">${N(e,i.caseSeed)}</select>
        <div id="evidence" role="region" aria-live="polite" aria-label="Evidence sheet"></div>
      </div>
      <div class="bench-col">
        <label for="compare">Compare with</label>
        <select id="compare">${N(e,i.compareSeed)}</select>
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
      <p>${C(e,"C9")} ${C(e,"C10")}</p>
      <p class="note">The paper gives big-O shapes, so this is not a replay of released numbers.</p>
    </details>
    <details id="extension-details"><summary>Whole-sort extension and detailed results</summary>
      <p>Before the run, the study predicted that a vectorized whole bitonic sort of n = 2^k values would take 8 × k(k+1)/2 rounds, at the element-wise sort's byte count.</p>
      <h3>Five sizes, twelve seeds at each size</h3>
      <p>${C(e,"C2")}</p>
      <p>${C(e,"C4")} ${C(e,"C5")}</p>
      <p>${C(e,"C6")} ${C(e,"C7")}</p>
      <p>${C(e,"C8")}</p>
    </details>
  </section>

  <section class="more" aria-labelledby="more-h">
    <h2 id="more-h">Methods, limits and sources</h2>
    <details id="methods"><summary>Methods</summary>
      <p>The model (src/rss3.py) holds unsigned 64-bit words in three-party replicated boolean shares and counts one round per AND layer. The comparison follows the structure of CryptDough's compare and bit_same circuits: 7 AND levels per compare plus 1 masked-swap AND, so 8 rounds per cmp-swp call. Bytes count one 64-bit word per element from each party per AND. The vectorized sort calls cmp-swp once per network layer through virtual-vector views; the element-wise sort calls it once per pair. Seeds, sizes, the endpoint and the floor were fixed in PROTOCOL.md and sealed before the run.</p>
    </details>
    <details id="limits"><summary>Limits</summary>
      <p>${C(e,"C11")}</p>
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
  </section>`;for(const n of q.querySelectorAll("[data-open-details]"))n.addEventListener("click",()=>{const d=document.querySelector(n.getAttribute("href")||"")?.closest("details");d&&(d.open=!0)});document.querySelector("#hash").textContent=e.data_sha256.slice(0,16),document.querySelector("#ver").textContent=e.package_version;const u=H(document.querySelector("#net"),t.n),k=Y(document.querySelector("#clock"),p,g),z=p/g,m=document.querySelector("#play"),b=document.querySelector("#playstate"),y=n=>{u.forEach((c,d)=>c.classList.toggle("on",n!==null&&d===n)),k.vec.forEach((c,d)=>c.classList.toggle("lit",n===null||d<=n)),k.elem.forEach((c,d)=>c.classList.toggle("lit",n===null||d<(n+1)*z))};y(null);let $="paused";const w=new I(u.length,400,n=>y(n),n=>{$=n,b.textContent=n,m.textContent=n==="playing"?"Pause":n==="done"?"Replay the layers":"Play the layers",n==="done"&&y(null)});m.addEventListener("click",()=>{if($==="playing"){w.pause();return}$==="done"&&w.reset(),w.play()});const l=()=>{m.hidden=M.matches,m.parentElement.hidden=M.matches,document.querySelector("#motion-note").hidden=!M.matches,M.matches&&(w.pause(),y(null))};l(),M.addEventListener("change",l),J(document.querySelector("#chart"),e);const f=document.querySelector("#case"),j=document.querySelector("#compare"),x=new Map(e.cases.map(n=>[n.seed,n])),E=()=>{const n=x.get(Number(f.value)),c=x.get(Number(j.value));document.querySelector("#evidence").innerHTML=G(n);const d=(S,O)=>`<tr><th scope="row">${S}</th><td class="mono">${O(n)}</td><td class="mono">${O(c)}</td></tr>`;document.querySelector("#comparison").innerHTML=`<caption class="sr-only">Selected run beside the comparison run</caption>
      <thead><tr><th scope="col">Field</th><th scope="col">${P(n)}</th><th scope="col">${P(c)}</th></tr></thead>
      <tbody>${d("Vectorized rounds",S=>v(S.vectorized.rounds))}${d("Element-wise rounds",S=>v(S.elementwise.rounds))}${d("Bytes, each form",S=>v(S.vectorized.bytes))}</tbody>`,R(A,{caseSeed:n.seed,compareSeed:c.seed})};f.addEventListener("change",E),j.addEventListener("change",E),E(),document.querySelector("#export").addEventListener("click",()=>{const n=x.get(Number(f.value)),c=x.get(Number(j.value)),d=n.seed===c.seed?[n]:[n,c];U(`study-032-comparison-${d.map(S=>S.seed).join("-")}.json`,{kind:"case-comparison",cases:d},e,["C1","C2","C3","C4","C5"])})}async function T(){L.setAttribute("aria-busy","true"),L.textContent="Loading saved results",L.hidden=!1,D.hidden=!0;try{const e=await _();if(!Array.isArray(e.cases)||e.cases.length===0||!e.validation?.passed)throw new Error("unexpected data shape");K(e),q.hidden=!1,q.setAttribute("data-ready",""),L.setAttribute("aria-busy","false"),L.textContent="Saved results loaded",L.hidden=!0}catch{L.setAttribute("aria-busy","false"),L.textContent="",D.hidden=!1}}document.querySelector("#retry").addEventListener("click",()=>{T()});T();
