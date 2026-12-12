import { useId } from 'react';
import { Text, withHeadingLevel } from '../../editing';
import { Button, safeHref } from '../../ui/button';
import { Textarea } from '../../ui/input';
import { Radio, RadioGroup } from '../../ui/radio-group';
import { Opt } from '../_shared/kit';
import { useFormProps } from '../_shared/form-kit';
import { ReportSection, ReportTitle } from '../_shared/report-kit';
import { spec } from './spec';
import type { BlockProps } from '../types';
import type { z } from 'zod';

export { spec };
type Props = z.infer<typeof spec.schema>;
type Item = Props['items'][number];

/**
 * The line a card copies when there is no relay (docs/answer-contract.md): `ANSWER <id> v<version> to <seat> (session <session>): <choice>, <text>`.
 * Written the same way by report-answer.js; a test keeps the two equal.
 */
export function answerLine(d: Pick<Item, 'id' | 'version' | 'seat' | 'session'>, choice: string, text: string): string {
  return `ANSWER ${d.id} v${d.version || '1'} to ${d.seat || '-'} (session ${d.session || '-'}): ${[choice, text].filter(Boolean).join(', ')}`;
}

const DOT = 'size-2.5 shrink-0 rounded-kh-pill border border-kh-line-strong bg-kh-surface data-[state=open]:bg-kh-muted data-[state=defaulted]:bg-kh-surface-2 data-[state=defaulted]:border-kh-ink data-[state=answered]:bg-kh-accent data-[state=answered]:border-kh-accent data-[state=applied]:bg-kh-ink data-[state=applied]:border-kh-ink data-[state=superseded]:bg-transparent data-[state=superseded]:border-dashed';

/** The answer form of one card: the options as radios (the recommended one chosen), a free note, Send. Plain HTML; report-answer.js, inlined by kh-report, makes it send. */
function AnswerForm({ d, i }: { d: Item; i: number }) {
  const form = useFormProps({});
  const group = useId();
  // the recommended option once, then the others (an options list that repeats the default does not draw it twice); without a
  // recommended option nothing is preselected and the options are drawn as they are
  const rec = d.recommended.trim();
  const choices = [...(rec ? [d.recommended] : []), ...d.options.filter((o) => o.trim().toLowerCase() !== rec.toLowerCase())];
  return (
    <form {...form} data-kh-form className="mt-5 flex flex-col gap-4 border-t border-kh-line pt-5 @xl:ml-10">
      <RadioGroup legend="Your answer" name={`${group}-choice`} defaultValue={rec ? d.recommended : undefined}>
        {choices.map((c, j) => (!c.trim() ? null : (
          <Radio key={j} value={c} label={<><Text path={rec && j === 0 ? ['items', i, 'recommended'] : ['items', i, 'options', d.options.indexOf(c)]} value={c} as="span" rich />{rec && j === 0 && <span className="ml-2 rounded-kh-sm bg-kh-accent-soft px-1.5 py-0.5 text-kh-caption font-semibold uppercase tracking-widest text-kh-accent-ink">Recommended</span>}</>} />
        )))}
      </RadioGroup>
      <div>
        <label htmlFor={`${group}-text`} className="mb-1.5 block text-kh-small font-medium">Your own answer, or a note on the option you pick</label>
        <Textarea id={`${group}-text`} name="text" rows={3} />
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Button type="submit" data-kh-send hidden>Send</Button>
        <p data-kh-status hidden role="status" aria-live="polite" className="flex min-w-0 items-center gap-2 text-kh-small text-kh-muted">
          <span data-kh-dot data-state="open" aria-hidden className={DOT} />
          <span data-kh-label className="min-w-0 [overflow-wrap:anywhere]" />
        </p>
      </div>
      <details data-kh-copy className="text-kh-small text-kh-muted">
        <summary className="min-h-6 cursor-pointer rounded-kh-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--kh-focus)">Answer by copying</summary>
        <p className="mt-2">Copy this line and paste it to the agent that asked.</p>
        <code data-kh-line className="mt-1 block rounded-kh-sm bg-kh-surface-2 p-2 font-kh-mono text-kh-caption text-kh-ink [overflow-wrap:anywhere]">{answerLine(d, d.recommended, '')}</code>
      </details>
    </form>
  );
}

function ReportDecisions({ props }: BlockProps<Props>) {
  const id = useId();
  return (
    <ReportSection labelledBy={id}>
      <ReportTitle id={id} title={props.title} lead={props.lead} />
      <ol className="mt-6 flex flex-col gap-4">
        {props.items.map((d, i) => (
          <li
            key={i}
            {...(d.id ? { 'data-kh-decision': '', 'data-id': d.id, 'data-version': d.version || '1', 'data-seat': d.seat, 'data-repo': d.repo, 'data-session': d.session, 'data-default': d.recommended, 'data-asked-at': d.askedAt, ...(d.href ? { 'data-href': safeHref(d.href) } : {}), ...(d.kind ? { 'data-kind': d.kind } : {}) } : {})}
            className="rounded-kh-xl border border-kh-line bg-kh-surface p-5 @xl:p-6 print:break-inside-avoid"
          >
            <div className="flex items-start gap-3">
              <span aria-hidden className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-kh-pill bg-kh-ink text-kh-small font-semibold tabular-nums text-kh-canvas">{i + 1}</span>
              <h3 className="min-w-0 text-kh-heading font-semibold [overflow-wrap:anywhere]">
                <span className="sr-only">{i + 1}. </span>
                <Text path={['items', i, 'question']} value={d.question} as="span" rich />
              </h3>
            </div>
            {!d.id && d.recommended.trim() && (
              <div className="mt-4 rounded-kh-lg border border-kh-accent bg-kh-accent-soft p-4 @xl:ml-10">
                <p className="text-kh-caption font-semibold uppercase tracking-widest text-kh-accent-ink">Recommended</p>
                <Text path={['items', i, 'recommended']} value={d.recommended} as="p" rich className="mt-1 text-kh-body font-medium" />
              </div>
            )}
            {!d.id && d.options.length > 0 && (
              <div className="mt-4 @xl:ml-10">
                <p className="text-kh-caption font-semibold uppercase tracking-widest text-kh-muted">{d.recommended.trim() ? 'Other options' : 'Options'}</p>
                <ul className="mt-1 list-disc space-y-1 pl-5 text-kh-body marker:text-kh-muted">
                  {d.options.map((o, j) => (
                    <li key={j}><Text path={['items', i, 'options', j]} value={o} as="span" rich /></li>
                  ))}
                </ul>
              </div>
            )}
            <Opt path={['items', i, 'why']} value={d.why} rich className="mt-4 text-kh-small text-kh-muted @xl:ml-10" placeholder="Why" />
            {d.href && <p className="mt-3 text-kh-small @xl:ml-10"><a href={safeHref(d.href)} className="font-medium text-kh-ink underline underline-offset-4 [overflow-wrap:anywhere]">Open what this decides on</a></p>}
            {d.reply && !d.id && <p className="mt-3 text-kh-caption text-kh-muted @xl:ml-10">Reply with <code className="rounded-kh-sm bg-kh-surface-2 px-1.5 py-0.5 font-kh-mono"><Text path={['items', i, 'reply']} value={d.reply} as="span" /></code></p>}
            {d.id && <AnswerForm d={d} i={i} />}
          </li>
        ))}
      </ol>
      <Opt path={['replyHint']} value={props.replyHint} className="mt-5 text-kh-small text-kh-muted" placeholder="How to answer" />
    </ReportSection>
  );
}

export default withHeadingLevel(ReportDecisions);
