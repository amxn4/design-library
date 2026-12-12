import { useId } from 'react';
import { Text } from '../../editing';
import { safeHref } from '../../ui/button';
import { ActionLink, Gate, Section } from '../_shared/kit';
import { spec } from './spec';
import type { BlockProps } from '../types';
import type { z } from 'zod';

export { spec };
type Props = z.infer<typeof spec.schema>;

// In flow, a pill centred on its own band (a fixed bar is refused). Colours come from surface and ink tokens, so both are readable in light and dark.
// The nav's name is copy like any other (a Text slot), shown to screen readers only.
export default function FloatingActions({ props }: BlockProps<Props>) {
  const id = useId();
  return (
    <Section bare className="px-kh-gutter py-0">
      <span id={id} className="sr-only"><Text path={['label']} value={props.label} /></span>
      <nav aria-labelledby={props.label.trim() ? id : undefined} className="mx-auto flex w-fit max-w-full flex-wrap items-center justify-center gap-3 rounded-[2rem] border border-kh-line bg-kh-surface py-2.5 pe-2.5 ps-6 shadow-kh-3 @md:flex-nowrap @md:rounded-full">
        <Gate label={props.secondary.label}>
          <a href={safeHref(props.secondary.href)} className="rounded-kh-sm text-kh-small font-medium text-kh-ink-2 hover:text-kh-ink focus-visible:outline-2 focus-visible:outline-(--kh-focus)">
            <Text path={['secondary', 'label']} value={props.secondary.label} as="span" placeholder="Label" />
          </a>
        </Gate>
        <ActionLink path={['primary']} value={props.primary} size="md" className="rounded-full" />
      </nav>
    </Section>
  );
}
