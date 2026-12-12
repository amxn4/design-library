import { useId, useRef, useState, type ReactNode } from 'react';
import { Paperclip } from 'lucide-react';
import { cn } from '../lib/utils';
import { Button } from './button';

export interface FileFieldProps {
  label: ReactNode;
  hint?: ReactNode;
  /** Replaces the hint and is announced as the description. */
  error?: ReactNode;
  accept?: string;
  multiple?: boolean;
  disabled?: boolean;
  /** Form field name; the native input stays in the DOM (hidden), so a surrounding <form> submits the files. */
  name?: string;
  onFiles?: (files: File[]) => void;
  /** Pass these translated; the English defaults are only a fallback. */
  buttonLabel?: ReactNode;
  emptyLabel?: ReactNode;
  className?: string;
}

/** A styled replacement for <input type="file">: label, button, the chosen file names (announced), a hint or an error. */
export function FileField({ label, hint, error, accept, multiple, disabled, name, onFiles, buttonLabel = 'Choose file', emptyLabel = 'No file chosen', className }: FileFieldProps) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [names, setNames] = useState<string[]>([]);
  const desc = error || hint ? `${id}-d` : undefined;
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label id={`${id}-l`} htmlFor={id} className="text-kh-small font-medium text-kh-ink">{label}</label>
      <div className="flex flex-wrap items-center gap-3">
        <Button id={id} variant="secondary" icon={<Paperclip aria-hidden className="size-4" />} disabled={disabled} aria-labelledby={`${id}-l ${id}-b`} aria-describedby={desc} onClick={() => input.current?.click()}>
          <span id={`${id}-b`}>{buttonLabel}</span>
        </Button>
        <span aria-live="polite" className="min-w-0 break-words text-kh-small text-kh-muted" data-testid="file-names">{names.length ? names.join(', ') : emptyLabel}</span>
      </div>
      <input
        ref={input}
        type="file"
        hidden
        name={name}
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        onChange={(e) => {
          const files = Array.from(e.currentTarget.files ?? []);
          setNames(files.map((f) => f.name));
          onFiles?.(files);
        }}
      />
      {(error || hint) && <p id={desc} className={cn('text-kh-small', error ? 'text-kh-danger' : 'text-kh-muted')}>{error || hint}</p>}
    </div>
  );
}
