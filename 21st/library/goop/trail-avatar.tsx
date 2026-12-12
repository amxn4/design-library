'use client';

// Avatar: a person, a team or a workspace — its picture or its initials. Two looks.
//
// `variant="default"`: the picture in a round 1 px hairline ring, 34 px in all (a 32 px picture inside the ring). When
// the avatar opens something (a file chooser, a menu), the trigger around it draws the hover scrim, the focus ring and
// any hidden input; the avatar draws only the picture.
//
// `variant="solid"`: the box itself holds the fill and the initials, no ring. `shape="square"` at `size="sm"` is the
// workspace tile (20 px, 8 px corners, 11 px initials); circles come at 3xs, 2xs, xs, sm, md and lg (14, 16, 18, 20, 24
// and 32 px). The 14, 16 and 20 px circles draw their initials a pixel smaller than the size would suggest, so two wide
// capitals ("MO") stay inside the circle.
//
// Colour: `fill` is the caller's own colour (a workspace's or a person's), with white initials. `hue` names one of the
// theme's six hues: a fill a few points darker than the hue in light, so white initials read on every hue, and the pale
// hue with the page's dark ink in dark. With neither, the avatar takes one of five hues from the person — a small
// stable hash of `name`, or of the initials, never the red (a person is never drawn in the error colour) — so the
// same person wears the same hue on every page and every render.
// `hue="neutral"` is the grey on purpose (a placeholder, "unassigned", a group's "+N"), white initials in light and
// dark; it is also what an avatar with nothing to take a hue from (a picture alone) wears.
//
// Status: `status` (online, away, busy, offline) draws a dot at the avatar's bottom-end corner, about a third of the
// avatar (6 px on the 16 to 24 px discs, 8 px on the 32 and 34 px ones; none on the 14 px one), cut out of the avatar by
// a 2 px ring in the surface behind it (the page's background unless a holder sets `--avatar-status-ring`, a card's or
// the sidebar's colour). Online is the theme's success colour, away its warning, busy its destructive; offline is a
// hollow ring in the faint text colour. The avatar's name to a reader gains the word (", online").
import { cva, type VariantProps } from 'class-variance-authority';
import { Avatar as AvatarPrimitive } from 'radix-ui';
import { Children, type ComponentProps, createContext, isValidElement, type ReactNode, useContext } from 'react';
import { INK } from '@/lib/goop/trail/ink';
import type { Hue } from '@/lib/goop/trail/status-tone';
import { cn, partType } from '@/lib/goop/trail/utils';

/**
 * An avatar that is itself the control — worn by a button or a link with `asChild` (a picture chooser, a person's
 * menu) — on a touch screen (lib/touch-kit.ts): its box keeps its size under an invisible tap area of the touch size,
 * centred on it (TOUCH_HIT's words, scoped to a button or a link: an avatar that only shows a person draws none). It
 * paints nothing and moves nothing.
 */
const PRESSABLE_TOUCH = [
  '[&:is(a,button)]:touch:relative [&:is(a,button)]:touch:before:absolute [&:is(a,button)]:touch:before:inset-auto',
  '[&:is(a,button)]:touch:before:top-1/2 [&:is(a,button)]:touch:before:left-1/2',
  '[&:is(a,button)]:touch:before:size-control-touch [&:is(a,button)]:touch:before:-translate-1/2',
].join(' ');

/**
 * The ring that is a control, on a touch screen: it stops clipping, so its tap area (its own `::before`) is not cut to
 * its 34 px, and each piece inside it (the picture, the initials, a caller's scrim) carries the round shape the clip
 * gave it, so nothing it draws changes.
 */
const PRESSABLE_RING_TOUCH = '[&:is(a,button)]:touch:overflow-visible [&:is(a,button)]:touch:*:rounded-full';

/**
 * The avatar's box by look. default — the ring: a 1 px hairline edge, round, clipping the picture inside it; always
 * 34 px, whatever the size or shape. solid — the box at the size's side and the shape's corner, the theme's neutral
 * fill under a caller's own, white initials on a 0 px line, centred by the box (the line class comes after the type
 * step, so the class merge keeps both). Either, as a control on a touch screen, takes the touch size's tap area.
 */
