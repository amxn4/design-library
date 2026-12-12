import { useEffect, useId, useRef, type ReactNode } from 'react';
import { AlertTriangle, Link2 } from 'lucide-react';
import { ChatLoader, ChatStart } from '../../ui/agent-chat';
import { Text, withHeadingLevel } from '../../editing';
import { cn } from '../../lib/utils';
import { Button, safeHref } from '../../ui/button';
import { Container, Gate, Named, Section, useEditing } from '../_shared/kit';
import { spec } from './spec';
import type { BlockProps } from '../types';
import type { z } from 'zod';

export { spec };
type Props = z.infer<typeof spec.schema>;

/** A control that has nothing wired to it stays in the tab order but says it does nothing. */
/** Long unbroken text (a URL, a path) wraps instead of widening the turn. */
const WRAP = '[overflow-wrap:anywhere]';

export interface ThreadActions {
  onRetry?: () => void;
  onSuggest?: (text: string) => void;
}

/**
 * The thread. Only turns live in the `role=log` region, so a screen reader hears each new turn once. The error alert, the
 * `children` (tool calls, approvals: each has its own status) and `tail` (a second log, for turns that follow them) sit
 * outside it. With `height: 'fixed'` the log scrolls inside the thread, is keyboard-focusable, and follows the latest turn.
 */
