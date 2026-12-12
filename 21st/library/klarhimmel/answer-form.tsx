import type { ReactNode } from 'react';
import { cn } from '../lib/utils';
import { Button } from './button';
import { Field, Textarea } from './input';

export interface AnswerFormProps {
  /** Where the answer is posted. A plain form: it works with no JavaScript, and the server decides what happens next. */
  action?: string;
  method?: 'post' | 'get';
  /** Label of the note. */
  label?: ReactNode;
  /** Keep the label for screen readers only, when the item above already says what to write. */
  labelHidden?: boolean;
  /** One quiet line under the note, e.g. "Approving needs no note." */
  hint?: ReactNode;
  /** Set by the server when it refused the answer (a change asked for with no note): shown under the note, which is marked invalid. */
  error?: ReactNode;
  /** The note as it was sent, so a refused answer keeps what was typed. */
  defaultValue?: string;
  /** Form field names: the note, and the button that was pressed (its value is 'approve' or 'change'). */
  noteName?: string;
  answerName?: string;
  approveLabel?: ReactNode;
  changeLabel?: ReactNode;
  /** Hidden fields sent with the answer: the item's id, a CSRF token. */
  hidden?: Record<string, string>;
  disabled?: boolean;
  className?: string;
}

/**
 * Answer one item (a deliverable, a draft, a quote) with approve or ask for a change, plus a short note. Server-rendered and
 * JavaScript-free: the two buttons submit the same form with `answer=approve` or `answer=change`. Approve never needs the note;
 * the server refuses a change with no note and renders the form again with `error` and the note kept.
 */
export function AnswerForm({
  action,
  method = 'post',
  label = 'What should change?',
  labelHidden,
  hint,
  error,
  defaultValue,
  noteName = 'note',
  answerName = 'answer',
  approveLabel = 'Approve',
  changeLabel = 'Ask for a change',
  hidden,
  disabled,
  className,
}: AnswerFormProps) {
  return (
    <form action={action} method={method} className={cn('flex flex-col gap-3', className)}>
      {hidden && Object.entries(hidden).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      <Field label={label} labelHidden={labelHidden} hint={hint} error={error}>
        {(p) => <Textarea {...p} name={noteName} rows={3} defaultValue={defaultValue} disabled={disabled} maxLength={2000} />}
      </Field>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" name={answerName} value="approve" disabled={disabled}>{approveLabel}</Button>
        <Button type="submit" name={answerName} value="change" variant="secondary" disabled={disabled}>{changeLabel}</Button>
      </div>
    </form>
  );
}
