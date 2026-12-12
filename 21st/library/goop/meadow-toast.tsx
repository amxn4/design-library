'use client';

import { cva, type VariantProps } from 'class-variance-authority';
import { type ComponentProps, type CSSProperties, isValidElement, type ReactNode, useEffect, useRef } from 'react';
import { Toaster as Region, toast as sonner } from 'sonner';
import { type IconName, ThemeGlyph } from '@/lib/goop/meadow/glyph';
import { cn, partType } from '@/lib/goop/meadow/utils';
import { Button } from '@/components/ui/goop/meadow/button';
import { IconButton, IconButtonIcon } from '@/components/ui/goop/meadow/icon-button';
import { Link } from '@/components/ui/goop/meadow/link';
import { Spinner } from '@/components/ui/goop/meadow/spinner';

export const toastVariants = cva(
  [
    'relative flex w-max max-w-[min(--spacing(95),100%)] overflow-hidden px-4 py-3 rounded-xl',
    'bg-popover/90 backdrop-blur-sm',
    'shadow-[0px_0px_0px_1px_color-mix(in_srgb,var(--scrim)_24.5%,transparent),_0px_1px_1px_-0.5px_color-mix(in_srgb,var(--scrim)_24.5%,transparent),_0px_3px_3px_-1.5px_color-mix(in_srgb,var(--scrim)_24.5%,transparent),_0px_6px_6px_-3px_color-mix(in_srgb,var(--scrim)_24.5%,transparent),_0px_12px_12px_-6px_color-mix(in_srgb,var(--scrim)_16.3%,transparent),_0px_24px_24px_-12px_color-mix(in_srgb,var(--scrim)_16.3%,transparent)]',
    'dark:ring-1 dark:ring-border',
    'text-foreground cursor-default select-none',
  ].join(' '),
  {
    variants: {
      // The notice's kind: its mark, its role and its words, never a fill or an edge of the card.
      variant: { default: '', info: '', success: '', warning: '', destructive: '', loading: '' },
    },
    defaultVariants: { variant: 'default' },
  },
);

/**
 * The notice's kind: `default`; `info`, `success` or `warning`; `destructive` (the error card, an alert); and `loading`
 * (the theme's spinner, shown until it is settled).
 */
export type ToastVariant = 'default' | 'info' | 'success' | 'warning' | 'destructive' | 'loading';

/** The kinds that interrupt a screen reader (an alert); the calm ones wait their turn (a status). */
const isAlert = (kind: ToastVariant) => kind === 'destructive' || kind === 'warning';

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

const TITLE = 'overflow-hidden text-ellipsis font-sans text-base leading-4 font-semibold wrap-break-word select-text';

/** The description: the same 13/16 words at the body weight, in the muted grey. */
const DESCRIPTION = 'font-sans text-base leading-4 wrap-break-word text-muted-foreground select-text';

const DISC = 'flex items-center justify-center size-5 rounded-full';

const CHECK_INK = { x: 2.75, y: 3.75, w: 10.5, h: 8.5, strokeWidth: 2.5 } as const;

/** The error disc's cross: the pack's cross, 8 px of ink centred in the 16 px box at the check's 2.5 px stroke. */
const CROSS_INK = { x: 4, y: 4, w: 8, h: 8, strokeWidth: 2.5 } as const;

const GLYPH_BOX = { w: 16, h: 16 } as const;

function KindDisc({ kind }: { kind: 'success' | 'destructive' }) {
  const success = kind === 'success';
  return (
    <span
      data-slot="toast-badge"
      data-kind={kind}
      aria-hidden="true"
      className={cn(
        DISC,
        success ? 'bg-success-fill text-primary-foreground' : 'bg-destructive text-primary-foreground',
      )}
    >
      <ThemeGlyph
        data-slot="toast-badge-icon"
        icon={success ? 'check' : 'x'}
        box={GLYPH_BOX}
        ink={success ? CHECK_INK : CROSS_INK}
        className="block"
      />
    </span>
  );
}

