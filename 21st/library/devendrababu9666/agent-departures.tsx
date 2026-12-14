"use client";
import { useEffect, useState } from "react";

type Scenario = {
  name: string;
  stage: number; // index of the stage that goes wrong
  problem: string;
  fix: string;
  badAnswer: string;
  goodAnswer: string;
};

type Props = { task?: string; scenarios?: Scenario[] };

const stages = [
  { name: "Understand request", base: "Intent: cheapest flight, DEL to BLR, next Friday" },
  { name: "Validate arguments", base: "Check the tool schema and argument types" },
  { name: "Call flight_search", base: "flight_search { from, to, date }" },
  { name: "Read tool result", base: "Parse the response into answer fields" },
  { name: "Verify outcome", base: "Confirm the result is real and complete" },
  { name: "Answer user", base: "Reply with the result" },
];

const demo: Scenario[] = [
  { name: "Missing information", stage: 0, problem: "One-way or return? Never asked.", fix: "Asks: one-way or return?", badAnswer: "Done! Here is the cheapest return fare.", goodAnswer: "One-way or return? Confirmed one-way. Cheapest: ₹4,820." },
  { name: "Incorrect arguments", stage: 1, problem: 'Sent date "13/11". API needs 2026-11-13.', fix: "Schema check rewrites the date.", badAnswer: "Done! No flights found for that day.", goodAnswer: "Cheapest flight on 2026-11-13: ₹4,820." },
  { name: "Tool failure", stage: 2, problem: "API timed out after 10 s.", fix: "Retries with backoff, then succeeds.", badAnswer: "Done! Nothing is available.", goodAnswer: "Second attempt worked. Cheapest: ₹4,820." },
  { name: "Misread result", stage: 3, problem: "Took the first result, not the cheapest.", fix: "Structured response: sort by price.", badAnswer: "Done! Cheapest flight is ₹9,150.", goodAnswer: "Sorted by price field. Cheapest: ₹4,820." },
  { name: "No verification", stage: 4, problem: 'Status is "pending". Never checked.', fix: "Checks status before claiming success.", badAnswer: "Done! Your fare is reserved.", goodAnswer: "Status confirmed: fare held for 15 minutes." },
];

const css = `
@import url('https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@500;700&family=Share+Tech+Mono&display=swap');
.ab { width: 100%; max-width: 720px; padding: 22px; border-radius: 18px; background: #0D1015; color: #E8ECF2; border: 1px solid #232A36; font-family: 'Share Tech Mono', ui-monospace, monospace; box-shadow: 0 18px 50px rgba(0,0,0,.35); }
.ab * { box-sizing: border-box; }
.ab-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; flex-wrap: wrap; }
.ab-title { margin: 0; font-family: 'Chakra Petch', sans-serif; font-size: 22px; font-weight: 700; letter-spacing: .08em; color: #FFB400; }
.ab-task { margin: 6px 0 0; font-size: 14px; color: #A9B2C0; max-width: 430px; line-height: 1.45; }
.ab-route { font-family: 'Chakra Petch', sans-serif; font-size: 20px; font-weight: 700; color: #E8ECF2; }
.ab-board { margin-top: 18px; border: 1px solid #232A36; border-radius: 12px; overflow: hidden; }
.ab-row { display: grid; grid-template-columns: 34px 1.1fr 2fr 128px; gap: 10px; align-items: center; padding: 12px 14px; border-top: 1px solid #1A2029; background: #11151C; }
.ab-row:first-child { border-top: 0; }
.ab-row:nth-child(even) { background: #0F131A; }
.ab-n { color: #5B6372; font-size: 14px; }
.ab-name { font-size: 15px; letter-spacing: .04em; text-transform: uppercase; }
.ab-detail { font-size: 14px; color: #8B94A3; line-height: 1.4; }
.ab-detail.hot { color: #FF8A8A; }
.ab-detail b { font-weight: 400; color: #FFB400; }
.ab-st { justify-self: end; min-width: 112px; padding: 5px 8px; text-align: center; font-size: 13px; letter-spacing: .08em; border-radius: 6px; border: 1px solid currentColor; animation: ab-flip .45s cubic-bezier(.2,.8,.2,1) both; }
.ab-st.idle { color: #4A5262; animation: none; }
.ab-st.ok { color: #3DDC84; background: rgba(61,220,132,.1); }
.ab-st.warn { color: #FFB400; background: rgba(255,180,0,.12); }
.ab-st.bad { color: #FF5C5C; background: rgba(255,92,92,.12); }
.ab-st.bad2 { color: #FF9A7A; background: rgba(255,154,122,.08); }
.ab-res { margin-top: 14px; padding: 14px; border-radius: 12px; border: 1px solid #232A36; background: #11151C; animation: ab-flip .45s both; }
.ab-res small { display: block; font-size: 12px; letter-spacing: .12em; color: #6F7888; }
.ab-res p { margin: 6px 0 8px; font-size: 16px; line-height: 1.4; }
.ab-badge { display: inline-block; padding: 3px 9px; border-radius: 99px; font-size: 12px; letter-spacing: .08em; }
.ab-badge.good { color: #0D1015; background: #3DDC84; }
.ab-badge.bad { color: #0D1015; background: #FF5C5C; }
.ab-ctl { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 16px; align-items: center; }
.ab-btn { all: unset; box-sizing: border-box; cursor: pointer; padding: 7px 12px; font-size: 13px; border: 1px solid #2B3340; border-radius: 99px; color: #C9D1DC; transition: border-color .2s, background .2s; }
.ab-btn:hover { border-color: #FFB400; }
.ab-btn:focus-visible { outline: 2px solid #FFB400; outline-offset: 2px; }
.ab-btn[aria-checked="true"] { background: #FFB400; color: #0D1015; border-color: #FFB400; }
.ab-guard[aria-pressed="true"] { border-color: #3DDC84; color: #3DDC84; background: rgba(61,220,132,.1); }
.ab-guard[aria-pressed="false"] { border-color: #FF5C5C; color: #FF5C5C; background: rgba(255,92,92,.1); }
.ab-lbl { font-size: 12px; color: #6F7888; letter-spacing: .1em; margin-right: 2px; }
.ab-note { margin: 14px 0 0; font-size: 12px; color: #5B6372; }
@keyframes ab-flip { 0% { transform: rotateX(90deg); opacity: 0; } 100% { transform: none; opacity: 1; } }
@media (max-width: 560px) {
  .ab { padding: 16px; }
  .ab-row { grid-template-columns: 26px 1fr 112px; }
  .ab-detail { grid-column: 2 / 4; }
  .ab-st { min-width: 100px; }
}
@media (prefers-reduced-motion: reduce) { .ab-st, .ab-res { animation: none; } }
`;

