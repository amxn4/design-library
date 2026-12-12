import { useEffect, useId, useState, type ReactNode } from 'react';
import { Check, ChevronRight, CircleAlert, Clock, LoaderCircle, Wrench } from 'lucide-react';
import { Text, withHeadingLevel } from '../../editing';
import { cn } from '../../lib/utils';
import { Container, Opt, Section, useEditing } from '../_shared/kit';
import { spec } from './spec';
import type { BlockProps } from '../types';
import type { z } from 'zod';

export { spec };
type Props = z.infer<typeof spec.schema>;

const ICON = { pending: Clock, running: LoaderCircle, succeeded: Check, failed: CircleAlert } as const;
const TONE = { pending: 'text-kh-muted', running: 'text-kh-accent-ink', succeeded: 'text-kh-ink', failed: 'text-kh-ink' } as const;

/** The call card. The disclosure starts from `props.open`, follows it when the prop changes, and the person can toggle it. */
export function ToolCall({ props }: { props: Props }) {
  const id = useId();
  const editing = useEditing();
  const [open, setOpen] = useState(props.open);
  useEffect(() => setOpen(props.open), [props.open]);
  const Icon = ICON[props.state];
  const failed = props.state === 'failed';
  const shown = open || editing;
  const done = props.state === 'succeeded' || failed;
  return (
    <div data-state={props.state} className={cn('min-w-0 overflow-hidden rounded-kh-lg border bg-kh-surface-2 text-kh-small', failed ? 'border-kh-danger' : 'border-kh-line')}>
      <button
        type="button"
        aria-expanded={shown}
        aria-controls={`${id}-p`}
        onClick={() => setOpen((o) => !o)}
        className="flex w-full min-w-0 flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2.5 text-left hover:bg-kh-surface-3 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--kh-focus)"
      >
        <ChevronRight aria-hidden className={cn('size-4 shrink-0 text-kh-muted transition-transform', shown && 'rotate-90')} />
        <Wrench aria-hidden className="size-4 shrink-0 text-kh-muted" />
        <Text path={['name']} value={props.name} as="span" className="min-w-0 font-kh-mono text-kh-caption font-medium [overflow-wrap:anywhere]" />
        <Text path={['summary']} value={props.summary} as="span" className="min-w-0 flex-1 basis-48 text-kh-muted" />
        <span className={cn('ml-auto inline-flex items-center gap-1.5 text-kh-caption font-medium', TONE[props.state])}>
          <Icon aria-hidden className={cn('size-3.5', failed && 'text-kh-danger', props.state === 'running' && 'motion-safe:animate-spin')} />
          <Text path={['labels', props.state]} value={props.labels[props.state]} as="span" />
          {(done || editing) && <Opt path={['duration']} value={props.duration} as="span" className="font-normal text-kh-muted" placeholder="Duration" />}
        </span>
      </button>
      <div id={`${id}-p`} hidden={!shown} className="flex flex-col gap-3 border-t border-kh-line bg-kh-surface p-3">
        <Code label={props.labels.args} labelPath={['labels', 'args']}>
          {props.args || editing ? <Text path={['args']} value={props.args} as="code" className="whitespace-pre-wrap [overflow-wrap:anywhere]" /> : <span className="text-kh-muted">{props.labels.empty}</span>}
        </Code>
        {(props.state === 'succeeded' || editing) && (
          <Code label={props.labels.result} labelPath={['labels', 'result']}>
            {props.result || editing ? <Text path={['result']} value={props.result} as="code" className="whitespace-pre-wrap [overflow-wrap:anywhere]" /> : <span className="text-kh-muted">{props.labels.empty}</span>}
          </Code>
        )}
        {(failed || editing) && (
          <Code label={props.labels.error} labelPath={['labels', 'error']} danger>
            <Text path={['error']} value={props.error} as="code" className="whitespace-pre-wrap [overflow-wrap:anywhere]" />
          </Code>
        )}
        {editing && (
          <ul className="flex flex-wrap gap-x-4 gap-y-1 text-kh-caption text-kh-muted">
            {(['pending', 'running', 'succeeded', 'failed'] as const).filter((k) => k !== props.state).map((k) => (
              <li key={k}>
                <Text path={['labels', k]} value={props.labels[k]} as="span" />
              </li>
            ))}
            <li>
              <Text path={['labels', 'empty']} value={props.labels.empty} as="span" />
            </li>
          </ul>
        )}
      </div>
    </div>
  );
}

/** A labelled block of code text. Tall content scrolls inside it; it is focusable so a keyboard can scroll it. */
function Code({ label, labelPath, danger, children }: { label: string; labelPath: (string | number)[]; danger?: boolean; children: ReactNode }) {
  const id = useId();
  return (
    <div className="min-w-0">
      <p id={id} className="mb-1 flex items-center gap-1.5 text-kh-caption font-medium text-kh-muted">
        {danger && <CircleAlert aria-hidden className="size-3.5 text-kh-danger" />}
        <Text path={labelPath} value={label} as="span" />
      </p>
      <pre
        tabIndex={0}
        role="region"
        aria-labelledby={id}
        className={cn(
          'max-h-64 overflow-auto rounded-kh bg-kh-surface-2 px-3 py-2.5 font-kh-mono text-kh-caption leading-relaxed text-kh-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--kh-focus)',
          danger && 'border border-kh-danger',
        )}
      >
        {children}
      </pre>
    </div>
  );
}

function AppAssistantToolCall({ props }: BlockProps<Props>) {
  return (
    <Section>
      <Container width="narrow">
        <ToolCall props={props} />
      </Container>
    </Section>
  );
}

export default withHeadingLevel(AppAssistantToolCall);