export const avatarVariants = cva(['flex items-center justify-center', PRESSABLE_TOUCH].join(' '), {
  variants: {
    variant: {
      // `w-fit`: the ring hugs its picture wherever it is put — in a flex column it would otherwise stretch to the
      // column's width. The solid box has its own size.
      default: `relative w-fit overflow-hidden rounded-full border border-line ${PRESSABLE_RING_TOUCH}`,
      solid: ['shrink-0 bg-hue-grey-fill text-on-fill', 'transition-[opacity] duration-slow ease-in-out'].join(' '),
    },
    shape: { circle: '', square: '' },
    size: { '3xs': '', '2xs': '', xs: '', sm: '', md: '', lg: '' },
  },
  compoundVariants: [
    // The person's circle; the workspace tile's 8 px corner.
    { variant: 'solid', shape: 'circle', class: 'rounded-full' },
    { variant: 'solid', shape: 'square', class: 'rounded-lg' },
    // 14, 16 and 18 px, all on a 0 px line. The 14 and 16 px circles' initials (7 and 8 px) keep two wide capitals
    // ("MO") about a pixel clear of the circle; the 18 px circle's 9 px already clears it. No type step of the theme is
    // 7, 8 or 9 px, so these sizes are literal.
    { variant: 'solid', size: '3xs', class: 'size-3.5 text-[7px] leading-0' },
    { variant: 'solid', size: '2xs', class: 'size-4 text-[8px] leading-0' },
    { variant: 'solid', size: 'xs', class: 'size-4.5 text-[9px] leading-0' },
    // 20 px with 11 px initials kept on one centred line (the workspace tile), 24 px with 11 px, 32 px with 14 px. The
    // 20 px CIRCLE takes 10 px initials, so two wide capitals clear its edge; the square tile keeps 11 px, its corners
    // leaving them room.
    { variant: 'solid', size: 'sm', class: 'size-5 leading-0 whitespace-nowrap text-center' },
    { variant: 'solid', shape: 'square', size: 'sm', class: 'text-xs' },
    { variant: 'solid', shape: 'circle', size: 'sm', class: 'text-[10px]' },
    { variant: 'solid', size: 'md', class: 'size-6 text-xs leading-0' },
    { variant: 'solid', size: 'lg', class: 'size-8 text-lg leading-0' },
  ],
  defaultVariants: { variant: 'default', shape: 'circle', size: 'md' },
});

/**
 * The initials' box inside the ring: 32 px, round, with the fill and type the initials take — on a 0 px line, centred
 * by the box rather than by a line of their own. Inside a solid avatar the box is the avatar's own, so the fallback
 * fills it and carries nothing of its own.
 */
const avatarFallbackVariants = cva('flex items-center justify-center', {
  variants: {
    variant: {
      default: [
        'shrink-0 size-8 rounded-full bg-hue-grey-fill text-lg leading-0 text-on-fill',
        'transition-[opacity] duration-slow ease-in-out',
      ].join(' '),
      solid: 'size-full',
    },
  },
  defaultVariants: { variant: 'default' },
});

/**
 * The picture's box: inside the ring, a 32 px round picture, covered; inside a solid avatar, the whole box with the
 * shape's corner (the solid box itself clips nothing, so the picture carries the corner).
 */
export const avatarImageVariants = cva('shrink-0 object-cover', {
  variants: {
    variant: { default: 'size-8 rounded-full', solid: 'size-full' },
    shape: { circle: '', square: '' },
  },
  compoundVariants: [
    { variant: 'solid', shape: 'circle', class: 'rounded-full' },
    { variant: 'solid', shape: 'square', class: 'rounded-lg' },
  ],
  defaultVariants: { variant: 'default', shape: 'circle' },
});

/**
 * The theme's six hues an avatar may wear (`hue`), each with its initials' ink, and the neutral grey asked for by name.
 * Five hues wear their avatar fill (`hue-*-fill`), 1 to 9 points darker in OKLCH lightness than the hue in light, so
 * white initials (`on-fill`) read 4.52:1 (orange) to 4.67:1 (yellow); red already reads white at 5.23:1 and
 * wears its own hue. In dark every fill is the pale hue itself and the initials take the page's dark ink
 * (`background`), 6.01:1 (red) to 13.51:1 (yellow). Each fill's ink, light and dark, comes from the theme's ink table
 * (lib/ink.ts), computed there from the tokens.
 */
const HUE_FILL: Readonly<Record<AvatarHue, string>> = {
  blue: `bg-hue-blue-fill ${INK['hue-blue-fill']}`,
  green: `bg-hue-green-fill ${INK['hue-green-fill']}`,
  orange: `bg-hue-orange-fill ${INK['hue-orange-fill']}`,
  pink: `bg-hue-pink-fill ${INK['hue-pink-fill']}`,
  red: `bg-hue-red ${INK['hue-red']}`,
  yellow: `bg-hue-yellow-fill ${INK['hue-yellow-fill']}`,
  neutral: `bg-hue-grey-fill ${INK['hue-grey-fill']}`,
};