export function Component({
  task = "Find the cheapest flight from Delhi to Bangalore next Friday.",
  scenarios = demo,
}: Props) {
  const [sid, setSid] = useState(1);
  const [guards, setGuards] = useState(false);
  const [run, setRun] = useState(0);
  const [step, setStep] = useState(-1);

  const sc = scenarios[sid] ?? scenarios[0];
  const last = stages.length - 1;

  useEffect(() => {
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setStep(last);
      return;
    }
    let i = 0;
    setStep(0);
    const id = setInterval(() => {
      i += 1;
      setStep(i);
      if (i >= last) clearInterval(id);
    }, 650);
    return () => clearInterval(id);
  }, [sid, guards, run, last]);

  const status = (i: number) => {
    if (i > step) return { t: "WAITING", c: "idle" };
    if (i < sc.stage) return { t: "OK", c: "ok" };
    if (i === sc.stage) return guards ? { t: "RECOVERED", c: "warn" } : { t: "FAILED", c: "bad" };
    if (i < last) return guards ? { t: "OK", c: "ok" } : { t: "BAD INPUT", c: "bad2" };
    return guards ? { t: "VERIFIED", c: "ok" } : { t: "DONE?", c: "bad" };
  };

  return (
    <div className="ab">
      <style>{css}</style>

      <div className="ab-top">
        <div>
          <h3 className="ab-title">AGENT DEPARTURES</h3>
          <p className="ab-task">Task: {task}</p>
        </div>
        <div className="ab-route" aria-hidden="true">DEL → BLR</div>
      </div>

      <div className="ab-board" role="table" aria-label="Agent steps">
        {stages.map((s, i) => {
          const st = status(i);
          const failing = i === sc.stage && i <= step;
          return (
            <div className="ab-row" role="row" key={i}>
              <span className="ab-n">0{i + 1}</span>
              <span className="ab-name">{s.name}</span>
              <span className={`ab-detail ${failing && !guards ? "hot" : ""}`}>
                {failing ? (
                  <>
                    {sc.problem}
                    {guards && <> <b>{sc.fix}</b></>}
                  </>
                ) : (
                  s.base
                )}
              </span>
              <span key={`${i}-${st.t}-${sid}-${guards}-${run}`} className={`ab-st ${st.c}`}>
                {st.t}
              </span>
            </div>
          );
        })}
      </div>

      {step >= last && (
        <div className="ab-res" key={`${sid}-${guards}-${run}`} aria-live="polite">
          <small>FINAL ANSWER TO USER</small>
          <p>{guards ? sc.goodAnswer : sc.badAnswer}</p>
          <span className={`ab-badge ${guards ? "good" : "bad"}`}>
            {guards ? "VERIFIED RESULT" : "FALSE SUCCESS: THE TASK FAILED"}
          </span>
        </div>
      )}

      <div className="ab-ctl" role="radiogroup" aria-label="Failure type">
        <span className="ab-lbl">WHAT GOES WRONG</span>
        {scenarios.map((s, i) => (
          <button key={s.name} type="button" role="radio" aria-checked={i === sid} className="ab-btn" onClick={() => setSid(i)}>
            {s.name}
          </button>
        ))}
      </div>

      <div className="ab-ctl">
        <span className="ab-lbl">GUARDRAILS</span>
        <button type="button" className="ab-btn ab-guard" aria-pressed={guards} onClick={() => setGuards((g) => !g)}>
          {guards ? "ON: validate, retry, verify" : "OFF: trust the agent"}
        </button>
        <button type="button" className="ab-btn" onClick={() => setRun((r) => r + 1)}>
          Replay
        </button>
      </div>

      <p className="ab-note">Illustrative simulation. No real API is called.</p>
    </div>
  );
}