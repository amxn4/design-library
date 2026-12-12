'use client';

// ToggleButton: a button that stays pressed or unpressed (`aria-pressed`), on Radix's Toggle. `size`: `md`, the 28 px
// icon toggle holding one 14 px icon (a star), and `lg`, the same toggle one step larger (32 px, a 16 px icon, 13 px
// words), as the button steps. `shape="circle"` is the round box holding its words (an initial) as its children, the
// type set on the root: 32 px with a border at `lg`, 28 px at `md`. The pressed fill is a STATE, never a value: the
// accent fill and text colour on `aria-pressed`, shared by both sizes and shapes. Other looks on `variant`, each one
// step larger at `size="lg"` (the round box is the default look's alone):
//   chip     a display-options popover's 24 px round chip holding a short property name; pressed, the light grey fill
//            and darker words;
//   outline  the 28 px side-panel toggle, one control (the owner's ruling of 11 Nov folded its bare `soft` look into
//            it): unpressed (its panel hidden), the surface fill, a half-pixel ring and a soft shadow, its icon in a
//            muted grey; pressed (its panel shown, `aria-expanded`), the grey fill, the dark text colour and a
//            half-pixel ring. It holds the pack's side-panel layout,
//            `ToggleButtonIcon icon="layout-sidebar-right" pressedIcon="layout-sidebar-right-filled"`, in the toggle's
//            own colour.
import { cva, type VariantProps } from 'class-variance-authority';
import { Toggle as TogglePrimitive } from 'radix-ui';
import {
  Children,
  type ComponentProps,
  createContext,
  isValidElement,
  type ReactNode,
  useContext,
  useState,
} from 'react';
import { titleWhenWordsCut, withWords } from '@/lib/goop/trail/button-kit';
import { ThemeGlyph as Glyph, type IconName } from '@/lib/goop/trail/glyph';
import { useNameTip } from '@/lib/goop/trail/name-tip';
import { TOUCH_BOX, TOUCH_HIT } from '@/lib/goop/trail/touch-kit';
import { cn } from '@/lib/goop/trail/utils';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/goop/trail/tooltip';

/**
 * The side-panel toggle pressed (its panel shown): the grey fill, the dark text colour and a half-pixel ring on a
 * pseudo-element; disabled, the grey text colour, written for the pressed look so the pressed colour yields to it.
 * Read on `data-state="on"` as well as `aria-pressed`: a toggle sets both, and a caller's own button sets `aria-pressed`
 * alone. A ToggleGroup's item that is on wears the same look, written in its own module (toggle-group.tsx).
 */
const SIDE_PANEL_PRESSED = [
  'aria-pressed:bg-tint-strong aria-pressed:text-foreground aria-pressed:after:ring-hairline-strong',
  'aria-pressed:after:ring-half',
  'data-[state=on]:bg-tint-strong data-[state=on]:text-foreground data-[state=on]:after:ring-hairline-strong',
  'data-[state=on]:after:ring-half',
  'aria-pressed:disabled:text-muted-foreground data-[state=on]:disabled:text-muted-foreground',
].join(' ');

/**
 * The icon toggle's wash under the pointer while it is off: the muted
 * fill and the dark text colour; in dark, the see-through lighter tint, as a row's dark hover is (the muted fill is near
 * black there, darker than the page under it). Off is neither `aria-pressed` nor `data-state="on"` (a ToggleGroup item
 * sets the state alone), so a pressed fill keeps its look on hover, written out rather than relying on Tailwind's class
 * order. The `:is(.dark *)` variant is the more specific, so in dark it wins over the muted fill.
 */
const UNPRESSED_WASH = [
  'hover:not-disabled:not-aria-pressed:not-data-[state=on]:bg-muted',
  'hover:not-disabled:not-aria-pressed:not-data-[state=on]:text-foreground',
  'active:not-disabled:not-aria-pressed:not-data-[state=on]:bg-muted',
  'active:not-disabled:not-aria-pressed:not-data-[state=on]:text-foreground',
  'dark:hover:not-disabled:not-aria-pressed:not-data-[state=on]:bg-tint',
  'dark:active:not-disabled:not-aria-pressed:not-data-[state=on]:bg-tint',
  'hover:motion-press active:motion-press',
].join(' ');

