'use client';

import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import { type ComponentProps, Fragment } from 'react';
import { type IconName, ThemeGlyph } from '@/lib/goop/meadow/glyph';
import { cn } from '@/lib/goop/meadow/utils';

export const badgeVariants = cva(
  [
    'inline-flex items-center justify-center gap-1 h-4.5 min-w-4.5 w-fit max-w-full overflow-hidden px-1.25 py-0.5 rounded-sm',
    'whitespace-nowrap',
    'font-sans text-xs leading-3.5 font-semibold tracking-tight tabular-nums cursor-default select-none',
    // Drawn on a caller's link or button (`asChild`), the badge is that control: the pointer says so, and a keyboard
    // focus draws the button's ring (a plain badge takes no focus, so never shows it).
    '[a&]:cursor-pointer [button&]:cursor-pointer',
    'focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
  ].join(' '),
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground',
        outline: 'bg-accent text-foreground',
        plain: 'bg-badge ring-1 ring-inset ring-badge-edge text-badge-ink',
        flag: 'ring-1 ring-inset ring-badge-edge text-badge-ink tracking-normal normal-nums',
        overdue: 'bg-warning/15 dark:bg-warning/10 ring-1 ring-inset ring-warning/5 text-warning',
        tag: 'shrink-0 bg-accent px-1.5 text-muted-foreground tracking-normal normal-nums cursor-[inherit]',
        success: 'bg-success-fill text-primary-foreground',
        warning: 'bg-warning text-primary-foreground',
        destructive: 'bg-destructive text-primary-foreground',
        info: 'bg-cyan-fill text-primary-foreground',
      },
    },
    defaultVariants: { variant: 'default' },
  },
);

export const badgeSolidVariants = cva(
  [
    'inline-flex items-center justify-center gap-1 h-4.5 min-w-4.5 w-fit max-w-full overflow-hidden px-1.5 py-0.5 rounded-sm',
    'whitespace-nowrap',
    'font-sans text-xs leading-3.5 font-bold tracking-wider uppercase tabular-nums cursor-default select-none',
    // On a caller's link or button (`asChild`), as the soft badge.
    '[a&]:cursor-pointer [button&]:cursor-pointer',
    'focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
  ].join(' '),
  {
    variants: {
      variant: {
        default: 'bg-foreground text-primary-foreground dark:text-background',
        outline: 'bg-dot/60 backdrop-blur-sm text-muted-foreground dark:bg-accent-strong/70',
        success: 'bg-success-fill text-primary-foreground',
        warning: 'bg-warning text-warning-foreground',
        destructive: 'bg-destructive text-destructive-foreground',
        info: 'bg-info text-info-foreground',
      },
    },
    defaultVariants: { variant: 'default' },
  },
);

type BadgeVariant = NonNullable<VariantProps<typeof badgeVariants>['variant']>;

const VARIANTS: readonly BadgeVariant[] = [
  'default',
  'outline',
  'plain',
  'flag',
  'overdue',
  'tag',
  'success',
  'warning',
  'destructive',
  'info',
];

const DATE_CHIPS: Partial<Record<BadgeVariant, string>> = { flag: 'Flagged', overdue: 'Overdue' };

/** The leading icon's 12 px box. */
const ICON_BOX = { w: 12, h: 12 } as const;

const FLAG_BOX = { w: 11, h: 11 } as const;
const FLAG_INK = { x: 0.9, y: 0.21, w: 9.13, h: 10.6 } as const;

