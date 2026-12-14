import * as React from "react";

export type BarChartItem = {
  value: number;
  label: string;
  display?: string;
  tone?: "accent" | "danger";
  dot?: boolean;
};

export interface BarChartProps<Item extends BarChartItem = BarChartItem> {
  /**
   * `display` is the value as text (`'1.42 s'`); by default the number itself. `tone` colours one
   * bar: the best, or the one to look at. `dot` marks a bar where something happened.
   */
  items: readonly Item[];
  /** What stands under a bar instead of its label: an icon, an avatar. (React equivalent of the `label` slot.) */
  renderLabel?: (item: Item) => React.ReactNode;
}

/** Many bars get thin, without the text above and below; the values stay in the hover titles. */
export default function BarChart<Item extends BarChartItem = BarChartItem>({
  items,
  renderLabel,
}: BarChartProps<Item>) {
  const dense = items.length > 12;
  const highest = Math.max(...items.map((item) => item.value), 0) || 1;
  const text = (item: Item) => item.display ?? String(item.value);

  return (
    <ul className={`o-bar-chart${dense ? " o-bar-chart--dense" : ""}`}>
      {items.map((item, index) => (
        <li
          key={index}
          className="o-bar-chart__item"
          title={`${item.label} — ${text(item)}`}
          aria-label={`${item.label}: ${text(item)}`}
        >
          {!dense && (
            <span
              className={`o-bar-chart__value${item.tone ? ` o-bar-chart__value--${item.tone}` : ""}`}
            >
              {text(item)}
            </span>
          )}
          <span className="o-bar-chart__track">
            <span
              className={`o-bar-chart__bar${item.tone ? ` o-bar-chart__bar--${item.tone}` : ""}`}
              style={{
                height: `${(Math.max(0, item.value) / highest) * 100}%`,
              }}
            >
              {item.dot && <span className="o-bar-chart__dot" />}
            </span>
          </span>
          {!dense && (
            <span className="o-bar-chart__label">
              {renderLabel ? renderLabel(item) : item.label}
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}
