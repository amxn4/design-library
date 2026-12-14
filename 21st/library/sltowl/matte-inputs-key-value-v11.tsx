"use client";

import { useId, useRef, useState } from "react";

export interface KeyValuePair {
  key: string;
  value: string;
}

export interface KeyValueInputState {
  value: KeyValuePair[];
  valid: boolean;
}

export interface KeyValueInputProps {
  /** Initial pairs (up to three, unique nonblank keys). Defaults to [{ key: "team", value: "Design" }]. */
  value?: KeyValuePair[];
  disabled?: boolean;
  onChange?: (state: KeyValueInputState) => void;
}

const MAX_PAIRS = 3;
const MAX_KEY_LENGTH = 32;
const MAX_VALUE_LENGTH = 80;

function isValid(pairs: KeyValuePair[]) {
  return pairs.every(
    (pair) =>
      Boolean(pair.key.trim()) &&
      pair.key.length <= MAX_KEY_LENGTH &&
      pair.value.length <= MAX_VALUE_LENGTH &&
      pairs.filter((other) => other.key === pair.key).length === 1,
  );
}

export default function KeyValueInput({
  value,
  disabled = false,
  onChange,
}: KeyValueInputProps) {
  const defaults = useRef<KeyValuePair[]>(
    value ?? [{ key: "team", value: "Design" }],
  ).current;
  const [pairs, setPairs] = useState<KeyValuePair[]>(defaults);
  const statusId = useId();
  const listRef = useRef<HTMLDivElement>(null);
  const addRef = useRef<HTMLButtonElement>(null);

  const valid = isValid(pairs);

  function emit(next: KeyValuePair[]) {
    setPairs(next);
    onChange?.({ value: next, valid: isValid(next) });
  }

  function handleFieldChange(
    index: number,
    field: "key" | "value",
    text: string,
  ) {
    const next = pairs.map((pair, i) =>
      i === index ? { ...pair, [field]: text } : pair,
    );
    emit(next);
  }

  function handleAdd() {
    if (disabled || pairs.length >= MAX_PAIRS) return;
    const next = [...pairs, { key: "", value: "" }];
    emit(next);
    requestAnimationFrame(() => {
      const inputs = listRef.current?.querySelectorAll("input");
      inputs?.[inputs.length - 2]?.focus();
    });
  }

  function handleRemove(index: number) {
    if (disabled) return;
    const next = pairs.filter((_, i) => i !== index);
    emit(next);
    requestAnimationFrame(() => {
      const inputs = listRef.current?.querySelectorAll("input");
      if (!inputs || inputs.length === 0) {
        addRef.current?.focus();
        return;
      }
      const target = Math.min(index * 2, inputs.length - 1);
      inputs[target]?.focus();
    });
  }

  const message = valid
    ? "Keys must be unique. Values can be empty."
    : "Use unique nonblank keys (up to 32 characters) and values up to 80 characters.";

  return (
    <section
      className="sl-component"
      data-kind="inputs-key-value-v11"
      aria-label="Key–value input"
      data-invalid={String(!valid)}
    >
      <h2 className="sl-heading">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M8 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3m8-16h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 9h4m-4 6h4" />
        </svg>
        Key–value input
      </h2>
      <div
        className="sl-pairs"
        role="group"
        aria-label="Metadata pairs"
        ref={listRef}
      >
        {pairs.map((pair, index) => {
          const duplicate =
            pairs.filter((other) => other.key === pair.key).length > 1;
          const invalidKey =
            !pair.key.trim() || pair.key.length > MAX_KEY_LENGTH || duplicate;
          const invalidValue = pair.value.length > MAX_VALUE_LENGTH;
          return (
            <div className="sl-pair" key={index}>
              <label>
                <span>{`Key ${index + 1}`}</span>
                <input
                  type="text"
                  value={pair.key}
                  data-key=""
                  maxLength={MAX_KEY_LENGTH}
                  aria-describedby={statusId}
                  aria-invalid={invalidKey}
                  disabled={disabled}
                  onChange={(e) =>
                    handleFieldChange(index, "key", e.target.value)
                  }
                />
              </label>
              <label>
                <span>{`Value ${index + 1}`}</span>
                <input
                  type="text"
                  value={pair.value}
                  data-value=""
                  maxLength={MAX_VALUE_LENGTH}
                  aria-describedby={statusId}
                  aria-invalid={invalidValue}
                  disabled={disabled}
                  onChange={(e) =>
                    handleFieldChange(index, "value", e.target.value)
                  }
                />
              </label>
              <button
                type="button"
                data-remove=""
                aria-label={`Remove pair ${index + 1}`}
                disabled={disabled}
                onClick={() => handleRemove(index)}
              >
                ×
              </button>
            </div>
          );
        })}
      </div>
      <div className="sl-actions">
        <button
          className="sl-add-pair"
          type="button"
          ref={addRef}
          disabled={disabled || pairs.length >= MAX_PAIRS}
          onClick={handleAdd}
        >
          Add pair
        </button>
        <span className="sl-count">{`${pairs.length} / ${MAX_PAIRS}`}</span>
      </div>
      <p className="sl-status" id={statusId} role="status">
        {message}
      </p>
    </section>
  );
}