export function Badge({
  className,
  variant,
  solid = false,
  asChild = false,
  stateLabel,
  children,
  ...props
}: ComponentProps<'span'> &
  VariantProps<typeof badgeVariants> & {
    /** The caps pill on a full fill in the variant's colour, words in capitals at the bold weight. */
    solid?: boolean;
    /** Render the badge's look on the one child element instead of a `span` (a link, a button). */
    asChild?: boolean;
    /**
     * The state the badge's colour or mark shows, said to a reader before its words and never painted ("Paid"). Left
     * out, a `flag` badge says "Flagged" and an `overdue` badge "Overdue".
     */
    stateLabel?: string;
  }) {
  const Root = asChild ? Slot.Root : 'span';
  // A variant name the badge does not draw (for example `secondary`) draws the default chip.
  const value = VARIANTS.find((name) => name === variant) ?? 'default';
  // A date chip and a tag are each one chip: `solid` draws no caps pill of them
  const pill = solid && value !== 'tag' && value !== 'plain' && DATE_CHIPS[value] === undefined;
  const said = stateLabel ?? DATE_CHIPS[value];
  // What the badge adds before the caller's words: the reader's word for its state, and a flag's mark
  const before =
    said || value === 'flag' ? (
      <>
        {said ? <span className="sr-only">{said} </span> : null}
        {value === 'flag' ? (
          <ThemeGlyph
            data-slot="badge-indicator"
            aria-hidden="true"
            icon="tabler-outline:flag"
            box={FLAG_BOX}
            ink={FLAG_INK}
            className="block shrink-0 text-icon-accent"
          />
        ) : null}
      </>
    ) : null;
  return (
    <Root
      data-slot="badge"
      data-variant={value}
      data-solid={pill ? '' : undefined}
      className={cn(
        pill
          ? badgeSolidVariants({ variant: value as Exclude<BadgeVariant, 'plain' | 'flag' | 'overdue' | 'tag'> })
          : badgeVariants({ variant: value }),
        className,
      )}
      {...props}
    >
      {/* with `asChild` the caller's element takes them before its own words: the slot reads its children as a list */}
      {before === null
        ? children
        : [<Fragment key="before">{before}</Fragment>, <Slot.Slottable key="words">{children}</Slot.Slottable>]}
    </Root>
  );
}

/** The props `Badge` takes, by name. */
export type BadgeProps = ComponentProps<typeof Badge>;

/**
 * The badge's leading icon: the pack's icon by name in a 12 px box, 4 px before the words, decorative unless given an
 * `aria-label`. In a status badge give it the icon of the kind (`circle-check`, `triangle-alert`, `octagon-alert`,
 * `info`), which tells the four apart by shape as well as by colour.
 */
export function BadgeIcon({
  icon,
  className,
  ...props
}: Omit<ComponentProps<typeof ThemeGlyph>, 'icon' | 'box' | 'ink' | 'filled' | 'turns' | 'paints' | 'neutral'> & {
  /** A pack icon name. */
  icon: IconName;
}) {
  return (
    <ThemeGlyph
      data-slot="badge-icon"
      aria-hidden={props['aria-label'] === undefined ? true : undefined}
      icon={icon}
      box={ICON_BOX}
      className={cn('block shrink-0', className)}
      {...props}
    />
  );
}

/** The props `BadgeIcon` takes, by name. */
export type BadgeIconProps = ComponentProps<typeof BadgeIcon>;

/**
 * The badge's words, after an optional BadgeIcon and before an optional BadgeValue. One line; where a caller's box is
 * narrower than the badge (which is never wider than its box) they end in an ellipsis.
 */
export function BadgeLabel({ className, ...props }: ComponentProps<'span'>) {
  return <span data-slot="badge-label" className={cn('min-w-0 truncate', className)} {...props} />;
}

/** The props `BadgeLabel` takes, by name. */
export type BadgeLabelProps = ComponentProps<typeof BadgeLabel>;

/**
 * The badge's count (`<BadgeValue>{unread}</BadgeValue>`, after its words or alone): its digits of one width, so a
 * count that changes keeps its place.
 */
export function BadgeValue({ className, ...props }: ComponentProps<'span'>) {
  return <span data-slot="badge-value" className={cn('shrink-0 tabular-nums', className)} {...props} />;
}

/** The props `BadgeValue` takes, by name. */
export type BadgeValueProps = ComponentProps<typeof BadgeValue>;
