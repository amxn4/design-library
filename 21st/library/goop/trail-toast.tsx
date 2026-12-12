'use client';

// Toast: the small notice the app raises at a corner of the page: a white card with 12 px corners on a hairline ring
// and a soft shadow, a title, a short description, an accent link with its arrow and a close cross, and at its start a
// picture or a status icon. Looks:
//   the picture toast: a 36 px picture, title, description, link;
//   the error toast (`variant="destructive"`): the red mark, title, two-line description;
//   the title-only toast: the title on its own line height, centred on the mark and the cross; status toasts use the
//   same frame with `ToastIndicator`, a grey pack icon;
//   the kinds `success`, `warning` and `info`: the same card, their pack icon at the start in the theme's meaning
//   colour (the icon alone: the card stays neutral); `loading`: the theme's Spinner there, and no timer until the card
//   is settled — `toast.promise()` turns that same card into the success or the error card.
// The close cross is the theme's IconButton (its quiet 24 px pill, pulled back 6 px all round so it takes the cross's
// 12 px in the row) and the link the theme's Link (`variant="accent"` with its trailing arrow): imported, never drawn
// here. The frame, the body, the rows, the start box and the error mark are the toast's own.
// Its REGION is the `sonner` toast library in its unstyled mode: `Toaster`, mounted once by the app (or once per named
// region, `toast({ toasterId })` raising into it), places, stacks and times the cards `toast()` raises, and the card
// drawn in each item is this component's own. The timer, the swipe and how many show are the library's defaults. The
// motion in and out is the theme's (`ITEM`).
// `toast.undo()` raises the card with a `ToastButton` Undo for a reversible action: committed once when it leaves,
// undone by the button or Ctrl/Cmd+Z; its window is the component's own (the library holds it open), so it pauses on
// hover and on keyboard focus alike.
import { cva, type VariantProps } from 'class-variance-authority';
import { type ComponentProps, type CSSProperties, isValidElement, type ReactNode, useEffect, useRef } from 'react';
import { Toaster as Region, toast as sonner } from 'sonner';
import { MEANING } from '@/lib/goop/trail/character';
import { type Chord, pressesChord, readChord, spokenChord } from '@/lib/goop/trail/chord';
import { ThemeGlyph as Glyph, type IconName } from '@/lib/goop/trail/glyph';
import { boxInk } from '@/lib/goop/trail/icon-box';
import { type TypingFields, typing } from '@/lib/goop/trail/typing';
import { onApple } from '@/lib/goop/trail/apple';
import { cn, partType } from '@/lib/goop/trail/utils';
import { Button } from '@/components/ui/goop/trail/button';
import { IconButton, IconButtonIcon } from '@/components/ui/goop/trail/icon-button';
import { Link, LinkIcon } from '@/components/ui/goop/trail/link';
import { Spinner } from '@/components/ui/goop/trail/spinner';

/**
 * The card: its region's width, 12 px corners, a transparent hairline border that insets the body half a pixel, the
 * white fill (a grey one in dark), 13 px type on a 19.5 px line, the arrow cursor; its ring and shadow on a
 * pseudo-element that ignores the pointer (the theme's hairline ring and its `md` shadow in light, their own dark
 * values in dark); the accent ring when a toaster focuses it.
 */
export const toastVariants = cva(
  [
    'relative w-full rounded-xl border-half border-transparent bg-control text-base cursor-default',
    'after:absolute after:inset-0 after:z-0 after:rounded-[inherit] after:pointer-events-none',
    'after:ring-half after:ring-hairline after:shadow-md',
    'focus-visible:outline-solid focus-visible:outline-1 focus-visible:outline-primary',
    'dark:text-foreground',
    'dark:after:shadow-[0px_3px_8px_0px_lch(0_0_0_/_0.125),_0px_2px_5px_0px_lch(0_0_0_/_0.125),_0px_1px_1px_0px_lch(0_0_0_/_0.125)]' /* kept literal, no theme token: the dark ring and shadow */,
  ].join(' '),
  {
    variants: {
      // The notice's kind: `destructive` (the theme's word for the danger one) is announced as an alert, whatever stands at its start, and draws the red mark there unless the caller gives a
      // glyph (`mark`) of its own; given a picture (`media`) and no glyph, the picture keeps the start and the red mark
      // stands before the title. `success`, `warning`, `info` and `loading` draw their own mark by the same rule. A kind
      // adds no class to the card: it is its mark, its role and its words, never a fill or an edge.
      variant: { default: '', info: '', success: '', warning: '', destructive: '', loading: '' },
    },
    defaultVariants: { variant: 'default' },
  },
);

/**
 * The notice's kind: `default`; `info`, `success` or `warning` (their pack icon in the theme's meaning colour);
 * `destructive` (the error card, an alert with its red mark) — the theme's one set of status words, in its order, as a
 * Badge or an Alert takes them; and `loading` (the theme's spinner, shown until it is settled).
 */
export type ToastVariant = 'default' | 'info' | 'success' | 'warning' | 'destructive' | 'loading';

/** The error card's kind. */
const isError = (kind: ToastVariant) => kind === 'destructive';

/** The kinds that interrupt a screen reader (an alert); the calm ones wait their turn (a status), as Alert's do. */
const isAlert = (kind: ToastVariant) => isError(kind) || kind === 'warning';

