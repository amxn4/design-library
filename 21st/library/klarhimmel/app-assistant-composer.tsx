import { useEffect, useRef, useState, type KeyboardEvent, type Ref } from 'react';
import { Paperclip } from 'lucide-react';
import { Text, withHeadingLevel } from '../../editing';
import { ChatComposer, ComposerChip } from '../../ui/chat-composer';
import { Container, Section, useEditing, useNamed } from '../_shared/kit';
import { spec } from './spec';
import type { BlockProps } from '../types';
import type { z } from 'zod';

export { spec };
type Props = z.infer<typeof spec.schema>;

export interface ComposerHandlers {
  /** With `onChange`, the textarea is controlled by the host. Without, it starts from `props.value`. */
  value?: string;
  onChange?: (value: string) => void;
  onSend?: () => void;
  onStop?: () => void;
  onAttach?: () => void;
  onRemove?: (index: number) => void;
  /** The textarea, so a host can move focus back to it (after Start over, a suggestion). */
  inputRef?: Ref<HTMLTextAreaElement>;
}

const WRAP = '[overflow-wrap:anywhere]';

/** Enter sends, Shift+Enter keeps the new line, and a keystroke inside an IME composition is left alone. */
export function sendOnEnter(e: KeyboardEvent, send: () => void) {
  if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing) return;
  e.preventDefault();
  send();
}

export function Composer({ props, value, onChange, onSend, onStop, onAttach, onRemove, inputRef, showUnwired }: { props: Props } & ComposerHandlers & {
  /** The block's own preview (the directory): draw the + even with nothing wired, so the design shows whole. A host leaves it off. */
  showUnwired?: boolean;
}) {
  const editing = useEditing();
  const { state } = props;
  const draft = state === 'ready' ? '' : props.value;
  const [own, setOwn] = useState(draft);
  useEffect(() => setOwn(draft), [draft]);
  const text = onChange ? (value ?? draft) : own;
  const over = state === 'over-limit';
  const off = state === 'disabled';
  const ta = useRef<HTMLTextAreaElement | null>(null);
  const setRef = (el: HTMLTextAreaElement | null) => {
    ta.current = el;
    if (typeof inputRef === 'function') inputRef(el);
    else if (inputRef) inputRef.current = el;
  };
  const named = useNamed(props.label); // the label names the box: an emptied one means no box
  if (!named) return null;
  // The look is ChatComposer's, the one chat input every app uses (docs/agent-chat.md); this block keeps its five states as props.
  // Over the limit: the box is held to the length it was written for, so the count and the red edge come from the composer itself.
  const limit = over ? Math.max(1, text.length - 1) : undefined;
  const note = over ? props.overLimit : off ? props.notice : undefined;
  return (
    <div className="min-w-0">
      <ChatComposer
        label={props.label}
        placeholder={props.placeholder}
        value={text}
        onChange={onChange ?? setOwn}
        onSend={() => {
          onSend?.();
          ta.current?.focus();
        }}
        busy={state === 'sending'}
        onStop={onStop ?? (showUnwired ? () => {} : undefined)}
        disabled={off}
        maxLength={limit}
        inputRef={setRef}
        attach={props.attach && (onAttach || showUnwired) ? { onFiles: () => onAttach?.() } : undefined}
        labels={{ ...(props.send && { send: props.send }), ...(props.stop && { stop: props.stop }), ...(props.attach && { attach: props.attach }), count: () => props.counter ?? '' }}
        chips={props.attachments.length > 0 ? props.attachments.map((a, i) => (
          <ComposerChip key={i} icon={<Paperclip />} title={`${a.name}, ${a.size}`} removeLabel={`${props.removeLabel} ${a.name}`}
            onRemove={off ? undefined : () => { onRemove?.(i); ta.current?.focus(); }}>
            {a.name} · {a.size}
          </ComposerChip>
        )) : undefined}
        note={note && <span className={WRAP}>{note}</span>}
      />
      {editing && (
        // The editor's handles for every string the composer draws as plain text.
        <dl className="mt-3 grid gap-1 rounded-kh bg-kh-surface-2 p-3 text-kh-caption [&_dt]:text-kh-muted">
          {(['label', 'placeholder', 'value', 'attach', 'send', 'stop', 'removeLabel', 'counter', 'overLimit', 'notice'] as const).map((k) => (
            <div key={k} className="grid gap-0.5"><dt>{k}</dt><Text path={[k]} value={props[k]} as="dd" className="whitespace-pre-line" /></div>
          ))}
          {props.attachments.map((a, i) => (
            <div key={i} className="grid gap-0.5"><dt>attachment {i + 1}</dt>
              <dd><Text path={['attachments', i, 'name']} value={a.name} as="span" /> <Text path={['attachments', i, 'size']} value={a.size} as="span" /></dd></div>
          ))}
        </dl>
      )}
    </div>
  );
}

function AppAssistantComposer({ props }: BlockProps<Props>) {
  return (
    <Section>
      <Container width="narrow">
        <Composer props={props} showUnwired />
      </Container>
    </Section>
  );
}

export default withHeadingLevel(AppAssistantComposer);