/**
 * A preview attribute, `data-neutral` on the icon: the named icon drawn as the theme's neutral stand-in. An attribute
 * JSX accepts but no exported type names, so your editor never offers it; read here and kept off the page.
 */
type Specimen = { 'data-neutral'?: boolean };

/**
 * A status icon at the toast's start, a pack icon by its name, for a notice of your own (`mark`); decorative, as the
 * title says what happened.
 *
 * The pack's icon by its own name in a 16 px box, in the muted grey, centred in the start's 20 px box.
 */
export function ToastIndicator({
  className,
  icon,
  ...rest
}: Omit<ComponentProps<typeof ThemeGlyph>, 'icon' | 'box' | 'ink' | 'filled' | 'turns' | 'paints' | 'neutral'> & {
  /** A pack icon name. */
  icon: IconName;
}) {
  const { 'data-neutral': neutral, ...props } = rest as typeof rest & Specimen;
  return (
    <ThemeGlyph
      data-slot="toast-indicator"
      aria-hidden="true"
      // a name left out in plain JS (the types refuse it) still draws the ring
      icon={icon ?? 'circle'}
      {...(neutral === undefined ? {} : { neutral })}
      box={GLYPH_BOX}
      className={cn('block shrink-0 text-muted-foreground', className)}
      {...props}
    />
  );
}

/** The props `ToastIndicator` takes, by name. */
export type ToastIndicatorProps = ComponentProps<typeof ToastIndicator>;

/**
 * A kind's own mark, decorative: the disc for success and error; the pack's triangle and circled i at 20 px for a
 * warning (the warning amber, as every kind's mark wears its kind's colour) and an info (the info colour); the
 * theme's `Spinner` in the muted grey while loading; none for the plain notice.
 */
function kindMark(kind: ToastVariant): ReactNode {
  if (kind === 'success' || kind === 'destructive') return <KindDisc kind={kind} />;
  if (kind === 'loading')
    return <Spinner data-slot="toast-spinner" aria-hidden="true" className="text-muted-foreground" />;
  if (kind === 'warning' || kind === 'info')
    return (
      <ThemeGlyph
        data-slot="toast-indicator"
        data-kind={kind}
        aria-hidden="true"
        icon={kind === 'warning' ? 'triangle-alert' : 'info'}
        box={{ w: 20, h: 20 }}
        className={cn('block shrink-0', kind === 'warning' ? 'text-warning' : 'text-info')}
      />
    );
  return undefined;
}

/**
 * The link a notice ends with (`action={<ToastAction href>Words</ToastAction>}`): the theme's `Link` in the dark ink
 * (`variant="plain"`), its words the children, on the action line under the words. Every anchor prop reaches the link.
 */
export function ToastAction({ className, children, ...props }: ComponentProps<'a'>) {
  // The standing link is a 28 px row; pulled back 6 px above and below, its 16 px words take the line they sit on.
  return (
    <Link variant="plain" {...props} className={cn('-my-1.5 w-fit', className)}>
      {children}
    </Link>
  );
}

/** The props `ToastAction` takes, by name. */
export type ToastActionProps = ComponentProps<typeof ToastAction>;

/**
 * A button a notice ends with (`action={<ToastButton onClick>Undo</ToastButton>}`): the theme's quiet `Button`
 * (`variant="ghost"`, 28 px, grey words that darken under the pointer), pulled back 6 px above and below so its words
 * keep the title's 16 px line — a control acting in place, where `ToastAction` is a link going elsewhere. With no
 * description it stands on the title's line, 12 px after the words; with one, on the action line under them. Every
 * button prop reaches it.
 */
export function ToastButton({ className, variant = 'ghost', size = 'md', ...props }: ComponentProps<typeof Button>) {
  return <Button variant={variant} size={size} className={cn('-my-1.5', className)} {...props} />;
}