/**
 * What a reader hears first, before the title, so the kind is said and not only shown: none for the plain notice.
 * `kindLabel` replaces it (your language's words).
 */
const KIND_WORDS: Readonly<Record<ToastVariant, string>> = {
  default: '',
  success: 'Success',
  warning: 'Warning',
  info: 'Info',
  loading: 'Loading',
  destructive: 'Error',
};

/**
 * The words' rows: their own line height, or for a title alone, its own line height centred on the start and the cross.
 */
const TITLE = 'flow-root overflow-hidden text-base font-medium wrap-anywhere text-foreground line-clamp-2';
const DESCRIPTION =
  'flow-root overflow-hidden text-base font-book leading-tight wrap-anywhere text-muted-foreground line-clamp-3';

/**
 * The error toast's mark (16 px): the pack's circle painted solid in red, 14 px across, with the pack's 6 px cross on
 * it in the card's own fill, as though knocked out of it, at a 1.1 px stroke. Decorative: the title says what went
 * wrong.
 */
function ToastErrorIcon() {
  return (
    <span data-slot="toast-error-icon" aria-hidden="true" className="relative size-4 shrink-0">
      <Glyph
        icon="circle"
        filled
        box={{ w: 16, h: 16 }}
        ink={{ x: 1, y: 1, w: 14, h: 14 }}
        className="absolute inset-0 overflow-hidden text-destructive stroke-destructive"
      />
      <Glyph
        icon="x"
        box={{ w: 8, h: 8 }}
        ink={{ x: 1, y: 1, w: 6, h: 6, strokeWidth: 1.1 }}
        className="absolute top-1 start-1 overflow-hidden stroke-control"
      />
    </span>
  );
}

/**
 * A preview attribute, `data-neutral` on the icon: the named icon drawn as the theme's neutral stand-in. An attribute
 * JSX accepts but no exported type names, so your editor never offers it; read here and kept off the page.
 */
type Specimen = { 'data-neutral'?: boolean };

/** The indicator's 16 px box, and the ink a full icon fills: 14 px in it. */
const INDICATOR_BOX = { w: 16, h: 16 } as const;
const INDICATOR_INK = { x: 1, y: 1.08, w: 14, h: 14 } as const;

/**
 * A status icon at the toast's start, a pack icon by its name; decorative, as the title says what happened.
 *
 * The pack's icon by its own name in a 16 px box with 14 px ink, in the description's grey. Decorative: the title says
 * what happened.
 */
export function ToastIndicator({
  className,
  icon,
  ...rest
}: Omit<ComponentProps<typeof Glyph>, 'icon' | 'box' | 'ink' | 'filled' | 'turns' | 'paints' | 'neutral'> & {
  /** A pack icon name. */
  icon: IconName;
}) {
  const { 'data-neutral': neutral, ...props } = rest as typeof rest & Specimen;
  return (
    <Glyph
      data-slot="toast-indicator"
      aria-hidden="true"
      // a name left out in plain JS (the types refuse it) still draws the ring
      icon={icon ?? 'circle'}
      {...(neutral === undefined ? {} : { neutral })}
      box={INDICATOR_BOX}
      // a small icon (an arrow, a check) keeps the pack's own size in the box (lib/icon-box.ts)
      ink={boxInk(icon ?? 'circle', INDICATOR_INK, INDICATOR_BOX)}
      className={cn('shrink-0 overflow-hidden size-4 stroke-muted-foreground', className)}
      {...props}
    />
  );
}

/** The props `ToastIndicator` takes, by name. */
export type ToastIndicatorProps = ComponentProps<typeof ToastIndicator>;

/** Each status kind's pack icon and its ink: the meaning colour the theme's Alert paints the same icons in. */
const KIND_ICON = {
  success: { icon: 'circle-check', ink: MEANING.good.stroke },
  warning: { icon: 'alert-triangle', ink: MEANING.warn.stroke },
  info: { icon: 'info-circle', ink: 'stroke-info' },
} as const satisfies Partial<Record<ToastVariant, { icon: IconName; ink: string }>>;

/**
 * A kind's own mark (16 px), decorative — the title, and the hidden kind words before it, say what happened: the red
 * mark for an error; the kind's `ToastIndicator` in its meaning colour for success, warning and info; the theme's
 * `Spinner` in the description's grey while loading; none for the plain notice.
 */
function kindMark(kind: ToastVariant): ReactNode {
  if (isError(kind)) return <ToastErrorIcon />;
  if (kind === 'loading')
    return <Spinner data-slot="toast-spinner" aria-hidden="true" className="text-muted-foreground" />;
  if (kind === 'success' || kind === 'warning' || kind === 'info') {
    const own = KIND_ICON[kind];
    return <ToastIndicator data-kind={kind} icon={own.icon} className={own.ink} />;
  }
  return undefined;
}

/**
 * The link a notice ends with (`action={<ToastAction href>Words</ToastAction>}`): the theme's accent `Link` with its
 * trailing arrow, its words the children. Every anchor prop reaches the link.
 */
export function ToastAction({ children, ...props }: ComponentProps<'a'>) {
  return (
    // The accent link is a block-level flex box, so a container column would stretch it; it hugs its words (a caller's
    // `w-full` wins the merge).
    <Link variant="accent" {...props} className={cn('w-fit', props.className)}>
      {children}
      <LinkIcon icon="arrow-up-right" edge="end" />
    </Link>
  );
}