/** The toggle's classes by look, for a caller that draws its own toggle. */
export const toggleButtonVariants = cva(
  [
    // `group/toggle-button`: a named group for its own icon. A bare `group-*` would answer any group around the toggle
    // (a disclosure, a card of yours), so hovering anywhere in it would darken a pressed star on the accent. The bare
    // `group` stays for a caller's own content inside the toggle.
    'group group/toggle-button flex items-center justify-center shrink-0 relative rounded-pill select-none whitespace-nowrap',
    // It hugs what it holds wherever it is placed: a flex column, grid cell or card never stretches it (a full-width
    // one is the caller's `w-full`, which wins the merge), and it never grows past its box.
    'w-fit max-w-full',
    // Its colours change on the entry purpose (the press purpose's 0 ms under the pointer); a press moves nothing.
    'text-center align-top transition-[border,background-color,color,opacity] motion-enter',
    'motion-reduce:transition-none',
    // The words' weight: the root holds its words itself (each look's size step and line height below; the line height
    // after the step, which would otherwise take it over in the class merge).
    'font-medium',
    // The keyboard ring, shared by every look.
    'focus-visible:outline-solid focus-visible:outline-1 focus-visible:outline-ring',
    // Disabled: the round box's dimming, shared by the icon toggle and the chip. Every pointer class is
    // `not-disabled:`, so no hover wash or ink shows through the dimming.
    'disabled:opacity-disabled-soft',
  ].join(' '),
  {
    variants: {
      variant: {
        // The icon toggle and the round box: their box, type and ink are each size's and shape's own (below).
        default: [
          'px-0.5',
          // Pressed: the accent fill, text colour and transparent hairline border.
          'aria-pressed:bg-primary aria-pressed:text-primary-foreground',
          'aria-pressed:border-half aria-pressed:border-transparent',
        ].join(' '),
        // The display-options chip: a 24 px round white pill 8 px beside its words, 12 px at weight 500 in grey, its
        // half-pixel ring and shadow on a pseudo-element. The 4 px gaps around it are its row's to set (a part never
        // places itself among its neighbours). Pressed: the light grey fill, the dark text colour and the ring alone.
        // No hover look. In dark the ring is the select chip's dark one, `hairline`, so the chips of one filter row
        // match.
        chip: [
          'border-half border-transparent bg-background bg-clip-padding',
          'text-sm leading-auto text-muted-foreground',
          'after:absolute after:inset-0 after:rounded-pill after:pointer-events-none after:select-none',
          'after:transition-[box-shadow] after:motion-enter after:ring-half after:ring-hairline-subtle after:shadow-xs',
          'dark:after:ring-hairline',
          'aria-pressed:tinted-background aria-pressed:text-foreground',
          'aria-pressed:after:shadow-none aria-pressed:after:ring-hairline-subtle',
          'aria-pressed:after:ring-half',
        ].join(' '),
        // The side-panel toggle. Unpressed (its panel hidden): the surface fill, the dark text colour, a half-pixel ring
        // and a soft shadow on a pseudo-element, its icon (a direct child) painted a muted grey (its stroke; its colour
        // stays the toggle's); on hover, the hover wash, a darker ring and the icon in the dark text colour; disabled,
        // the grey text colour under the dimming. Pressed (its panel shown), the side panel's pressed look
        // (SIDE_PANEL_PRESSED, its fill in place of the surface fill), hover changing nothing, so every rest look
        // yields to it.
        outline: [
          'px-0.5 border-half border-transparent bg-background bg-clip-padding',
          'text-secondary-foreground',
          'after:absolute after:inset-0 after:rounded-pill after:pointer-events-none after:select-none',
          // At rest: the theme's shadow-sm, with its own dark value in dark.
          'not-aria-pressed:after:shadow-sm',
          'not-aria-pressed:*:stroke-muted-foreground *:transition-[opacity,stroke,scale,filter] *:motion-enter',
          // The icon's own timing, written here as this look times its icon: the swap of the side-panel icon
          // (ToggleButtonIcon) on the base time, its fade on the entry purpose's duration (the same base time), its
          // stroke on the purpose (the press purpose's 0 ms on hover, below). The fade comes first: under reduced
          // motion only it runs, on the list's first duration, which the theme keeps at 100 ms.
          '*:[transition-duration:var(--transition-enter-duration),var(--transition-enter-duration),var(--duration-base),var(--duration-base)]',
          'hover:not-disabled:not-aria-pressed:tinted-background active:not-disabled:not-aria-pressed:tinted-background',
          // On hover and press: the theme's shadow-xs drops under a half-pixel ring in the stronger hairline (each with
          // its own dark value), in place of the rest's shadow-sm.
          'hover:not-disabled:not-aria-pressed:after:shadow-xs active:not-disabled:not-aria-pressed:after:shadow-xs',
          'hover:not-disabled:not-aria-pressed:after:ring-half active:not-disabled:not-aria-pressed:after:ring-half',
          'hover:not-disabled:not-aria-pressed:after:ring-hairline-strong active:not-disabled:not-aria-pressed:after:ring-hairline-strong',
          'hover:not-disabled:not-aria-pressed:*:stroke-accent-foreground active:not-disabled:not-aria-pressed:*:stroke-accent-foreground',
          'hover:motion-press active:motion-press hover:*:motion-press active:*:motion-press',
          'hover:*:[transition-duration:var(--transition-enter-duration),var(--transition-press-duration),var(--duration-base),var(--duration-base)]',
          'active:*:[transition-duration:var(--transition-enter-duration),var(--transition-press-duration),var(--duration-base),var(--duration-base)]',
          'disabled:text-muted-foreground',
          // Pressed: the side panel's pressed look, its icon in the toggle's own colour.
          SIDE_PANEL_PRESSED,
        ].join(' '),
      },
      // Each look's box and type by size (the rows below), on the button's own steps: 24 px with 8 px beside 12 px
      // words, 28 px with 10 px beside them, 32 px with 13 px words.
      size: { md: '', lg: '' },
      // The default look's box: the pill that hugs what it holds, or the round box as wide as it is high holding an
      // initial (the rows below). The other looks are pills at every shape.
      shape: { pill: '', circle: '' },
    },
    compoundVariants: [
      {
        variant: 'default',
        shape: 'pill',
        class: [
          'border-half border-transparent text-secondary-foreground',
          // The wash and colour of an unpressed toggle only (UNPRESSED_WASH).
          UNPRESSED_WASH,
        ].join(' '),
      },
      // The icon toggle: 28 px with 12 px words at md; lg, one step up, 32 px with 13 px words.
      { variant: 'default', shape: 'pill', size: 'md', class: 'h-control-sm min-w-control-sm text-sm leading-auto' },
      { variant: 'default', shape: 'pill', size: 'lg', class: 'h-control-md min-w-control-md text-base leading-auto' },
      // The round box holding an initial: a 32 px circle with a border and a grey initial at lg; md, one step down,
      // 28 px with 12 px type.
      {
        variant: 'default',
        shape: 'circle',
        size: 'md',
        class: 'size-control-sm border border-line text-sm leading-auto text-muted-foreground',
      },
      {
        variant: 'default',
        shape: 'circle',
        size: 'lg',
        class: 'size-control-md border border-line text-base leading-auto text-muted-foreground',
      },
      // The chip: 24 px with 8 px beside its words at md; lg, one step up, 28 px with 10 px beside them.
      { variant: 'chip', size: 'md', class: 'h-control-xs min-w-control-xs px-2' },
      { variant: 'chip', size: 'lg', class: 'h-control-sm min-w-control-sm px-2.5' },
      // The side-panel toggle: the 28 px icon box with 12 px words at md; lg, one step up, the 32 px box with 13 px
      // words.
      { variant: 'outline', size: 'md', class: 'h-control-sm min-w-control-sm text-sm leading-auto' },
      { variant: 'outline', size: 'lg', class: 'h-control-md min-w-control-md text-base leading-auto' },
      // On a touch screen (lib/touch-kit.ts): the chip, one of a row of chips, grows to the touch size as the property
      // chip does, high and wide at least (a chip of one letter or one figure); the icon toggles, the round toggle and the
      // side-panel toggle keep their box under a tap area of the touch size, as the IconButton does.
      { variant: 'chip', class: `${TOUCH_BOX} touch:min-w-control-touch` },
      { variant: ['default', 'outline'], class: TOUCH_HIT },
    ],
    defaultVariants: { variant: 'default', size: 'md', shape: 'pill' },
  },
);

