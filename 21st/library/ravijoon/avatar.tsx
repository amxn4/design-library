import { Bot, Users } from 'lucide-react';
import { cn } from '@/lib/utils';

const sizes = { xs: 'size-5 text-[10px]', sm: 'size-6 text-caption', md: 'size-8 text-label-sm', lg: 'size-10 text-label-md', xl: 'size-12 text-h5', '2xl': 'size-16 text-h4' };

export function Avatar({ initials, type = 'person', size = 'md', className }: { initials?: string; type?: 'person' | 'agent' | 'team'; size?: keyof typeof sizes; className?: string }) {
  return (
    <span className={cn('inline-flex shrink-0 items-center justify-center font-medium', sizes[size],
      type === 'agent' ? 'rounded-md bg-surface-inverse text-fg-inverse' : type === 'team' ? 'rounded-md bg-success-subtle text-success-text' : 'rounded-full bg-accent-subtle text-accent-text', className)}>
      {type === 'agent' ? <Bot className="size-[55%]" /> : type === 'team' && !initials ? <Users className="size-[55%]" /> : initials}
    </span>
  );
}

export function AvatarGroup({ people, max = 3 }: { people: string[]; max?: number }) {
  const shown = people.slice(0, max);
  return (
    <div className="flex -space-x-2">
      {shown.map((p) => <Avatar key={p} initials={p} size="sm" className="ring-2 ring-[var(--surface-default)]" />)}
      {people.length > max && <span className="inline-flex size-6 items-center justify-center rounded-full bg-surface-sunken text-caption text-fg-secondary ring-2 ring-[var(--surface-default)]">+{people.length - max}</span>}
    </div>
  );
}
