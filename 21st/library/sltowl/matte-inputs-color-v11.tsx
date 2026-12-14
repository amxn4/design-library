"use client";

import * as React from "react";

export interface ColorInputState {
  value: string | null;
  draft: string;
  valid: boolean;
}

export interface ColorInputProps {
  /** Initial six-digit hex color, e.g. "#b6cbbb". */
  defaultValue?: string;
  /** Disables every control in the component. */
  disabled?: boolean;
  /** Called whenever the committed value, draft text or validity changes. */
  onChange?: (state: ColorInputState) => void;
  className?: string;
}

const PRESETS = [
  { color: "#b6cbbb", label: "Sage #B6CBBB", swatch: "sl-sage", name: "Sage" },
  { color: "#c7bba8", label: "Sand #C7BBA8", swatch: "sl-sand", name: "Sand" },
  { color: "#abbecd", label: "Mist #ABBECD", swatch: "sl-mist", name: "Mist" },
];

const HEX_RE = /^#[0-9a-f]{6}$/i;

function isValidHex(value: string) {
  return HEX_RE.test(value);
}

function hexToHsv(value: string): [number, number, number] {
  const rgb = [1, 3, 5].map(
    (offset) => parseInt(value.slice(offset, offset + 2), 16) / 255,
  );
  const max = Math.max(...rgb);
  const min = Math.min(...rgb);
  const delta = max - min;
  let h = 0;
  if (delta) {
    const [r, g, b] = rgb;
    h =
      max === r
        ? ((g - b) / delta) % 6
        : max === g
          ? (b - r) / delta + 2
          : (r - g) / delta + 4;
    h = (h * 60 + 360) % 360;
  }
  return [h, max ? (delta / max) * 100 : 0, max * 100];
}

function hsvToHex(hsv: [number, number, number]) {
  const h = hsv[0];
  const s = hsv[1] / 100;
  const v = hsv[2] / 100;
  const channel = (n: number) => {
    const k = (n + h / 60) % 6;
    return Math.round(255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1))))
      .toString(16)
      .padStart(2, "0");
  };
  return "#" + channel(5) + channel(3) + channel(1);
}