/**
 * Given words, an icon toggle pads for them with the Button's inline padding at its size, the icon 6 px off the words,
 * never the icon frame's 2 px: at 28 px 10 px (8 px before a leading icon), at 32 px 12 px (10 px before it). The
 * icon toggle and the side-panel toggle at both sizes; the chip and the round box keep their own.
 */
const WORDED = {
  md: 'px-2.5 has-[>[data-slot=toggle-button-icon]]:ps-2 gap-1.5',
  lg: 'px-3 has-[>[data-slot=toggle-button-icon]]:ps-2.5 gap-1.5',
} as const;

/** The icon's box by the toggle's size, as the Button's: 14 px up to 28 px, 16 px at 32 px. */
const ICON_SIDE = { md: 14, lg: 16 } as const;

/** The words of a single-line control: on one line, free to shrink inside the toggle, cut with an ellipsis. */
const WORDS = 'min-w-0 overflow-hidden text-ellipsis whitespace-nowrap [&_br]:hidden';

/** Whether children hold words: a run of text, or a plain element (a `span`); an icon part is none. */
const holdsWords = (children: ReactNode): boolean =>
  Children.toArray(children).some((child) =>
    typeof child === 'string' || typeof child === 'number'
      ? String(child).trim() !== ''
      : isValidElement(child) && typeof child.type === 'string',
  );

