// Pieces the report blocks share: one reading column, the same rhythm, an optional section title. A report is a document: a
// readable measure, calm spacing, and nothing that breaks when it is printed.
import type { ReactNode } from 'react';
import { cn } from '../../lib/utils';
import { Container, Opt, Section } from './kit';

/** A report section: one reading column for every block (so the page keeps one left edge) and a lighter vertical rhythm than a marketing page. */
export function ReportSection({ labelledBy, className, children }: { labelledBy?: string; className?: string; children: ReactNode }) {
  return (
    <Section labelledBy={labelledBy} className={cn('py-8 @3xl:py-10 print:py-4', className)}>
      <Container className="max-w-[54rem]">{children}</Container>
    </Section>
  );
}

/** The optional h2 of a report section (and its lead-in). Not drawn when both are empty. */
export function ReportTitle({ id, title, lead }: { id: string; title?: string; lead?: string }) {
  return (
    <>
      <div id={id}>
        <Opt path={['title']} value={title} as="h2" className="text-kh-heading font-semibold tracking-tight" placeholder="Section title" />
      </div>
      <Opt path={['lead']} value={lead} className="mt-2 max-w-kh-prose text-kh-body text-kh-muted" placeholder="Lead-in" />
    </>
  );
}