/**
 * The status dot: at the bottom-end corner, round, cut out of the avatar by a 2 px ring in the surface behind it (the
 * holder's `--avatar-status-ring`, else the page's background); the hollow offline ring's inside takes that surface too.
 */
const STATUS_DOT = [
  'absolute bottom-0 end-0 rounded-full',
  'ring-2 ring-[color:var(--avatar-status-ring,var(--background))]',
].join(' ');

/** Each status's dot: the theme's meaning colours, offline a hollow ring in the faint text colour. */
const STATUS_FILL = {
  online: 'bg-success',
  away: 'bg-warning',
  busy: 'bg-destructive',
  offline: 'border-2 border-subtle-foreground bg-[color:var(--avatar-status-ring,var(--background))]',
} as const;

/** The words a reader hears after the avatar's name, by status. */
const STATUS_WORD = { online: 'online', away: 'away', busy: 'busy', offline: 'offline' } as const;

/** A person's presence, shown as the dot at the avatar's corner. */
export type AvatarStatus = keyof typeof STATUS_FILL;

/**
 * The dot's side by the avatar's: 8 px on the 34 px ring and the 32 px disc, 6 px on the 16 to 24 px discs; the 14 px
 * disc has no room for one.
 */
function dotOf(variant: 'default' | 'solid', size: string | null | undefined): string | null {
  if (variant === 'default' || size === 'lg') return 'size-2';
  if (size === '3xs') return null;
  return 'size-1.5';
}

/**
 * The hues an avatar wears (`hue`): the theme's six, or `neutral`, its grey asked for on purpose — every `Hue` but the
 * accent.
 */
export type AvatarHue = Exclude<Hue, 'primary'>;

/**
 * The five hues a person's avatar is given from its name. Never the red: it is a Delete item's colour, and a person is
 * never drawn in the error colour (the owner, 30 Nov); `hue="red"` still asks for it.
 */
const HUES = ['blue', 'green', 'orange', 'pink', 'yellow'] as const satisfies readonly AvatarHue[];

/**
 * The hash's six slots, in the order that has given each person their hue: the fifth, the red's until 30 Nov, holds
 * none, and a name landing there takes one of the five from the rest of its hash, so every other name keeps its hue.
 */
const NAME_SLOTS = ['blue', 'green', 'orange', 'pink', null, 'yellow'] as const;

/**
 * A person's hue from their name (or initials) — FNV-1a over the trimmed, lower-cased words, then a 32-bit finaliser
 * (FNV's low bits alone follow the letters' parity, which bunches similar names on one hue), so the same words give
 * the same hue in every render, on the server and in the browser; nothing to take it from gives the neutral grey.
 */
function hueOf(seed: string | null): AvatarHue {
  const words = (seed ?? '').trim().replace(/\s+/g, ' ').toLowerCase();
  if (!words) return 'neutral';
  let hash = 0x811c9dc5;
  for (let i = 0; i < words.length; i++) hash = Math.imul(hash ^ words.charCodeAt(i), 0x01000193);
  hash = Math.imul(hash ^ (hash >>> 16), 0x85ebca6b);
  hash = Math.imul(hash ^ (hash >>> 13), 0xc2b2ae35);
  hash ^= hash >>> 16;
  const index = hash >>> 0;
  const slot = NAME_SLOTS[index % NAME_SLOTS.length];
  return slot ?? HUES[Math.floor(index / NAME_SLOTS.length) % HUES.length] ?? 'neutral';
}

/** A hue's fill with its ink: the ink table's for the hue, light and dark. */
const hued = (hue: AvatarHue | undefined) => hue && HUE_FILL[hue];

/** The neutral grey's ink (an initials box outside any avatar), the ink table's: white in light and dark. */
const NEUTRAL_INK = INK['hue-grey-fill'];

type AvatarLook = {
  variant: 'default' | 'solid';
  shape: 'circle' | 'square';
  fill?: string | undefined;
  hue?: AvatarHue | undefined;
};

/**
 * `size` is the solid avatar's alone: the ringed avatar (`variant="default"`) is always 34 px, so a size there is a
 * type error rather than a size that draws nothing.
 */
type AvatarSize = { variant: 'solid' } | { variant?: 'default' | null; size?: undefined };