export default function ColorInput({
  defaultValue = "#b6cbbb",
  disabled = false,
  onChange,
  className,
}: ColorInputProps) {
  const initial = isValidHex(defaultValue)
    ? defaultValue.toLowerCase()
    : "#b6cbbb";
  const [color, setColor] = React.useState(initial);
  const [hexDraft, setHexDraft] = React.useState(initial);
  const [open, setOpen] = React.useState(false);
  const [hsv, setHsv] = React.useState<[number, number, number]>(() =>
    hexToHsv(initial),
  );
  const composingRef = React.useRef(false);

  const rootRef = React.useRef<HTMLElement>(null);
  const panelRef = React.useRef<HTMLDivElement>(null);
  const pickerButtonRef = React.useRef<HTMLButtonElement>(null);
  const dismissRef = React.useRef<HTMLButtonElement>(null);
  const firstRangeRef = React.useRef<HTMLInputElement>(null);
  const planeRef = React.useRef<HTMLDivElement>(null);
  const pointerIdRef = React.useRef<number | null>(null);

  const valid = isValidHex(hexDraft);
  const draftHex = hsvToHex(hsv);
  const writable = !disabled;

  const emit = React.useCallback(
    (nextColor: string, nextDraft: string) => {
      onChange?.({
        value: isValidHex(nextDraft) ? nextColor : null,
        draft: nextDraft,
        valid: isValidHex(nextDraft),
      });
    },
    [onChange],
  );

  function commit(nextColor: string) {
    const lower = nextColor.toLowerCase();
    setColor(lower);
    setHexDraft(lower);
    emit(lower, lower);
  }

  function handleHexInput(e: React.ChangeEvent<HTMLInputElement>) {
    const next = e.target.value;
    setHexDraft(next);
    if (composingRef.current) return;
    if (isValidHex(next)) {
      const lower = next.toLowerCase();
      setColor(lower);
      emit(lower, next);
    } else {
      emit(color, next);
    }
  }

  function handleCompositionEnd(e: React.CompositionEvent<HTMLInputElement>) {
    composingRef.current = false;
    const next = (e.target as HTMLInputElement).value;
    if (isValidHex(next)) setColor(next.toLowerCase());
  }

  function openPicker() {
    if (!writable) return;
    setHsv(hexToHsv(color));
    setOpen(true);
  }

  function closePicker(focusTrigger = true) {
    setOpen(false);
    if (focusTrigger) pickerButtonRef.current?.focus();
  }

  React.useEffect(() => {
    if (!open) return;
    (dismissRef.current ?? firstRangeRef.current)?.focus({
      preventScroll: true,
    });
  }, [open]);

  React.useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    Array.from(root.children).forEach((node) => {
      if (node === panelRef.current) return;
      (node as HTMLElement).inert = open;
    });
  }, [open]);

  React.useEffect(() => {
    if (!open) return;
    function onPointerDown(e: PointerEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        closePicker(false);
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  function handlePanelKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      closePicker();
      return;
    }
    if (e.key !== "Tab") return;
    const panel = panelRef.current;
    if (!panel) return;
    const focusables = Array.from(
      panel.querySelectorAll<HTMLElement>("button, input, [tabindex]"),
    ).filter(
      (node) => !(node as HTMLButtonElement).disabled && node.tabIndex >= 0,
    );
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const activeEl = document.activeElement;
    if (e.shiftKey && activeEl === first) {
      e.preventDefault();
      last?.focus();
    } else if (!e.shiftKey && activeEl === last) {
      e.preventDefault();
      first?.focus();
    }
  }

  function updateFromPointer(clientX: number, clientY: number) {
    const rect = planeRef.current?.getBoundingClientRect();
    if (!rect) return;
    const s = Math.max(
      0,
      Math.min(100, ((clientX - rect.left) / rect.width) * 100),
    );
    const v = Math.max(
      0,
      Math.min(100, 100 - ((clientY - rect.top) / rect.height) * 100),
    );
    setHsv((prev) => [prev[0], s, v]);
  }

  function handlePlanePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (!writable || e.button !== 0 || pointerIdRef.current !== null) return;
    e.preventDefault();
    pointerIdRef.current = e.pointerId;
    planeRef.current?.setPointerCapture(e.pointerId);
    updateFromPointer(e.clientX, e.clientY);
  }

  function handlePlanePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerId === pointerIdRef.current)
      updateFromPointer(e.clientX, e.clientY);
  }

  function releasePointer() {
    const plane = planeRef.current;
    if (
      plane &&
      pointerIdRef.current !== null &&
      plane.hasPointerCapture(pointerIdRef.current)
    ) {
      plane.releasePointerCapture(pointerIdRef.current);
    }
    pointerIdRef.current = null;
  }

  function handleSliderInput(index: number, next: number) {
    if (!writable) return;
    setHsv((prev) => {
      const copy = [...prev] as [number, number, number];
      copy[index] = next;
      return copy;
    });
  }

  function handlePresetClick(presetColor: string) {
    if (!writable) return;
    commit(presetColor);
  }

  function handleApply() {
    if (!writable) return;
    commit(draftHex);
    closePicker();
  }

  const outputText = valid ? color.toUpperCase() : "Incomplete hex color";
  const statusText = valid
    ? "Use # followed by six hexadecimal digits."
    : "Enter a complete color, such as #B6CBBB.";

  return (
    <section
      ref={rootRef}
      className={["sl-component", className].filter(Boolean).join(" ")}
      data-kind="inputs-color-v11"
      aria-label="Color input"
      data-invalid={String(!valid)}
    >
      <h2 className="sl-heading">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="m12 3 7 8a8 8 0 1 1-14 0Z" />
          <path d="M7 15a4 4 0 0 0 4 4" />
        </svg>
        Color input
      </h2>
      <div className="sl-row">
        <div className="sl-picker-label">
          <span>Picker</span>
          <button
            ref={pickerButtonRef}
            className="sl-picker"
            type="button"
            aria-label="Choose color"
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-controls="sl-color-picker-panel"
            disabled={disabled}
            onClick={openPicker}
            style={{ "--chosen-color": color } as React.CSSProperties}
          >
            <span aria-hidden="true" />
          </button>
        </div>
        <label>
          <span>Hex color</span>
          <input
            className="sl-hex"
            type="text"
            value={hexDraft}
            maxLength={7}
            spellCheck={false}
            autoComplete="off"
            aria-describedby="color-help"
            aria-invalid={!valid}
            disabled={disabled}
            onChange={handleHexInput}
            onCompositionStart={() => (composingRef.current = true)}
            onCompositionEnd={handleCompositionEnd}
          />
        </label>
      </div>
      <div className="sl-actions">
        {PRESETS.map((preset) => (
          <button
            key={preset.color}
            type="button"
            data-color={preset.color}
            aria-label={preset.label}
            aria-pressed={valid && preset.color === color}
            disabled={disabled}
            onClick={() => handlePresetClick(preset.color)}
          >
            <span className={`sl-dot ${preset.swatch}`} />
            {preset.name}
          </button>
        ))}
      </div>
      <output>{outputText}</output>
      <p className="sl-status" id="color-help" role="status">
        {statusText}
      </p>

      <div
        ref={panelRef}
        id="sl-color-picker-panel"
        className="sl-picker-panel"
        data-open={open}
        role="dialog"
        aria-label="Color palette"
        aria-hidden={!open}
        inert={!open}
        onKeyDown={handlePanelKeyDown}
      >
        <div className="sl-picker-header">
          <strong>Color palette</strong>
          <button
            ref={dismissRef}
            type="button"
            aria-label="Close picker"
            onClick={() => closePicker()}
          >
            ×
          </button>
        </div>
        <div className="sl-picker-body">
          <div
            ref={planeRef}
            className="sl-color-plane"
            role="img"
            aria-label="Saturation and brightness. Keyboard controls are below."
            style={{ "--hue": hsv[0] } as React.CSSProperties}
            onPointerDown={handlePlanePointerDown}
            onPointerMove={handlePlanePointerMove}
            onPointerUp={releasePointer}
            onPointerCancel={releasePointer}
            onLostPointerCapture={releasePointer}
          >
            <span
              className="sl-color-thumb"
              style={{ left: `${hsv[1]}%`, top: `${100 - hsv[2]}%` }}
            />
          </div>
          <div className="sl-color-sliders">
            {(["Hue", "Saturation", "Brightness"] as const).map(
              (name, index) => (
                <label key={name}>
                  <span>{name}</span>
                  <input
                    ref={index === 0 ? firstRangeRef : undefined}
                    type="range"
                    min={0}
                    max={index ? 100 : 360}
                    step={1}
                    data-channel={index}
                    aria-label={name}
                    aria-valuetext={`${Math.round(hsv[index])}${index ? "%" : "°"}`}
                    value={Math.round(hsv[index])}
                    disabled={disabled}
                    onChange={(e) =>
                      handleSliderInput(index, Number(e.target.value))
                    }
                  />
                </label>
              ),
            )}
          </div>
        </div>
        <div className="sl-picker-footer">
          <span
            className="sl-color-sample"
            aria-live="polite"
            style={{ "--chosen-color": draftHex } as React.CSSProperties}
          >
            {draftHex.toUpperCase()}
          </span>
          <button
            type="button"
            className="sl-primary"
            disabled={disabled}
            onClick={handleApply}
          >
            Apply color
          </button>
        </div>
      </div>
    </section>
  );
}