/** The props `ToastAction` takes, by name. */
export type ToastActionProps = ComponentProps<typeof ToastAction>;

const BUTTON_ROOM = 'px-1 -mx-1 max-w-[calc(100%+(--spacing(2)))]';

/**
 * The Undo's tap area on a touch screen (lib/touch-kit.ts), drawn by a pseudo-element that paints nothing, so the card
 * keeps its height: 10 px above and below the 24 px button (44 px) and 14 px before its words, none after them (the
 * button's 4 px of room taken back), where the close cross's own tap area begins — in place of the button's own square
 * of the touch size (centred on it, the square would reach over the cross's): the square's centring and size are taken
 * off it.
 */
const BUTTON_TAP = [
  'touch:before:inset-x-auto touch:before:-inset-y-2.5 touch:before:-start-2.5 touch:before:end-1',
  'touch:before:size-auto touch:before:translate-none',
].join(' ');

/**
 * A button a notice ends with (`action={<ToastButton onClick>Undo</ToastButton>}`): the theme's bare-word `Button`
 * (`variant="text"`, its 8 px corner, 24 px) in the button's own grey ink that darkens under the pointer — a control acting in place,
 * where `ToastAction` is a link going elsewhere. With no description it stands on the title's line, before the cross;
 * with one, on the action line under the words. Every button prop reaches it.
 */
export function ToastButton({
  className,
  variant = 'text',
  shape = 'rounded',
  size = 'sm',
  ...props
}: ComponentProps<typeof Button>) {
  // `rounded`: the bare word's own corner (the button's text cells, its keyboard ring among them), so the ring around
  // Undo has the theme's 8 px corners, not a pill's.
  return (
    <Button variant={variant} shape={shape} size={size} className={cn(BUTTON_ROOM, BUTTON_TAP, className)} {...props} />
  );
}

/** The props `ToastButton` takes, by name. */
export type ToastButtonProps = ComponentProps<typeof ToastButton>;

/**
 * The close cross's tap area on a touch screen (lib/touch-kit.ts), beside a title-line `ToastButton`:
 * 44 px, drawn by nothing, 10 px round its 24 px box — the icon button's own square of the touch size is the same size
 * there, written as insets so it shares the Undo's edge.
 */
const CLOSE_TAP = 'touch:before:-inset-2.5 touch:before:size-auto touch:before:translate-none';

/**
 * The close cross's press, a step past its hover wash: the quiet 24 px pill's own press repeats its hover, so the cross
 * draws the step on itself, as the reply row's buttons and the destructive button do: the pill's hover fill under the
 * theme's strong tint, `background-hover` in light and `border` in dark. Written on the pill's own press chain, so the
 * merge replaces its hover-again wash.
 */
const CLOSE_PRESS = 'active:not-disabled:tinted-strong-background-hover dark:active:not-disabled:tinted-strong-border';

/**
 * A short notice at a corner of the app that confirms an action and goes by itself, with an optional action such as
 * Undo.
 * A notice at a corner of the app: `title` (a few words), an optional `description` (a line or two), an optional
 * `action` — the `ToastAction` link it ends with, or a `ToastButton` (on the title's line when there is no
 * description) — and at its start an optional `media`
 * (a 36 px picture, the caller's image) or `mark` (a 16 px glyph); given both, the picture alone. `variant="destructive"`
 * is announced as an alert and draws the red error mark at its start when the caller gives neither; given a `media` and no
 * `mark`, the picture keeps the start and the red mark stands in the title row before the title; a `mark` of the
 * caller's takes the red mark's place. `success`, `warning`, `info` and `loading` draw their own mark by the same rule
 * (the kind's icon in its meaning colour; the spinner); `warning` is an alert too. A reader hears the kind's word first
 * ("Error", "Warning" …, `kindLabel` in your words). The close cross, named `closeLabel` ("Close"), calls `onDismiss`;
 * the card closes nothing by itself — the caller's toaster does, and places, stacks and times it. `className` reaches
 * the card, which is its caller's width.
 * @compose
 * Raise a notice with `toast`, never by drawing a Toast: every kind takes the title alone or the card's object,
 * `toast.success('Saved')` or `toast.error({ title: 'Couldn’t save', description: 'The server did not answer.' })`
 * (the object also takes `action`, `id` and `duration`). Mount `<Toaster />` once for the whole app, in its root
 * layout, never once per page: `toast()` shows nothing without it.
 */
