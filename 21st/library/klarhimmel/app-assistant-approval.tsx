import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Check, CircleAlert, ShieldQuestion, X } from 'lucide-react';
import { Text, withHeadingLevel } from '../../editing';
import { cn } from '../../lib/utils';
import { Button } from '../../ui/button';
import { Container, Opt, Section, useEditing } from '../_shared/kit';
import { InvalidNotice } from '../_shared/invalid-kit';
import { spec } from './spec';
import type { BlockProps } from '../types';
import type { z } from 'zod';

export { spec };
export { ProposalProject, ProposalChanges, ProposalDiff, diffLines, nestByParent, type ProposedTask } from './previews';
type Props = z.infer<typeof spec.schema>;

const RISK_TONE = { none: '', low: 'border-kh-line text-kh-muted', medium: 'border-kh-line-strong text-kh-ink', high: 'border-kh-danger text-kh-ink' } as const;
/** Long unbroken text (a URL, a path) wraps instead of being clipped: this is the text a person is consenting to. */
const WRAP = '[overflow-wrap:anywhere]';

/** What a host adds around the content: the proposal itself, and where the written thing is once accepted. */
export interface ApprovalHost {
  onApprove?: () => void;
  onDeny?: () => void;
  /** What would be written, under the description: ProposalProject, ProposalChanges or ProposalDiff (./previews). */
  preview?: ReactNode;
  /** Shown on the approved line as a link: the thing that now exists ("Open the project"). */
  done?: { label: string; href: string };
  /** The words of the card shown when the request itself is invalid, in the page's language (its own props cannot be trusted then). */
  invalidLabels?: { title?: string; approve?: string; deny?: string };
}

/**
 * The approval card. The buttons resolve it in place (`onApprove` / `onDeny` let a host act too); a changed `state` prop wins.
 * When a person decides, the buttons disappear and focus moves to the outcome line, which is the card's one status region.
 */
export function Approval(p: { props: Props } & ApprovalHost) {
  // A strict block: invalid content is never replaced by default text, and nothing can be approved.
  if (!spec.schema.safeParse(p.props).success) return <InvalidApproval labels={p.invalidLabels} />;
  return <ApprovalCard {...p} />;
}

/** What shows when the request's own text is invalid: said in words, Approve and Deny disabled. */
export function InvalidApproval({ labels }: { labels?: ApprovalHost['invalidLabels'] } = {}) {
  return (
    <InvalidNotice title={labels?.title || 'This request could not be shown'} wrap={false}>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button variant="primary" disabled icon={<Check aria-hidden className="size-4" />}>{labels?.approve || 'Approve'}</Button>
        <Button variant="secondary" disabled icon={<X aria-hidden className="size-4" />}>{labels?.deny || 'Deny'}</Button>
      </div>
    </InvalidNotice>
  );
}