/** The props `ToastButton` takes, by name. */
export type ToastButtonProps = ComponentProps<typeof ToastButton>;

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
     * The notice's kind: `default`; `success` or `destructive` (the kind's disc at the start; `destructive` an alert);
     * `warning` or `info` (the kind's icon at the start; `warning` an alert); `loading` (the spinner at the start).
     */
    variant?: ToastVariant;
    /** The notice's few words. */
    title: ReactNode;
    /** A line or two under the title. */
    description?: ReactNode;
    /** A glyph at the start, a `<ToastIndicator icon>`, in place of the kind's mark; not drawn when a `media` is given. */
    mark?: ReactNode;
    /**
     * A 36 px picture at the start, the caller's image, in place of any glyph; a kind given it and no `mark` keeps its
     * mark before the title.
     */
    media?: ReactNode;
    /** What the notice ends with: a `ToastAction` link, or a `ToastButton` (on the title's line with no description). */
    action?: ReactNode;
    /** The close cross's accessible name. */
    closeLabel?: string;
    /**
     * The words a screen reader hears before the title, saying the kind: "Error", "Warning", "Success", "Info" or
     * "Loading" by default, none for the plain notice; an empty string says none.
     */
    kindLabel?: string;
    /** Called when the close cross is pressed; given, the cross is drawn at the end of the title's line. */
    onDismiss?: () => void;
  }) {
  const kind: ToastVariant = variant !== undefined && variant in KIND_WORDS ? variant : 'default';
  const said = kindLabel ?? KIND_WORDS[kind];
  const own = kindMark(kind);
  const glyph = mark ?? (media === undefined ? own : undefined);
  // A kind given a picture and no glyph keeps the picture at its start and shows its mark too, before the title.
  const titled = own !== undefined && media !== undefined && mark === undefined;
  // A `ToastButton` with no description stands on the title's line, 12 px after the words.
  const inline = description === undefined && isValidElement(action) && partType(action) === ToastButton;
  const heading = (
    <span data-slot="toast-title" className={TITLE}>
      {title}
    </span>
  );
  return (
    <div data-slot="toast" data-variant={kind} className={cn(toastVariants({ variant: kind }), className)} {...props}>
      <div data-slot="toast-body" role={isAlert(kind) ? 'alert' : 'status'} className="flex min-w-0 grow">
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
            className="flex self-start shrink-0 pe-2.5 *:size-9 *:shrink-0 *:overflow-clip *:rounded-lg"
          >
            {media}
          </div>
        ) : glyph !== undefined ? (
          <div
            data-slot="toast-icon"
            data-start="icon"
            className="flex items-center justify-center self-start h-5 -ms-1 pe-2.5"
          >
            {glyph}
          </div>
        ) : null}
        <div data-slot="toast-content" className="flex flex-col gap-1 pe-2 text-ellipsis">
          <div data-slot="toast-header" className="flex items-start">
            {titled ? (
              <div data-slot="toast-title-row" className="flex items-start min-w-0 gap-2">
                {own}
                {heading}
              </div>
            ) : (
              heading
            )}
            {inline ? (
              <div data-slot="toast-action" className="flex items-center shrink-0 h-4 ms-auto ps-3">
                {action}
              </div>
            ) : null}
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
        {onDismiss !== undefined ? (
          // The 20 px round cross in a column of its own after the words (the title, the description and the action
          // all stop short of it), 12 px after them, centred on the title's 16 px line.
          <div data-slot="toast-close" className="flex items-center self-start shrink-0 h-4 ms-auto ps-1 -me-2">
            <IconButton variant="ghost" shape="pill" size="xs" aria-label={closeLabel} onClick={() => onDismiss()}>
              <IconButtonIcon icon="x" />
            </IconButton>
          </div>
        ) : null}
      </div>
    </div>
  );
}

/** The props `Toast` takes, by name. */
export type ToastProps = ComponentProps<typeof Toast>;

const OFFSET = 16;
const WIDTH = { '--width': '380px' } as CSSProperties;

const STACK = { visible: 3, gap: 8 } as const;