export function Toast({
  className,
  variant,
  title,
  description,
  mark,
  media,
  action,
  closeLabel = 'Close',
  kindLabel,
  onDismiss,
  ...props
}: Omit<ComponentProps<'div'>, 'title'> &
  Omit<VariantProps<typeof toastVariants>, 'variant'> & {
    /**
     * The notice's kind: `default`; `success`, `warning` or `info` (the kind's icon in its meaning colour at the start;
     * `warning` an alert); `loading` (the spinner at the start); or `destructive`, the error card (an alert, its red mark
     * at the start).
     */
    variant?: ToastVariant;
    /** The notice's few words. */
    title: ReactNode;
    /** A line or two under the title. */
    description?: ReactNode;
    /**
     * A 16 px `<ToastIndicator icon>` at the start, in place of the error toast's red mark; not drawn with `media`.
     */
    mark?: ReactNode;
    /**
     * A 36 px picture of yours at the start, in place of any glyph. That error toast is still an alert.
     */
    media?: ReactNode;
    /** What the notice ends with: a `ToastAction` link or a `ToastButton`. */
    action?: ReactNode;
    /** The close cross's accessible name. */
    closeLabel?: string;
    /**
     * The kind's words a screen reader hears before the title ("Error", "Success"… by default); an empty string says
     * none.
     */
    kindLabel?: string;
    /** Called when the close cross is pressed. */
    onDismiss?: () => void;
  }) {
  const kind: ToastVariant = variant !== undefined && variant in KIND_WORDS ? variant : 'default';
  const said = kindLabel ?? KIND_WORDS[kind];
  const own = kindMark(kind);
  const glyph = mark ?? (media === undefined ? own : undefined);
  // A toast of a kind given a picture and no icon keeps the picture at its start and shows its kind's mark too, before
  // the title, 8 px from its words (the error toast's red mark, the kinds' own the same way).
  const titled = own !== undefined && media !== undefined && mark === undefined;
  // A `ToastButton` with no description stands on the title's line, before the cross; the card keeps the
  // lone title's look, and the button and the cross centre on the title's FIRST line when it wraps.
  const inline = description === undefined && isValidElement(action) && partType(action) === ToastButton;
  const lone = description === undefined && (action === undefined || inline);
  const heading = (
    <span data-slot="toast-title" className={cn(TITLE, lone ? 'leading-auto' : 'leading-tight')}>
      {title}
    </span>
  );
  const close = (
    <IconButton
      variant="ghost"
      shape="pill"
      size="sm"
      aria-label={closeLabel}
      onClick={onDismiss === undefined ? undefined : () => onDismiss()}
      className={cn('-m-1.5', CLOSE_PRESS, inline && CLOSE_TAP)}
    >
      <IconButtonIcon icon="x" box={{ w: 12, h: 12 }} ink={{ x: 2.06, y: 2.06, w: 7.87, h: 7.87, strokeWidth: 1.25 }} />
    </IconButton>
  );
  return (
    <div data-slot="toast" data-variant={kind} className={cn(toastVariants({ variant: kind }), className)} {...props}>
      <div
        data-slot="toast-body"
        role={isAlert(kind) ? 'alert' : 'status'}
        className={cn('flex p-3 gap-2', lone ? 'items-center' : 'items-start')}
      >
        {/* The kind's word, for a reader alone: out of the row's flow, so the card is drawn as without it. */}
        {said ? (
          <span data-slot="toast-status" className="sr-only">
            {`${said}: `}
          </span>
        ) : null}
        {media !== undefined ? (
          <div
            data-slot="toast-media"
            data-start="media"
            className="flex items-start justify-center shrink-0 *:size-9 *:shrink-0 *:overflow-clip *:rounded-[20%]"
          >
            {media}
          </div>
        ) : glyph !== undefined ? (
          <div
            data-slot="toast-icon"
            data-start="icon"
            className="flex items-center justify-center shrink-0 size-4 rounded-full"
          >
            {glyph}
          </div>
        ) : null}
        <div data-slot="toast-content" className="flex flex-col grow min-w-0 gap-1.5">
          <div
            data-slot="toast-header"
            className={inline ? 'flex items-start' : cn('flex justify-between', lone && 'items-center')}
          >
            {titled ? (
              <div
                data-slot="toast-title-row"
                className={cn('flex min-w-0 gap-2', lone ? 'items-center' : 'items-start')}
              >
                {own}
                {heading}
              </div>
            ) : (
              heading
            )}
            {inline ? (
              // On the title's line: its own line box in the title's type, the 24 px button centred on it; 12 px off
              // the cross's slot (16 px on a phone and on a touch screen, where the two tap areas meet and never
              // overlap).
              <div
                data-slot="toast-action"
                className="flex items-center shrink-0 h-lh ms-auto ps-3 me-3 touch:me-4 text-base leading-auto"
              >
                {action}
              </div>
            ) : null}
            {/* The cross in a 12 px box at a 1.25 px stroke. Beside a title-line button its slot is the title's */
            /* first line, so the cross sits where a lone title's does. */}
            <div
              data-slot="toast-close"
              className={
                inline
                  ? 'flex items-center shrink-0 me-0.5 h-lh text-base leading-auto'
                  : cn('flex items-start shrink me-0.5', lone ? 'h-3' : 'h-4')
              }
            >
              {close}
            </div>
          </div>
          {description !== undefined ? (
            <span data-slot="toast-description" className={DESCRIPTION}>
              {description}
            </span>
          ) : null}
          {action !== undefined && !inline ? (
            <div data-slot="toast-action" className="flex items-center mt-1">
              {action}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

/** The props `Toast` takes, by name. */
export type ToastProps = ComponentProps<typeof Toast>;

/**
 * The region's place: at the bottom right, its right edge 24 px in and its bottom 52 px up on wide screens; on a phone
 * the library's own 16 px all round. The item is 384 px wide on wide screens; on a phone the library spans it across,
 * 16 px in from each side.
 */
const OFFSET = { right: 24, bottom: 52 };
const PHONE_OFFSET = 16;
const WIDTH = { '--width': '384px' } as CSSProperties;

/**
 * The stack: how many notices show at once (the rest wait until one leaves) and the step, in px, each older one sits
 * behind the one in front of it (fanned out on hover, the gap between them). The library's own three and 14 px, stated
 * here once.
 */
const STACK = { visible: 3, gap: 14 } as const;

/**
 * The item (`li[data-sonner-toast]`): the region's width, and the theme's font (the library's region sets its own). Its
 * motion is the theme's, in place of the library's whole-height slide: it rises in from two spacing steps toward its
 * edge, at 97 % and under a small blur, on the theme's slow step and its ease-out; a leaving item falls away on the
 * shorter base step, inside the time the library keeps it, and ignores presses; the older ones fold back and fan out on
 * the slow timing. Only transform, translate, scale, opacity and filter move, never the height. Under reduced motion
 * only opacity moves, and a swipe follows the finger at once. The library's stylesheet is unlayered, so a class that
 * replaces one of its declarations is important (`!`).
 */
const ITEM_MOTION = [
  'data-[mounted=false]:[--y:none]! data-[mounted=false]:translate-y-2',
  'data-[mounted=false]:data-[y-position=top]:-translate-y-2 data-[mounted=false]:scale-97 data-[mounted=false]:blur-xs',
  'transition-[transform,translate,scale,opacity,filter]! duration-slow! ease-enter!',
  'data-[removed=true]:duration-base! data-[removed=true]:ease-exit! data-[removed=true]:pointer-events-none',
  'motion-reduce:transition-[opacity]! data-[swiping=true]:transition-none!',
].join(' ');

/**
 * An older notice folded behind: the library gives its item the front one's height, so the card fills its item (through
 * the library's two wrappers around it, `WRAPPER`) and its words fade out, ignoring presses, so a taller older card no
 * longer shows below a shorter front one. Shown whole again when the stack fans out.
 */
const ITEM_FOLD = [
  '[&_[data-slot=toast]]:h-full [&_[data-slot=toast-body]]:transition-[opacity]',
  '[&_[data-slot=toast-body]]:duration-slow [&_[data-slot=toast-body]]:ease-enter',
  'data-[front=false]:data-[expanded=false]:[&_[data-slot=toast-body]]:opacity-0',
  'data-[front=false]:data-[expanded=false]:[&_[data-slot=toast-body]]:pointer-events-none',
].join(' ');

const ITEM = ['w-(--width) font-sans', ITEM_MOTION, ITEM_FOLD].join(' ');

/** The library's content and title boxes round a custom card: the item's height, handed down to the card. */
const WRAPPER = 'h-full';

/**
 * The toast region, mounted once near the root of the app, or once per named region (`id`): a polite live region named
 * "Notifications alt+T" (the library's words; Alt+T focuses it, Escape lets it go) that holds the cards `toast()`
 * raises at the bottom right, the newest in front: three at most, the older ones folded behind it, a little smaller and
 * higher, and fanned out on hover. Its props are the library's `Toaster` props; the theme sets the place, the width,
 * the stack and the unstyled item unless the caller gives its own.
 */
export function Toaster({
  style,
  toastOptions,
  ...props
}: ComponentProps<typeof Region> & {
  /**
   * The region's name: it shows only the notices raised with `toast({ toasterId })` of that name.
   */
  id?: string;
}) {
  return (
    <Region
      position="bottom-right"
      offset={OFFSET}
      mobileOffset={PHONE_OFFSET}
      visibleToasts={STACK.visible}
      gap={STACK.gap}
      style={{ ...WIDTH, ...style }}
      toastOptions={{
        ...toastOptions,
        unstyled: true,
        classNames: {
          ...toastOptions?.classNames,
          toast: cn(ITEM, toastOptions?.classNames?.toast),
          content: cn(WRAPPER, toastOptions?.classNames?.content),
          title: cn(WRAPPER, toastOptions?.classNames?.title),
        },
      }}
      {...props}
    />
  );
}

/** The props `Toaster` takes, by name. */
export type ToasterProps = ComponentProps<typeof Toaster>;

/**
 * What `toast()` takes: the card's own props, how long it shows (`duration`, ms), which toast it replaces (`id`) and
 * the region it shows in (`toasterId`).
 */
export type ToastOptions = Omit<ComponentProps<typeof Toast>, 'id'> & {
  id?: string | number;
  duration?: number;
  /** The region it shows in: the `<Toaster id>` of that name; none, the region with no id. */
  toasterId?: string;
};

/**
 * How long a notice shows by kind, in ms, when the caller gives no `duration`: the plain, success and info notices the
 * library's own 4 s (left to it); a warning and an error 1.6 times as long (6.4 s), as they take longer to read and act
 * on; a loading notice until it is settled (`toast.promise`, or the same `id` raised again), never by a timer.
 */
const LONGER = 6400;
/**
 * A loading notice's window: the longest delay a browser's timer keeps (2^31 - 1 ms, about 24.8 days; a longer one
 * fires at once), so the notice stays until it is settled. Not an endless number: the theme's own files keep that word
 * for its motion's named loops.
 */
const UNTIL_SETTLED = 2 ** 31 - 1;
const durationOf = (kind: ToastVariant | null | undefined, duration: number | undefined) =>
  duration !== undefined
    ? duration
    : kind === 'loading'
      ? UNTIL_SETTLED
      : kind === 'warning' || kind === 'destructive'
        ? LONGER
        : undefined;

/**
 * Shows a toast card in the app's `Toaster` and returns its id; `toast.error(…)` (the toast library's own name) or
 * `toast.destructive(…)` (the theme's status word) shows the error card; `toast.success`, `toast.warning`, `toast.info`
 * and `toast.loading` the other kinds. The card sits in the `Toaster` mounted once (or one per named region:
 * `toasterId` picks it), a tab stop; its close cross dismisses it after the caller's `onDismiss`. `toast.dismiss(id)`
 * takes the id (no id: every toast). The same `id` raised again changes that card in place (no second card). A warning
 * and an error show 6.4 s, the others the library's 4 s, a loading card until it is settled. With no `Toaster` mounted
 * it shows nothing and throws nothing. Each takes the card's title alone (`toast('Saved')`, `toast.success('Saved')`)
 * or the whole object (`toast({ title, description, action })`).
 */
export function toast(message: ReactNode | ToastOptions): string | number {
  const { id, duration, toasterId, onDismiss, ...card }: ToastOptions = wordsOf(message);
  const shown = durationOf(card.variant, duration);
  // No target: today's object, byte for byte; a target: the library's own key, which its named region filters on.
  return sonner.custom(
    (toastId) => (
      <Toast
        tabIndex={0}
        {...card}
        onDismiss={() => {
          onDismiss?.();
          sonner.dismiss(toastId);
        }}
      />
    ),
    (toasterId === undefined ? { id, duration: shown } : { id, duration: shown, toasterId }) as Parameters<
      typeof sonner.custom
    >[1],
  );
}
toast.dismiss = (id?: string | number) => {
  // An undo toast taken away by the caller commits its action first (its library callback is a swipe's alone).
  for (const entry of [...pending.values()]) if (id === undefined || entry.id === id) settle(entry, 'commit');
  return sonner.dismiss(id);
};
toast.error = (message: ReactNode | Omit<ToastOptions, 'variant'>) =>
  toast({ ...wordsOf(message), variant: 'destructive' });
/** The error card under the theme's status word: the same card as `toast.error`. */
toast.destructive = (message: ReactNode | Omit<ToastOptions, 'variant'>) =>
  toast({ ...wordsOf(message), variant: 'destructive' });
/** The success card: the circled check in the meaning colour, a status. */
toast.success = (message: ReactNode | Omit<ToastOptions, 'variant'>) =>
  toast({ ...wordsOf(message), variant: 'success' });
/** The warning card: the triangle in the meaning colour, an alert, shown 6.4 s. */
toast.warning = (message: ReactNode | Omit<ToastOptions, 'variant'>) =>
  toast({ ...wordsOf(message), variant: 'warning' });
/** The info card: the circled i in the info colour, a status. */
toast.info = (message: ReactNode | Omit<ToastOptions, 'variant'>) => toast({ ...wordsOf(message), variant: 'info' });
/**
 * The loading card: the spinner at its start, shown until it is settled — raise the same `id` again with its outcome
 * (or use `toast.promise`), or `toast.dismiss(id)`.
 */
toast.loading = (message: ReactNode | Omit<ToastOptions, 'variant'>) =>
  toast({ ...wordsOf(message), variant: 'loading' });

/**
 * One of `toast.promise`'s cards: its title alone (`'Saved'`), or the card's words and action
 * (`{ title, description, action }`).
 */
export type PromiseToastMessage =
  | ReactNode
  | Pick<ToastOptions, 'title' | 'description' | 'action' | 'mark' | 'media' | 'kindLabel'>;

/** What `toast.promise` takes beside the work: the three cards, and the id, region and length of the settled one. */
export type PromiseToastOptions<T> = Pick<ToastOptions, 'closeLabel' | 'onDismiss'> & {
  /** The card while the work runs: the spinner, no timer. */
  loading: PromiseToastMessage;
  /** The card it turns into when the work succeeds: given the result, or a function of it. */
  success: PromiseToastMessage | ((value: T) => PromiseToastMessage);
  /** The card it turns into when the work fails: given the reason, or a function of it. */
  error: PromiseToastMessage | ((reason: unknown) => PromiseToastMessage);
  /** The card's id (one of its own when left out), so it can be dismissed or raised again. */
  id?: string | number;
  /** The region it shows in: the `<Toaster id>` of that name. */
  toasterId?: string;
  /** How long the settled card shows, in ms (the kind's own length when left out). */
  duration?: number;
};

/** A message's card words: a bare title, or the words given as an object (an object with a `title`). */
function wordsOf(
  message: PromiseToastMessage | Omit<ToastOptions, 'variant'>,
): Pick<ToastOptions, 'title'> & Partial<ToastOptions> {
  if (message !== null && typeof message === 'object' && !isValidElement(message) && 'title' in message) return message;
  return { title: message as ReactNode };
}

let promiseCount = 0;

/**
 * Shows the loading card while `work` runs (a promise, or a function that starts one) and turns that SAME card — the
 * same id, no second card — into the success card when it resolves or the error card when it rejects; each card is a
 * title or `{ title, description, action }`, and the success and error ones may be functions of the result or the
 * reason. Returns the card's id. The work's own promise is left to the caller (a rejection is shown, not thrown again
 * here).
 * @compose
 * For a save, an upload or an invite whose time is unknown, call `toast.promise(save(), { loading: 'Saving…',
 * success: 'Saved', error: (reason) => ({ title: 'Couldn’t save', description: String(reason) }) })`; never raise a
 * second toast for the outcome by hand.
 */
toast.promise = <T,>(work: Promise<T> | (() => Promise<T>), options: PromiseToastOptions<T>): string | number => {
  const { loading, success, error, id, toasterId, duration, ...shared } = options;
  const key = id ?? `promise-${++promiseCount}`;
  const raise = (variant: ToastVariant, message: PromiseToastMessage, length?: number) =>
    toast({
      ...shared,
      ...wordsOf(message),
      variant,
      id: key,
      ...(toasterId === undefined ? {} : { toasterId }),
      ...(length === undefined ? {} : { duration: length }),
    });
  raise('loading', loading);
  const running = typeof work === 'function' ? work() : work;
  running.then(
    (value) => {
      raise('success', typeof success === 'function' ? success(value) : success, duration);
    },
    (reason: unknown) => {
      raise('destructive', typeof error === 'function' ? error(reason) : error, duration);
    },
  );
  return key;
};

/**
 * What `toast.undo()` takes: everything `toast()` does but the `action`, which is its Undo, and the action's two ends.
 */
export type UndoToastOptions = Omit<ToastOptions, 'action'> & {
  /** Puts the action back: called once, when Undo is pressed or the shortcut is used. */
  onUndo: () => void;
  /**
   * Sends the action: called once, when the toast leaves any other way — its window ends, the cross, a swipe,
   * `toast.dismiss`. Never after `onUndo`, and never for a toast replaced by one with the same `id`.
   */
  onCommit?: () => void;
  /** The button's words. */
  undoLabel?: string;
  /**
   * The chord that undoes the newest pending undo toast that allows it, never from inside a text field: `mod+z` (⌘Z on
   * an Apple keyboard, Ctrl+Z elsewhere) by default, in the theme's one chord grammar; `false` for none.
   */
  shortcut?: string | false;
};

/**
 * How long an undo toast waits before it commits, in ms: twice a plain notice's 4 s, so a person can read it, decide
 * and reach the button. A code constant, not a token.
 */
const UNDO_WINDOW = 8000;

/**
 * The longest a browser's timer waits, in ms (2^31 − 1, about 24 days): how long the library is told to keep an undo
 * card, so that only the component's own window — which pauses on focus as well — ever closes it.
 */
const HELD = 2 ** 31 - 1;

/** An undo toast not yet settled: its window (what is left of it, held while anything holds it) and its two ends. */
interface Pending {
  id: string | number;
  onUndo: () => void;
  onCommit: (() => void) | undefined;
  shortcut: Chord | null;
  remaining: number;
  started: number;
  timer: ReturnType<typeof setTimeout> | undefined;
  holds: Set<'card' | 'hidden'>;
  settled: boolean;
}

/** The pending undo toasts, the newest last (a replacement moves to the end). */
const pending = new Map<string | number, Pending>();
let undoCount = 0;

function run(entry: Pending) {
  if (entry.settled || entry.timer !== undefined || entry.holds.size > 0) return;
  // a window longer than a browser's timer can wait never runs out (past it a timer fires at once)
  if (!(entry.remaining <= HELD)) return;
  entry.started = Date.now();
  entry.timer = setTimeout(() => {
    entry.timer = undefined;
    settle(entry, 'commit');
  }, entry.remaining);
}

function hold(entry: Pending, reason: 'card' | 'hidden') {
  entry.holds.add(reason);
  if (entry.timer === undefined) return;
  clearTimeout(entry.timer);
  entry.timer = undefined;
  entry.remaining = Math.max(0, entry.remaining - (Date.now() - entry.started));
}

function release(entry: Pending, reason: 'card' | 'hidden') {
  entry.holds.delete(reason);
  run(entry);
}

/** Ends a pending undo toast once: undone, committed, or replaced (silently: its replacement carries the action). */
function settle(entry: Pending, how: 'undo' | 'commit' | 'replace') {
  if (entry.settled) return;
  entry.settled = true;
  clearTimeout(entry.timer);
  entry.timer = undefined;
  if (pending.get(entry.id) === entry) pending.delete(entry.id);
  if (how === 'replace') return;
  // The region hands the focus back to where it came from whenever the focus leaves it — also when the caller moves it
  // to the row it restored. After an Undo the focus leaves first (the region's hand-back happens now), so the caller's
  // focus in onUndo holds.
  const active = typeof document === 'undefined' ? null : document.activeElement;
  if (how === 'undo' && active instanceof HTMLElement && active.closest('[data-sonner-toaster]') !== null)
    active.blur();
  sonner.dismiss(entry.id);
  if (how === 'undo') entry.onUndo();
  else entry.onCommit?.();
}

const isMac = () => onApple();

/** Input types that take no typing, where the page's Ctrl/Cmd+Z is still the toast's. */
const NOT_TYPED = new Set([
  'button',
  'checkbox',
  'color',
  'file',
  'hidden',
  'image',
  'radio',
  'range',
  'reset',
  'submit',
]);

/** Where a key is the field's own undo: a text field, a text area or editable content (never a select). */
const TYPED: TypingFields = { untyped: NOT_TYPED, select: false };

function undoKey(event: KeyboardEvent) {
  if (event.defaultPrevented || event.repeat) return;
  const apple = isMac();
  const newest = [...pending.values()]
    .reverse()
    .find((entry) => entry.shortcut !== null && pressesChord(event, entry.shortcut, apple));
  if (newest === undefined || typing(event.target, TYPED)) return;
  event.preventDefault();
  settle(newest, 'undo');
}

function hidden() {
  for (const entry of pending.values()) {
    if (document.hidden) hold(entry, 'hidden');
    else release(entry, 'hidden');
  }
}

let listening = false;
/** The page's two listeners, put on once, the first time an undo toast is raised. */
function listen() {
  if (listening || typeof document === 'undefined') return;
  listening = true;
  document.addEventListener('keydown', undoKey);
  document.addEventListener('visibilitychange', hidden);
}

/**
 * The undo toast's card: the component's `Toast` with its Undo, holding its window while the pointer is over the region
 * it shows in or the keyboard's focus is inside it (the region's own rule for every notice, and the card's focus too).
 */
function UndoCard({
  entry,
  undoLabel,
  onDismiss,
  ...card
}: Omit<ComponentProps<typeof Toast>, 'action'> & { entry: Pending; undoLabel: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = ref.current;
    if (element === null) return;
    const area = element.closest<HTMLElement>('[data-sonner-toaster]') ?? element;
    let pointer = area.matches(':hover');
    let focus = area.contains(document.activeElement);
    const sync = () => (pointer || focus ? hold(entry, 'card') : release(entry, 'card'));
    const enter = () => {
      pointer = true;
      sync();
    };
    const leave = () => {
      pointer = false;
      sync();
    };
    const focusIn = () => {
      focus = true;
      sync();
    };
    const focusOut = (event: FocusEvent) => {
      focus = event.relatedTarget instanceof Node && area.contains(event.relatedTarget);
      sync();
    };
    sync();
    area.addEventListener('pointerenter', enter);
    area.addEventListener('pointerleave', leave);
    area.addEventListener('focusin', focusIn);
    area.addEventListener('focusout', focusOut);
    return () => {
      area.removeEventListener('pointerenter', enter);
      area.removeEventListener('pointerleave', leave);
      area.removeEventListener('focusin', focusIn);
      area.removeEventListener('focusout', focusOut);
      release(entry, 'card');
    };
  }, [entry]);
  const mac = isMac();
  const shortcut = entry.shortcut
    ? {
        'aria-keyshortcuts': spokenChord(entry.shortcut, mac),
        'aria-description': spokenChord(entry.shortcut, mac).replace('Meta', 'Command').replace(/\+/g, ' '),
      }
    : {};
  return (
    <Toast
      ref={ref}
      tabIndex={0}
      {...card}
      action={
        <ToastButton {...shortcut} onClick={() => settle(entry, 'undo')}>
          {undoLabel}
        </ToastButton>
      }
      onDismiss={() => {
        onDismiss?.();
        settle(entry, 'commit');
      }}
    />
  );
}

/**
 * Shows an undo toast for a reversible action the caller has already made on screen (a row archived, moved, deleted)
 * and returns its id: the card with the words of what happened and an Undo `ToastButton`. Undo, or Ctrl/Cmd+Z outside
 * a text field (the newest pending one), calls `onUndo` once; leaving any other way — its window (`duration`, 8 s by
 * default) running out, the cross, a swipe, `toast.dismiss` — calls `onCommit` once. The window holds while the pointer
 * is over the notices or the keyboard's focus is inside them, and while the page is hidden. The same `id` again
 * replaces the card and restarts the window: the replaced card neither commits nor undoes (its replacement carries the
 * batch: "3 conversations archived"). After Undo the toast closes and moves no focus: the caller puts focus back on what
 * it restored. With no `Toaster` mounted it shows nothing, throws nothing and still commits when its window ends.
 * @compose
 * For a reversible archive, delete or move, remove the row at once and call `toast.undo` with what happened, `onUndo`
 * putting it back and `onCommit` sending it; never ask with a dialog first. A plain outcome is `toast()`; an action that
 * cannot be undone is an AlertDialog's.
 */
toast.undo = ({
  id,
  duration,
  toasterId,
  onUndo,
  onCommit,
  undoLabel = 'Undo',
  shortcut = 'mod+z',
  ...card
}: UndoToastOptions): string | number => {
  const key = id ?? `undo-${++undoCount}`;
  const previous = pending.get(key);
  if (previous !== undefined) settle(previous, 'replace');
  const entry: Pending = {
    id: key,
    onUndo,
    onCommit,
    shortcut: readChord(shortcut),
    remaining: duration ?? UNDO_WINDOW,
    started: 0,
    timer: undefined,
    holds: new Set(),
    settled: false,
  };
  pending.set(key, entry);
  listen();
  if (typeof document !== 'undefined' && document.hidden) entry.holds.add('hidden');
  run(entry);
  // The library holds the card open; the window above closes it (a swipe is the library's, and commits).
  const data = { id: key, duration: HELD, onDismiss: () => settle(entry, 'commit') };
  sonner.custom(
    () => <UndoCard {...card} entry={entry} undoLabel={undoLabel} />,
    toasterId === undefined ? data : { ...data, toasterId },
  );
  return key;
};