function ApprovalCard({ props, onApprove, onDeny, preview, done }: { props: Props } & ApprovalHost) {
  const id = useId();
  const editing = useEditing();
  const [state, setState] = useState(props.state);
  useEffect(() => {
    setState(props.state);
    setByPerson(false);
  }, [props.state]);
  const status = useRef<HTMLParagraphElement>(null);
  const decided = useRef(false);
  const [byPerson, setByPerson] = useState(false);
  useEffect(() => {
    if (decided.current && state !== 'pending') {
      status.current?.focus();
      decided.current = false;
    }
  }, [state]);
  const decide = (next: 'approved' | 'denied', cb?: () => void) => {
    decided.current = true;
    setByPerson(true);
    setState(next);
    cb?.();
  };
  const pending = state === 'pending';
  const approved = state === 'approved';
  return (
    <section aria-labelledby={`${id}-t`} data-state={state} className="min-w-0 rounded-kh-lg border border-kh-line-strong bg-kh-canvas p-4 shadow-kh-1 @xl:p-5">
      <div className="flex flex-wrap items-start gap-x-3 gap-y-2">
        <ShieldQuestion aria-hidden className="mt-0.5 size-5 shrink-0 text-kh-accent-ink" />
        <h3 id={`${id}-t`} className={cn('min-w-0 flex-1 basis-56 text-kh-body font-semibold', WRAP)}>
          <Text path={['title']} value={props.title} as="span" />
        </h3>
        {props.risk !== 'none' && (
        <span className={cn('inline-flex items-center gap-1 rounded-kh-pill border px-2.5 py-0.5 text-kh-caption font-medium', RISK_TONE[props.risk])}>
          {props.risk === 'high' && <CircleAlert aria-hidden className="size-3.5 text-kh-danger" />}
          <Text path={['labels', props.risk as 'low']} value={props.labels[props.risk as 'low']} as="span" />
        </span>
        )}
      </div>
      <Text path={['description']} value={props.description} as="p" className={cn('mt-2 text-kh-small text-kh-muted', WRAP)} />
      {preview}
      {/* The action's name only when nothing else says what changes: under a preview it read as debug text (Felix 19:21, /ws). */}
      {(!preview || editing) && (
        <p className="mt-3 text-kh-caption text-kh-muted">
          <Text path={['action']} value={props.action} as="code" className={cn('rounded-kh bg-kh-surface-2 px-1.5 py-0.5 font-kh-mono text-kh-ink', WRAP)} />
        </p>
      )}
      <dl className="mt-4 grid gap-x-4 gap-y-2 rounded-kh border border-kh-line bg-kh-surface p-3 text-kh-small @md:grid-cols-[minmax(0,max-content)_minmax(0,1fr)]">
        {props.scope.map((s, i) => (
          <div key={i} className="contents">
            <dt className={cn('min-w-0 font-medium text-kh-muted', WRAP)}>
              <Text path={['scope', i, 'label']} value={s.label} as="span" />
            </dt>
            <dd className={cn('m-0 min-w-0', WRAP)}>
              <Text path={['scope', i, 'value']} value={s.value} as="span" />
            </dd>
          </div>
        ))}
      </dl>
      {(pending || editing) && (
        <div className="mt-4 flex flex-wrap gap-2">
          <Button variant="primary" icon={<Check aria-hidden className="size-4" />} aria-label={`${props.approve}: ${props.action}`} onClick={() => decide('approved', onApprove)}>
            <Text path={['approve']} value={props.approve} as="span" />
          </Button>
          <Button variant="secondary" icon={<X aria-hidden className="size-4" />} aria-label={`${props.deny}: ${props.action}`} onClick={() => decide('denied', onDeny)}>
            <Text path={['deny']} value={props.deny} as="span" />
          </Button>
        </div>
      )}
      <p
        ref={status}
        role="status"
        // The person who decided hears the outcome once, from focus landing here; a decision that arrives from outside is announced by this region.
        aria-live={byPerson ? 'off' : undefined}
        tabIndex={-1}
        className={cn('flex flex-wrap items-center gap-x-2 gap-y-1 rounded-kh text-kh-small outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--kh-focus)', (!pending || editing) && 'mt-4')}
      >
        {(!pending || editing) && (
          <>
            {approved ? <Check aria-hidden className="size-4 text-kh-accent-ink" /> : <X aria-hidden className="size-4 text-kh-muted" />}
            <span className="font-medium">
              <Text path={['labels', approved ? 'approved' : 'denied']} value={props.labels[approved ? 'approved' : 'denied']} as="span" />
            </span>
            <Opt path={['resolvedNote']} value={props.resolvedNote} as="span" className={cn('text-kh-muted', WRAP)} placeholder="Note" />
            {approved && done && <a href={done.href} className="font-medium text-kh-ink underline decoration-kh-line-strong underline-offset-4 hover:decoration-current">{done.label}</a>}
          </>
        )}
      </p>
      {editing && (
        <p className="mt-2 flex flex-wrap gap-x-4 text-kh-caption text-kh-muted">
          {(['low', 'medium', 'high'] as const).filter((k) => k !== props.risk).map((k) => (
            <Text key={k} path={['labels', k]} value={props.labels[k]} as="span" />
          ))}
          <Text path={['labels', approved ? 'denied' : 'approved']} value={props.labels[approved ? 'denied' : 'approved']} as="span" />
        </p>
      )}
    </section>
  );
}

function AppAssistantApproval({ props }: BlockProps<Props>) {
  return (
    <Section>
      <Container width="narrow">
        <Approval props={props} />
      </Container>
    </Section>
  );
}

export default withHeadingLevel(AppAssistantApproval);
