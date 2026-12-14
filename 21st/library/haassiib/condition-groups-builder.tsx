'use client';

/* Extracted verbatim from FilterPanel.tsx (ticket-management (96S2)
 * `tickets/FilterPanel.tsx`) — ConditionRow and its own value controls, plus
 * the two small helpers that build a blank/updated Condition. The main
 * FilterPanel popover component is not included here: ConditionGroupsBuilder
 * only ever imports these three. */

import { useRef, useState } from 'react';
import { Check, ChevronDown, X } from 'lucide-react';
import {
  DATE_MODE_OPTIONS,
  KIND,
  OPERATOR_LABELS,
  OP,
  dateModeOf,
  isValueless,
  operatorsFor,
  parseMultiValue,
  relativeDateValue,
  toMultiValue,
  type Condition,
  type DateMode,
  type FilterField,
  type FilterFieldOption,
  type MatchMode,
  type Operator,
} from '@/components/ui/condition-groups-builder-utils/conditions';
import { PANEL_REMOVE_CLASS } from '@/components/ui/condition-groups-builder-utils/toolbar';
import { cn } from '@/components/ui/condition-groups-builder-utils/cn';
import { useDismiss } from '@/components/ui/condition-groups-builder-utils/use-dismiss';
import OptionPill, { optionTone } from '@/components/ui/condition-groups-builder-utils/option-pill';

/**
 * Changing the FIELD can invalidate the operator — "contains" means nothing on
 * a number, ">" nothing on a select. The operator falls back to the new kind's
 * first, and the value is cleared, because a category id is not a status
 * name. `null` when the field id is unknown, so the caller leaves the row alone.
 */
export function nextConditionForField(
  fields: readonly FilterField[],
  current: Condition,
  fieldId: string,
): Condition | null {
  const field = fields.find((f) => f.id === fieldId);
  if (!field) return null;
  const ops = operatorsFor(field.kind);
  return { field: fieldId, op: ops.includes(current.op) ? current.op : ops[0], value: '' };
}

/** A fresh, half-built row on the first field — what "+ Add condition" appends. */
export function blankCondition(fields: readonly FilterField[]): Condition | null {
  const first = fields[0];
  return first ? { field: first.id, op: operatorsFor(first.kind)[0], value: '' } : null;
}

/**
 * ONE `[joiner] [field] [operator] [value] [×]` row. Stateless: the owner keeps
 * the list and decides what a change means (ConditionGroupsBuilder: a group's
 * row list; FilterPanel: a draft until Apply).
 */
export function ConditionRow({
  fields,
  condition,
  joiner,
  disabled = false,
  onChangeField,
  onChangeOp,
  onChangeValue,
  onRemove,
}: {
  fields: readonly FilterField[];
  condition: Condition;
  joiner: string;
  disabled?: boolean;
  onChangeField: (fieldId: string) => void;
  onChangeOp: (op: Operator) => void;
  onChangeValue: (value: string) => void;
  onRemove: () => void;
}) {
  const field = fields.find((f) => f.id === condition.field);
  const ops = operatorsFor(field?.kind ?? 'text');
  return (
    <div className="flex items-center gap-1.5">
      <span className="w-10 shrink-0 text-right text-[11px] text-slate-400">{joiner}</span>

      <select
        value={condition.field}
        disabled={disabled}
        onChange={(e) => onChangeField(e.target.value)}
        className="field-input w-44 shrink-0 py-1.5 text-xs"
      >
        {fields.map((f) => (
          <option key={f.id} value={f.id}>{f.label}</option>
        ))}
      </select>

      <select
        value={condition.op}
        disabled={disabled}
        onChange={(e) => onChangeOp(e.target.value as Operator)}
        className="field-input w-36 shrink-0 py-1.5 text-xs"
      >
        {ops.map((op) => (
          <option key={op} value={op}>{OPERATOR_LABELS[op]}</option>
        ))}
      </select>

      <ValueInput field={field} op={condition.op} value={condition.value} onChange={onChangeValue} disabled={disabled} />

      <button type="button" aria-label="Remove this condition" disabled={disabled} onClick={onRemove} className={PANEL_REMOVE_CLASS}>
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

/**
 * The value control, chosen by the field's kind.
 *
 * A picker wherever the values are a known set, because typing an id into a
 * text box is not a filter anyone can write. `isValueless` operators render
 * NOTHING — "is empty" with a disabled text box beside it looks broken rather
 * than complete.
 */
export function ValueInput({
  field,
  op,
  value,
  onChange,
  disabled = false,
}: {
  field: FilterField | undefined;
  op: Operator;
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
}) {
  if (isValueless(op)) {
    return <div className="flex-1 text-xs text-slate-400">—</div>;
  }

  if (field?.options?.length) {
    // "Contains" / "doesn't contain" name a SET of picked choices ("any of"),
    // not one — Lark Base's own reading. Every other operator is a plain
    // dropdown.
    if (field.kind === KIND.SELECT && (op === OP.CONTAINS || op === OP.NOT_CONTAINS)) {
      return <MultiSelectInput options={field.options} value={value} onChange={onChange} disabled={disabled} />;
    }
    return (
      <select value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)} className="field-input min-w-0 flex-1 py-1.5 text-xs">
        <option value="">Select…</option>
        {field.options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    );
  }

  if (field?.kind === 'bool') {
    return (
      <select value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)} className="field-input min-w-0 flex-1 py-1.5 text-xs">
        <option value="">Select…</option>
        <option value="true">Checked</option>
        <option value="false">Unchecked</option>
      </select>
    );
  }

  // A DATE field's `is` offers Lark Base's second dropdown — exact date, or a
  // relative window resolved at evaluation time. `before`/`after` keep the
  // plain date input.
  if (field?.kind === 'date' && op === OP.IS) {
    return <RelativeDateInput value={value} onChange={onChange} disabled={disabled} />;
  }

  return (
    <input
      type={field?.kind === 'date' ? 'date' : field?.kind === 'number' ? 'number' : 'text'}
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value)}
      placeholder="Enter a value"
      className="field-input min-w-0 flex-1 py-1.5 text-xs"
    />
  );
}

