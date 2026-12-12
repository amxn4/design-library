'use client';

import { cva, type VariantProps } from 'class-variance-authority';
import { Avatar as AvatarPrimitive } from 'radix-ui';
import {
  Children,
  type ComponentProps,
  createContext,
  isValidElement,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { cn, partType } from '@/lib/goop/meadow/utils';

/**
 * An avatar that is itself the control — worn by a button or a link with `asChild` (a person's menu, a picture
 * chooser) — on a touch screen (lib/touch-kit.ts): its box keeps its size under an invisible tap area of the touch
 * size, centred on it (TOUCH_HIT's words, scoped to a button or a link: an avatar that only shows a person draws none).
 * It paints nothing and moves nothing; the box stops clipping there so the area is not cut to the picture, and each
 * piece inside it keeps the round shape the clip gave it.
 */
const PRESSABLE_TOUCH = [
  '[&:is(a,button)]:touch:relative [&:is(a,button)]:touch:before:absolute [&:is(a,button)]:touch:before:inset-auto',
  '[&:is(a,button)]:touch:before:top-1/2 [&:is(a,button)]:touch:before:left-1/2',
  '[&:is(a,button)]:touch:before:size-control-touch [&:is(a,button)]:touch:before:-translate-1/2',
  '[&:is(a,button)]:touch:overflow-visible',
].join(' ');

const PROFILE_DROP =
  'shadow-[0px_10px_15px_-3px_color-mix(in_srgb,var(--scrim)_41.7%,transparent),_0px_4px_6px_-2px_color-mix(in_srgb,var(--scrim)_20.8%,transparent)]';

export const avatarVariants = cva(['flex items-center justify-center', PRESSABLE_TOUCH].join(' '), {
  variants: {
    variant: {
      default: 'relative size-6 shrink-0 overflow-hidden rounded-full',
      solid: 'shrink-0 bg-accent font-medium text-accent-foreground',
    },
    shape: { circle: '', square: '' },
    size: { '3xs': '', '2xs': '', xs: '', sm: '', md: '', lg: '', xl: '', settings: '' },
  },
  compoundVariants: [
    // The person's circle; the workspace tile's 6 px corner.
    { variant: 'solid', shape: 'circle', class: 'rounded-full' },
    { variant: 'solid', shape: 'square', class: 'rounded-md' },
    // 14, 16 and 18 px, all on a 0 px line, each with its one initial at 8, 9 and 10 px: a letter about half the box,
    // with clear room to the rim. No type step of the theme is under 11 px, so these sizes are literal.
    { variant: 'solid', size: '3xs', class: 'size-3.5 text-[8px] leading-0' },
    { variant: 'solid', size: '2xs', class: 'size-4 text-[9px] leading-0' },
    { variant: 'solid', size: 'xs', class: 'size-4.5 text-[10px] leading-0' },
    // 20 px: its one initial on the 11 px step, circle and tile alike. 24 px with two at 11 px, 32 px with two at 14 px.
    { variant: 'solid', size: 'sm', class: 'size-5 text-xs leading-0 whitespace-nowrap text-center' },
    { variant: 'solid', size: 'md', class: 'size-6 text-xs leading-0' },
    { variant: 'solid', size: 'lg', class: 'size-8 text-lg leading-0' },
    { variant: 'solid', size: 'xl', class: ['size-27.5 text-4xl leading-0', PROFILE_DROP].join(' ') },
    { variant: 'solid', size: 'settings', class: 'size-16 text-[32px] font-[750] leading-4' },
    { variant: 'solid', shape: 'square', size: 'settings', class: 'rounded-xl' },
  ],
  defaultVariants: { variant: 'default', shape: 'circle', size: 'md' },
});

/**
 * The initials' box inside the picture's circle: the whole 24 px circle, the fill and the type the initials take (11
 * px, medium) — on a 0 px line, centred by the box rather than by a line of their own. Inside a solid avatar the box is
 * the avatar's own, so the fallback fills it and carries nothing of its own.
 */
const avatarFallbackVariants = cva('flex items-center justify-center', {
  variants: {
    variant: {
      default: 'size-full shrink-0 rounded-full bg-accent text-xs leading-0 font-medium text-accent-foreground',
      solid: 'size-full',
    },
  },
  defaultVariants: { variant: 'default' },
});

export const avatarImageVariants = cva('shrink-0 object-cover', {
  variants: {
    variant: { default: 'size-full rounded-full', solid: 'size-full' },
    shape: { circle: '', square: '' },
    size: { '3xs': '', '2xs': '', xs: '', sm: '', md: '', lg: '', xl: '', settings: '' },
  },
  compoundVariants: [
    { variant: 'solid', shape: 'circle', class: 'rounded-full' },
    { variant: 'solid', shape: 'square', class: 'rounded-md' },
    { variant: 'solid', shape: 'square', size: 'settings', class: 'rounded-xl' },
  ],
  defaultVariants: { variant: 'default', shape: 'circle', size: 'md' },
});

const FILLS = {
  info: 'bg-hue-blue-fill text-primary-foreground',
  success: 'bg-hue-green-fill text-primary-foreground',
  warning: 'bg-warning text-warning-foreground',
  destructive: 'bg-hue-red-fill text-destructive-foreground',
  pink: 'bg-pink-fill text-primary-foreground',
  orange: 'bg-orange-fill text-primary-foreground',
  fuchsia: 'bg-fuchsia-fill text-primary-foreground',
  teal: 'bg-hue-teal-fill text-primary-foreground',
  grey: 'bg-hue-grey-fill bg-linear-to-t from-hue-grey-shade to-hue-grey-fill text-background dark:text-foreground',
  neutral: 'bg-accent text-accent-foreground',
} as const;

type Fill = keyof typeof FILLS;

/**
 * The initials' ink on a caller's own `fill` (content, the same colour in light and dark): the theme's lightest colour
 * in each mode — the page's near white in light, the words' near white in dark — so they stay light on it in both.
 * Under the caller's colour (drawn as the element's own style) sits a deep fill that ink reads on, the words' colour in
 * light and the accent grey in dark: what shows where the caller's colour is no colour a browser reads.
 */
const CALLER_INK = 'bg-foreground text-background dark:bg-accent dark:text-foreground';

export type AvatarHue = 'blue' | 'green' | 'orange' | 'pink' | 'red' | 'yellow' | 'neutral';

/** Each hue word's Meadow fill: its nearest role colour. */
const HUE_FILL: Readonly<Record<AvatarHue, Fill>> = {
  blue: 'info',
  green: 'success',
  orange: 'orange',
  yellow: 'warning',
  pink: 'pink',
  red: 'destructive',
  neutral: 'neutral',
};

const PEOPLE_FILLS = ['info', 'success', 'warning', 'pink', 'fuchsia', 'teal'] as const satisfies readonly Fill[];

/**
 * A person's fill from their name (or initials) — FNV-1a over the trimmed, lower-cased words, then a 32-bit finaliser
 * (FNV's low bits alone follow the letters' parity, which bunches similar names on one fill), so the same words give
 * the same fill in every render, on the server and in the browser; nothing to take it from gives the neutral grey.
 */
function fillOf(seed: string | null): Fill {
  const words = (seed ?? '').trim().replace(/\s+/g, ' ').toLowerCase();
  if (!words) return 'neutral';
  let hash = 0x811c9dc5;
  for (let i = 0; i < words.length; i++) hash = Math.imul(hash ^ words.charCodeAt(i), 0x01000193);
  hash = Math.imul(hash ^ (hash >>> 16), 0x85ebca6b);
  hash = Math.imul(hash ^ (hash >>> 13), 0xc2b2ae35);
  hash ^= hash >>> 16;
  return PEOPLE_FILLS[(hash >>> 0) % PEOPLE_FILLS.length] ?? 'neutral';
}

/**
 * The status dot: on the rim at the bottom-end corner, set a pixel past the box (outward, so it stays clear of the
 * letters), round, cut out of the avatar by a ring in the surface behind it (the holder's `--avatar-status-ring`, else the
 * page's background); the hollow offline ring's inside takes that surface too.
 */
const STATUS_DOT = [
  'absolute -bottom-px -end-px rounded-full',
  'ring-[color:var(--avatar-status-ring,var(--background))]',
].join(' ');

/** Each status's dot: the theme's meaning colours, offline a hollow ring in the faint text colour. */
const STATUS_FILL = {
  online: 'bg-success',
  away: 'bg-warning',
  busy: 'bg-destructive',
  offline: 'border-subtle-foreground bg-[color:var(--avatar-status-ring,var(--background))]',
} as const;

/** The words a reader hears after the avatar's name, by status. */
const STATUS_WORD = { online: 'online', away: 'away', busy: 'busy', offline: 'offline' } as const;

/** A person's presence, shown as the dot at the avatar's corner. */
export type AvatarStatus = keyof typeof STATUS_FILL;

function dotOf(
  variant: 'default' | 'solid',
  size: string | null | undefined,
  shape: 'circle' | 'square' = 'circle',
): { box: string; edge: string } | null {
  if (size === '3xs' && variant === 'solid') return null;
  if (variant === 'solid' && (size === 'sm' || size === 'xs')) return { box: 'size-1.25 ring-1', edge: 'border' };
  if (variant === 'solid' && size === '2xs') return { box: 'size-1 ring-1', edge: 'border' };
  if (variant === 'solid' && size === 'lg') return { box: 'size-2 ring-2', edge: 'border-2' };
  if (variant === 'solid' && size === 'xl') return { box: 'bottom-1.5 end-1.5 size-5 ring-3', edge: 'border-3' };
  if (variant === 'solid' && size === 'settings') {
    return { box: shape === 'square' ? 'size-3 ring-2' : 'bottom-1 end-1 size-3 ring-2', edge: 'border-2' };
  }
  return { box: 'size-1.5 ring-2', edge: 'border-2' };
}

const ONE_INITIAL = new Set(['3xs', '2xs', 'xs', 'sm', 'settings']);

/**
 * A count with no letter ("+3", a group's rest) at 20 px and under: its type two steps under the one initial's, so its
 * two characters keep the clear room to the rim a single initial has (9, 8 and 7 px on 20, 18 and 16 px). The 14 px
 * disc has no room for two: it shows the number alone ("3"), the whole count kept for a reader.
 */
const COUNT_TYPE: Readonly<Record<string, { type: string; plus: boolean }>> = {
  sm: { type: 'text-[9px]', plus: true },
  xs: { type: 'text-[8px]', plus: true },
  '2xs': { type: 'text-[7px]', plus: true },
  '3xs': { type: '', plus: false },
};

type AvatarLook = {
  variant: 'default' | 'solid';
  shape: 'circle' | 'square';
  /** The solid avatar's size, for the picture's corner. */
  size?: AvatarSolidSize | null | undefined;
  fill?: string | undefined;
  wears?: Fill | undefined;
  /** At most this many initials: 1 at 20 px and under, else 2. */
  max?: 1 | 2;
};

/** The solid avatar's sizes. */
type AvatarSolidSize = NonNullable<VariantProps<typeof avatarVariants>['size']>;

type AvatarSize = { variant: 'solid' } | { variant?: 'default' | null; size?: undefined };

/**
 * The avatar's look, handed to its picture and its initials so a caller writes it once — with the default avatar's
 * colour, which its initials' box draws (the circle itself takes none).
 */
const AvatarContext = createContext<AvatarLook>({ variant: 'default', shape: 'circle' });

/**
 * A person's or a team's picture or initials, beside their name or on its own. An avatar: one picture — an
 * `AvatarImage`, an `AvatarFallback` (the initials), or both (the initials show until the picture loads); a solid
 * avatar may hold its initials directly. `variant="default"` the 24 px picture circle; `variant="solid"` the filled
 * box, `shape="square"` for a workspace or a team (6 px corners), `size` 3xs, 2xs, xs, sm, md (default), lg or xl (14,
 * 16, 18, 20, 24, 32 px; xl the 110 px profile picture with its drop, its picture or its initials; settings the settings
 * pane's 64 px picture, one initial, a 12 px corner as a tile). Pass the person's or team's `name`: the avatar takes
 * one of the theme's six fills from it (never the error red), the same fill for the same name on every page. Leave
 * `hue` out unless the design needs a fixed colour; `hue="neutral"` is the grey on purpose (a placeholder,
 * "unassigned"), `fill` a colour of the caller's own. A picture, not a control: a trigger that opens something from
 * the avatar puts the avatar's look on its own element with `asChild`. `status` (online, away, busy, offline) adds the
 * dot at its bottom-end corner, cut out by a ring in the page's background (on a card or the sidebar, set
 * `--avatar-status-ring` to that surface on a holder); the avatar's name gains the word for a reader (`statusLabel` to
 * say it in other words; with `asChild`, say it in the trigger's own name).
 * @compose
 * `size` applies only with `variant="solid"`: the default avatar is always 24 px, so a size on it is a type error.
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
    /** Render the avatar on the one child element instead of a `span` (a person's menu's or a picture chooser's trigger). */
    asChild?: boolean;
    /**
     * The person's or team's name, from which the avatar takes one of the theme's six fills, never the error red (the
     * same name, the same fill on every page): pass it, and leave `hue` out unless the design needs a fixed colour.
     * With no name the fill comes from the initials. It sets the colour only: an avatar standing alone is named by its
     * caller (`aria-label`).
     */
    name?: string | undefined;
    hue?: AvatarHue | undefined;
    /**
     * The avatar's own fill, any CSS colour, drawn by the solid box or, on the default look, by its `AvatarFallback`
     * alone. It is content (the person's, team's or workspace's own colour), never the theme's; the circle itself draws
     * none. Without it (and without a `hue`) the colour comes from `name`. Its initials are near white in both modes.
     */
    fill?: string | undefined;
    /** The person's presence: a dot at the avatar's bottom-end corner (none on the 14 px disc). */
    status?: AvatarStatus;
    /** What a reader hears for the status after the avatar's name (default the status's own word, "online"). */
    statusLabel?: string;
  }) {
  const look: AvatarLook = {
    variant: variant ?? 'default',
    shape: shape ?? 'circle',
    size,
    max: variant === 'solid' && ONE_INITIAL.has(size ?? 'md') ? 1 : 2,
  };
  // One colour: the caller's own `fill` wins over a `hue`, and a `hue` over the one taken from the person.
  const seed = seedOf(children);
  const picked = fill === undefined ? (hue ? HUE_FILL[hue] : fillOf(name || seed)) : undefined;
  const wears = picked === 'neutral' && seed ? 'grey' : picked;
  if (look.variant === 'default') Object.assign(look, { fill, wears });
  const solid = look.variant === 'solid';
  const filled = solid && fill !== undefined ? { ...style, backgroundColor: fill } : style;
  const dot = status ? dotOf(look.variant, size, look.shape) : null;
  const word = status ? (statusLabel ?? STATUS_WORD[status]) : null;
  // The status said with the name: after a caller's `aria-label`, or as hidden words after the avatar's own (never
  // inside a trigger worn with `asChild`, whose one child is the caller's).
  const label = props['aria-label'];
  const named = word !== null && label !== undefined ? { 'aria-label': `${label}, ${word}` } : {};
  const avatar = (
    <AvatarContext.Provider value={look}>
      <AvatarPrimitive.Root
        data-slot="avatar"
        className={cn(
          avatarVariants({ variant: look.variant, shape, size }),
          solid && (wears ? FILLS[wears] : CALLER_INK),
          className,
        )}
        style={filled}
        {...props}
        {...named}
      >
        {word !== null && label === undefined && !props.asChild ? (
          <>
            {initialsOf(children, look.max, solid ? size : null)}
            <span className="sr-only">, {word}</span>
          </>
        ) : (
          initialsOf(children, look.max, solid ? size : null)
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
        className={cn(STATUS_DOT, dot.box, status === 'offline' && dot.edge, STATUS_FILL[status])}
      />
    </span>
  );
}

/** The props `Avatar` takes, by name. */
export type AvatarProps = ComponentProps<typeof Avatar>;

/** The picture, once it has loaded; decorative unless the caller names it with `alt`. */
export function AvatarImage({ className, ...props }: ComponentProps<typeof AvatarPrimitive.Image>) {
  const { variant, shape, size } = useContext(AvatarContext);
  return (
    <AvatarPrimitive.Image
      data-slot="avatar-image"
      className={cn(avatarImageVariants({ variant, shape, size }), className)}
      {...props}
    />
  );
}

/** The props `AvatarImage` takes, by name. */
export type AvatarImageProps = ComponentProps<typeof AvatarImage>;

/**
 * The initials (one or two letters), shown while no picture is loaded; inside the default circle, on the avatar's
 * `hue`, `fill` or the colour taken from its name.
 */
export function AvatarFallback({
  className,
  style,
  children,
  ...props
}: ComponentProps<typeof AvatarPrimitive.Fallback>) {
  const { variant, fill, wears, max } = useContext(AvatarContext);
  const filled = fill !== undefined ? { ...style, backgroundColor: fill } : style;
  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={cn(
        avatarFallbackVariants({ variant }),
        variant === 'default' && (wears ? FILLS[wears] : CALLER_INK),
        className,
      )}
      style={filled}
      {...props}
    >
      {initialsOf(children, max)}
    </AvatarPrimitive.Fallback>
  );
}

/** The props `AvatarFallback` takes, by name. */
export type AvatarFallbackProps = ComponentProps<typeof AvatarFallback>;

const UPLOAD_CONTROL = [
  'cursor-pointer outline-none transition-[scale] motion-overlay not-disabled:active:scale-98',
  'focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
  'disabled:cursor-default disabled:opacity-50',
].join(' ');

export function AvatarUpload({
  shape = 'square',
  size = 'settings',
  name,
  hue,
  fill,
  src,
  alt = '',
  accept = 'image/*',
  onFileChange,
  onClick,
  disabled,
  className,
  children,
  'aria-label': label = 'Change photo',
  ...props
}: Omit<ComponentProps<'button'>, 'children' | 'type'> & {
  /** `square` (default), the settings pane's tile, or `circle`, a person's picture. */
  shape?: 'circle' | 'square';
  size?: AvatarSolidSize;
  /** The person's or workspace's name, from which the avatar takes its fill (as `Avatar`'s `name`). */
  name?: string;
  hue?: AvatarHue;
  /** The avatar's own fill, any CSS colour (as `Avatar`'s `fill`). */
  fill?: string;
  /** The picture it shows now (a saved one); a file chosen since shows in its place until `src` changes. */
  src?: string;
  /** The picture's words to a reader; left out it is decorative, the button's name saying what it is. */
  alt?: string;
  /** The file types the chooser offers (the file input's `accept`); default any image. */
  accept?: string;
  /** Called with the file a person chose, once it shows as the picture. */
  onFileChange?: (file: File) => void;
  /** The words the initials come from while no picture shows (a person's or workspace's name). */
  children?: ReactNode;
}) {
  const picker = useRef<HTMLInputElement>(null);
  // The chosen file's address, and the `src` it was chosen over: a new `src` (the caller's saved picture) replaces it.
  const [chosen, setChosen] = useState<{ url: string; over: string | undefined } | null>(null);
  useEffect(() => {
    if (!chosen) return;
    return () => URL.revokeObjectURL(chosen.url);
  }, [chosen]);
  const shown = chosen && chosen.over === src ? chosen.url : src;
  return (
    <>
      <Avatar
        {...{ asChild: true }}
        variant="solid"
        shape={shape}
        size={size}
        name={name}
        hue={hue}
        fill={fill}
        className={cn(UPLOAD_CONTROL, className)}
      >
        <button
          type="button"
          aria-label={label}
          disabled={disabled}
          onClick={(event) => {
            onClick?.(event);
            if (!event.defaultPrevented) picker.current?.click();
          }}
          {...props}
        >
          {shown ? <AvatarImage src={shown} alt={alt} /> : null}
          <AvatarFallback>{children}</AvatarFallback>
        </button>
      </Avatar>
      <input
        ref={picker}
        type="file"
        accept={accept}
        tabIndex={-1}
        hidden
        disabled={disabled}
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = '';
          if (!file) return;
          setChosen({ url: URL.createObjectURL(file), over: src });
          onFileChange?.(file);
        }}
      />
    </>
  );
}