/**
 * The icon toggle's star. The pack's outline star is stroked in the current colour, so its fill transition is the
 * stroke's.
 */
const TOGGLE_BUTTON_ICON = [
  'shrink-0 overflow-hidden stroke-muted-foreground transition-[stroke] motion-enter',
  // Hover darkens an unpressed star in light only: pressed and dark keep their own colour on hover, written out rather
  // than relying on Tailwind's class order.
  'group-hover/toggle-button:group-not-disabled/toggle-button:group-not-aria-pressed/toggle-button:not-dark:stroke-foreground',
  'group-hover/toggle-button:motion-press',
  'group-active/toggle-button:group-not-disabled/toggle-button:group-not-aria-pressed/toggle-button:not-dark:stroke-foreground',
  'group-active/toggle-button:motion-press',
  'group-focus-visible/toggle-button:motion-press',
  // Pressed: the toggle's own pressed ink (the current colour), in both modes — the resting ink would otherwise win:
  // the light text colour on the accent fill, the look's own dark ink on a chip's or the side-panel toggle's grey one.
  'group-aria-pressed/toggle-button:stroke-current',
].join(' ');

/**
 * A button that stays pressed until it is pressed again: a favourite star, a filter chip, a person picked in a row of
 * initials. `size="md"` (the default) is the 28 px icon toggle holding a `ToggleButtonIcon` or words; `size="lg"` the
 * same toggle one step larger, 32 px. `shape="circle"` is the round box holding its words (an initial) as its
 * children, 32 px with a border at `size="lg"`, 28 px at md. Pressed fills it with the accent.
 * `variant="chip"` is the 24 px white chip holding a short name, one of a wrapping row that switches what a view shows;
 * pressed, it turns light grey with darker words. `variant="outline"` is the 28 px side-panel toggle holding
 * `ToggleButtonIcon icon="layout-sidebar-right" pressedIcon="layout-sidebar-right-filled"`: unpressed it sits on a white
 * fill with a hairline ring and a grey icon; pressed it turns light grey with dark text. With `size="lg"` the chip and
 * outline looks are one step larger (the chip 28 px, the side-panel toggle 32 px with 13 px words), as the button's
 * sizes step. Driven like Radix's Toggle:
 * `pressed` / `defaultPressed` / `onPressedChange`, `disabled`; it reports its state in `aria-pressed` and `data-state`
 * (`on` / `off`). Give it a name (`aria-label`) when it holds an icon or an initial: an icon alone shows that name as
 * a tooltip under the mouse and on a keyboard focus (never on touch). On a touch screen every look is a
 * 44 px tap target by itself (no prop). Keys: Space and Enter
 * toggle it (the button's own).
 */
