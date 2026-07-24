import { useEffect, useMemo, useState } from "react";

/* ------------------------------------------------------------------ */
/*  Aditya Bhatia · Quantitative Finance Portfolio · v2               */
/*  Type: Space Grotesk display, IBM Plex Sans body, IBM Plex Mono.   */
/*  Signature: analytic Vasicek fan chart with quantile bands.        */
/*  Stat-card patterns adapted from 21st.dev metric card references.  */
/* ------------------------------------------------------------------ */

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Archivo:wght@500;600;700&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500;600&display=swap');

:root{
  --paper:#F6F8F6;
  --card:#FFFFFF;
  --ink:#131C17;
  --muted:#5B6A61;
  --hair:#DFE6E0;
  --accent:#0F6E52;
  --accent-ink:#0B523D;
  --band50:rgba(15,110,82,.16);
  --band90:rgba(15,110,82,.07);
}
.pf{background:var(--paper);color:var(--ink);font-family:'IBM Plex Sans',system-ui,sans-serif;
  -webkit-font-smoothing:antialiased;line-height:1.6;}
.pf ::selection{background:var(--accent);color:#fff;}
.pf-display{font-family:'Archivo',system-ui,sans-serif;font-weight:700;letter-spacing:-0.025em;line-height:1.05;}
.pf-mono{font-family:'IBM Plex Mono',monospace;}
.pf a,.pf button{cursor:pointer;}
.pf-grid-bg{background-image:linear-gradient(var(--hair) 1px,transparent 1px),linear-gradient(90deg,var(--hair) 1px,transparent 1px);
  background-size:52px 52px;mask-image:radial-gradient(ellipse 95% 85% at 68% 15%,#000 25%,transparent 72%);
  -webkit-mask-image:radial-gradient(ellipse 95% 85% at 68% 15%,#000 25%,transparent 72%);}

.pf-link{color:var(--ink);text-decoration:none;position:relative;font-weight:500;background:none;border:none;
  font-size:inherit;font-family:inherit;padding:0;}
.pf-link::after{content:'';position:absolute;left:0;bottom:-3px;height:2px;width:100%;background:var(--accent);
  transform:scaleX(0);transform-origin:left;transition:transform .22s ease;}
.pf-link:hover::after,.pf-link:focus-visible::after{transform:scaleX(1);}
.pf-link:focus-visible{outline:2px solid var(--accent);outline-offset:3px;border-radius:2px;}

.pf-btn{display:inline-flex;align-items:center;gap:.5rem;border:1.5px solid var(--ink);border-radius:8px;
  padding:.55rem 1.1rem;font-size:.875rem;font-weight:600;color:var(--ink);text-decoration:none;
  font-family:'IBM Plex Sans',sans-serif;background:transparent;
  transition:background .18s ease,color .18s ease,transform .18s ease,box-shadow .18s ease;}
.pf-btn:hover{background:var(--ink);color:var(--paper);transform:translateY(-1px);}
.pf-btn:focus-visible{outline:2px solid var(--accent);outline-offset:3px;}
.pf-btn--solid{background:var(--accent);border-color:var(--accent);color:#fff;}
.pf-btn--solid:hover{background:var(--accent-ink);border-color:var(--accent-ink);color:#fff;
  box-shadow:0 6px 16px -8px rgba(15,110,82,.6);}

.pf-card{background:var(--card);border:1px solid var(--hair);border-radius:12px;position:relative;
  transition:transform .22s ease,box-shadow .22s ease,border-color .22s ease;}
.pf-card:hover{transform:translateY(-3px);box-shadow:0 16px 36px -20px rgba(19,28,23,.3);border-color:#C6D1C8;}

.pf-stat{background:var(--card);border:1px solid var(--hair);border-radius:12px;padding:1.1rem 1.25rem;
  position:relative;overflow:hidden;transition:transform .22s ease,box-shadow .22s ease;}
.pf-stat::before{content:'';position:absolute;top:0;left:0;right:0;height:3px;background:var(--accent);}
.pf-stat:hover{transform:translateY(-3px);box-shadow:0 14px 30px -18px rgba(19,28,23,.28);}

.pf-metric{font-family:'IBM Plex Mono',monospace;font-size:.72rem;font-weight:600;color:var(--accent-ink);
  background:var(--band90);border:1px solid rgba(15,110,82,.25);border-radius:6px;padding:.25rem .55rem;
  display:inline-flex;align-items:center;gap:.35rem;}
.pf-chip{font-family:'IBM Plex Mono',monospace;font-size:.72rem;color:var(--muted);
  border:1px solid var(--hair);border-radius:6px;padding:.22rem .55rem;background:var(--paper);white-space:nowrap;}
.pf-eyebrow{font-family:'IBM Plex Mono',monospace;font-size:.72rem;letter-spacing:.16em;color:var(--accent);
  text-transform:uppercase;font-weight:600;}

.pf-nav{position:sticky;top:0;z-index:40;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);
  background:rgba(246,248,246,.85);border-bottom:1px solid var(--hair);}

.rv{opacity:0;transform:translateY(16px);transition:opacity .55s ease,transform .55s ease;}
.rv-in{opacity:1;transform:none;}

.pf-path{stroke-dasharray:1;stroke-dashoffset:1;animation:pfdraw 1.5s ease forwards;}
.pf-band{opacity:0;animation:pffade .9s ease forwards;}
@keyframes pfdraw{to{stroke-dashoffset:0;}}
@keyframes pffade{to{opacity:1;}}
.pf-dot{animation:pfpulse 2s ease-in-out infinite;}
@keyframes pfpulse{0%,100%{opacity:1;}50%{opacity:.35;}}

/* ---- intro loader ---- */
.pf-loader{position:fixed;inset:0;z-index:60;background:var(--paper);display:flex;
  align-items:center;justify-content:center;transition:opacity .6s ease;}
.pf-loader--out{opacity:0;pointer-events:none;}
.ld-path{stroke-dasharray:1;stroke-dashoffset:1;animation:pfdraw 2.1s cubic-bezier(.45,0,.2,1) forwards;}
.ld-label{opacity:0;animation:pffade .5s ease forwards;}
.ld-center{opacity:0;animation:pffade .8s ease forwards;}
.ld-float{position:absolute;font-family:'IBM Plex Mono',monospace;font-size:.72rem;
  color:var(--muted);opacity:0;animation:ldfloat 2.8s ease forwards;white-space:nowrap;}
@keyframes ldfloat{0%{opacity:0;transform:translateY(12px);}30%{opacity:.75;}
  70%{opacity:.5;transform:translateY(-2px);}100%{opacity:0;transform:translateY(-12px);}}
.ld-skip{position:absolute;bottom:22px;right:26px;font-family:'IBM Plex Mono',monospace;
  font-size:.72rem;color:var(--muted);background:none;border:none;letter-spacing:.08em;}
.ld-skip:hover{color:var(--accent);}
.ld-blink{animation:ldblink .72s steps(1) 3;}
@keyframes ldblink{0%,49%{opacity:1;}50%,100%{opacity:0;}}
.ld-cursor{display:inline-block;width:.55em;margin-left:2px;border-bottom:2px solid var(--accent);
  animation:ldcursor .8s steps(1) infinite;transform:translateY(-2px);}
@keyframes ldcursor{0%,49%{opacity:1;}50%,100%{opacity:0;}}

/* ---- simulator controls ---- */
.pf-range{-webkit-appearance:none;appearance:none;width:100%;height:3px;border-radius:2px;
  background:var(--hair);outline:none;cursor:pointer;}
.pf-range::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:14px;height:14px;
  border-radius:50%;background:var(--accent);border:2px solid #fff;
  box-shadow:0 1px 4px rgba(19,28,23,.3);cursor:grab;}
.pf-range::-moz-range-thumb{width:12px;height:12px;border-radius:50%;background:var(--accent);
  border:2px solid #fff;box-shadow:0 1px 4px rgba(19,28,23,.3);cursor:grab;}
.pf-range:active::-webkit-slider-thumb{cursor:grabbing;}
.pf-range:focus-visible{outline:2px solid var(--accent);outline-offset:4px;}
.pf-resim{font-family:'IBM Plex Mono',monospace;font-size:.72rem;font-weight:600;
  color:var(--accent-ink);background:var(--band90);border:1px solid rgba(15,110,82,.3);
  border-radius:6px;padding:.3rem .7rem;transition:background .15s ease,transform .15s ease;}
.pf-resim:hover{background:var(--band50);transform:translateY(-1px);}
.pf-resim:focus-visible{outline:2px solid var(--accent);outline-offset:3px;}

@media (prefers-reduced-motion:reduce){
  .rv{opacity:1;transform:none;transition:none;}
  .pf-path{animation:none;stroke-dashoffset:0;}
  .pf-band{animation:none;opacity:1;}
  .pf-dot{animation:none;}
  .ld-path,.ld-label,.ld-center,.ld-float{animation:none;opacity:1;stroke-dashoffset:0;}
  .ld-blink,.ld-cursor{animation:none;opacity:1;}
  .pf-card,.pf-stat,.pf-btn,.pf-resim{transition:none;}
  .pf-card:hover,.pf-stat:hover{transform:none;}
}
`;

/* ---------- deterministic RNG -------------------------------------- */
function mulberry32(seed) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ------------------------------------------------------------------ */
/*  Vasicek fan chart: analytic quantile bands + sample paths.        */
/*  E[r_t] = b + (r0 - b)e^{-at},  Var[r_t] = sigma^2(1-e^{-2at})/2a  */
/* ------------------------------------------------------------------ */
function VasicekFan({ a, b, sigma, seed }) {
  const P = { a, b, sigma, r0: 0.052, T: 1, steps: 88 };

  const { band90, band50, mean, samples } = useMemo(() => {
    const { a, b, sigma, r0, T, steps } = P;
    const ts = Array.from({ length: steps + 1 }, (_, i) => (i / steps) * T);
    const mu = ts.map((t) => b + (r0 - b) * Math.exp(-a * t));
    const sd = ts.map((t) => Math.sqrt(((sigma * sigma) / (2 * a)) * (1 - Math.exp(-2 * a * t))));
    const band = (z) => ({
      up: ts.map((t, i) => [t, mu[i] + z * sd[i]]),
      dn: ts.map((t, i) => [t, mu[i] - z * sd[i]]),
    });
    const smp = [];
    for (let p = 0; p < 5; p++) {
      const rand = mulberry32(2077 + seed * 977 + p * 131);
      let r = r0;
      const pts = [[0, r]];
      const dt = T / steps;
      for (let i = 1; i <= steps; i++) {
        const u1 = Math.max(rand(), 1e-9), u2 = rand();
        const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
        r += a * (b - r) * dt + sigma * Math.sqrt(dt) * z;
        pts.push([i * dt, r]);
      }
      smp.push(pts);
    }
    return {
      band90: band(1.645),
      band50: band(0.674),
      mean: ts.map((t, i) => [t, mu[i]]),
      samples: smp,
    };
  }, [a, b, sigma, seed]);

  const W = 560, H = 340, L = 40, R = 16, TP = 14, B = 34;
  const allR = [
    ...band90.up.map(([, r]) => r), ...band90.dn.map(([, r]) => r),
    ...samples.flat().map(([, r]) => r),
  ];
  const pad = 0.004;
  const rMin = Math.min(...allR) - pad, rMax = Math.max(...allR) + pad;
  const x = (t) => L + (t / P.T) * (W - L - R);
  const y = (r) => TP + (1 - (r - rMin) / (rMax - rMin)) * (H - TP - B);
  const line = (pts) => pts.map(([t, r], i) => `${i ? "L" : "M"}${x(t).toFixed(1)},${y(r).toFixed(1)}`).join(" ");
  const area = (b) =>
    line(b.up) + " " + [...b.dn].reverse().map(([t, r]) => `L${x(t).toFixed(1)},${y(r).toFixed(1)}`).join(" ") + " Z";

  const tickStep = (rMax - rMin) > 0.05 ? 0.02 : 0.01;
  const yTicks = [];
  for (let r = Math.ceil(rMin / tickStep) * tickStep; r < rMax; r += tickStep) yTicks.push(r);
  const xTicks = [0, 0.25, 0.5, 0.75, 1];

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img"
      aria-label="Vasicek short rate fan chart with 50 and 90 percent confidence bands, mean path, and five sample paths">
      {/* axes + grid */}
      {yTicks.map((r) => (
        <g key={r}>
          <line x1={L} x2={W - R} y1={y(r)} y2={y(r)} stroke="var(--hair)" strokeWidth="1" />
          <text x={L - 7} y={y(r) + 3.5} fontSize="10" textAnchor="end" fill="var(--muted)"
            fontFamily="'IBM Plex Mono',monospace">{(r * 100).toFixed(1)}%</text>
        </g>
      ))}
      {xTicks.map((t) => (
        <text key={t} x={x(t)} y={H - 14} fontSize="10" textAnchor="middle" fill="var(--muted)"
          fontFamily="'IBM Plex Mono',monospace">{t === 0 ? "0" : `${t}y`}</text>
      ))}
      {/* confidence bands */}
      <path d={area(band90)} fill="var(--band90)" className="pf-band" />
      <path d={area(band50)} fill="var(--band50)" className="pf-band" style={{ animationDelay: ".2s" }} />
      {/* sample paths */}
      {samples.map((pts, i) => (
        <path key={i} d={line(pts)} fill="none" pathLength="1" className="pf-path"
          stroke="var(--ink)" strokeWidth="1" opacity="0.30"
          style={{ animationDelay: `${0.4 + i * 0.12}s` }} />
      ))}
      {/* mean */}
      <path d={line(mean)} fill="none" pathLength="1" className="pf-path"
        stroke="var(--accent)" strokeWidth="2" strokeDasharray="1"
        style={{ animationDelay: ".3s" }} />
      {/* long run level marker */}
      <circle cx={x(1)} cy={y(mean[mean.length - 1][1])} r="3.5" fill="var(--accent)" />
      <text x={x(1) - 6} y={y(mean[mean.length - 1][1]) - 8} fontSize="10" textAnchor="end"
        fill="var(--accent-ink)" fontFamily="'IBM Plex Mono',monospace" fontWeight="600">
        E[r] → {(P.b * 100).toFixed(1)}%
      </text>
      {/* legend */}
      <g fontFamily="'IBM Plex Mono',monospace" fontSize="9.5" fill="var(--muted)">
        <rect x={L + 4} y={TP + 4} width="10" height="8" fill="var(--band50)" />
        <text x={L + 18} y={TP + 11}>50%</text>
        <rect x={L + 52} y={TP + 4} width="10" height="8" fill="var(--band90)" />
        <text x={L + 66} y={TP + 11}>90%</text>
        <line x1={L + 102} x2={L + 116} y1={TP + 8} y2={TP + 8} stroke="var(--accent)" strokeWidth="2" />
        <text x={L + 120} y={TP + 11}>mean</text>
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Intro loader: four credential paths converge like Monte Carlo     */
/*  simulations into a single point, skills drift in, site opens.     */
/* ------------------------------------------------------------------ */
const LOADER_LINES = [
  "M.S. Financial Engineering · Stevens",
  "Graduate Research Assistant · Quant Finance",
  "IMC Prosperity 4 Finalist · 164th U.S.",
  "Incoming BBH industry capstone",
];
const LOADER_SKILLS = [
  { t: "machine learning",     top: "12%", left: "8%",  d: 1.1 },
  { t: "financial modeling",   top: "18%", left: "72%", d: 1.4 },
  { t: "derivatives",          top: "78%", left: "14%", d: 1.7 },
  { t: "stochastic processes", top: "84%", left: "58%", d: 2.0 },
  { t: "mathematics",          top: "8%",  left: "44%", d: 2.3 },
  { t: "monte carlo",          top: "70%", left: "80%", d: 2.6 },
  { t: "optimization",         top: "88%", left: "36%", d: 2.9 },
];

function IntroLoader({ onDone }) {
  const [fading, setFading] = useState(false);
  const [typed, setTyped] = useState("");
  const [showType, setShowType] = useState(false);
  const LINE = "Every skill combines together to form me.";

  useEffect(() => {
    const tType = setTimeout(() => setShowType(true), 3500);
    const tFade = setTimeout(() => setFading(true), 6600);
    const tDone = setTimeout(onDone, 7200);
    return () => { clearTimeout(tType); clearTimeout(tFade); clearTimeout(tDone); };
  }, [onDone]);

  useEffect(() => {
    if (!showType) return;
    let i = 0;
    const iv = setInterval(() => {
      i += 1;
      setTyped(LINE.slice(0, i));
      if (i >= LINE.length) clearInterval(iv);
    }, 42);
    return () => clearInterval(iv);
  }, [showType]);

  const W = 760, H = 340;
  const CX = W - 60, CY = H / 2;
  const paths = useMemo(() => {
    const starts = [56, 132, 208, 284];
    const steps = 120;
    return starts.map((y0, p) => {
      const rand = mulberry32(4407 + p * 211);
      // two smooth sine components with random phase and frequency,
      // damped as the path converges: noise averages out into the mean
      const A1 = 20 + rand() * 10, f1 = 1.2 + rand() * 0.8, ph1 = rand() * Math.PI * 2;
      const A2 = 8 + rand() * 6, f2 = 2.6 + rand() * 1.2, ph2 = rand() * Math.PI * 2;
      const pts = [];
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const e = t * t * (3 - 2 * t);
        const damp = Math.sin(Math.PI * Math.min(t * 1.15, 1)) * (1 - e * 0.85);
        const wiggle =
          (A1 * Math.sin(2 * Math.PI * f1 * t + ph1) + A2 * Math.sin(2 * Math.PI * f2 * t + ph2)) * damp;
        const x = 64 + t * (CX - 64);
        const y = y0 + e * (CY - y0) + wiggle;
        pts.push([x, y]);
      }
      pts[pts.length - 1] = [CX, CY];
      return pts;
    });
  }, []);
  const d = (pts) => pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

  return (
    <div className={`pf-loader ${fading ? "pf-loader--out" : ""}`} aria-hidden={fading}>
      {LOADER_SKILLS.map((s) => (
        <span key={s.t} className="ld-float" style={{ top: s.top, left: s.left, animationDelay: `${s.d}s` }}>
          {s.t}
        </span>
      ))}
      <div className="w-full max-w-3xl px-6">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img"
          aria-label="Four paths representing education, research, competition, and the incoming capstone slowly average out and converge into one point">
          {paths.map((pts, i) => (
            <g key={i}>
              <text x={64} y={pts[0][1] - 12} fontSize="11" fill="var(--muted)"
                fontFamily="'IBM Plex Mono',monospace" className="ld-label"
                style={{ animationDelay: `${0.2 + i * 0.35}s` }}>
                {LOADER_LINES[i]}
              </text>
              <circle cx={64} cy={pts[0][1]} r="3" fill="var(--ink)" opacity="0.55"
                className="ld-label" style={{ animationDelay: `${0.2 + i * 0.35}s` }} />
              <path d={d(pts)} fill="none" pathLength="1" className="ld-path"
                stroke={i === 1 ? "var(--accent)" : "var(--ink)"}
                strokeWidth={i === 1 ? 1.8 : 1.2}
                opacity={i === 1 ? 0.9 : 0.45}
                style={{ animationDelay: `${0.4 + i * 0.35}s`, animationDuration: "2.9s" }} />
            </g>
          ))}
          {/* convergence: the blink of a moment */}
          <circle cx={CX} cy={CY} r="5.5" fill="var(--accent)" className="ld-blink"
            style={{ animationDelay: "3.0s", opacity: 0, animationFillMode: "forwards" }} />
          <circle cx={CX} cy={CY} r="5" fill="var(--accent)" className="ld-label"
            style={{ animationDelay: "3.35s" }} />
        </svg>
        <div className="text-center mt-6" style={{ minHeight: "4.5rem" }}>
          {showType && (
            <>
              <div className="pf-mono text-sm md:text-base" style={{ color: "var(--accent-ink)" }}>
                {typed}
                {typed.length < LINE.length && <span className="ld-cursor">&nbsp;</span>}
              </div>
              {typed.length >= LINE.length && (
                <div className="pf-display text-2xl md:text-3xl mt-3 ld-center" style={{ animationDelay: ".15s" }}>
                  Aditya Bhatia
                </div>
              )}
            </>
          )}
        </div>
      </div>
      <button className="ld-skip" onClick={onDone}>skip →</button>
    </div>
  );
}

/* ---------- interactive simulator panel ----------------------------- */
function Ctl({ label, val, min, max, step, onChange, fmt }) {
  return (
    <label className="flex flex-col gap-1.5" style={{ minWidth: 0 }}>
      <span className="pf-mono text-xs flex justify-between" style={{ color: "var(--muted)" }}>
        <span>{label}</span>
        <span style={{ color: "var(--accent-ink)", fontWeight: 600 }}>{fmt(val)}</span>
      </span>
      <input type="range" className="pf-range" min={min} max={max} step={step} value={val}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        aria-label={label} />
    </label>
  );
}

function HeroSim() {
  const [a, setA] = useState(0.9);
  const [b, setB] = useState(0.045);
  const [sigma, setSigma] = useState(0.013);
  const [seed, setSeed] = useState(0);

  return (
    <div className="pf-card overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2.5 border-b" style={{ borderColor: "var(--hair)", background: "var(--paper)" }}>
        <span className="pf-mono text-xs font-semibold" style={{ color: "var(--ink)" }}>
          VASICEK / MONTE CARLO
        </span>
        <span className="pf-mono text-xs flex items-center gap-1.5" style={{ color: "var(--accent-ink)" }}>
          <span className="pf-dot inline-block w-1.5 h-1.5 rounded-full" style={{ background: "var(--accent)" }} />
          interactive · runs in your browser
        </span>
      </div>
      <div className="p-3 pt-4">
        <VasicekFan a={a} b={b} sigma={sigma} seed={seed} />
      </div>
      <div className="px-4 pb-2 grid grid-cols-3 gap-4">
        <Ctl label="a · reversion" val={a} min={0.1} max={2} step={0.05} onChange={setA}
          fmt={(v) => v.toFixed(2)} />
        <Ctl label="b · long run" val={b} min={0.02} max={0.07} step={0.001} onChange={setB}
          fmt={(v) => `${(v * 100).toFixed(1)}%`} />
        <Ctl label="σ · volatility" val={sigma} min={0.004} max={0.025} step={0.001} onChange={setSigma}
          fmt={(v) => `${(v * 100).toFixed(1)}%`} />
      </div>
      <div className="px-4 pb-3.5 pt-1 flex items-center justify-between gap-3">
        <span className="pf-mono text-xs" style={{ color: "var(--muted)" }}>
          Drag the sliders. The bands are closed form, the paths are simulated.
        </span>
        <button className="pf-resim" onClick={() => setSeed((s) => s + 1)}>resimulate ↻</button>
      </div>
    </div>
  );
}

/* ---------- inline icons ------------------------------------------- */
const Icon = {
  github: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2C6.48 2 2 6.58 2 12.25c0 4.53 2.87 8.37 6.84 9.73.5.1.68-.22.68-.49v-1.72c-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.5-1.11-1.5-.9-.64.07-.62.07-.62 1 .07 1.53 1.06 1.53 1.06.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.37-2.22-.26-4.56-1.14-4.56-5.07 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.7 0 0 .84-.28 2.75 1.05a9.36 9.36 0 0 1 5 0c1.91-1.33 2.75-1.05 2.75-1.05.55 1.4.2 2.44.1 2.7.64.72 1.03 1.63 1.03 2.75 0 3.94-2.34 4.8-4.57 5.06.36.32.68.94.68 1.9v2.81c0 .27.18.6.69.49A10.25 10.25 0 0 0 22 12.25C22 6.58 17.52 2 12 2z"/>
    </svg>
  ),
  linkedin: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M4.98 3.5A2.49 2.49 0 0 1 2.5 6 2.49 2.49 0 0 1 0 3.5C0 2.12 1.11 1 2.49 1s2.49 1.12 2.49 2.5zM.29 8.25h4.42V23H.29zM8.55 8.25h4.24v2.02h.06c.59-1.12 2.03-2.3 4.18-2.3 4.47 0 5.3 2.94 5.3 6.77V23h-4.42v-7.28c0-1.74-.03-3.97-2.42-3.97-2.42 0-2.79 1.89-2.79 3.84V23H8.55z"/>
    </svg>
  ),
  mail: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2"/>
      <path d="m3 7 9 6 9-6"/>
    </svg>
  ),
};

/* ---------- content ------------------------------------------------ */
const HIGHLIGHTS = [
  { big: "164th", unit: "/ 22,000+", label: "IMC Prosperity 4 Finalist, U.S. teams" },
  { big: "1 / 25", unit: "of 8,000+", label: "Stevens 25 Under 25 Honoree" },
  { big: "4.00", unit: "GPA · GRE Q 167", label: "M.S. Financial Engineering" },
  { big: "BBH", unit: "capstone", label: "Incoming Brown Brothers Harriman industry capstone" },
];

const PROJECTS = [
  {
    name: "Thesis-Delta Engine",
    kicker: "Document intelligence for research",
    metric: "< $0.60 / pass",
    desc: "A document analysis pipeline that pulls structured, source linked data out of messy financial documents using retrieval and language models. Served over an API with validation on every field and full traceability from output back to source.",
    stack: ["Python", "PyTorch", "FastAPI", "BM25", "Pydantic"],
  },
  {
    name: "Vasicek Short-Rate Model",
    kicker: "Fixed income risk engine",
    metric: "10,000 MC paths",
    desc: "Estimates model parameters from Treasury data by maximum likelihood, then runs Monte Carlo to price instruments and compute duration, convexity, DV01, and VaR. The fan chart at the top of this page is this model.",
    stack: ["Python", "NumPy", "SciPy", "Statsmodels"],
  },
  {
    name: "Black-Scholes Pricing & Greeks",
    kicker: "Interactive options laboratory",
    metric: "5 Greeks · live 3D",
    desc: "An interactive Streamlit app computing option prices and all five Greeks with live 3D surfaces and heatmaps, plus one click PDF report export for a complete pricing snapshot.",
    stack: ["Python", "Streamlit", "Plotly", "NumPy"],
  },
  {
    name: "Fed Communications Research",
    kicker: "Graduate research assistantship",
    metric: "3 tables @ 3 d.p.",
    desc: "Reproduced a published quantitative model from raw data, matching three regression tables to three decimals, then studied how Fed communications transmit into asset prices using an LLM classification pipeline over FOMC statements.",
    stack: ["Python", "Pandas", "Statsmodels", "LLM pipeline"],
  },
];

const EXPERIENCE = [
  { role: "Graduate Research Assistant, Quantitative Finance", org: "Stevens Institute of Technology", when: "Jan 2026 – Present" },
  { role: "Machine Learning Engineer", org: "NeuraMinds AI", when: "Feb 2025 – Aug 2025" },
  { role: "Software & Data Engineer", org: "Bhatia Graphica", when: "Jan 2024 – Jun 2024" },
  { role: "Quantitative Strategy & Risk Analyst", org: "Saksham Valuers", when: "Sep 2023 – Dec 2023" },
  { role: "Options & Derivatives Modeling Intern", org: "Heramb Finserv", when: "Aug 2023 – Dec 2023" },
];

const SKILLS = [
  { group: "Languages & tools", items: ["Python", "SQL", "C++ (learning)", "Git"] },
  { group: "Mathematics & methods", items: ["Probability", "Stochastic processes", "Monte Carlo", "MLE", "Numerical methods", "Optimization"] },
  { group: "Quantitative finance", items: ["Options pricing & Greeks", "Black-Scholes", "Vasicek", "VaR / DV01", "Time series"] },
  { group: "Machine learning & AI", items: ["XGBoost", "PyTorch", "RAG / LLM systems"] },
];

const LINKS = {
  email: "mailto:abhatia10@stevens.edu",
  github: "https://github.com/adityajbhatia",
  linkedin: "https://linkedin.com/in/adityajbhatia",
};

/* ---------- hooks --------------------------------------------------- */
function useReveal(active) {
  useEffect(() => {
    if (!active) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const els = document.querySelectorAll(".rv");
    if (reduce) { els.forEach((el) => el.classList.add("rv-in")); return; }
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("rv-in"); obs.unobserve(e.target); }
      }),
      { threshold: 0.1 }
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, [active]);
}

/* Smooth scroll that works inside sandboxed iframes where hash links fail */
function goTo(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
}

/* ---------- page ---------------------------------------------------- */
export default function Portfolio() {
  const [ready, setReady] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  useReveal(ready);
  const [open, setOpen] = useState(false);
  const nav = [
    ["Work", "work"],
    ["Experience", "experience"],
    ["Skills", "skills"],
    ["Contact", "contact"],
  ];

  return (
    <div className="pf min-h-screen">
      <style>{CSS}</style>
      {!ready && <IntroLoader onDone={() => setReady(true)} />}

      {/* ---------------- nav ---------------- */}
      <header className="pf-nav">
        <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
          <button className="pf-mono text-sm font-semibold tracking-tight pf-link" onClick={() => goTo("top")}>
            storyteller<span style={{ color: "var(--accent)" }}> who can </span>code
          </button>
          <nav className="hidden sm:flex items-center gap-7 text-sm">
            {nav.map(([label, id]) => (
              <button key={id} className="pf-link" onClick={() => goTo(id)}>{label}</button>
            ))}
            <a href={LINKS.email} className="pf-btn pf-btn--solid" style={{ padding: ".4rem .9rem" }}>
              {Icon.mail}<span>Get in touch</span>
            </a>
          </nav>
          <button className="sm:hidden p-2" aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen(!open)} style={{ background: "none", border: "none", color: "var(--ink)" }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
        {open && (
          <nav className="sm:hidden border-t px-6 py-4 flex flex-col items-start gap-4 text-sm"
            style={{ borderColor: "var(--hair)", background: "var(--paper)" }}>
            {nav.map(([label, id]) => (
              <button key={id} className="pf-link" onClick={() => { setOpen(false); goTo(id); }}>{label}</button>
            ))}
          </nav>
        )}
      </header>

      {/* ---------------- hero ---------------- */}
      <section id="top" className="relative overflow-hidden" style={{ scrollMarginTop: "70px" }}>
        <div className="absolute inset-0 pf-grid-bg" aria-hidden="true" />
        <div className="relative max-w-5xl mx-auto px-6 pt-16 md:pt-20 pb-16 grid md:grid-cols-12 gap-10 items-center">
          <div className="md:col-span-6">
            <p className="pf-eyebrow rv">Quant research · Financial engineering · NYC metro</p>
            <h1 className="pf-display rv mt-4" style={{ fontSize: "clamp(2.7rem,6vw,4.4rem)" }}>
              Aditya Bhatia
            </h1>
            <p className="rv mt-5 text-lg md:text-xl font-medium" style={{ maxWidth: "32rem", transitionDelay: ".08s" }}>
              Quantitative researcher and engineer. I build the model and explain why it matters.
            </p>
            <p className="rv mt-3 text-base" style={{ color: "var(--muted)", maxWidth: "32rem", transitionDelay: ".14s" }}>
              Financial engineer working at the intersection of quantitative modeling and applied AI.
              M.S. Financial Engineering at Stevens Institute of Technology, graduating May 2027.
            </p>
            <div className="rv mt-8 flex flex-wrap gap-3" style={{ transitionDelay: ".2s" }}>
              <a className="pf-btn pf-btn--solid" href={LINKS.email}>{Icon.mail}<span>Email me</span></a>
              <a className="pf-btn" href={LINKS.github} target="_blank" rel="noreferrer">{Icon.github}<span>GitHub</span></a>
              <a className="pf-btn" href={LINKS.linkedin} target="_blank" rel="noreferrer">{Icon.linkedin}<span>LinkedIn</span></a>
            </div>
          </div>
          <div className="md:col-span-6 rv" style={{ transitionDelay: ".25s" }}>
            <HeroSim />
          </div>
        </div>
      </section>

      {/* ---------------- highlights ---------------- */}
      <section aria-label="Highlights" className="border-y" style={{ borderColor: "var(--hair)", background: "var(--paper)" }}>
        <div className="max-w-5xl mx-auto px-6 py-10 grid grid-cols-2 md:grid-cols-4 gap-4">
          {HIGHLIGHTS.map((h, i) => (
            <div key={h.label} className="pf-stat rv" style={{ transitionDelay: `${i * 0.07}s` }}>
              <div className="flex items-baseline gap-2 flex-wrap">
                <span className="pf-mono text-2xl md:text-3xl font-semibold" style={{ color: "var(--ink)" }}>{h.big}</span>
                <span className="pf-mono text-xs" style={{ color: "var(--accent-ink)" }}>{h.unit}</span>
              </div>
              <div className="text-sm mt-2" style={{ color: "var(--muted)", lineHeight: 1.45 }}>{h.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ---------------- projects ---------------- */}
      <section id="work" className="max-w-5xl mx-auto px-6 pt-20 pb-6" style={{ scrollMarginTop: "70px" }}>
        <p className="pf-eyebrow rv">§ 01 · Selected work</p>
        <h2 className="pf-display rv mt-3 text-3xl md:text-4xl">Models that ship, with the math shown.</h2>
        <div className="mt-10 grid md:grid-cols-2 gap-5">
          {PROJECTS.map((p, i) => (
            <article key={p.name} className="pf-card rv p-6 flex flex-col" style={{ transitionDelay: `${(i % 2) * 0.08}s` }}>
              <div className="flex items-start justify-between gap-3">
                <span className="pf-mono text-xs font-medium" style={{ color: "var(--accent-ink)" }}>{p.kicker}</span>
                <span className="pf-metric">{p.metric}</span>
              </div>
              <h3 className="pf-display mt-3 text-xl md:text-2xl" style={{ fontWeight: 600 }}>{p.name}</h3>
              <p className="mt-3 text-sm flex-1" style={{ color: "var(--muted)" }}>{p.desc}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                {p.stack.map((s) => <span key={s} className="pf-chip">{s}</span>)}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ---------------- experience ---------------- */}
      <section id="experience" className="max-w-5xl mx-auto px-6 pt-20 pb-6" style={{ scrollMarginTop: "70px" }}>
        <p className="pf-eyebrow rv">§ 02 · Experience</p>
        <h2 className="pf-display rv mt-3 text-3xl md:text-4xl">A short, dense timeline.</h2>
        <ol className="mt-10 border-l-2" style={{ borderColor: "var(--hair)" }}>
          {EXPERIENCE.map((e, i) => (
            <li key={e.role} className="rv relative pl-8 pb-9 last:pb-2" style={{ transitionDelay: `${i * 0.06}s` }}>
              <span className="absolute -left-[6px] top-2 w-[10px] h-[10px] rounded-full"
                style={{ background: i === 0 ? "var(--accent)" : "#C4CFC6", border: "2.5px solid var(--paper)", boxSizing: "content-box" }} />
              <div className="pf-mono text-xs font-medium" style={{ color: i === 0 ? "var(--accent-ink)" : "var(--muted)" }}>{e.when}</div>
              <div className="mt-1 font-semibold">{e.role}</div>
              <div className="text-sm" style={{ color: "var(--muted)" }}>{e.org}</div>
            </li>
          ))}
        </ol>
      </section>

      {/* ---------------- skills ---------------- */}
      <section id="skills" className="max-w-5xl mx-auto px-6 pt-20 pb-24" style={{ scrollMarginTop: "70px" }}>
        <p className="pf-eyebrow rv">§ 03 · Skills</p>
        <h2 className="pf-display rv mt-3 text-3xl md:text-4xl">The toolkit.</h2>
        <div className="mt-10 grid sm:grid-cols-2 gap-x-10 gap-y-9">
          {SKILLS.map((g, i) => (
            <div key={g.group} className="rv" style={{ transitionDelay: `${i * 0.06}s` }}>
              <div className="pf-mono text-xs uppercase tracking-widest font-semibold" style={{ color: "var(--accent)" }}>{g.group}</div>
              <div className="mt-3 flex flex-wrap gap-2">
                {g.items.map((s) => <span key={s} className="pf-chip" style={{ fontSize: ".8rem" }}>{s}</span>)}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ---------------- footer / contact ---------------- */}
      <footer id="contact" style={{ background: "var(--ink)", color: "var(--paper)", scrollMarginTop: "70px" }}>
        <div className="max-w-5xl mx-auto px-6 py-16">
          <p className="pf-mono text-xs tracking-widest uppercase font-semibold" style={{ color: "#7FB3A0" }}>§ 04 · Contact</p>
          <h2 className="pf-display mt-3 text-3xl md:text-4xl" style={{ color: "#fff" }}>
            If a model in here made you curious, let's talk about it.
          </h2>
          <div className="mt-8 flex flex-wrap gap-3">
            <a className="pf-btn" href={LINKS.email}
              style={{ borderColor: "#7FB3A0", color: "var(--paper)" }}>{Icon.mail}<span>abhatia10@stevens.edu</span></a>
            <a className="pf-btn" href={LINKS.github} target="_blank" rel="noreferrer"
              style={{ borderColor: "#7FB3A0", color: "var(--paper)" }}>{Icon.github}<span>github.com/adityajbhatia</span></a>
            <a className="pf-btn" href={LINKS.linkedin} target="_blank" rel="noreferrer"
              style={{ borderColor: "#7FB3A0", color: "var(--paper)" }}>{Icon.linkedin}<span>linkedin.com/in/adityajbhatia</span></a>
          </div>
          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 pt-6 border-t"
            style={{ borderColor: "rgba(255,255,255,.14)" }}>
            <span className="pf-mono text-xs" style={{ color: "#7FB3A0" }}>
              Aditya Bhatia · Hoboken / NYC · +1 (201) 423-1235
            </span>
            <span className="pf-mono text-xs" style={{ color: "#7FB3A0" }}>
              Yes, the fan chart up top is a real model. Go play with it.
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
