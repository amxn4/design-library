"use client";

import * as React from "react";

// Ported from Starbase's sb-checkbox-group web component
// (components/checkbox-group/checkbox-group.js, zweiundeins/starbase, MIT).
// Same public options, markup structure, class names and CSS as the original;
// the Datastar-specific server confirm/revert/pending reconciliation has no
// equivalent outside that runtime and is intentionally omitted.

export interface CheckboxGroupChoice {
  /** The choice's value. Required. */
  value: string;
  /** Visible label. Defaults to the value. */
  label?: string;
  /** Optional helper text shown under the label. */
  description?: string;
  /** Disable this one choice. */
  disabled?: boolean;
}

/** A choice can be a plain string (its own value and label) or a full object. */
export type CheckboxGroupOption = string | CheckboxGroupChoice;

export interface CheckboxGroupProps {
  /** Choices from the server: ["A", "B"] or [{value, label, description?, disabled?}]. */
  options: CheckboxGroupOption[];
  /** The checked values (controlled). */
  value?: string[];
  /** The checked values (uncontrolled, initial). */
  defaultValue?: string[];
  /** Fired when the user checks or clears a choice (or all of them). */
  onChange?: (value: string[]) => void;
  /** Visible label, and the accessible name of the group. */
  label?: string;
  /** Accessible name used when `label` is empty. */
  ariaLabel?: string;
  /** Show a leading checkbox that checks or clears every enabled choice, labelled with this text ("All" when empty but truthy). Omit to hide it. */
  selectAll?: string;
  /** Stack the choices or lay them out in a row. */
  orientation?: "vertical" | "horizontal";
  /** Disable the whole group. */
  disabled?: boolean;
  /** Name reported to onChange and, as hidden fields, to an enclosing form. */
  name?: string;
  className?: string;
}

type Choice = {
  value: string;
  label: string;
  description: string;
  disabled: boolean;
};

// Choices come as strings or {value, label?, description?, disabled?}. A choice needs a value.
const normalize = (list: CheckboxGroupOption[]): Choice[] =>
  (Array.isArray(list) ? list : [])
    .map((o) =>
      typeof o === "object" && o !== null ? o : { value: String(o) },
    ) // a string is its value and label
    .map((o: any) => ({
      value: String(o.value ?? o.label ?? ""),
      label: String(o.label ?? o.value ?? ""),
      description: o.description ? String(o.description) : "",
      disabled: !!o.disabled,
    }))
    .filter((o) => o.value);

// A choice that can be checked (and take the focus).
const live = (o: Choice) => !!o && !o.disabled;

export default function CheckboxGroup({
  options,
  value,
  defaultValue,
  onChange,
  label,
  ariaLabel,
  selectAll,
  orientation = "vertical",
  disabled = false,
  name,
  className,
}: CheckboxGroupProps) {
  const items = React.useMemo(() => normalize(options), [options]);
  const [internal, setInternal] = React.useState<string[]>(defaultValue ?? []);
  const checked = value ?? internal;

  // The new value keeps the choices' order; values the choices don't
  // (or no longer) offer stay, at the end.
  const commit = (next: string[]) => {
    const known = items.map((o) => o.value);
    const ordered = [
      ...known.filter((v) => next.includes(v)),
      ...next.filter((v) => !known.includes(v)),
    ];
    if (value === undefined) setInternal(ordered);
    onChange?.(ordered);
  };

  const pick = (v: string) => {
    const choice = items.find((o) => o.value === v);
    if (disabled || !choice || !live(choice)) return;
    const on = checked.includes(v);
    commit(on ? checked.filter((x) => x !== v) : [...checked, v]);
  };

  // The select-all box: checked when every enabled choice is, mixed when some are.
  const enabled = items.filter(live).map((o) => o.value);
  const checkedEnabled = enabled.filter((v) => checked.includes(v)).length;
  const sel: "true" | "mixed" | "false" =
    enabled.length && checkedEnabled === enabled.length
      ? "true"
      : checkedEnabled
        ? "mixed"
        : "false";

  // Select-all checks every enabled choice, or clears them all when they are all checked.
  // Disabled choices keep their state.
  const toggleAll = () => {
    if (disabled || !enabled.length) return;
    commit(
      sel === "true"
        ? checked.filter((v) => !enabled.includes(v))
        : [...new Set([...checked, ...enabled])],
    );
  };

  // Space toggles the focused box; each choice is its own tab stop, so no arrows.
  const onKeyDownItem = (e: React.KeyboardEvent, fn: () => void) => {
    if (e.key === " ") {
      e.preventDefault();
      if (!e.repeat) fn();
    }
  };

  const selectAllLabel = selectAll ? selectAll || "All" : "";

  return (
    <div
      className={["sb-checkbox-group", "group", className]
        .filter(Boolean)
        .join(" ")}
      role="group"
      aria-labelledby={label ? "sb-checkbox-group-label" : undefined}
      aria-label={!label ? ariaLabel || undefined : undefined}
      aria-disabled={disabled ? "true" : undefined}
      data-disabled={disabled ? "true" : undefined}
    >
      {label && (
        <span id="sb-checkbox-group-label" className="label">
          {label}
        </span>
      )}
      <div
        className={["items", orientation === "horizontal" ? "row" : ""]
          .filter(Boolean)
          .join(" ")}
      >
        {selectAllLabel && (
          <div
            className={[
              "item",
              sel === "true" ? "on" : "",
              sel === "mixed" ? "mixed" : "",
            ]
              .filter(Boolean)
              .join(" ")}
            role="checkbox"
            aria-checked={sel === "mixed" ? "mixed" : sel}
            aria-disabled={disabled ? "true" : undefined}
            tabIndex={disabled ? -1 : 0}
            onClick={toggleAll}
            onKeyDown={(e) => onKeyDownItem(e, toggleAll)}
          >
            <span className="box" aria-hidden="true" />
            <span>{selectAllLabel}</span>
          </div>
        )}
        {items.map((o) => (
          <div
            key={o.value}
            className={[
              "item",
              checked.includes(o.value) ? "on" : "",
              o.disabled ? "off" : "",
            ]
              .filter(Boolean)
              .join(" ")}
            role="checkbox"
            data-value={o.value}
            aria-checked={checked.includes(o.value) ? "true" : "false"}
            aria-disabled={o.disabled || disabled ? "true" : undefined}
            tabIndex={o.disabled || disabled ? -1 : 0}
            onClick={() => pick(o.value)}
            onKeyDown={(e) => onKeyDownItem(e, () => pick(o.value))}
          >
            <span className="box" aria-hidden="true" />
            <span className="text">
              <span>{o.label}</span>
              {o.description && <span className="desc">{o.description}</span>}
            </span>
          </div>
        ))}
      </div>
      {name &&
        items
          .filter((o) => checked.includes(o.value))
          .map((o) => (
            <input key={o.value} type="hidden" name={name} value={o.value} />
          ))}
    </div>
  );
}