/**
 * The item (`li[data-sonner-toast]`): the region's width, its card at its end, the theme's font. Only the card takes the
 * pointer, so the room beside a narrow card never covers the page; the library draws the card inside two wrappers
 * (`data-content`, `data-title`), so the rule reaches it at any depth, and never while the item leaves or waits hidden
 * beyond the stack. Its motion, in place of the library's slide: a fade
 * in on the theme's enter timing, out on its exit timing, never a slide (the item stays at its place as it comes and
 * goes: a leaving one is held back by its own height, the step the library moves it by), the others moving to their places on the enter timing. Under reduced motion only the fade moves, and a swipe
 * follows the finger at once. The library's stylesheet is unlayered, so a class that replaces one of its declarations
 * is important (`!`).
 */
const ITEM_MOTION = [
  'data-[mounted=false]:[--y:translateY(0)]!',
  'data-[removed=true]:data-[swipe-out=false]:data-[y-position=bottom]:-translate-y-full',
  'data-[removed=true]:data-[swipe-out=false]:data-[y-position=top]:translate-y-full',
  'transition-[transform,opacity]! duration-base! ease-enter!',
  'data-[removed=true]:duration-fast! data-[removed=true]:ease-exit! data-[removed=true]:pointer-events-none',
  'motion-reduce:transition-[opacity]! data-[swiping=true]:transition-none!',
].join(' ');

const ITEM = [
  'flex justify-end w-(--width) font-sans pointer-events-none',
  '[&:not([data-removed=true]):not([data-visible=false])_[data-slot=toast]]:pointer-events-auto',
  '*:data-[slot=toast]:max-w-full',
  ITEM_MOTION,
].join(' ');

/**
 * The toast region, mounted once near the root of the app, or once per named region (`id`): a polite live region named
 * "Notifications alt+T" (the library's words; Alt+T focuses it, Escape lets it go) that holds the cards `toast()`
 * raises at the bottom-right corner, 16 px in: three at most, in a column 8 px apart, the newest nearest the corner.
 * Its props are the library's `Toaster` props; the theme sets the place, the width, the stack and the unstyled item
 * unless the caller gives its own.
 */
export function Toaster({
  style,
  toastOptions,
  ...props
}: ComponentProps<typeof Region> & {
  /**
   * The region's name: it shows only the notices raised with `toast({ toasterId })` of that name; none, only those
   * raised with no name.
   */
  id?: string;
}) {
  return (
    <Region
      position="bottom-right"
      offset={OFFSET}
      mobileOffset={OFFSET}
      visibleToasts={STACK.visible}
      gap={STACK.gap}
      expand
      style={{ ...WIDTH, ...style }}
      toastOptions={{
        ...toastOptions,
        unstyled: true,
        classNames: {
          ...toastOptions?.classNames,
          toast: cn(ITEM, toastOptions?.classNames?.toast),
        },
      }}
      {...props}
    />
  );
}

/** The props `Toaster` takes, by name. */
export type ToasterProps = ComponentProps<typeof Toaster>;

/**
 * What `toast()` takes: the card's own props, how long it shows (`duration`, ms), which toast it replaces (`id`), the
 * region it shows in (`toasterId`) and whether it draws the close cross (`closeButton`).
 */
export type ToastOptions = Omit<ComponentProps<typeof Toast>, 'id'> & {
  id?: string | number;
  duration?: number;
  /** The region it shows in: the `<Toaster id>` of that name; none, the region with no id. */
  toasterId?: string;
  closeButton?: boolean;
};

/**
 * How long a notice shows by kind, in ms, when the caller gives no `duration`: the plain, success and info notices the
 * library's own 4 s (left to it); a warning and an error 1.6 times as long (6.4 s), as they take longer to read and act
 * on; a loading notice until it is settled (`toast.promise`, or the same `id` raised again), never by a timer.
 */
