import { cn } from '../lib/utils';
import { Avatar, type AvatarProps } from './avatar';

export interface AvatarGroupProps {
  people: { name: string; src?: string }[];
  /** How many show before the "+N" chip. Default 4. */
  max?: number;
  size?: Exclude<AvatarProps['size'], 'lg'>;
  /** Names the group when the default (the names, then "and N more") is not what you want. */
  'aria-label'?: string;
  /** The chip's name: default "3 more". Pass it translated. */
  moreLabel?: (n: number) => string;
  className?: string;
}

const overlap = { xs: '-ml-1.5', sm: '-ml-2', md: '-ml-3' };
const chip = { xs: 'size-6 text-[0.625rem]', sm: 'size-8 text-kh-caption', md: 'size-10 text-kh-small' };

/** People who share something, overlapped; the rest collapse into a "+N" chip that is named, not only drawn. The group's name lists who is in it. */
export function AvatarGroup({ people, max = 4, size = 'sm', moreLabel = (n) => `${n} more`, className, ...aria }: AvatarGroupProps) {
  const shown = people.slice(0, max);
  const rest = people.length - shown.length;
  const names = `${shown.map((p) => p.name).join(', ')}${rest > 0 ? `, ${moreLabel(rest)}` : ''}`;
  return (
    <div role="group" aria-label={aria['aria-label'] ?? names} className={cn('flex items-center', className)}>
      {shown.map((p, i) => (
        <Avatar key={i} name={p.name} src={p.src} size={size} className={cn('ring-2 ring-kh-canvas', i > 0 && overlap[size])} />
      ))}
      {rest > 0 && (
        <span role="img" aria-label={moreLabel(rest)} className={cn('inline-flex shrink-0 select-none items-center justify-center rounded-kh-pill bg-kh-surface-3 font-medium tabular-nums text-kh-ink-2 ring-2 ring-kh-canvas', overlap[size], chip[size])}>
          <span aria-hidden>+{rest}</span>
        </span>
      )}
    </div>
  );
}