/**
 * The avatar's look, handed to its picture and its initials so a caller writes it once — with the ringed avatar's
 * fill, which its initials' box draws (the ring itself takes none).
 */
const AvatarContext = createContext<AvatarLook>({ variant: 'default', shape: 'circle' });

/**
 * A person's or a team's picture or initials, beside their name or on its own; for several people in one overlapping
 * row, use AvatarGroup. An avatar: one picture —an `AvatarImage`, an `AvatarFallback` (the initials), or both (the initials show until the
 * picture loads); a solid avatar may hold its initials directly. `variant="default"` the ringed avatar; `variant="solid"`
 * the filled box, `shape="square"` for a workspace or a team (8 px corners), `size` 3xs, 2xs, xs, sm, md (default) or
 * lg (14, 16, 18, 20, 24, 32 px). Pass the person's or team's `name`: the avatar takes one of the theme's six hues
 * but the red from it, the same hue for the same name on every page, a square (a team's, a workspace's) by the same
 * rule as a circle. Leave `hue` out unless the design needs a fixed colour; `hue="neutral"` is the grey on purpose (a
 * placeholder, "unassigned"), `fill` a colour of the caller's own. A picture, not a control: a trigger that opens
 * something from the avatar puts the avatar's look on its own element with `asChild`. `status` (online, away, busy,
 * offline) adds the dot at its bottom-end corner, cut out by a ring in the page's background (on a card or the
 * sidebar, set `--avatar-status-ring` to that surface on a holder); the avatar's name gains the word for a reader
 * (`statusLabel` to say it in other words; with `asChild`, say it in the trigger's own name).
 * @compose
 * `size` applies only with `variant="solid"`: the default ringed avatar is always 34 px, so a size on it is a type
 * error.
 */
export function Avatar({
  className,
  variant,
  shape,
  size,
  fill,
  hue,
  name,
  style,
  children,
  status,
  statusLabel,
  ...props
}: ComponentProps<typeof AvatarPrimitive.Root> &
  VariantProps<typeof avatarVariants> &
  AvatarSize & {
    /** Render the avatar on the one child element instead of a `span` (a menu's or a file chooser's trigger). */
    asChild?: boolean;
    /**
     * The person's or team's name, from which the avatar takes one of the theme's six hues but the red (the same name,
     * the same hue on every page): pass it, and leave `hue` out unless the design needs a fixed colour. With no name
     * the hue comes from the initials. It sets the colour only: an avatar standing alone is named by its caller
     * (`aria-label`).
     */
    name?: string;
    /**
     * A fixed fill in place of the hue taken from `name`, one of the theme's six hues or `neutral` (the theme's grey: a
     * placeholder, "unassigned"), drawn by the solid box or, on the ringed look, by its `AvatarFallback` alone. Bare
     * initials in the ring take none. Readable in light and dark: its initials are white in light and the page's dark
     * ink in dark, where the hue turns pale, 4.5:1 or more on every hue. The ring itself draws none. A `fill` given too
     * wins.
     */
    hue?: AvatarHue | undefined;
    /**
     * The avatar's own fill, any CSS colour, drawn by the solid box or, on the ringed look, by its `AvatarFallback` alone
     * (bare initials in the ring take none). It is content (the person's, team's or workspace's own colour), never
     * the theme's; the ring itself draws none. Without it (and without a `hue`) the hue comes from `name`. Its
     * initials stay white in both modes, so a colour that turns pale in dark (a theme hue) belongs in `hue`.
     */
    fill?: string;
    /** The person's presence: a dot at the avatar's bottom-end corner (none on the 14 px disc). */
    status?: AvatarStatus;
    /** What a reader hears for the status after the avatar's name (default the status's own word, "online"). */
    statusLabel?: string;
  }) {
  const look: AvatarLook = { variant: variant ?? 'default', shape: shape ?? 'circle' };
  // One colour: the caller's own `fill` wins over a `hue`, and a `hue` over the one taken from the person.
  const wears = fill === undefined ? (hue ?? hueOf(name || seedOf(children))) : undefined;
  if (look.variant === 'default') Object.assign(look, { fill, hue: wears });
  const solid = look.variant === 'solid';
  const filled = solid && fill !== undefined ? { ...style, backgroundColor: fill } : style;
  const dot = status ? dotOf(look.variant, size) : null;
  const word = status ? (statusLabel ?? STATUS_WORD[status]) : null;
  // The status said with the name: after a caller's `aria-label`, or as hidden words after the avatar's own (never
  // inside a trigger worn with `asChild`, whose one child is the caller's).
  const label = props['aria-label'];
  const named = word !== null && label !== undefined ? { 'aria-label': `${label}, ${word}` } : {};
  const avatar = (
    <AvatarContext.Provider value={look}>
      <AvatarPrimitive.Root
        data-slot="avatar"
        className={cn(avatarVariants({ variant: look.variant, shape, size }), solid && hued(wears), className)}
        style={filled}
        {...props}
        {...named}
      >
        {word !== null && label === undefined && !props.asChild ? (
          <>
            {initialsOf(children)}
            <span className="sr-only">, {word}</span>
          </>
        ) : (
          initialsOf(children)
        )}
      </AvatarPrimitive.Root>
    </AvatarContext.Provider>
  );
  if (!status || dot === null) return avatar;
  return (
    <span data-slot="avatar-wrapper" className="relative inline-flex w-fit shrink-0 align-middle">
      {avatar}
      <span
        data-slot="avatar-status"
        data-status={status}
        aria-hidden="true"
        className={cn(STATUS_DOT, dot, STATUS_FILL[status])}
      />
    </span>
  );
}