/** The props `AvatarUpload` takes, by name. */
export type AvatarUploadProps = ComponentProps<typeof AvatarUpload>;

/**
 * The disc holds two letters at most — one at 20 px and under (`max`) — so a whole name passed in place of initials
 * still fits. Words within the limit are drawn as given, and a count with no letter ("+3") is drawn by `countOf`; longer words show
 * their initials: the first letter of the first and the last word ("Teodora Valk" → "TV"), or one word's first letter
 * ("Wulan" → "W"), or with one allowed the first word's first letter alone ("TV" → "T"), upper-cased, the whole words
 * kept for a screen reader. Anything but a string is the caller's, drawn as given.
 */
function initialsOf(children: ReactNode, max: 1 | 2 = 2, size: string | null | undefined = null): ReactNode {
  const name = wordsOf(children);
  if (name === null) return children;
  if (!/\p{L}/u.test(name)) return countOf(name, size) ?? children;
  if (Array.from(name).length <= max) return children;
  const words = name.split(/\s+/);
  const first = (word: string | undefined) => Array.from(word ?? '')[0] ?? '';
  const shown = (
    words.length > 1 && max > 1 ? first(words[0]) + first(words[words.length - 1]) : first(words[0])
  ).toUpperCase();
  return (
    <>
      <span aria-hidden="true">{shown}</span>
      <span className="sr-only">{name}</span>
    </>
  );
}

/** A count's look at 20 px and under (COUNT_TYPE): its smaller type, the plus dropped at 14 px; null above 20 px. */
function countOf(count: string, size: string | null | undefined): ReactNode {
  const look = size ? COUNT_TYPE[size] : undefined;
  if (!look) return null;
  const shown = look.plus ? count : count.replace(/^\+/, '');
  if (shown === count) return <span className={look.type || undefined}>{count}</span>;
  return (
    <>
      <span aria-hidden="true">{shown}</span>
      <span className="sr-only">{count}</span>
    </>
  );
}

/**
 * The words a colour is taken from when no `name` is given — the avatar's own text, or else the first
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
