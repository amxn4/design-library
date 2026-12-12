// Helpers shared by package B (directory, hero, steps, assistant, gallery). React lives here, never in spec files.
import type { FormEvent, KeyboardEvent, ReactNode } from 'react';
import { ChevronRight, Terminal } from 'lucide-react';
import { Text, type PropPath } from '../../editing';
import { safeHref } from '../../ui/button';
import { CopyButton } from '../../ui/copy-button';
import { cn } from '../../lib/utils';
import { Gate, Opt, useEditing } from './kit';

/** Breadcrumb trail. The last crumb is the current page and is not a link. Renders nothing when empty (unless editing). */
export function Breadcrumbs({ path = ['breadcrumbs'], items, className }: { path?: PropPath; items: { label: string; href: string }[]; className?: string }) {
  if (items.length === 0) return null;
  const last = items.length - 1;
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="flex flex-wrap items-center gap-1 text-kh-small text-kh-muted">
        {items.map((b, i) => (
          <Gate key={i} label={b.label}>
          <li className="flex items-center gap-1">
            {i === last ? (
              <span aria-current="page" className="text-kh-ink">
                <Text path={[...path, i, 'label']} value={b.label} as="span" />
              </span>
            ) : (
              <>
                <a href={safeHref(b.href)} className="inline-flex min-h-9 items-center rounded-kh-sm hover:text-kh-ink focus-visible:outline-2 focus-visible:outline-(--kh-focus)">
                  <Text path={[...path, i, 'label']} value={b.label} as="span" />
                </a>
                <ChevronRight aria-hidden className="size-3.5" />
              </>
            )}
          </li>
          </Gate>
        ))}
      </ol>
    </nav>
  );
}

/**
 * A text field whose visible placeholder is an editable slot. The real input carries the accessible name and an empty
 * placeholder; the slot is laid over it and hides once the field has a value.
 */
/** Enter sends the form from a growing one-line field, as it does from an input; Shift+Enter and IME composition are left alone. */
function sendOnEnter(e: KeyboardEvent<HTMLTextAreaElement>) {
  if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing) return;
  e.preventDefault();
  e.currentTarget.form?.requestSubmit();
}

/** Browsers without field-sizing: fit the height to the text, capped by the CSS max-height (two lines). Set from script, so the server HTML carries no style attribute (CSP). */
function fitTwoLines(e: FormEvent<HTMLTextAreaElement>) {
  const el = e.currentTarget;
  if (typeof CSS !== 'undefined' && CSS.supports?.('field-sizing', 'content')) return;
  el.style.height = 'auto';
  el.style.height = `${el.scrollHeight}px`;
}

export function SlotField({
  path, value, multiline, grow, icon, className, fieldClassName, name, required, inputType = 'text', ariaLabel, inputProps,
}: {
  path: PropPath; value: string; multiline?: boolean;
  /** A one-line text field that grows to two lines as text wraps (a one-row text area; Enter sends the form). */ grow?: boolean; icon?: ReactNode; className?: string; fieldClassName?: string;
  /** Form field name, so a native submit carries the value. */ name?: string; required?: boolean; inputType?: 'text' | 'url';
  /** The field's accessible name, when it should not be the placeholder text (the placeholder is often an example). */ ariaLabel?: string;
  /** Extra attributes for the real input or textarea (pattern, aria-invalid, onInvalid...). */ inputProps?: Record<string, unknown>;
}) {
  const shared = cn('peer w-full bg-transparent text-kh-body text-kh-ink outline-none placeholder:text-transparent', fieldClassName);
  return (
    <label className={cn('relative flex w-full cursor-text', className)}>
      {icon}
      <span className="relative min-w-0 flex-1">
        {grow && !multiline ? (
          <textarea
            name={name} required={required} aria-label={ariaLabel || value} placeholder=" " rows={1} onKeyDown={sendOnEnter} onInput={fitTwoLines} {...inputProps}
            className={cn(shared, 'block min-h-11 max-h-[calc(2lh+1.25rem)] resize-none overflow-y-auto py-2.5 leading-normal [field-sizing:content]')}
          />
        ) : multiline ? (
          <textarea name={name} required={required} aria-label={ariaLabel || value} placeholder=" " rows={3} {...inputProps} className={cn(shared, 'resize-none leading-normal')} />
        ) : (
          <input type={inputType} name={name} required={required} inputMode={inputType === 'url' ? 'url' : undefined} autoComplete={inputType === 'url' ? 'url' : undefined} aria-label={ariaLabel || value} placeholder=" " {...inputProps} className={cn(shared, 'min-h-11')} />
        )}
        <Text
          path={path}
          value={value}
          as="span"
          className={cn('pointer-events-none absolute left-0 truncate text-kh-body text-kh-muted peer-[:not(:placeholder-shown)]:hidden', multiline ? 'right-0 top-0 whitespace-pre-wrap' : 'inset-y-0 right-0 flex items-center')}
        />
      </span>
    </label>
  );
}

