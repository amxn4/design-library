import { useEffect, useId, useState, type ReactNode } from 'react';
import { cn } from '../lib/utils';
import { normalizeHex } from '../theme/palette';
import { Input } from './input';

// Parts for a theme manager (Klar Builder App KB-781, Felix's theme manager on Klar UI Style): a tile per preset and a field for a
// brand colour. Colours arrive as data (hex from listPresets or the owner), so they are drawn through the CSSOM after mount, never a
// class and never a style attribute: ui.klarhimmel.com serves under a strict CSP (style-src 'self'), which blocks style="" in the
// markup but allows element.style from script (KUI-81; Slider and KhTheme do the same).

/** A ref that paints an element's background with a colour from data. React calls a new callback ref when the colour changes. */
const paint = (color: string) => (el: HTMLElement | null) => { if (el) el.style.backgroundColor = color; };

const ring = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--kh-focus)';

/** Three colours of a look side by side: its page, its text and its accent. */
function Swatches({ colors, className }: { colors: string[]; className?: string }) {
  return (
    <span aria-hidden className={cn('flex shrink-0 -space-x-1.5', className)}>
      {colors.map((c, i) => <span key={i} ref={paint(c)} className="size-5 rounded-full border border-kh-line-strong" />)}
    </span>
  );
}

/** One preset as a pressable tile: its three swatches, its name and a line on its look. Spread an item of listPresets() into it.
 *  aria-pressed carries the chosen one, so a row of tiles reads as a set of toggles. */
export function PresetTile({ name, look, swatches, pressed = false, onPress, disabled, className }: {
  name: string; look?: string; swatches: { canvas: string; ink: string; accent: string }; pressed?: boolean; onPress?: (name: string) => void;
  disabled?: boolean; className?: string; /** From listPresets(); not drawn. */ mode?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      disabled={disabled}
      onClick={() => onPress?.(name)}
      className={cn(
        'flex w-full min-w-0 items-start gap-3 rounded-kh-lg border bg-kh-surface p-3 text-left transition-[border-color,box-shadow] duration-(--kh-dur)',
        'hover:border-kh-muted disabled:cursor-not-allowed disabled:opacity-60',
        pressed ? 'border-kh-ink shadow-kh-1 ring-1 ring-kh-ink' : 'border-kh-line',
        ring, className,
      )}
    >
      <Swatches colors={[swatches.canvas, swatches.ink, swatches.accent]} className="mt-0.5" />
      <span className="flex min-w-0 flex-col">
        <span className="text-kh-small font-medium text-kh-ink">{name}</span>
        {look && <span className="text-kh-caption text-kh-muted">{look}</span>}
      </span>
    </button>
  );
}

/** A brand colour: a hex field, the browser's own picker and up to eight swatches to pick from. onChange receives a normalised
 *  #rrggbb only; a hex that is not a colour stays in the field, marked, until it is one. notes is a calm line under the field (what
 *  the colour did to contrast); problem is a refusal in the danger tone (the change was not made). */
export function ColorField({ label, description, value, onChange, swatches = [], notes, problem, pickerLabel = 'Pick a colour', invalidLabel = 'Write a colour as #rrggbb', disabled, className }: {
  label: ReactNode; description?: ReactNode; value: string; onChange: (hex: string) => void; swatches?: string[];
  notes?: ReactNode; problem?: ReactNode; pickerLabel?: string; invalidLabel?: string; disabled?: boolean; className?: string;
}) {
  const id = useId();
  const current = normalizeHex(value) ?? '';
  const [text, setText] = useState(current);
  const [bad, setBad] = useState(false);
  useEffect(() => { setText(current); setBad(false); }, [current]);
  const commit = (raw: string) => {
    const hex = normalizeHex(raw);
    if (!hex) { setBad(raw.trim() !== ''); return; }
    setBad(false); setText(hex);
    if (hex !== current) onChange(hex);
  };
  const said = [description && `${id}-d`, (bad || notes || problem) && `${id}-n`].filter(Boolean).join(' ') || undefined;
  return (
    <div className={cn('@container flex flex-col gap-2', className)}>
      <label htmlFor={`${id}-hex`} className="text-kh-small font-medium text-kh-ink">{label}</label>
      {description && <p id={`${id}-d`} className="-mt-1 text-kh-caption text-kh-muted">{description}</p>}
      <div className="flex flex-wrap items-center gap-3">
        <span className="flex min-w-0 items-center gap-2">
          <input
            type="color"
            aria-label={pickerLabel}
            value={current || '#000000'} // colour-ok: a native colour input must hold a colour; black while the field has none
            disabled={disabled}
            onChange={(e) => commit(e.target.value)}
            className={cn('size-11 shrink-0 cursor-pointer rounded-kh border border-kh-line-strong bg-kh-surface p-1 disabled:cursor-not-allowed', ring)}
          />
          <Input
            id={`${id}-hex`}
            value={text}
            disabled={disabled}
            spellCheck={false}
            autoCapitalize="none"
            inputMode="text"
            maxLength={9}
            aria-invalid={bad || undefined}
            aria-describedby={said}
            onChange={(e) => { setText(e.target.value); if (bad) setBad(!normalizeHex(e.target.value)); }}
            onBlur={(e) => commit(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); commit(e.currentTarget.value); } if (e.key === 'Escape') { setText(current); setBad(false); } }}
            className="w-32 font-kh-mono"
          />
        </span>
        {swatches.length > 0 && (
          <span className="flex flex-wrap gap-1.5">
            {swatches.slice(0, 8).map((s) => {
              const hex = normalizeHex(s);
              if (!hex) return null;
              return (
                <button
                  key={hex}
                  ref={paint(hex)}
                  type="button"
                  aria-label={hex}
                  aria-pressed={hex === current}
                  disabled={disabled}
                  onClick={() => commit(hex)}
                  className={cn('size-7 rounded-full border border-kh-line-strong disabled:cursor-not-allowed', hex === current && 'ring-2 ring-kh-ink ring-offset-2 ring-offset-kh-surface', ring)}
                />
              );
            })}
          </span>
        )}
      </div>
      {(bad || notes || problem) && (
        <p id={`${id}-n`} aria-live="polite" className={cn('text-kh-caption', bad || problem ? 'text-kh-danger' : 'text-kh-muted')}>
          {bad ? invalidLabel : problem ?? notes}
        </p>
      )}
    </div>
  );
}