export function Thread({ props, children, tail, onRetry, onSuggest }: { props: Props; children?: ReactNode; tail?: ReactNode } & ThreadActions) {
  const id = useId();
  const editing = useEditing();
  const is = (state: Props['state']) => props.state === state || editing;
  const fixed = props.height === 'fixed';
  const showEmpty = is('empty') || (props.turns.length === 0 && props.state === 'idle');
  const showTurns = props.state !== 'empty' || editing;
  const names = { user: props.userName, assistant: props.assistantName };
  const log = useRef<HTMLDivElement>(null);
  const last = props.turns.length + (props.state === 'streaming' ? 1 : 0);
  useEffect(() => {
    if (fixed && log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [fixed, last]);
  return (
    <div className="flex min-w-0 flex-col gap-5 rounded-kh-xl border border-kh-line bg-kh-surface p-5 shadow-kh-1 @xl:p-6">
      <Named as="h2" id={`${id}-l`} className="sr-only">
        <Text path={['label']} value={props.label} as="span" />
      </Named>
      {showEmpty && (
        // The kit's empty chat (ChatStart): a centred greeting, the hint where the composer goes, the suggestions as quiet rows.
        <ChatStart
          className="py-8"
          greeting={<Text path={['empty', 'title']} value={props.empty.title} as="span" />}
          suggestions={props.empty.suggestions.filter((x) => x || editing).map((x) => ({ label: x, onSelect: () => onSuggest?.(x) }))}
        >
          <Text path={['empty', 'hint']} value={props.empty.hint} as="p" className="mx-auto max-w-kh-narrow text-center text-kh-small text-kh-muted" />
          {editing && props.empty.suggestions.map((x, i) => (
            <Text key={i} path={['empty', 'suggestions', i]} value={x} as="p" className="mt-2 text-kh-caption text-kh-muted" />
          ))}
        </ChatStart>
      )}
      {showTurns && (
        <div
          ref={log}
          role="log"
          aria-labelledby={`${id}-l`}
          aria-live="polite"
          aria-relevant="additions"
          aria-busy={props.state === 'streaming'}
          tabIndex={fixed ? 0 : undefined}
          className={cn('flex min-w-0 flex-col gap-5 empty:hidden', fixed && 'max-h-[28rem] overflow-y-auto pr-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--kh-focus)')}
        >
          {props.turns.map((m, i) => (
            <Turn key={i} role={m.role} name={names[m.role]} namePath={m.role === 'user' ? ['userName'] : ['assistantName']}>
              <Text path={['turns', i, 'text']} value={m.text} as="p" className={cn('whitespace-pre-line', WRAP)} />
              {m.code !== undefined && m.code !== '' && (
                <>
                  {editing && <Text path={['codeLabel']} value={props.codeLabel} as="p" className="mt-2 text-kh-caption text-kh-muted" />}
                  <CodeBlock label={props.codeLabel}>
                    <Text path={['turns', i, 'code']} value={m.code} as="code" />
                  </CodeBlock>
                </>
              )}
              {m.sources && m.sources.length > 0 && (
                <ul aria-label={props.sourcesLabel || 'Sources'} className="mt-3 flex flex-wrap gap-2">
                  {m.sources.map((src, j) => (
                    <Gate key={j} label={src.label}>
                    <li>
                      <a href={safeHref(src.href)} className="inline-flex min-h-8 items-center gap-1.5 rounded-kh-pill border border-kh-line px-3 text-kh-caption text-kh-muted transition-colors hover:text-kh-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--kh-focus)">
                        <Link2 aria-hidden strokeWidth={1.75} className="size-3.5" />
                        <Text path={['turns', i, 'sources', j, 'label']} value={src.label} as="span" />
                      </a>
                    </li>
                    </Gate>
                  ))}
                </ul>
              )}
              {(m.note || (editing && m.note !== undefined)) && <Text path={['turns', i, 'note']} value={m.note ?? ''} as="p" className={cn('mt-2 text-kh-caption text-kh-muted', WRAP)} />}
            </Turn>
          ))}
          {is('streaming') && (
            <Turn role="assistant" name={props.assistantName} namePath={['assistantName']}>
              <ChatLoader label={props.typing} live={false} />
              {editing && <Text path={['typing']} value={props.typing} as="p" className="text-kh-caption text-kh-muted" />}
            </Turn>
          )}
        </div>
      )}
      {children}
      {tail !== undefined && (
        <div role="log" aria-labelledby={`${id}-l`} aria-live="polite" aria-relevant="additions" className="flex min-w-0 flex-col gap-5 empty:sr-only">
          {tail}
        </div>
      )}
      {is('error') && (
        <div role="alert" className="flex items-start gap-3 rounded-kh-lg border border-kh-danger bg-kh-canvas p-4">
          <AlertTriangle aria-hidden className="mt-0.5 size-5 shrink-0 text-kh-danger" />
          <div className="min-w-0 flex-1">
            <Text path={['error', 'title']} value={props.error.title} as="p" className="text-kh-body font-semibold" />
            <Text path={['error', 'message']} value={props.error.message} as="p" className={cn('mt-1 text-kh-small text-kh-muted', WRAP)} />
            <Button variant="secondary" size="sm" className={cn('mt-3', !onRetry && 'opacity-60')} {...(onRetry ? { onClick: onRetry } : { 'aria-disabled': true })}>
              <Text path={['error', 'retry']} value={props.error.retry} as="span" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

/** Code in a turn: a labelled, keyboard-focusable scroll region so long lines can be reached without a mouse. */
export function CodeBlock({ label, children }: { label: string; children: ReactNode }) {
  return (
    <pre
      tabIndex={0}
      role="region"
      aria-label={label}
      className="mt-2 max-h-64 overflow-auto rounded-kh bg-kh-surface-2 px-3 py-2.5 font-kh-mono text-kh-caption leading-relaxed text-kh-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--kh-focus)"
    >
      {children}
    </pre>
  );
}

/**
 * One turn, drawn as the agent chat kit draws it (docs/agent-chat.md): the person's words in a bubble on the right, the reply as
 * plain text, no avatar and no visible name. The speaker's name stays the turn's accessible name, so a screen reader hears who talks;
 * the editor shows it so it can be changed.
 */
export function Turn({ role, name, namePath, children }: { role: 'user' | 'assistant'; name: string; namePath: (string | number)[]; children: ReactNode }) {
  const id = useId();
  const editing = useEditing();
  const user = role === 'user';
  return (
    <article aria-labelledby={id} className={cn('flex min-w-0 flex-col gap-1', user && 'items-end')}>
      <span id={id} className={editing ? 'text-kh-caption font-medium text-kh-muted' : 'sr-only'}>
        <Text path={namePath} value={name} as="span" />
      </span>
      <div className={cn('min-w-0 text-kh-body text-kh-ink', user ? 'max-w-[min(80%,36rem)] rounded-[1.5rem] bg-(--kh-bubble) px-5 py-3 leading-6' : 'max-w-full leading-7')}>{children}</div>
    </article>
  );
}

function AppAssistantThread({ props }: BlockProps<Props>) {
  return (
    <Section>
      <Container width="narrow">
        <Thread props={props} />
      </Container>
    </Section>
  );
}

export default withHeadingLevel(AppAssistantThread);
