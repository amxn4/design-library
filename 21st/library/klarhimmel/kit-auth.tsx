// Pieces shared by the authentication blocks (sign in, sign up, reset, code). No fetching: the form never submits unless
// the host gives it an action and method (form-kit), and a state prop says what the host wants shown.
import { useState, type ReactNode } from 'react';
import { Text, type PropPath } from '../../editing';
import { cn } from '../../lib/utils';
import { nameEmptied, safeHref } from '../../ui/button';
import { Input } from '../../ui/input';
import { TextLink } from '../../ui/text-link';
import { Swap } from './app-kit';
import { useEditing } from './kit';

/** A labelled field row: the label above, the control, then hint and message with ids the control points at. */
/** `error` stays in the DOM while `showError` is false (so editors reach its copy) but is hidden and not described. */
export function FieldRow({ id, label, hint, error, showError = true, children }: { id: string; label: ReactNode; hint?: ReactNode; error?: ReactNode; showError?: boolean; children: ReactNode }) {
  const editing = useEditing();
  if (!editing && nameEmptied(label)) return null; // an emptied label: the field is not drawn (a control with no name is worse than none)
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-kh-small font-medium">
        {label}
      </label>
      {children}
      {hint && (
        <p id={`${id}-h`} className="text-kh-small text-kh-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-e`} hidden={!showError && !editing} className="text-kh-small text-kh-ink">
          {error}
        </p>
      )}
    </div>
  );
}

/** The ids a control describes itself by, in the order they appear. */
export const describedBy = (id: string, hint: boolean, error: boolean) => [hint && `${id}-h`, error && `${id}-e`].filter(Boolean).join(' ') || undefined;

/** A password input with a button that shows or hides what is typed. The button's name is its current action. */
export function PasswordInput({ id, name, autoComplete, showLabel, hideLabel, showPath, hidePath, invalid, describedby, required, minLength }: {
  id: string; name: string; autoComplete: 'current-password' | 'new-password'; showLabel: string; hideLabel: string; showPath: PropPath; hidePath: PropPath;
  invalid?: boolean; describedby?: string; required?: boolean; minLength?: number;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <Input id={id} name={name} type={visible ? 'text' : 'password'} autoComplete={autoComplete} autoCapitalize="none" spellCheck={false} required={required} minLength={minLength} aria-invalid={invalid || undefined} aria-describedby={describedby} className="pr-24" />
      <button
        type="button"
        aria-controls={id}
        onClick={() => setVisible((v) => !v)}
        className={cn('absolute inset-y-0 right-0 inline-flex min-h-11 items-center rounded-r-kh px-3 text-kh-small font-medium text-kh-ink-2 hover:text-kh-ink', 'focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-(--kh-focus)')}
      >
        <Swap show={!visible}>
          <Text path={showPath} value={showLabel} as="span" />
        </Swap>
        <Swap show={visible}>
          <Text path={hidePath} value={hideLabel} as="span" />
        </Swap>
      </button>
    </div>
  );
}

/** A link whose label is a prop: with no label there is no link (never a nameless <a>), except while editing, so it can be filled in. */
export function LabelLink({ path, link }: { path: PropPath; link: { label: string; href: string } }) {
  const editing = useEditing();
  if (!link.label && !editing) return null;
  return (
    <TextLink className="inline-block py-1" href={safeHref(link.href)}>
      <Text path={[...path, 'label']} value={link.label} as="span" placeholder="Label" />
    </TextLink>
  );
}
