"use client";

import * as React from "react";

// Choices come as strings or {value, label?, description?, disabled?}, from the
// options prop or from <Radio> children. A choice needs a value: "" is the
// group's "nothing chosen".
export interface RadioOption {
  value: string;
  label?: string;
  description?: string;
  disabled?: boolean;
}

export interface RadioProps {
  value: string;
  label?: string;
  description?: string;
  disabled?: boolean;
  children?: React.ReactNode;
}

// <Radio> is not a component of its own. Like <option> inside a native
// <select>, it is markup the group reads: value, label, description and
// disabled. The value falls back to the label, then to the children text.
// Nothing is rendered here directly — RadioGroup reads these elements and
// renders the items itself.
export function Radio(_props: RadioProps) {
  return null;
}

export interface RadioGroupHandle {
  /** Back to the server's value (e.g. a rejected command), no change event. */
  revert: () => void;
}

export interface RadioGroupProps {
  /** The selected value. A new value from outside replaces it; the live value is internal state. */
  value?: string;
  /** Choices: ["A", "B"] or [{value, label, description?, disabled?}]. <Radio> children win over it. */
  options?: Array<string | RadioOption>;
  /** <Radio value="…" [description] [disabled]>Label</Radio> items — win over the options prop. */
  children?: React.ReactNode;
  /** Visible label, and the accessible name of the group. */
  label?: string;
  /** Stack the choices or lay them out in a row. */
  orientation?: "vertical" | "horizontal";
  /** Disable the whole group. */
  disabled?: boolean;
  /** Confirmed value: shows a pending state while the local value differs from the external value prop (see the ref's revert()). */
  confirm?: boolean;
  /** Name reported on change, and the field it submits in a form. */
  name?: string;
  /** Fires when the user picks a choice. */
  onChange?: (value: string) => void;
  className?: string;
  style?: React.CSSProperties;
}

const normalize = (
  list: Array<string | RadioOption> | undefined | null,
): RadioOption[] =>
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

// A choice that can be picked (and take the focus).
const live = (o?: RadioOption) => !!o && !o.disabled;