/**
 * The DATE `is` control — a mode dropdown and, only for "Exact date", the day
 * input beside it. Module-scope, never declared inside another component's
 * render body: a fresh component TYPE on every render remounts it and drops
 * focus after one keystroke.
 */
function RelativeDateInput({ value, onChange, disabled }: { value: string; onChange: (v: string) => void; disabled?: boolean }) {
  const mode = dateModeOf(value);
  return (
    <div className="flex min-w-0 flex-1 items-center gap-1.5">
      <select
        value={mode}
        disabled={disabled}
        onChange={(e) => {
          const next = e.target.value as DateMode;
          onChange(next === 'exact' ? '' : relativeDateValue(next));
        }}
        className="field-input min-w-0 flex-1 py-1.5 text-xs"
      >
        {DATE_MODE_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
      {mode === 'exact' && (
        <input type="date" value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)} className="field-input min-w-0 flex-1 py-1.5 text-xs" />
      )}
    </div>
  );
}

/**
 * The "contains" / "doesn't contain" control for a select field — several
 * choices at once, in a Lark-Base-style dropdown: a search box pinned above a
 * list of coloured pills, a checkmark on the selected side, picking one
 * keeping the list open so several can be picked in one visit.
 */
function MultiSelectInput({
  options,
  value,
  onChange,
  disabled,
}: {
  options: readonly FilterFieldOption[];
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
}) {
  const selected = parseMultiValue(value);
  const root = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  const close = () => {
    setOpen(false);
    setQuery('');
  };
  useDismiss(root, open, close);

  // TOGGLE, NEVER CLOSE — several picks are one edit.
  const toggle = (v: string) =>
    onChange(toMultiValue(selected.includes(v) ? selected.filter((x) => x !== v) : [...selected, v]));

  const label =
    selected.length === 0
      ? 'Select…'
      : selected.length === 1
        ? options.find((o) => o.value === selected[0])?.label ?? selected[0]
        : `${selected.length} selected`;

  const needle = query.trim().toLowerCase();
  const rows = needle === '' ? options : options.filter((o) => o.label.toLowerCase().includes(needle));

  return (
    <div ref={root} className="relative min-w-0 flex-1">
      <button
        type="button"
        disabled={disabled}
        onClick={() => (open ? close() : setOpen(true))}
        className="field-input flex w-full items-center justify-between gap-1 py-1.5 text-left text-xs disabled:opacity-40"
      >
        <span className="truncate">{label}</span>
        <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden />
      </button>

      {open && (
        <div className="absolute left-0 top-full z-50 mt-1 flex w-64 flex-col overflow-hidden panel panel-solid p-0">
          <div className="shrink-0 border-b border-slate-200 p-1.5 dark:border-slate-700">
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search"
              className="w-full bg-transparent px-1.5 py-1 text-xs outline-none placeholder-slate-400 dark:placeholder-slate-500"
            />
          </div>
          <ul className="max-h-56 min-h-0 flex-1 overflow-y-auto p-1">
            {rows.length === 0 && <li className="px-2 py-3 text-center text-xs text-slate-400">No match.</li>}
            {rows.map((o) => {
              const checked = selected.includes(o.value);
              return (
                <li
                  key={o.value}
                  role="option"
                  aria-selected={checked}
                  // `mousedown`, not `click` — taken before the search input's
                  // blur, so the list never closes under the click.
                  onMouseDown={(e) => {
                    e.preventDefault();
                    toggle(o.value);
                  }}
                  className={cn(
                    'flex cursor-pointer items-center justify-between gap-2 rounded px-2 py-1.5',
                    checked && 'bg-slate-100 dark:bg-slate-700/60',
                  )}
                >
                  <OptionPill label={o.label} tone={optionTone(o, options.indexOf(o))} />
                  {checked && <Check className="h-3.5 w-3.5 shrink-0 text-slate-500 dark:text-slate-300" aria-hidden />}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
