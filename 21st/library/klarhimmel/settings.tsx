import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { cn } from '../lib/utils';
import { Button } from './button';
import { Card } from './card';
import { Input } from './input';
import { Switch } from './switch';

// Settings screens: a group of ruled rows, each a label with its control. Layout answers the group's own width (container query), so the
// same rows read right in a sheet, a card and a page.

/** A title, an optional description and one card of rows separated by hairlines. */
export function SettingsGroup({ title, description, className, children }: { title?: ReactNode; description?: ReactNode; className?: string; children: ReactNode }) {
  const id = useId();
  return (
    <section aria-labelledby={title ? `${id}-t` : undefined} className={cn('@container flex flex-col gap-2', className)}>
      {title && <h3 id={`${id}-t`} className="px-1 text-kh-small font-semibold text-kh-ink">{title}</h3>}
      {description && <p className="px-1 text-kh-small text-kh-muted">{description}</p>}
      <Card className="flex flex-col divide-y divide-kh-line px-4">{children}</Card>
    </section>
  );
}

type ShellProps = { label: ReactNode; description?: ReactNode; labelId: string; descId?: string | undefined; as?: 'div' | 'label'; inline?: boolean; htmlFor?: string | undefined; className?: string | undefined; children?: ReactNode };

function Shell({ label, description, labelId, descId, as = 'div', inline, htmlFor, className, children }: ShellProps) {
  const Root = as;
  return (
    <Root
      {...(as === 'label' && htmlFor ? { htmlFor } : {})}
      className={cn('flex min-h-14 gap-x-6 gap-y-2 py-3', inline ? 'items-center justify-between' : 'flex-col @md:flex-row @md:items-center', as === 'label' && 'cursor-pointer', className)}
    >
      <span className="flex min-w-0 flex-1 flex-col @md:min-w-40">
        <span id={labelId} className="text-kh-small font-medium text-kh-ink">{label}</span>
        {description && <span id={descId} className="mt-0.5 text-kh-caption text-kh-muted">{description}</span>}
      </span>
      {children}
    </Root>
  );
}

const slot = 'flex min-w-0 max-w-full items-center gap-2 text-kh-small text-kh-ink-2 @md:max-w-[60%] @md:justify-end';

/** One row: the label (and a hint) on the left, the control or value in `children` on the right; on a narrow container it drops below. */
export function SettingsRow({ label, description, id, className, children }: { label: ReactNode; description?: ReactNode; /** Set on the label's id so a control can aria-labelledby it. */ id?: string; className?: string; children?: ReactNode }) {
  const auto = useId();
  return (
    <Shell label={label} description={description} labelId={id ?? `${auto}-l`} {...(className ? { className } : {})}>
      {children !== undefined && <div className={slot}>{children}</div>}
    </Shell>
  );
}

/** A value read in a calm line, for the right slot of a row. */
export const SettingsValue = ({ children, className }: { children: ReactNode; className?: string }) => (
  <p className={cn('min-w-0 text-pretty break-words @md:text-right', className)}>{children}</p>
);

const failed = 'Not saved; try again';

/** A row that edits its value in place: the value and Edit; on edit a field with Save and Cancel (Enter saves, Escape cancels).
 *  onSave answers whether it saved; the row stays open with a message until it does. */
export function SettingsEditRow({ label, description, value, placeholder, onSave, editLabel = 'Edit', saveLabel = 'Save', cancelLabel = 'Cancel', className }: {
  label: ReactNode; description?: ReactNode; value: string; placeholder?: string; onSave: (value: string) => boolean | Promise<boolean>;
  editLabel?: string; saveLabel?: string; cancelLabel?: string; className?: string;
}) {
  const id = useId();
  const [edit, setEdit] = useState(false), [text, setText] = useState(value), [busy, setBusy] = useState(false), [said, setSaid] = useState('');
  useEffect(() => { if (!edit) setText(value); }, [value, edit]);
  // After Save or Cancel the Edit button remounts; focus goes back to it, not to the page's start (KUI-82).
  const editButton = useRef<HTMLButtonElement>(null), wasEditing = useRef(false);
  useEffect(() => { if (!edit && wasEditing.current) editButton.current?.focus(); wasEditing.current = edit; }, [edit]);
  async function commit() {
    const v = text.trim();
    if (busy) return;
    if (v === value) { setEdit(false); return; }
    setBusy(true); setSaid('');
    let ok = false;
    try { ok = await onSave(v); } catch { ok = false; }
    setBusy(false);
    if (ok) { setEdit(false); setSaid('Saved'); } else setSaid(failed);
  }
  const close = () => { setEdit(false); setSaid(''); };
  return (
    <Shell label={label} description={description} labelId={`${id}-l`} {...(className ? { className } : {})}>
      <div className={cn(slot, edit && '@md:flex-1')}>
        {edit ? (
          <form className="flex min-w-0 flex-1 flex-wrap items-center gap-2 @md:flex-nowrap" onSubmit={(e) => { e.preventDefault(); void commit(); }}>
            <Input autoFocus aria-labelledby={`${id}-l`} value={text} placeholder={placeholder ?? ''} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Escape') close(); }} className="min-w-0 flex-1" />
            <Button type="submit" size="sm" variant="secondary" disabled={busy}>{busy ? 'Saving…' : saveLabel}</Button>
            <Button type="button" size="sm" variant="ghost" onClick={close}>{cancelLabel}</Button>
          </form>
        ) : (
          <>
            <SettingsValue>{value || <span className="text-kh-muted">{placeholder || 'Not set'}</span>}</SettingsValue>
            <Button ref={editButton} size="sm" variant="ghost" aria-labelledby={`${id}-b ${id}-l`} id={`${id}-b`} onClick={() => { setEdit(true); setSaid(''); }}>{editLabel}</Button>
          </>
        )}
        <span role="status" className="text-kh-caption text-kh-muted empty:hidden">{said}</span>
      </div>
    </Shell>
  );
}

/** A row with a switch: the whole row toggles. onCheckedChange may answer whether it saved (a promise or a boolean); a failure says so. */
export function SettingsSwitchRow({ label, description, checked, defaultChecked, onCheckedChange, disabled, name, className }: {
  label: ReactNode; description?: ReactNode; checked?: boolean; defaultChecked?: boolean; disabled?: boolean; name?: string; className?: string;
  onCheckedChange?: (on: boolean) => void | boolean | Promise<boolean | void>;
}) {
  const id = useId();
  const [said, setSaid] = useState('');
  function change(on: boolean) {
    setSaid('');
    const r = onCheckedChange?.(on);
    if (r === undefined) return;
    Promise.resolve(r).then((ok) => setSaid(ok === false ? failed : ok === true ? 'Saved' : ''), () => setSaid(failed));
  }
  return (
    <Shell as="label" inline htmlFor={`${id}-s`} label={label} description={description} labelId={`${id}-l`} descId={description ? `${id}-d` : undefined} className={cn(disabled && 'cursor-not-allowed', className)}>
      <span className="flex shrink-0 items-center gap-2">
        <span role="status" className="text-kh-caption text-kh-muted empty:hidden">{said}</span>
        <Switch id={`${id}-s`} aria-labelledby={`${id}-l`} {...(description ? { 'aria-describedby': `${id}-d` } : {})} {...(checked !== undefined ? { checked } : { defaultChecked: defaultChecked ?? false })}
          {...(disabled ? { disabled } : {})} {...(name ? { name } : {})} onCheckedChange={change} />
      </span>
    </Shell>
  );
}
