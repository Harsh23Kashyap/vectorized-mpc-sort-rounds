(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))o(s);new MutationObserver(s=>{for(const n of s)if(n.type==="childList")for(const i of n.addedNodes)i.tagName==="LINK"&&i.rel==="modulepreload"&&o(i)}).observe(document,{childList:!0,subtree:!0});function a(s){const n={};return s.integrity&&(n.integrity=s.integrity),s.referrerPolicy&&(n.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?n.credentials="include":s.crossOrigin==="anonymous"?n.credentials="omit":n.credentials="same-origin",n}function o(s){if(s.ep)return;s.ep=!0;const n=a(s);fetch(s.href,n)}})();async function T(){const e=await fetch(new URL("data.json",document.baseURI),{cache:"no-store"});if(!e.ok)throw new Error(`HTTP ${e.status}`);const t=await e.json();if(t.schema!==1||!Array.isArray(t.claims))throw new Error("unexpected data shape");return t}function _(e,t){try{const a=localStorage.getItem(e);if(!a)return t;const o=JSON.parse(a);return typeof o=="object"&&o!==null?{...t,...o}:t}catch{return t}}function R(e,t){try{localStorage.setItem(e,JSON.stringify(t))}catch{}}const z=window.matchMedia("(prefers-reduced-motion: reduce)");class B{constructor(t,a,o,s){this.steps=t,this.intervalMs=a,this.onStep=o,this.onState=s,document.addEventListener("visibilitychange",()=>{document.hidden&&this.pause()})}steps;intervalMs;onStep;onState;timer;step=0;play(){if(z.matches){this.jump(this.steps-1);return}this.timer===void 0&&(this.onState("playing"),this.timer=window.setInterval(()=>{if(this.step>=this.steps-1){this.stop("done");return}this.jump(this.step+1)},this.intervalMs))}pause(){this.timer!==void 0&&this.stop("paused")}reset(){this.stop("paused"),this.jump(0)}jump(t){this.step=Math.max(0,Math.min(t,this.steps-1)),this.onStep(this.step)}stop(t){window.clearInterval(this.timer),this.timer=void 0,this.onState(t)}}function I(e,t,a,o){const s={schema:1,package_version:a.package_version,data_sha256:a.data_sha256,claim_ids:o,exported_at:new Date().toISOString(),...t},n=new Blob([JSON.stringify(s,null,1)],{type:"application/json"}),i=document.createElement("a");i.href=URL.createObjectURL(n),i.download=e,i.click(),URL.revokeObjectURL(i.href)}const P="study-032-bench",E=document.querySelector("#status"),A=document.querySelector("#error"),M=document.querySelector("#app"),U="http://www.w3.org/2000/svg",W=e=>e.replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]),C=e=>e.toLocaleString("en-US");function x(e,t){const a=e.claims.find(o=>o.id===t);if(!a)throw new Error(`claim ${t} missing`);return W(a.text)}function H(e){const t=[];for(let a=2;a<=e;a*=2)for(let o=a/2;o>=1;o/=2){const s=[];for(let n=0;n<e;n++){const i=n^o;i>n&&s.push([n,i])}t.push({j:o,pairs:s})}return t}function p(e,t){const a=document.createElementNS(U,e);for(const[o,s]of Object.entries(t))a.setAttribute(o,String(s));return a}function V(e,t){const a=H(t),o=16,s=12,n=12,i=14,b=a.reduce((u,y)=>u+y.j*n+i,i),h=s*2+o*(t-1),d=p("svg",{viewBox:`0 0 ${b} ${h}`,class:"network","aria-hidden":"true",focusable:"false"});for(let u=0;u<t;u++)d.appendChild(p("line",{x1:0,x2:b,y1:s+u*o,y2:s+u*o,class:"wire"}));const k=[];let w=i;for(const u of a){const y=p("g",{class:"layer"});y.appendChild(p("rect",{x:w-5,y:2,width:u.j*n,height:h-4,rx:3,class:"layer-band"}));for(const[m,$]of u.pairs){const S=w+m%u.j*n;y.appendChild(p("line",{x1:S,x2:S,y1:s+m*o,y2:s+$*o,class:"link"})),y.appendChild(p("circle",{cx:S,cy:s+m*o,r:2.6,class:"node"})),y.appendChild(p("circle",{cx:S,cy:s+$*o,r:2.6,class:"node"}))}d.appendChild(y),k.push(y),w+=u.j*n+i}return e.appendChild(d),k}function Y(e,t,a){const s=600/t,n=p("svg",{viewBox:"0 0 600 44",class:"clock","aria-hidden":"true",focusable:"false"}),i=[],b=[];for(let h=0;h<t;h++){const d=p("rect",{x:h*s+.5,y:2,width:Math.max(s-1.5,1),height:16,class:"tick tick-elem"});n.appendChild(d),i.push(d)}for(let h=0;h<a;h++){const d=p("rect",{x:h*s+.5,y:26,width:Math.max(s-1.5,1),height:16,class:"tick tick-vec"});n.appendChild(d),b.push(d)}return e.appendChild(n),{vec:b,elem:i}}function F(e,t){const a=[...new Set(t.cases.map(c=>c.n))].sort((c,v)=>c-v),o=c=>t.cases.find(v=>v.n===c),s=640,n=320,i=72,b=120,h=20,d=48,k=c=>i+(Math.log2(c)-Math.log2(a[0]))/(Math.log2(a.at(-1))-Math.log2(a[0]))*(s-i-b),w=Math.log10(50),u=Math.log10(5e4),y=c=>h+(1-(Math.log10(c)-w)/(u-w))*(n-h-d),m=p("svg",{viewBox:`0 0 ${s} ${n}`,class:"chart",role:"img","aria-labelledby":"chart-title"});for(const c of a){m.appendChild(p("line",{x1:k(c),x2:k(c),y1:h,y2:n-d,class:"grid"}));const v=p("text",{x:k(c),y:n-d+20,"text-anchor":"middle",class:"axis"});v.textContent=String(c),m.appendChild(v)}const $=p("text",{x:(i+s-b)/2,y:n-6,"text-anchor":"middle",class:"axis"});$.textContent="values sorted, n (log scale)",m.appendChild($);const S=p("text",{x:14,y:(h+n-d)/2,"text-anchor":"middle",class:"axis",transform:`rotate(-90 14 ${(h+n-d)/2})`});S.textContent="rounds (log scale)",m.appendChild(S);for(const[c,v,r]of[["elementwise","series-elem","element-wise"],["vectorized","series-vec","vectorized"]]){const l=a.map(L=>[k(L),y(o(L)[c].rounds)]);m.appendChild(p("polyline",{points:l.map(L=>L.join(",")).join(" "),class:`line ${v}`})),a.forEach((L,j)=>{m.appendChild(p("circle",{cx:l[j][0],cy:l[j][1],r:4,class:`dot ${v}`}));const O=p("text",{x:l[j][0],y:l[j][1]-10,"text-anchor":"middle",class:`val ${v}`});O.textContent=C(o(L)[c].rounds),m.appendChild(O)});const f=l.at(-1),g=p("text",{x:f[0]+12,y:f[1]+4,class:`name ${v}`});g.textContent=r,m.appendChild(g)}e.appendChild(m)}function J(e){return`<dl class="pair-list">
    <dt>Values sorted</dt><dd class="mono">n = ${e.n}</dd>
    <dt>Vectorized rounds</dt><dd class="mono" data-field="vec-rounds">${C(e.vectorized.rounds)}, ${e.predicted_vectorized_rounds===e.vectorized.rounds?"as sealed":`sealed ${C(e.predicted_vectorized_rounds)}`}</dd>
    <dt>Element-wise rounds</dt><dd class="mono">${C(e.elementwise.rounds)}${e.elementwise.rounds===e.n/2*e.vectorized.rounds?", n/2 times":""}</dd>
    <dt>Bytes</dt><dd class="mono">${C(e.vectorized.bytes)}${e.vectorized.bytes===e.elementwise.bytes?", both forms":` vs ${C(e.elementwise.bytes)}`}</dd>
    <dt>Output sorted</dt><dd>${e.vectorized.sorted&&e.elementwise.sorted?"yes, both equal numpy":"no"}</dd>
    <dt>Mechanism check</dt><dd>${e.mechanism_ok?"passed":"failed"}</dd>
  </dl>`}function q(e){return`seed ${e.seed}, n = ${e.n}`}function N(e,t){return[...new Set(e.cases.map(o=>o.n))].sort((o,s)=>o-s).map(o=>`<optgroup label="n = ${o}">${e.cases.filter(s=>s.n===o).map(s=>`<option value="${s.seed}"${s.seed===t?" selected":""}>${q(s)}</option>`).join("")}</optgroup>`).join("")}function G(e){const t=e.cases.find(r=>r.n===Math.min(...e.cases.map(l=>l.n))),a=new Set(e.cases.map(r=>r.seed)),o=_(P,{caseSeed:e.cases.at(-1).seed,compareSeed:t.seed});a.has(o.caseSeed)||(o.caseSeed=e.cases.at(-1).seed),a.has(o.compareSeed)||(o.compareSeed=t.seed);const s=t.k*(t.k+1)/2,n=t.elementwise.rounds/(t.vectorized.rounds/s);M.innerHTML=`
  <section class="hero" aria-labelledby="q">
    <div class="hero-text">
      <h1 id="q">Does a vectorized compare-and-swap keep secure sorting rounds flat as n grows?</h1>
      <p class="paper-says"><span class="kicker">What the paper showed</span> CryptDough (Section 5.2) argues that an element-wise compare-and-swap over secret shares takes O(n log|T|) rounds and the vectorized form O(log|T|), at equal bandwidth.</p>
      <p class="finding"><span class="kicker">What our Python model measured</span> ${x(e,"C1")}</p>
      <p class="control"><span class="kicker">Control</span> ${x(e,"C3")}</p>
      <p><a class="action" href="#bench">Open the sort bench</a></p>
    </div>
    <figure class="saved" aria-labelledby="saved-cap">
      <figcaption id="saved-cap"><span class="kicker">One saved run</span> Seed ${t.seed}, n = ${t.n}: the bitonic network and its round clock</figcaption>
      <div id="net" class="net-host"></div>
      <div id="clock" class="clock-host"></div>
      <ul class="clock-key">
        <li><span class="sw sw-elem" aria-hidden="true"></span>Element-wise, a tick per call: <span class="mono">${C(t.elementwise.rounds)}</span> rounds</li>
        <li><span class="sw sw-vec" aria-hidden="true"></span>Vectorized, a tick per layer: <span class="mono">${C(t.vectorized.rounds)}</span> rounds</li>
      </ul>
      <div class="play-row">
        <button id="play" type="button">Play the layers</button>
        <span>Playback: <span id="playstate">paused</span></span>
      </div>
      <p id="motion-note" class="note" hidden>Motion is reduced here, so all layers show at rest.</p>
    </figure>
  </section>

  <div class="halves">
    <section class="half" aria-labelledby="paper-h">
      <h2 id="paper-h">The paper</h2>
      <p>CryptDough is an analytics engine for secure multiparty computation. Data is split into shares held by three parties, and each AND gate costs one round of messages, so rounds set the pace.</p>
      <p>Listing 1 calls the comparison once per pair, so rounds add up with vector length. Listing 2 passes the whole vector to one call, so all pairs share its rounds. Section 5.3 adds virtual vectors: strided views of one vector, with no copy.</p>
      <h3>Reproduced at the primitive level: one compare-and-swap</h3>
      <p>${x(e,"C9")} ${x(e,"C10")}</p>
      <p class="note">The paper gives only big-O shapes, so this is not a replay of released numbers.</p>
    </section>
    <section class="half" aria-labelledby="ours-h">
      <h2 id="ours-h">Our extension</h2>
      <p>Sealed before the run: a whole bitonic sort of n = 2^k values, vectorized, takes 8 x k(k+1)/2 rounds at the element-wise sort's bytes.</p>
      <h3>Whole sort, five sizes, twelve seeds each</h3>
      <p>${x(e,"C2")}</p>
      <p>${x(e,"C4")} ${x(e,"C5")}</p>
      <p>${x(e,"C6")} ${x(e,"C7")}</p>
      <p>${x(e,"C8")}</p>
    </section>
  </div>

  <section id="bench" class="bench" aria-labelledby="bench-h" tabindex="-1">
    <h2 id="bench-h">Sort bench: whole-sort runs from the sealed evaluation</h2>
    <p>Pick a saved run, set a second beside it and export the pair with its data hash and claim ids.</p>
    <div class="bench-grid">
      <div class="bench-col">
        <label for="case">Saved run</label>
        <select id="case">${N(e,o.caseSeed)}</select>
        <div id="evidence" aria-live="polite" aria-label="Evidence sheet"></div>
      </div>
      <div class="bench-col">
        <label for="compare">Compare with</label>
        <select id="compare">${N(e,o.compareSeed)}</select>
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
    <p class="note">All twelve seeds at a size share each point. Bytes are equal for both forms.</p>
  </section>

  <section class="more" aria-labelledby="more-h">
    <h2 id="more-h">Methods, limits and sources</h2>
    <details id="methods"><summary>Methods</summary>
      <p>The model (src/rss3.py) holds unsigned 64-bit words in three-party replicated boolean shares and counts one round per AND layer. The comparison follows the structure of CryptDough's compare and bit_same circuits: 7 AND levels per compare plus 1 masked-swap AND, so 8 rounds per cmp-swp call. Bytes count one 64-bit word per element from each party per AND. The vectorized sort calls cmp-swp once per network layer through virtual-vector views; the element-wise sort calls it once per pair. Seeds, sizes, the endpoint and the floor were fixed in PROTOCOL.md and sealed before the run.</p>
    </details>
    <details id="limits"><summary>Limits</summary>
      <p>${x(e,"C11")}</p>
      <p>Signed shares add one round per call in CryptDough, and the model has no sign step. Packing, threads and networking are outside the model. The validator reads sortedness as a stored boolean, since the result rows hold no output vectors. The clean rerun has a run log but no gzip receipt. Reading depth was express, with most of the paper skimmed.</p>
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
  </section>`,document.querySelector("#hash").textContent=e.data_sha256.slice(0,16),document.querySelector("#ver").textContent=e.package_version;const i=V(document.querySelector("#net"),t.n),b=Y(document.querySelector("#clock"),n,s),h=n/s,d=document.querySelector("#play"),k=document.querySelector("#playstate"),w=r=>{i.forEach((l,f)=>l.classList.toggle("on",r!==null&&f===r)),b.vec.forEach((l,f)=>l.classList.toggle("lit",r===null||f<=r)),b.elem.forEach((l,f)=>l.classList.toggle("lit",r===null||f<(r+1)*h))};w(null);let u="paused";const y=new B(i.length,400,r=>w(r),r=>{u=r,k.textContent=r,d.textContent=r==="playing"?"Pause":r==="done"?"Replay the layers":"Play the layers",r==="done"&&w(null)});d.addEventListener("click",()=>{if(u==="playing"){y.pause();return}u==="done"&&y.reset(),y.play()});const m=()=>{d.hidden=z.matches,d.parentElement.hidden=z.matches,document.querySelector("#motion-note").hidden=!z.matches,z.matches&&(y.pause(),w(null))};m(),z.addEventListener("change",m),F(document.querySelector("#chart"),e);const $=document.querySelector("#case"),S=document.querySelector("#compare"),c=new Map(e.cases.map(r=>[r.seed,r])),v=()=>{const r=c.get(Number($.value)),l=c.get(Number(S.value));document.querySelector("#evidence").innerHTML=J(r);const f=(g,L)=>`<tr><th scope="row">${g}</th><td class="mono">${L(r)}</td><td class="mono">${L(l)}</td></tr>`;document.querySelector("#comparison").innerHTML=`<caption class="sr-only">Selected run beside the comparison run</caption>
      <thead><tr><th scope="col">Field</th><th scope="col">${q(r)}</th><th scope="col">${q(l)}</th></tr></thead>
      <tbody>${f("Vectorized rounds",g=>C(g.vectorized.rounds))}${f("Element-wise rounds",g=>C(g.elementwise.rounds))}${f("Bytes, each form",g=>C(g.vectorized.bytes))}</tbody>`,R(P,{caseSeed:r.seed,compareSeed:l.seed})};$.addEventListener("change",v),S.addEventListener("change",v),v(),document.querySelector("#export").addEventListener("click",()=>{const r=c.get(Number($.value)),l=c.get(Number(S.value)),f=r.seed===l.seed?[r]:[r,l];I(`study-032-comparison-${f.map(g=>g.seed).join("-")}.json`,{kind:"case-comparison",cases:f},e,["C1","C2","C3","C4","C5"])})}async function D(){E.setAttribute("aria-busy","true"),E.textContent="Loading saved results",E.hidden=!1,A.hidden=!0;try{const e=await T();if(!Array.isArray(e.cases)||e.cases.length===0||!e.validation?.passed)throw new Error("unexpected data shape");G(e),M.hidden=!1,M.setAttribute("data-ready",""),E.setAttribute("aria-busy","false"),E.textContent="Saved results loaded",E.hidden=!0}catch{E.setAttribute("aria-busy","false"),E.textContent="",A.hidden=!1}}document.querySelector("#retry").addEventListener("click",()=>{D()});D();
