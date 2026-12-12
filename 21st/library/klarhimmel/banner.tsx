import type { ReactNode } from 'react';
import { CircleAlert, Info, X } from 'lucide-react';
import { cn } from '../lib/utils';
import { IconButton } from './icon-button';

export type BannerTone = 'info' | 'neutral' | 'error';

const tones: Record<BannerTone, { box: string; icon: typeof Info }> = {
  info: { box: 'bg-kh-accent-soft text-kh-accent-ink', icon: Info },
  neutral: { box: 'bg-kh-surface-2 text-kh-ink', icon: Info },
  error: { box: 'bg-[color-mix(in_oklab,var(--kh-danger)_9%,var(--kh-surface))] text-kh-danger', icon: CircleAlert },
};

export interface BannerProps {
  tone?: BannerTone;
  title?: ReactNode;
  children?: ReactNode;
  /** A Button or TextLink for the next step. */
  action?: ReactNode;
  onDismiss?: () => void;
  /** Accessible name of the close button; pass it translated. */
  dismissLabel?: string;
  className?: string;
}

/**
 * An inline message that stays in the page flow. An error is announced at once (role=alert); info and neutral wait
 * their turn (role=status). Pass `onDismiss` to show a close button.
 */
export function Banner({ tone = 'info', title, children, action, onDismiss, dismissLabel = 'Dismiss', className }: BannerProps) {
  const { box, icon: Icon } = tones[tone];
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={cn('flex items-start gap-3 rounded-kh-lg px-4 py-3 text-kh-small', box, className)}>
      <Icon aria-hidden className="mt-0.5 size-4 shrink-0" />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        {title && <p className="font-medium">{title}</p>}
        {children && <div className="break-words">{children}</div>}
        {action && <div className="pt-1">{action}</div>}
      </div>
      {onDismiss && (
        <IconButton label={dismissLabel} size="sm" noTooltip onClick={onDismiss} className="-my-1.5 -mr-2">
          <X aria-hidden className="size-4" />
        </IconButton>
      )}
    </div>
  );
}