export function ToggleButton({
  className,
  variant,
  size,
  shape,
  pressed,
  defaultPressed = false,
  onPressedChange,
  onPointerEnter,
  asChild,
  children,
  ...props
}: ComponentProps<typeof TogglePrimitive.Root> & VariantProps<typeof toggleButtonVariants>) {
  const resolved = size ?? 'md';
  // given words, the 28 px icon toggle pads for them; any toggle's bare words cut in its box (with asChild, the child's)
  const look = variant ?? 'default';
  const worded = ((look === 'default' && shape !== 'circle') || look === 'outline') && !asChild && holdsWords(children);
  // The pressed state is read here too, so the glyph inside can follow it (`ToggleButtonIcon pressedIcon`): the
  // caller's `pressed` when it holds it, else the toggle's own, started at `defaultPressed`.
  const [own, setOwn] = useState(defaultPressed);
  const on = pressed ?? own;
  // an icon alone shows its name as a tooltip; words of its own (or a caller's element) show none
  const tip = useNameTip({ name: props['aria-label'], off: asChild === true || holdsWords(children) });
  const toggle = (
    <TogglePrimitive.Root
      data-slot="toggle-button"
      data-size={resolved}
      // its own state, written here so a tooltip's round it never takes its place
      data-state={on ? 'on' : 'off'}
      className={cn(toggleButtonVariants({ variant, size: resolved, shape }), worded && WORDED[resolved], className)}
      pressed={on}
      onPressedChange={(next) => {
        if (pressed === undefined) setOwn(next);
        onPressedChange?.(next);
      }}
      onPointerEnter={(event) => {
        titleWhenWordsCut(event.currentTarget);
        onPointerEnter?.(event);
      }}
      {...(asChild === undefined ? {} : { asChild })}
      {...props}
    >
      {asChild ? children : withWords(children, WORDS)}
    </TogglePrimitive.Root>
  );
  return (
    <TogglePressed.Provider value={on}>
      <ToggleSize.Provider value={resolved}>
        {tip.drawn ? (
          <Tooltip>
            <TooltipTrigger {...{ asChild: true }} {...tip.trigger}>
              {toggle}
            </TooltipTrigger>
            <TooltipContent {...tip.content}>{tip.words}</TooltipContent>
          </Tooltip>
        ) : (
          toggle
        )}
      </ToggleSize.Provider>
    </TogglePressed.Provider>
  );
}

/** The props `ToggleButton` takes, by name. */
export type ToggleButtonProps = ComponentProps<typeof ToggleButton>;

/** Whether the toggle round a glyph is pressed; null outside a ToggleButton (a caller's own toggle). */
const TogglePressed = createContext<boolean | null>(null);

/** The size of the toggle round an icon, so the icon takes its box; `md` outside a ToggleButton. */
const ToggleSize = createContext<'md' | 'lg'>('md');

/**
 * An icon with a pressed twin (the side-panel toggle's frame and panel): in the toggle's own colour (the outline's stroke and the
 * filled icon's fill both the current colour), pressed, dark or disabled; no transition at rest, the entry purpose's
 * 150 ms once disabled.
 */
const TOGGLE_BUTTON_PANEL_ICON =
  'shrink-0 overflow-hidden stroke-current fill-current group-disabled/toggle-button:motion-enter';

