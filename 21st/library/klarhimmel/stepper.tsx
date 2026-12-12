import { Check } from 'lucide-react';
import { cn } from '../lib/utils';

export interface StepperStep {
  label: string;
  description?: string;
}

export interface StepperProps {
  steps: StepperStep[];
  /** The step the person is on, counting from 0. Steps before it are complete; steps after it are upcoming. */
  current: number;
  /** Names the list. Required: "Booking progress". */
  'aria-label': string;
  /** What assistive tech hears beside each step, so state is never colour alone. Pass them translated. */
  labels?: { complete: string; current: string; upcoming: string };
  /** With this, a completed step is a button that goes back to it. */
  onStepSelect?: (index: number) => void;
  className?: string;
}

/**
 * Where someone is in a flow of known length: numbered steps, the current one marked with aria-current="step", and each step's
 * state said in words for assistive tech and shown by an icon or number. Horizontal in a wide container, a list down the side in a
 * narrow one. It shows progress; moving on is up to the buttons around it.
 */
export function Stepper({ steps, current, labels = { complete: 'Completed', current: 'Current step', upcoming: 'Upcoming' }, onStepSelect, className, ...aria }: StepperProps) {
  return (
    <div className={cn('@container', className)}>
    <ol className="flex flex-col gap-4 @md:flex-row @md:gap-0" {...aria}>
      {steps.map((s, i) => {
        const state = i < current ? 'complete' : i === current ? 'current' : 'upcoming';
        const body = (
          <>
            <span
              aria-hidden
              className={cn(
                'inline-flex size-8 shrink-0 items-center justify-center rounded-kh-pill border text-kh-small font-semibold tabular-nums',
                state === 'complete' && 'border-kh-ink bg-kh-ink text-kh-on-ink',
                state === 'current' && 'border-kh-ink bg-kh-surface text-kh-ink ring-2 ring-kh-ink ring-offset-2 ring-offset-kh-canvas',
                state === 'upcoming' && 'border-kh-line-strong bg-kh-surface text-kh-muted',
              )}
            >
              {state === 'complete' ? <Check className="size-4" /> : i + 1}
            </span>
            <span className="flex min-w-0 flex-col text-left">
              <span className={cn('text-kh-small font-medium', state === 'upcoming' ? 'text-kh-muted' : 'text-kh-ink')}>
                {s.label}
                <span className="sr-only">, {labels[state]}</span>
              </span>
              {s.description && <span className="text-kh-caption text-kh-muted">{s.description}</span>}
            </span>
          </>
        );
        return (
          <li key={i} aria-current={state === 'current' ? 'step' : undefined} className={cn('relative flex min-w-0 items-start', i < steps.length - 1 ? '@md:flex-1' : '@md:flex-none')}>
            {onStepSelect && state === 'complete' ? (
              <button type="button" onClick={() => onStepSelect(i)} className="flex items-start gap-3 rounded-kh text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--kh-focus)">
                {body}
              </button>
            ) : (
              <div className="flex items-start gap-3">{body}</div>
            )}
            {i < steps.length - 1 && (
              <>
                <span aria-hidden className={cn('absolute -bottom-4 left-4 top-9 w-px @md:hidden', i < current ? 'bg-kh-ink' : 'bg-kh-line-strong')} />
                <span aria-hidden className={cn('mx-3 mt-4 hidden h-px min-w-6 flex-1 @md:block', i < current ? 'bg-kh-ink' : 'bg-kh-line-strong')} />
              </>
            )}
          </li>
        );
      })}
    </ol>
    </div>
  );
}