/** The props `Avatar` takes, by name. */
export type AvatarProps = ComponentProps<typeof Avatar>;

/** The picture, once it has loaded; decorative unless the caller names it with `alt`. */
export function AvatarImage({ className, ...props }: ComponentProps<typeof AvatarPrimitive.Image>) {
  const look = useContext(AvatarContext);
  return (
    <AvatarPrimitive.Image data-slot="avatar-image" className={cn(avatarImageVariants(look), className)} {...props} />
  );
}

/** The props `AvatarImage` takes, by name. */
export type AvatarImageProps = ComponentProps<typeof AvatarImage>;

/**
 * The initials (one or two letters), shown while no picture is loaded; inside the ring, on the avatar's `hue` or `fill`
 * when one is given.
 */
export function AvatarFallback({
  className,
  style,
  children,
  ...props
}: ComponentProps<typeof AvatarPrimitive.Fallback>) {
  const { variant, fill, hue } = useContext(AvatarContext);
  const filled = fill !== undefined ? { ...style, backgroundColor: fill } : style;
  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={cn(
        avatarFallbackVariants({ variant }),
        hued(hue) ?? (variant === 'default' && fill === undefined && NEUTRAL_INK),
        className,
      )}
      style={filled}
      {...props}
    >
      {initialsOf(children)}
    </AvatarPrimitive.Fallback>
  );
}

/** The props `AvatarFallback` takes, by name. */
export type AvatarFallbackProps = ComponentProps<typeof AvatarFallback>;

/**
 * The disc holds two letters at most, so a whole name passed in place of initials still fits. Words of two characters
 * or fewer are drawn as given; longer words show their initials: the first
 * letter of the first and the last word ("Teodora Valk" → "TV"), or one word's first letter ("Wulan" → "W"),
 * upper-cased, the whole words kept for a screen reader. Anything but a string is the caller's, drawn as given.
 */
function initialsOf(children: ReactNode): ReactNode {
  const name = wordsOf(children);
  if (name === null || Array.from(name).length <= 2) return children;
  const words = name.split(/\s+/);
  const first = (word: string | undefined) => Array.from(word ?? '')[0] ?? '';
  const shown = (words.length > 1 ? first(words[0]) + first(words[words.length - 1]) : first(words[0])).toUpperCase();
  return (
    <>
      <span aria-hidden="true">{shown}</span>
      <span className="sr-only">{name}</span>
    </>
  );
}

/**
 * The words a hue is taken from when no `name` is given — the avatar's own text, or else the first
 * `AvatarFallback`'s found among its elements (inside a trigger worn with `asChild` too); null when there are none.
 */
function seedOf(children: ReactNode): string | null {
  const own = wordsOf(children);
  if (own) return own;
  for (const child of Children.toArray(children)) {
    if (!isValidElement<{ children?: ReactNode }>(child)) continue;
    const found = partType(child) === AvatarFallback ? wordsOf(child.props.children) : seedOf(child.props.children);
    if (found) return found;
  }
  return null;
}

/** The words of plain text children (strings, numbers and line breaks), trimmed; null for anything else. */
function wordsOf(children: ReactNode): string | null {
  const parts = Children.toArray(children);
  if (!parts.length) return null;
  const words: string[] = [];
  for (const part of parts) {
    if (typeof part === 'string' || typeof part === 'number') words.push(String(part));
    else if (isValidElement(part) && part.type === 'br') words.push(' ');
    else return null;
  }
  return words.join('').trim();
}
