"use client";
import { useEffect, useState } from "react";

type Model = {
  name: string;
  inPerM: number; // dollars per 1M input tokens (illustrative)
  outPerM: number; // dollars per 1M output tokens (illustrative)
  latencyMs: number;
};

type Props = {
  prompt?: string;
  inputTokens?: number;
  outputTokens?: number;
  models?: Model[];
  budget?: number; // monthly budget in dollars
  requestId?: string;
};

const demoModels: Model[] = [
  { name: "Small", inPerM: 0.15, outPerM: 0.6, latencyMs: 900 },
  { name: "Medium", inPerM: 3, outPerM: 15, latencyMs: 2100 },
  { name: "Large", inPerM: 15, outPerM: 75, latencyMs: 4200 },
];

const css = `
@import url('https://fonts.googleapis.com/css2?family=Courier+Prime:wght@400;700&display=swap');

.rc-wrap {
  width: 100%; display: flex; justify-content: center; padding: 28px 16px;
  font-family: 'Courier Prime', 'Courier New', monospace;
}
.rc {
  position: relative; width: 100%; max-width: 380px; color: #1C1B18;
  filter: drop-shadow(0 10px 24px rgba(20, 20, 30, .2));
}
.rc * { box-sizing: border-box; }
.rc-top, .rc-bot { height: 10px; background-repeat: repeat-x; background-size: 16px 10px; }
.rc-top { background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='10'%3E%3Cpath d='M0 10H16L8 0Z' fill='%23FBFAF6'/%3E%3C/svg%3E"); }
.rc-bot { background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='10'%3E%3Cpath d='M0 0H16L8 10Z' fill='%23FBFAF6'/%3E%3C/svg%3E"); }
.rc-paper { background: #FBFAF6; padding: 4px 24px 10px; }

.rc-title { margin: 8px 0 2px; text-align: center; font-weight: 700; font-size: 20px; letter-spacing: .18em; }
.rc-sub { text-align: center; font-size: 12px; color: #7A766B; }
.rc-again {
  all: unset; display: block; margin: 6px auto 0; cursor: pointer;
  font-size: 12px; color: #7A766B; text-decoration: underline; text-align: center;
}
.rc-again:focus-visible, .rc-chip:focus-visible { outline: 2px solid #1C1B18; outline-offset: 2px; }
.rc-rule { border: 0; border-top: 1.5px dashed #CFCABB; margin: 14px 0; }

.rc-label { font-size: 11px; letter-spacing: .12em; color: #7A766B; }
.rc-models { display: flex; gap: 6px; margin-top: 6px; }
.rc-chip {
  all: unset; box-sizing: border-box; flex: 1; text-align: center; cursor: pointer;
  padding: 6px 4px; font-size: 13px; border: 1.5px dashed #1C1B18; border-radius: 2px;
}
.rc-chip[aria-checked="true"] { background: #1C1B18; color: #FBFAF6; border-style: solid; }
.rc-prompt {
  margin: 10px 0 0; font-size: 13px; line-height: 1.45; color: #4A473F;
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
}

.rc-row { display: flex; align-items: baseline; gap: 8px; font-size: 15px; line-height: 1.8; }
.rc-lead { flex: 1; min-width: 8px; border-bottom: 1.5px dotted #CFCABB; transform: translateY(-4px); }
.rc-k { white-space: nowrap; }
.rc-v { white-space: nowrap; font-variant-numeric: tabular-nums; }
.rc-rate { margin: -4px 0 4px; font-size: 12px; color: #7A766B; font-variant-numeric: tabular-nums; }
.rc-caret { display: inline-block; margin-left: 2px; animation: rc-blink .8s steps(1) infinite; }

.rc-total { display: flex; justify-content: space-between; font-weight: 700; font-size: 19px; }

.rc-proj { position: relative; }
.rc-line { font-size: 13px; color: #4A473F; }
.rc-big { margin-top: 4px; font-size: 30px; font-weight: 700; letter-spacing: -.02em; line-height: 1.15; font-variant-numeric: tabular-nums; }
.rc-per { font-size: 13px; font-weight: 400; color: #7A766B; letter-spacing: 0; margin-left: 4px; }
.rc-range { width: 100%; margin: 12px 0 2px; accent-color: #1C1B18; }
.rc-budget { font-size: 12px; color: #7A766B; }
.rc-stamp {
  position: absolute; right: 0; top: -6px; padding: 3px 9px;
  border: 3px solid currentColor; border-radius: 6px;
  font-weight: 700; font-size: 12px; letter-spacing: .12em; white-space: nowrap;
  transform: rotate(-8deg); opacity: .92; mix-blend-mode: multiply; pointer-events: none;
  animation: rc-thud .45s cubic-bezier(.2, 1.4, .4, 1) both;
}

.rc-bars { display: flex; justify-content: center; gap: 2px; height: 30px; margin: 4px 0 8px; }
.rc-bars i { display: block; height: 100%; background: #1C1B18; }
.rc-bars i:nth-child(even) { background: transparent; }
.rc-thanks { text-align: center; font-size: 12px; letter-spacing: .14em; }
.rc-fine { margin-top: 4px; text-align: center; font-size: 11px; color: #7A766B; }

@keyframes rc-blink { 50% { opacity: 0; } }
@keyframes rc-thud {
  from { opacity: 0; transform: rotate(-8deg) scale(1.9); }
  60% { opacity: 1; transform: rotate(-8deg) scale(.94); }
  to { opacity: .92; transform: rotate(-8deg) scale(1); }
}
@media (max-width: 420px) { .rc-paper { padding: 4px 18px 10px; } .rc-big { font-size: 26px; } }
@media (prefers-reduced-motion: reduce) { .rc-stamp, .rc-caret { animation: none; } }
`;