const LONGER = 6400;
/** A loading notice's window: the longest delay a browser's timer keeps (2^31 - 1 ms, about 24.8 days). */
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
 * `toasterId` picks it). `toast.dismiss(id)` takes the id (no id: every toast). The same `id` raised again changes that
 * card in place (no second card). A warning and an error show 6.4 s, the others the library's 4 s, a loading card until
 * it is settled. With `closeButton` (or an `onDismiss`) the card draws its close cross, which dismisses it. With no
 * `Toaster` mounted it shows nothing and throws nothing. Each takes the card's title alone (`toast('Saved')`,
 * `toast.success('Saved')`) or the whole object (`toast({ title, description, action })`).
 */
export function toast(message: ReactNode | ToastOptions): string | number {
  const { id, duration, toasterId, onDismiss, closeButton, ...card }: ToastOptions = wordsOf(message);
  const shown = durationOf(card.variant, duration);
  const cross = closeButton === true || onDismiss !== undefined;
  return sonner.custom(
    (toastId) => (
      <Toast
        {...card}
        {...(cross
          ? {
              onDismiss: () => {
                onDismiss?.();
                sonner.dismiss(toastId);
              },
            }
          : {})}
      />
    ),
    (toasterId === undefined ? { id, duration: shown } : { id, duration: shown, toasterId }) as Parameters<
      typeof sonner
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
/** The success card: the success disc with its check, a status. */
toast.success = (message: ReactNode | Omit<ToastOptions, 'variant'>) =>
  toast({ ...wordsOf(message), variant: 'success' });
/** The warning card: the pack's triangle, an alert, shown 6.4 s. */
toast.warning = (message: ReactNode | Omit<ToastOptions, 'variant'>) =>
  toast({ ...wordsOf(message), variant: 'warning' });
/** The info card: the pack's circled i in the info colour, a status. */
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
export type PromiseToastOptions<T> = Pick<ToastOptions, 'closeLabel' | 'onDismiss' | 'closeButton'> & {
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
   * an Apple keyboard, Ctrl+Z elsewhere) by default — modifiers `mod`, `ctrl`, `meta`, `alt`, `shift`, then the key,
   * joined by `+`; `false` for none.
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

/**
 * A key chord: its key and modifiers, `mod` being the platform's own (⌘ on an Apple keyboard, Ctrl elsewhere). The
 * smallest reading the undo toast needs, local to this module.
 */
interface Chord {
  key: string;
  mod: boolean;
  ctrl: boolean;
  meta: boolean;
  alt: boolean;
  shift: boolean;
}

/** A chord's words (`mod+z`, `ctrl+shift+z`), or none (`false`, or words with no key). */
function readChord(words: string | false): Chord | null {
  if (words === false) return null;
  const parts = words
    .toLowerCase()
    .split('+')
    .map((part) => part.trim())
    .filter((part) => part !== '');
  const key = parts.pop();
  if (key === undefined) return null;
  const has = (...names: string[]) => names.some((name) => parts.includes(name));
  return {
    key,
    mod: has('mod'),
    ctrl: has('ctrl', 'control'),
    meta: has('meta', 'cmd', 'command'),
    alt: has('alt', 'option'),
    shift: has('shift'),
  };
}

/** Whether a key press is the chord, its `mod` read as ⌘ on an Apple keyboard and Ctrl elsewhere. */
function pressesChord(event: KeyboardEvent, chord: Chord, apple: boolean): boolean {
  const ctrl = chord.ctrl || (chord.mod && !apple);
  const meta = chord.meta || (chord.mod && apple);
  return (
    event.key.toLowerCase() === chord.key &&
    event.ctrlKey === ctrl &&
    event.metaKey === meta &&
    event.altKey === chord.alt &&
    event.shiftKey === chord.shift
  );
}

/** The chord as `aria-keyshortcuts` writes it: `Control+Z`, `Meta+Z`. */
function spokenChord(chord: Chord, apple: boolean): string {
  const keys: string[] = [];
  if (chord.ctrl || (chord.mod && !apple)) keys.push('Control');
  if (chord.meta || (chord.mod && apple)) keys.push('Meta');
  if (chord.alt) keys.push('Alt');
  if (chord.shift) keys.push('Shift');
  keys.push(chord.key.length === 1 ? chord.key.toUpperCase() : chord.key);
  return keys.join('+');
}

/** Whether the page runs on an Apple keyboard's platform (⌘ the command key). */
function onApple(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /mac|iphone|ipad|ipod/i.test(navigator.platform || navigator.userAgent);
}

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

/** Whether a key lands where it is the field's own undo: a text field, a text area or editable content. */
function typing(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable || target.closest('[contenteditable]:not([contenteditable="false"])') !== null)
    return true;
  if (target instanceof HTMLTextAreaElement) return true;
  if (target instanceof HTMLInputElement) return !NOT_TYPED.has(target.type);
  return false;
}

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
  // The region hands the focus back to where it came from whenever the focus leaves it. After an Undo the focus leaves
  // first (the region's hand-back happens now), so the caller's focus in onUndo holds.
  const active = typeof document === 'undefined' ? null : document.activeElement;
  if (how === 'undo' && active instanceof HTMLElement && active.closest('[data-sonner-toaster]') !== null)
    active.blur();
  sonner.dismiss(entry.id);
  if (how === 'undo') entry.onUndo();
  else entry.onCommit?.();
}