const RadioGroup = React.forwardRef<RadioGroupHandle, RadioGroupProps>(
  function RadioGroup(
    {
      value: valueProp = "",
      options,
      children,
      label = "",
      orientation = "vertical",
      disabled = false,
      confirm = false,
      name = "",
      onChange,
      className,
      style,
    },
    ref,
  ) {
    const hostRef = React.useRef<HTMLDivElement>(null);
    const itemsRootRef = React.useRef<HTMLDivElement>(null);

    // <Radio> children are declarative markup, like <option> in a native
    // <select>: elements the group reads, never rendered themselves.
    const fromChildren = React.useMemo<RadioOption[]>(() => {
      const out: RadioOption[] = [];
      React.Children.forEach(children, (child) => {
        if (!React.isValidElement(child)) return;
        const p = child.props as RadioProps;
        const text = typeof p.children === "string" ? p.children : undefined;
        out.push({
          value: String(p.value ?? ""),
          label: String(p.label ?? text ?? p.value ?? ""),
          description: p.description ?? "",
          disabled: !!p.disabled,
        });
      });
      return out;
    }, [children]);

    const items = React.useMemo(
      () => normalize(fromChildren.length ? fromChildren : options),
      [fromChildren, options],
    );

    // The live local value. Starts at the external value and only follows it
    // again when a *new* value arrives from outside (a real prop change) —
    // the same way the original only reacted to a real attribute change.
    const [liveValue, setLiveValue] = React.useState(() =>
      String(valueProp ?? ""),
    );
    const prevValueProp = React.useRef(valueProp);
    React.useEffect(() => {
      if (valueProp !== prevValueProp.current) {
        prevValueProp.current = valueProp;
        setLiveValue(String(valueProp ?? ""));
      }
    }, [valueProp]);

    const [focusValue, setFocusValue] = React.useState(""); // the item in the tab order (roving tabindex)
    const [hoverValue, setHoverValue] = React.useState(""); // the item under the pointer

    // Only the checked item is tabbable; with nothing checked, the first
    // enabled one is, so the group is always reachable with one Tab. A choice
    // that disappears hands the focus to its nearest enabled neighbour.
    React.useEffect(() => {
      const pickable = (v: string) =>
        items.find((o) => o.value === v && live(o));
      const was = items.findIndex((o) => o.value === focusValue);
      const neighbour = () => {
        const at = Math.min(Math.max(was, 0), items.length - 1);
        for (let i = 0; i < items.length; i++) {
          if (live(items[at + i])) return items[at + i];
          if (live(items[at - i])) return items[at - i];
        }
        return undefined;
      };
      const next =
        (pickable(liveValue) ?? pickable(focusValue) ?? neighbour())?.value ??
        "";
      if (next !== focusValue) setFocusValue(next);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [items, liveValue]);

    // Commands: the value prop is the confirmed/server value, liveValue the
    // local one. With confirm, a pending state marks an edit the outside
    // hasn't confirmed yet; revert() returns to the external value.
    const pending = confirm && liveValue !== String(valueProp ?? "");

    React.useImperativeHandle(
      ref,
      () => ({
        revert: () => setLiveValue(String(valueProp ?? "")),
      }),
      [valueProp],
    );

    const pick = (v: string) => {
      if (disabled || !live(items.find((o) => o.value === v))) return;
      setFocusValue(v);
      if (v === liveValue) return;
      setLiveValue(v);
      onChange?.(v);
    };

    // The next enabled choice after index at, wrapping around; dir -1 goes back.
    const step = (at: number, dir: 1 | -1): string | undefined => {
      const n = items.length;
      if (!n) return undefined;
      for (let i = 1; i <= n; i++) {
        const o = items[(((at + dir * i) % n) + n) % n];
        if (live(o)) return o.value;
      }
      return undefined;
    };

    // Arrow keys move and select, like native radios.
    const onKeyDown = (evt: React.KeyboardEvent<HTMLDivElement>) => {
      if (disabled || !items.length || evt.altKey || evt.ctrlKey || evt.metaKey)
        return;
      const at = Math.max(
        0,
        items.findIndex((o) => o.value === focusValue),
      );
      switch (evt.key) {
        case "ArrowDown":
          pick(step(at, 1) ?? focusValue);
          break;
        case "ArrowUp":
          pick(step(at, -1) ?? focusValue);
          break;
        // Left and Right follow the reading direction, like native radios:
        // Left goes on in right-to-left text.
        case "ArrowRight":
        case "ArrowLeft": {
          const rtl = itemsRootRef.current
            ? getComputedStyle(itemsRootRef.current).direction === "rtl"
            : false;
          pick(
            step(at, (evt.key === "ArrowLeft") === rtl ? 1 : -1) ?? focusValue,
          );
          break;
        }
        case "Home":
          pick(step(-1, 1) ?? focusValue);
          break;
        case "End":
          pick(step(0, -1) ?? focusValue);
          break;
        case " ":
        case "Enter":
          pick(focusValue);
          break;
        default:
          return;
      }
      evt.preventDefault();
    };

    // Focus can also arrive by Tab or a click: keep the roving focus in step.
    const onFocusIn = (evt: React.FocusEvent<HTMLDivElement>) => {
      const el = (evt.target as HTMLElement).closest?.(
        '[role="radio"]',
      ) as HTMLElement | null;
      const v = el?.dataset.value;
      if (v) setFocusValue(v);
    };

    // Forms: a checked, enabled, named choice is submitted; a reset brings
    // back the external value, with no change event.
    React.useEffect(() => {
      const host = hostRef.current;
      const form = host?.closest("form");
      if (!form) return;
      const onFormData = (evt: any) => {
        if (evt.target !== form) return;
        const checked = items.find((o) => o.value === liveValue);
        if (name && !disabled && live(checked))
          evt.formData.append(name, liveValue);
      };
      const onReset = (evt: Event) => {
        if (evt.target !== form || evt.defaultPrevented) return;
        setLiveValue(String(valueProp ?? ""));
      };
      const root = form.getRootNode() as Document;
      root.addEventListener("formdata", onFormData as any);
      root.addEventListener("reset", onReset);
      return () => {
        root.removeEventListener("formdata", onFormData as any);
        root.removeEventListener("reset", onReset);
      };
    }, [items, liveValue, name, disabled, valueProp]);

    return (
      <div
        ref={hostRef}
        className={["sb-radio-group", className].filter(Boolean).join(" ")}
        data-disabled={disabled || undefined}
        data-pending={pending || undefined}
        role="radiogroup"
        aria-label={label || undefined}
        aria-orientation={orientation}
        aria-disabled={disabled || undefined}
        style={style}
      >
        <div className="group" {...{ part: "base" }}>
          {label ? (
            <span className="label" {...{ part: "label" }} aria-hidden="true">
              {label}
            </span>
          ) : null}
          <div
            ref={itemsRootRef}
            className={["items", orientation === "horizontal" ? "row" : ""]
              .filter(Boolean)
              .join(" ")}
            {...{ part: "items" }}
            onKeyDown={onKeyDown}
            onFocus={onFocusIn}
          >
            {items.map((o) => (
              <div
                key={o.value}
                className={[
                  "item",
                  o.value === liveValue ? "checked" : "",
                  o.disabled ? "off" : "",
                  o.value === hoverValue && !o.disabled && !disabled
                    ? "hot"
                    : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                {...{ part: "item" }}
                role="radio"
                data-value={o.value}
                aria-checked={o.value === liveValue}
                aria-disabled={o.disabled || disabled ? true : undefined}
                tabIndex={
                  o.disabled
                    ? undefined
                    : !disabled && o.value === focusValue
                      ? 0
                      : -1
                }
                onClick={() => pick(o.value)}
                onPointerEnter={() => setHoverValue(o.value)}
                onPointerLeave={() => setHoverValue("")}
              >
                <span className="dot" {...{ part: "dot" }} aria-hidden="true" />
                <span className="text">
                  <span>{o.label}</span>
                  {o.description ? (
                    <span className="desc" {...{ part: "description" }}>
                      {o.description}
                    </span>
                  ) : null}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  },
);

export default RadioGroup;
