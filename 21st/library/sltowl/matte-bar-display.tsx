"use client";

import * as React from "react";

export interface MatteBarDisplayPeriod {
  label: string;
  value: string;
}

export interface MatteBarDisplayChangeDetail {
  action: "period" | "select";
  period: string;
  selected: number;
}

export interface MatteBarDisplayProps {
  title?: string;
  icon?: React.ReactNode;
  periods?: MatteBarDisplayPeriod[];
  data?: Record<string, number[]>;
  weekdays?: string[];
  shortLabels?: string[];
  axisLabels?: string[];
  caption?: string;
  defaultPeriod?: string;
  defaultSelected?: number;
  onChange?: (detail: MatteBarDisplayChangeDetail) => void;
}

const defaultPeriods: MatteBarDisplayPeriod[] = [
  { label: "This week", value: "current" },
  { label: "Last week", value: "previous" },
];

const defaultData: Record<string, number[]> = {
  current: [42, 65, 54, 82, 70],
  previous: [35, 52, 60, 68, 58],
};

const defaultWeekdays = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
];
const defaultShortLabels = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const defaultAxisLabels = ["100", "50", "0"];

// Ported from SLtowl's SL UI Library "bar-display" package (vanilla HTML/CSS/JS,
// MIT licensed). Original: public/packages/bar-display/{index.html,buttons.js,buttons.css}
// in github.com/SLtowl/sl-ui-library. Markup, class names, copy and behaviour preserved;
// dataset attributes and the mount() options became props.
export default function MatteBarDisplay({
  title = "Completed tasks",
  icon,
  periods = defaultPeriods,
  data = defaultData,
  weekdays = defaultWeekdays,
  shortLabels = defaultShortLabels,
  axisLabels = defaultAxisLabels,
  caption = "Compare weeks or select a day for its value.",
  defaultPeriod = "current",
  defaultSelected = 3,
  onChange,
}: MatteBarDisplayProps) {
  const [period, setPeriodState] = React.useState(defaultPeriod);
  const [selected, setSelected] = React.useState(defaultSelected);
  const [announcement, setAnnouncement] = React.useState("");

  const values = data[period] ?? [];

  const setPeriod = (value: string) => {
    if (value === period) return;
    setPeriodState(value);
    const nextValues = data[value] ?? [];
    setAnnouncement(
      `${value === "current" ? "This" : "Last"} week. ${weekdays[selected]}: ${nextValues[selected]} completed tasks.`,
    );
    onChange?.({ action: "period", period: value, selected });
  };

  const select = (value: number) => {
    if (!Number.isInteger(value) || value < 0 || value >= values.length) return;
    setSelected(value);
    setAnnouncement(`${weekdays[value]} · ${values[value]} completed tasks`);
    onChange?.({ action: "select", period, selected: value });
  };

  const summary = `${weekdays[selected]} · ${values[selected]} completed tasks`;

  return (
    <div className="dd-demo" data-display="bar" tabIndex={-1}>
      <div className="dd-scene">
        <section className="dd-card dd-card--bar" aria-label="Bar chart">
          <div className="dd-head">
            <h3>{title}</h3>
            <span className="dd-icon">
              {icon ?? (
                <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                  <path d="m12 3 9 5-9 5-9-5Zm-9 9 9 5 9-5m-18 5 9 5 9-5" />
                </svg>
              )}
            </span>
          </div>
          <div className="dd-segments" role="group" aria-label="Chart period">
            {periods.map((p) => (
              <button
                key={p.value}
                type="button"
                data-action="period"
                data-value={p.value}
                aria-pressed={period === p.value}
                onClick={() => setPeriod(p.value)}
              >
                {p.label}
              </button>
            ))}
          </div>
          <div className="dd-bar-chart">
            <div className="dd-axis" aria-hidden="true">
              {axisLabels.map((label, i) => (
                <span key={i}>{label}</span>
              ))}
            </div>
            <div
              className="dd-bars"
              role="group"
              aria-label="Completed tasks by weekday, scale 0 to 100"
            >
              {values.map((value, index) => (
                <button
                  key={index}
                  type="button"
                  className="dd-bar"
                  data-action="bar"
                  data-value={index}
                  aria-label={`${weekdays[index]}: ${value} completed tasks`}
                  aria-pressed={selected === index}
                  onClick={() => select(index)}
                >
                  <span className="dd-bar-track">
                    <i
                      data-bar-fill
                      style={{ transform: `scaleY(${value / 100})` }}
                    />
                  </span>
                  <span>{shortLabels[index]}</span>
                </button>
              ))}
            </div>
          </div>
          <p className="dd-selection" data-bar-summary>
            {summary}
          </p>
        </section>
      </div>
      <p className="dd-caption">{caption}</p>
      <span
        className="dd-sr"
        data-live
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {announcement}
      </span>
    </div>
  );
}