function undoKey(event: KeyboardEvent) {
  if (event.defaultPrevented || event.repeat) return;
  const apple = onApple();
  const newest = [...pending.values()]
    .reverse()
    .find((entry) => entry.shortcut !== null && pressesChord(event, entry.shortcut, apple));
  if (newest === undefined || typing(event.target)) return;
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
 * it shows in or the keyboard's focus is inside it.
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
  const apple = onApple();
  const shortcut = entry.shortcut
    ? {
        'aria-keyshortcuts': spokenChord(entry.shortcut, apple),
        'aria-description': spokenChord(entry.shortcut, apple).replace('Meta', 'Command').replace(/\+/g, ' '),
      }
    : {};
  return (
    <Toast
      ref={ref}
      {...card}
      action={
        <ToastButton {...shortcut} onClick={() => settle(entry, 'undo')}>
          {undoLabel}
        </ToastButton>
      }
      {...(onDismiss !== undefined
        ? {
            onDismiss: () => {
              onDismiss();
              settle(entry, 'commit');
            },
          }
        : {})}
    />
  );
}

/**
 * Shows an undo toast for a reversible action the caller has already made on screen (a row archived, moved, deleted)
 * and returns its id: the card with the words of what happened and an Undo `ToastButton`. Undo, or Ctrl/Cmd+Z outside
 * a text field (the newest pending one), calls `onUndo` once; leaving any other way — its window (`duration`, 8 s by
 * default) running out, the cross (`closeButton`), a swipe, `toast.dismiss` — calls `onCommit` once. The window holds
 * while the pointer is over the notices or the keyboard's focus is inside them, and while the page is hidden. The same
 * `id` again replaces the card and restarts the window: the replaced card neither commits nor undoes (its replacement
 * carries the batch: "3 notes archived"). After Undo the toast closes and moves no focus: the caller puts focus back on
 * what it restored. With no `Toaster` mounted it shows nothing, throws nothing and still commits when its window ends.
 * @compose
 * For a reversible archive, delete or move, remove the row at once and call `toast.undo` with what happened, `onUndo`
 * putting it back and `onCommit` sending it; never ask with a dialog first. A plain outcome is `toast()`.
 */
toast.undo = ({
  id,
  duration,
  toasterId,
  onUndo,
  onCommit,
  undoLabel = 'Undo',
  shortcut = 'mod+z',
  closeButton,
  onDismiss,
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
  const cross = closeButton === true || onDismiss !== undefined;
  // The library holds the card open; the window above closes it (a swipe is the library's, and commits).
  const data = { id: key, duration: HELD, onDismiss: () => settle(entry, 'commit') };
  sonner.custom(
    () => (
      <UndoCard {...card} {...(cross ? { onDismiss: () => onDismiss?.() } : {})} entry={entry} undoLabel={undoLabel} />
    ),
    toasterId === undefined ? data : { ...data, toasterId },
  );
  return key;
};