const cur = (n: number) =>
  n < 1
    ? "$" + n.toFixed(4)
    : "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const whole = (n: number) => "$" + Math.round(n).toLocaleString("en-US");

const toRequests = (v: number) => {
  const n = 10 ** (2 + v * 0.03); // 100 to 100,000 per day
  return n >= 1000 ? Math.round(n / 100) * 100 : Math.round(n / 10) * 10;
};

export function Component({
  prompt = "Summarize this support ticket and draft a polite reply that offers a refund.",
  inputTokens = 1850,
  outputTokens = 420,
  models = demoModels,
  budget = 500,
  requestId = "A7F3-2291",
}: Props) {
  const [modelIdx, setModelIdx] = useState(1);
  const [slider, setSlider] = useState(57);
  const [run, setRun] = useState(0);
  const [p, setP] = useState(0);

  const m = models[modelIdx] ?? models[0];

  useEffect(() => {
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setP(1);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const dur = 1800;
    setP(0);
    const tick = (t: number) => {
      const k = Math.min(1, (t - start) / dur);
      setP(1 - Math.pow(1 - k, 3));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run, modelIdx]);

  const done = p >= 1;
  const outShown = Math.round(outputTokens * p);
  const latShown = m.latencyMs * p;
  const inCost = (inputTokens / 1e6) * m.inPerM;
  const outCost = (outShown / 1e6) * m.outPerM;
  const totalShown = inCost + outCost;
  const perRequest = inCost + (outputTokens / 1e6) * m.outPerM;

  const rpd = toRequests(slider);
  const monthly = perRequest * rpd * 30;
  const status = monthly <= budget ? "ok" : monthly <= budget * 2 ? "watch" : "over";
  const stamp = {
    ok: { text: "WITHIN BUDGET", color: "#1F8A4C" },
    watch: { text: "WATCH IT", color: "#B7791F" },
    over: { text: "OVER BUDGET", color: "#C0352B" },
  }[status];

  const bars = Array.from((requestId + requestId + requestId).replace(/-/g, "")).map(
    (c) => (c.charCodeAt(0) % 4) + 1
  );

  return (
    <div className="rc-wrap">
      <style>{css}</style>
      <div className="rc">
        <div className="rc-top" />
        <div className="rc-paper">
          <div className="rc-title">LLM RECEIPT</div>
          <div className="rc-sub">request #{requestId}</div>
          <button type="button" className="rc-again" onClick={() => setRun((r) => r + 1)}>
            print again
          </button>

          <hr className="rc-rule" />

          <div className="rc-label">MODEL</div>
          <div className="rc-models" role="radiogroup" aria-label="Model size">
            {models.map((mod, i) => (
              <button
                key={mod.name}
                type="button"
                role="radio"
                aria-checked={i === modelIdx}
                className="rc-chip"
                onClick={() => setModelIdx(i)}
              >
                {mod.name}
              </button>
            ))}
          </div>
          <p className="rc-prompt">&ldquo;{prompt}&rdquo;</p>

          <hr className="rc-rule" />

          <div className="rc-row">
            <span className="rc-k">Input tokens</span>
            <span className="rc-lead" />
            <span className="rc-v">{cur(inCost)}</span>
          </div>
          <div className="rc-rate">
            {inputTokens.toLocaleString("en-US")} x ${m.inPerM}/M
          </div>

          <div className="rc-row">
            <span className="rc-k">Output tokens</span>
            <span className="rc-lead" />
            <span className="rc-v">{cur(outCost)}</span>
          </div>
          <div className="rc-rate">
            {outShown.toLocaleString("en-US")} x ${m.outPerM}/M
            {!done && <span className="rc-caret">|</span>}
          </div>

          <div className="rc-row">
            <span className="rc-k">Latency</span>
            <span className="rc-lead" />
            <span className="rc-v">{(latShown / 1000).toFixed(1)}s</span>
          </div>

          <hr className="rc-rule" />

          <div className="rc-total">
            <span>PER REQUEST</span>
            <span>{cur(totalShown)}</span>
          </div>

          <hr className="rc-rule" />

          <div className="rc-proj" aria-live="polite">
            {done && (
              <div key={status} className="rc-stamp" style={{ color: stamp.color }}>
                {stamp.text}
              </div>
            )}
            <div className="rc-line">At {rpd.toLocaleString("en-US")} requests a day</div>
            <div className="rc-big">
              {whole(monthly)}
              <span className="rc-per">/month</span>
            </div>
          </div>
          <input
            className="rc-range"
            type="range"
            min={0}
            max={100}
            value={slider}
            aria-label="Requests per day"
            onChange={(e) => setSlider(Number(e.target.value))}
          />
          <div className="rc-budget">Your budget: {whole(budget)}/month</div>

          <hr className="rc-rule" />

          <div className="rc-bars" aria-hidden="true">
            {bars.map((w, i) => (
              <i key={i} style={{ width: w }} />
            ))}
          </div>
          <div className="rc-thanks">THANK YOU FOR SHIPPING</div>
          <div className="rc-fine">Rates shown are illustrative.</div>
        </div>
        <div className="rc-bot" />
      </div>
    </div>
  );
}