// Pieces shared by the docs-kit blocks (package A): code panel, live/placeholder stage, copy action, variable highlighting.
import { useInteractive } from './d-chrome-kit';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Check, Copy } from 'lucide-react';
import { Media, Text, type PropPath } from '../../editing';
import { Demo } from '../../demos/demo';
import { Button, type ButtonVariant } from '../../ui/button';
import { CopyButton } from '../../ui/copy-button';
import { cn } from '../../lib/utils';
import { useEditing } from './kit';

/**
 * Code with an optional file name bar and a copy button. The code is an editable slot.
 * `command` shows a `$` prompt (single-line shell commands). `flush` drops the outer border so the panel can sit inside a card.
 */
export function CodePanel({
  path, code, filename, filenamePath, command, flush, className,
}: { path: PropPath; code: string; filename?: string; filenamePath?: PropPath; command?: boolean; flush?: boolean; className?: string }) {
  const editing = useEditing();
  const bar = !!filenamePath && (!!filename || editing);
  const oneLine = !!command && !code.includes('\n');
  const pre = (
    <pre tabIndex={0} className={cn('min-w-0 overflow-x-auto p-4 font-kh-mono text-kh-small leading-relaxed text-kh-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--kh-focus)', oneLine && 'flex-1 whitespace-nowrap py-3.5')}>
      {oneLine ? <span aria-hidden className="mr-3 select-none text-kh-muted">$</span> : null}
      <Text path={path} value={code} as="code" multiline placeholder="Code" className="whitespace-pre" />
    </pre>
  );
  return (
    // As CodeSnippet: the overlaid copy button gets its own strip above the code, so a long first line never runs under it (KB-432).
    <div className={cn('relative bg-kh-surface [&:has(>button)>pre]:pt-12', !flush && 'overflow-hidden rounded-kh-lg border border-kh-line', className)}>
      {bar && (
        <div className="flex items-center justify-between gap-3 border-b border-kh-line bg-kh-surface-2 py-1 pl-4 pr-2">
          <Text path={filenamePath} value={filename ?? ''} as="span" placeholder="File name" className="min-w-0 truncate font-kh-mono text-kh-caption text-kh-muted" />
          <CopyButton value={code} label="Copy code" />
        </div>
      )}
      {oneLine && !bar ? (
        <div className="flex items-center pr-2">
          {pre}
          <CopyButton value={code} label="Copy command" />
        </div>
      ) : (
        <>
          {!bar && <CopyButton value={code} label="Copy code" className="absolute right-2 top-2 z-10 bg-kh-surface" />}
          {pre}
        </>
      )}
    </div>
  );
}

/** True when a media value holds something worth a stage (image or alt text). */
export const hasMedia = (m: { src?: string; alt: string } | undefined) => !!m && (!!m.src || !!m.alt);

/**
 * The stage of a docs block: a live demo when `demo` names one, else the media placeholder/image.
 * While editing, the demo id is an editable caption so it can be changed.
 */
export function Stage({
  demoPath, demo, mediaPath, media, ratio = '16 / 8', className,
}: { demoPath: PropPath; demo: string | undefined; mediaPath: PropPath; media: { src?: string; alt: string } | undefined; ratio?: string; className?: string }) {
  const editing = useEditing();
  return (
    <div className={cn('flex flex-col bg-kh-surface-2', className)}>
      {demo ? (
        <div className="flex min-h-44 flex-1 items-center justify-center overflow-x-auto bg-kh-canvas p-6 @3xl:p-10">
          <div className="max-w-full" data-kh-specimen>
            <Demo id={demo} />
          </div>
        </div>
      ) : (
        <Media path={mediaPath} value={media ?? { src: '', alt: '' }} ratio={ratio} className="rounded-none" />
      )}
      {editing && (
        <p className="flex items-center gap-2 border-t border-kh-line px-4 py-2 text-kh-caption text-kh-muted">
          Demo id
          <Text path={demoPath} value={demo ?? ''} as="code" placeholder="e.g. button-variants" className="font-kh-mono text-kh-ink" />
        </p>
      )}
    </div>
  );
}

/** A button that copies `value` and confirms. The label is an editable slot. */
export function CopyAction({
  path, label, value, variant = 'primary', className,
}: { path: PropPath; label: string; value: string; variant?: ButtonVariant; className?: string }) {
  const interactive = useInteractive();
  const [done, setDone] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  if (!interactive) return null; // copying needs JavaScript: no dead button in HTML read without scripts
  return (
    <Button
      variant={variant}
      size="md"
      className={className}
      icon={done ? <Check aria-hidden className="size-4" /> : <Copy aria-hidden className="size-4" />}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setDone(true);
          clearTimeout(timer.current);
          timer.current = setTimeout(() => setDone(false), 1600);
        } catch {
          /* clipboard unavailable: leave the button as is */
        }
      }}
    >
      <Text path={path} value={label} as="span" placeholder="Label" />
      <span role="status" className="sr-only">{done ? 'Copied' : ''}</span>
    </Button>
  );
}

/** Splits text on {variables} and wraps each in a highlight. */
export function Variables({ text, className }: { text: string; className?: string }): ReactNode {
  const parts = text.split(/(\{[A-Za-z0-9_-]+\})/g);
  return (
    <span className={className}>
      {parts.map((p, i) =>
        /^\{[A-Za-z0-9_-]+\}$/.test(p) ? (
          <mark key={i} className="rounded-kh-sm bg-kh-surface-3 px-1 py-0.5 font-kh-mono text-[0.92em] font-medium text-inherit ring-1 ring-inset ring-[color-mix(in_oklab,currentColor_28%,transparent)]">{p}</mark>
        ) : (
          p
        ),
      )}
    </span>
  );
}
