import { useState, useRef, useId } from "react";

const DEFAULTS = { max: 1024, top: 0.9, stops: ["###", "User:"] };

export default function AdvancedParameters() {
  const [max, setMax] = useState(DEFAULTS.max);
  const [top, setTop] = useState(DEFAULTS.top);
  const [stops, setStops] = useState<string[]>(DEFAULTS.stops.slice());
  const [input, setInput] = useState("");
  const [open, setOpen] = useState(true);
  const inputRef = useRef<HTMLInputElement>(null);
  const maxId = useId();
  const topId = useId();
  const stopsId = useId();

  function reset() {
    setMax(DEFAULTS.max);
    setTop(DEFAULTS.top);
    setStops(DEFAULTS.stops.slice());
  }

  function handleMaxChange(e: React.ChangeEvent<HTMLInputElement>) {
    const v = Math.min(8192, Math.max(16, +e.target.value || DEFAULTS.max));
    setMax(v);
  }

  function handleTopInput(e: React.ChangeEvent<HTMLInputElement>) {
    setTop(+e.target.value);
  }

  function removeStop(i: number) {
    setStops((prev) => prev.filter((_, idx) => idx !== i));
    inputRef.current?.focus();
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    const v = input.trim();
    if (e.key === "Enter") {
      e.preventDefault();
      if (v && !stops.includes(v) && stops.length < 8) {
        setStops((prev) => [...prev, v]);
      }
      setInput("");
    }
    if (e.key === "Backspace" && !input && stops.length) {
      setStops((prev) => prev.slice(0, -1));
    }
  }

  return (
    <div className="wrap">
      <details
        className="adv"
        open={open}
        onToggle={(e) => setOpen((e.target as HTMLDetailsElement).open)}
      >
        <summary>
          Advanced settings
          <svg
            viewBox="0 0 24 24"
            width="14"
            height="14"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M6 9l6 6 6-6" />
          </svg>
        </summary>
        <div className="body">
          <div className="f">
            <label htmlFor={maxId}>
              Maximum answer length <span>tokens</span>
            </label>
            <input
              id={maxId}
              type="number"
              min={16}
              max={8192}
              step={16}
              value={max}
              onChange={handleMaxChange}
            />
          </div>
          <div className="f">
            <label htmlFor={topId}>
              Top p <span className="num">{top.toFixed(2)}</span>
            </label>
            <input
              id={topId}
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={top}
              onChange={handleTopInput}
            />
          </div>
          <div className="f">
            <label htmlFor={stopsId}>
              Stop words <span>press Enter to add</span>
            </label>
            <div className="stops" id={stopsId}>
              {stops.map((w, i) => (
                <span className="stop" key={w + i}>
                  {w}
                  <button
                    type="button"
                    aria-label={"Remove " + w}
                    onClick={() => removeStop(i)}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      width="14"
                      height="14"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      aria-hidden="true"
                    >
                      <path d="M6 6l12 12M18 6L6 18" />
                    </svg>
                  </button>
                </span>
              ))}
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Add a word"
              />
            </div>
          </div>
          <div className="ft">
            <button className="btn" type="button" onClick={reset}>
              Reset to defaults
            </button>
          </div>
        </div>
      </details>
    </div>
  );
}
