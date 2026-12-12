// The accordion row the FAQ blocks share: a native <details> (works without JavaScript); in an editor every answer is open and the
// question is plain text, so Space and Enter type instead of toggling. Layout only: copy goes through Text.
import { ChevronDown, Plus } from 'lucide-react';
import { Text, type PropPath } from '../../editing';
import { cn } from '../../lib/utils';
import { FOCUS } from './d-chrome-kit';
import { useEditing } from './kit';

/** `name`: the block's one name for its rows (useId), so opening one answer closes the others (Felix 10-24 20:3x: "one open at a time"). */
export function Accordion({ base, question, answer, icon = 'plus', name, className, summaryClassName }: {
  base: PropPath; question: string; answer: string; icon?: 'plus' | 'chevron'; name?: string; className?: string; summaryClassName?: string;
}) {
  const editing = useEditing();
  const q = <Text path={[...base, 'question']} value={question} as="span" className="text-kh-heading font-medium" />;
  const a = <Text path={[...base, 'answer']} value={answer} as="p" multiline className="pb-5 pr-10 text-kh-body text-kh-muted" />;
  if (editing) return (
    <div className={cn('py-4', className)}>
      <div className="pb-2">{q}</div>
      {a}
    </div>
  );
  const Icon = icon === 'plus' ? Plus : ChevronDown;
  return (
    <details name={name} className={cn('group', className)}>
      <summary className={cn('flex min-h-14 cursor-pointer list-none items-center justify-between gap-6 py-4 text-left [&::-webkit-details-marker]:hidden', FOCUS, summaryClassName)}>
        {q}
        <Icon aria-hidden className={cn('size-5 shrink-0 text-kh-muted transition-transform duration-(--kh-dur)', icon === 'plus' ? 'group-open:rotate-45' : 'group-open:rotate-180')} />
      </summary>
      {a}
    </details>
  );
}
