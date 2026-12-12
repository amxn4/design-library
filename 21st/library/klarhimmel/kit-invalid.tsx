// The invalid state of a strict block (BlockSpec.strict): said in words, never a silent substitute of default text.
import type { ReactNode } from 'react';
import { CircleAlert } from 'lucide-react';
import { Container, Section } from './kit';

/** A strict block's component checks `spec.schema.safeParse(props)` and renders this when it fails. The words are fixed English: the props are what failed. */
export function InvalidNotice({ title, children, wrap = true }: { title: string; children?: ReactNode; wrap?: boolean }) {
  const body = (
    <div role="alert" className="flex min-w-0 items-start gap-3 rounded-kh-lg border border-kh-danger bg-kh-canvas p-4">
      <CircleAlert aria-hidden className="mt-0.5 size-5 shrink-0 text-kh-danger" />
      <div className="min-w-0 flex-1">
        <p className="text-kh-body font-semibold">{title}</p>
        <p className="mt-1 text-kh-small text-kh-muted">Its content is invalid, so nothing is shown in its place and nothing can be confirmed.</p>
        {children}
      </div>
    </div>
  );
  if (!wrap) return body;
  return (
    <Section>
      <Container width="narrow">{body}</Container>
    </Section>
  );
}