/**
 * Inside a toggle an icon's two drawings (`pressedIcon`) are both mounted, the solid
 * one laid over the frame out of the toggle's flow, and they trade looks when the toggle flips: the leaving one shrinks
 * to 0.8, blurs (Tailwind's smallest blur, 4 px) and fades; the arriving one grows back to whole, on the base time (the
 * entry purpose's duration) and the theme's ease-out. Only these three properties move (the colours follow the toggle's
 * own ink); under reduced motion the two only crossfade, on the theme's kept fade, neither shrinking nor blurring. The
 * arriving drawing is the part (`data-slot`).
 */
const PANEL_SWAP =
  'transition-[opacity,scale,filter] duration-(--transition-enter-duration) ease-enter motion-reduce:transition-[opacity]';
const PANEL_LEAVING = 'opacity-0 scale-80 blur-xs motion-reduce:scale-100 motion-reduce:blur-none';

const MEASURED_INK: Partial<Record<IconName, { x: number; y: number; w: number; h: number }>> = {
  'layout-sidebar-right': { x: 0.88, y: 1.75, w: 12.25, h: 10.5 },
  'layout-sidebar-right-filled': { x: 0.88, y: 1.75, w: 12.25, h: 10.5 },
};

/**
 * The toggle's icon, decorative (the toggle carries the name): `icon`, the pack's icon by its own name (a star is
 * `carambola`), in the icon toggle's grey, darker under the pointer, the toggle's pressed ink while pressed.
 * With `pressedIcon` it follows the toggle: `icon` while unpressed, `pressedIcon` while pressed, the two in the toggle's
 * own colour trading places as it flips (a side panel's empty frame and its solid panel:
 * `icon="layout-sidebar-right" pressedIcon="layout-sidebar-right-filled"`). Its box is 14 px, 16 px in a `size="lg"`
 * toggle, as the Button's icon steps.
 */
export function ToggleButtonIcon({
  icon,
  pressedIcon,
  className,
  ...props
}: Omit<ComponentProps<typeof Glyph>, 'icon' | 'box' | 'ink' | 'filled' | 'turns' | 'paints' | 'neutral'> & {
  /** A pack icon name (an outline icon, or a filled one): a star is `carambola`. */
  icon: IconName;
  /**
   * The pack icon drawn instead while pressed; none by default.
   * Outside a toggle, `icon` alone is drawn.
   */
  pressedIcon?: IconName;
}) {
  const pressed = useContext(TogglePressed);
  const side = ICON_SIDE[useContext(ToggleSize)];
  const k = side / 14;
  const inkOf = (name: IconName) => {
    const measured = MEASURED_INK[name];
    return measured === undefined
      ? ('unmeasured' as const)
      : { x: measured.x * k, y: measured.y * k, w: measured.w * k, h: measured.h * k };
  };
  if (pressedIcon === undefined)
    return (
      <Glyph
        data-slot="toggle-button-icon"
        icon={icon}
        box={{ w: side, h: side }}
        ink={inkOf(icon)}
        className={cn(TOGGLE_BUTTON_ICON, className)}
        {...props}
      />
    );
  // The two drawings, in the toggle's own colour: both mounted inside a toggle, the pressed one laid over the other.
  const drawing = (name: IconName, swap?: { shown: boolean; over: boolean }) => (
    <Glyph
      data-slot={swap && !swap.shown ? undefined : 'toggle-button-icon'}
      icon={name}
      box={{ w: side, h: side }}
      ink={inkOf(name)}
      className={cn(
        TOGGLE_BUTTON_PANEL_ICON,
        swap && PANEL_SWAP,
        swap?.over && 'absolute',
        swap && !swap.shown && PANEL_LEAVING,
        className,
      )}
      {...props}
    />
  );
  // outside a toggle (a caller's own), the unpressed drawing alone
  if (pressed === null) return drawing(icon);
  return (
    <>
      {drawing(icon, { shown: !pressed, over: false })}
      {drawing(pressedIcon, { shown: pressed, over: true })}
    </>
  );
}

/** The props `ToggleButtonIcon` takes, by name. */
export type ToggleButtonIconProps = ComponentProps<typeof ToggleButtonIcon>;