/** A terminal command and its output beside a labelled prompt: the shared panel of hero-terminal and features-terminal. */
export function TerminalPanels({ terminal, prompt, className }: {
  terminal: { command: string; output: string }; prompt: { label: string; text: string }; className?: string;
}) {
  return (
    <div className={cn('flex flex-col gap-4', className)}>
      {/* the terminal re-maps tokens with the internal console tone, so it stays a dark console in light and dark mode */}
      <div data-kh-tone="console" className="overflow-hidden rounded-kh-xl border border-kh-line bg-kh-canvas text-kh-ink shadow-kh-2">
        <div className="flex items-center gap-2 border-b border-kh-line px-4 py-2.5 text-kh-caption text-kh-muted">
          <Terminal aria-hidden className="size-3.5" />
          <span>Terminal</span>
        </div>
        <div className="space-y-2 px-4 py-4 font-kh-mono text-kh-small">
          <div className="flex items-center gap-2">
            <span aria-hidden className="select-none text-kh-muted">$</span>
            <div tabIndex={0} role="group" aria-label="Command" className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--kh-focus)"><Text path={['terminal', 'command']} value={terminal.command} as="code" /></div>
            <CopyButton value={terminal.command} label="Copy command" className="-my-1 -mr-2" />
          </div>
          <Opt path={['terminal', 'output']} value={terminal.output} className="text-kh-accent [overflow-wrap:anywhere]" placeholder="Output" />
        </div>
      </div>
      <div className="rounded-kh-xl border border-kh-line bg-kh-surface p-5 shadow-kh-1">
        <Text path={['prompt', 'label']} value={prompt.label} as="p" className="text-kh-caption font-medium uppercase tracking-wider text-kh-muted" />
        <Text path={['prompt', 'text']} value={prompt.text} as="p" multiline className="mt-2 text-kh-body text-kh-ink" />
      </div>
    </div>
  );
}

/** True when the block header (eyebrow, title, description) has nothing to show and nothing to edit. */
export function useHeaderEmpty(...values: (string | undefined)[]) {
  const editing = useEditing();
  return !editing && values.every((v) => !v);
}

/** A copyable code snippet. */
export function CodeSnippet({ path, value, className }: { path: PropPath; value: string; className?: string }) {
  return (
    // A first line longer than the block scrolls under an overlaid button at any width, so the copy button gets its own strip above
    // the code (KB-432). Only when the button is there: without script it draws nothing, and the code starts at the top.
    <div className={cn('relative rounded-kh-lg border border-kh-line bg-kh-surface-2 [&:has(>button)>pre]:pt-12', className)}>
      <pre tabIndex={0} className="overflow-x-auto p-4 font-kh-mono text-kh-small leading-relaxed text-kh-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--kh-focus)">
        <Text path={path} value={value} as="code" multiline className="whitespace-pre" />
      </pre>
      <CopyButton value={value} label="Copy code" className="absolute right-2 top-2" />
    </div>
  );
}
