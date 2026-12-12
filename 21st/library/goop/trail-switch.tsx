'use client';

// Switch: the track-and-knob pill, 30 × 20: a native checkbox announced as a switch, its knob the input's own `::after`
// and its wider hit area the `::before`. One look, no variant; two sizes: md, 30 × 20, the default, and sm, a 22 × 14
// switch for layers (a create dialog's footer, a popover's rows). The label is the field's, never the switch's.
//
// Its states sit on the input's own pseudo-classes. On hover and press the knob stretches toward the free side and the
// track darkens (the off track to its grey, the checked track to the accent's darker step), so each look is written for
// its own state (`not-checked:` / `checked:`) and the off grey never paints over the checked fill. Dark uses the
// tokens' own values, except the off switch's hover grey, which has no token; the checked track's darker step is the
// theme's hover accent, with the token's own dark value. A disabled switch ignores the pointer (`not-disabled:` on
// every hover class), so the dimming lets no hover or press through.
//
// The knob is laid out once, at its rest position; switched on it slides (`translate`) to the far side. Under the
// pointer it grows 2 px toward the free side, and pressed it grows 4 px, a short pill leaning the way it is about to
// go: its width changes (an absolutely placed pseudo-element, so nothing around it moves), which keeps its ends round,
// and checked it slides back by as much, so its far side stays 2 px from the end at every width. On release it slides
// across and settles. The motion uses the track's own time (the theme's base duration) on the theme's enter curve, a
// quick ease-out that never passes its end (no overshoot anywhere in motion), while the track's colour fades over the
// same time. Under reduced motion the knob jumps.
//
// The knob can be dragged, with a finger or a mouse, as a native switch's: a press that moves 2 px or less is a click;
// past that the held knob follows the pointer 1:1 (`data-dragging`, its place in `--switch-knob`), clamped to the track,
// and a release past the middle switches it, once (the click the release ends in switches nothing again); short of
// the middle it slides back on the same motion. A touch drag on the switch never pans the page sideways; the page
// still scrolls up and down from it (`touch-pan-y`). A disabled switch cannot be dragged.
import { cva, type VariantProps } from 'class-variance-authority';
import {
  type ComponentProps,
  type PointerEvent as ReactPointerEvent,
  type MouseEvent as ReactMouseEvent,
  useRef,
} from 'react';
import { useCheckedState } from '@/lib/goop/trail/checked-state';
import { TOUCH_HIT } from '@/lib/goop/trail/touch-kit';
import { cn } from '@/lib/goop/trail/utils';

/**
 * The switch's classes by size (the root's: the track, the knob and the hit area), md the default and sm the 22 × 14
 * switch for layers. The two sizes differ only where they place and size the track and the knob: every other class is
 * the same, in the same order.
 */
export const switchVariants = cva(
  // On a touch screen the track keeps its size and its hit area becomes a square of the touch size centred on it
  // (lib/touch-kit.ts), at either size.
  TOUCH_HIT,
  {
    variants: {
      size: {
        md: [
          // The track: a block (no line box around it), its text colour paired with the knob.
          'block m-0 shrink-0 relative w-7.5 h-5 rounded-full bg-track text-foreground-strong appearance-none',
          'transition-[background-color,opacity] duration-base ease-enter',
          // Dragged (the header says how): the page pans only up and down from it; the held knob, 18 px, sits where the
          // pointer puts it, over every state's slide, and follows at once (a touch shows no press first, so its width
          // too is set at once: its far side never dips while it grows).
          'touch-pan-y [--switch-knob:0px] data-[dragging]:after:w-4.5! data-[dragging]:after:translate-x-(--switch-knob)!',
          'data-[dragging]:after:transition-none',
          // the knob (`root::after`) and its fully rounded corner
          'after:absolute after:top-1/2 after:h-3.5 after:transform-[translateY(-50%)] after:rounded-full',
          // The knob laid out at its rest position, 2 px from the start (sm's inset, on the 2 px grid), at its settled
          // 14 px. Its 14 px and 12 px positions are the slides below, 2 + 12 and 2 + 10.
          'after:start-0.5 after:w-3.5 after:bg-on-fill',
          // It slides and grows over the track's own time on the theme's enter curve (the header says why); it grows from
          // its start edge (a logical inset), so in right to left too.
          'after:transition-[translate,width] after:duration-base after:ease-enter',
          'motion-reduce:after:transition-none',
          // the hit area (`root::before`), 4 px round the track: at most half the gap between two switches stacked in
          // a list, so the switch under the pointer is the one that reacts
          'before:absolute before:-inset-1',
          // hover: the knob grows to 16 px toward the free side, on or off; pressed, to 18 px, a short pill
          'hover:not-disabled:after:w-4 active:not-disabled:after:w-4.5',
          // …on a switch that is off, the track darkens to its grey; the knob, at the start, stretches toward the end
          'hover:not-disabled:not-checked:tinted-strong-track active:not-disabled:not-checked:tinted-strong-track',
          'focus-visible:outline-solid focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-ring',
          // Checked, the knob slides 12 px toward the end, to 2 px from it (leftward in right to left).
          'checked:bg-primary checked:after:translate-x-3 rtl:checked:after:-translate-x-3',
          // Checked on hover and pressed: the accent's darker step (the theme's hover accent, `primary-hover`, darker in
          // both modes), and the knob slides back by what it grew, so at 16 px (its start at 12 px) and pressed at
          // 18 px (its start at 10 px) it keeps its far side 2 px from the end.
          'hover:not-disabled:checked:bg-primary-hover',
          'hover:not-disabled:checked:after:translate-x-2.5 rtl:hover:not-disabled:checked:after:-translate-x-2.5',
          'active:not-disabled:checked:bg-primary-hover',
          'active:not-disabled:checked:after:translate-x-2 rtl:active:not-disabled:checked:after:-translate-x-2',
          // Disabled: the theme's disabled opacity (0.5), on or off; every hover class above is `not-disabled:`, so no
          // hover or press look shows through the dimming.
          'disabled:opacity-disabled',
          // Disabled, a native input would show the platform's grey for a disabled control; ours sets its text colour on
          // the input, so when disabled it reverts that one property to the platform's own.
          'disabled:[color:revert]',
        ].join(' '),
        // The small switch: every class of md except its geometry. The track, the knob and its two insets at rest and
        // checked; checked on hover and press, the accent's darker step, the knob's start 10 → 8 px and its width 12 px;
        // on keyboard focus, md's ring. Its colours, motion, delays and hit area match md, as do the off hover grey, the
        // dark hover greys and the disabled dimming.
        sm: [
          'block m-0 shrink-0 relative w-5.5 h-3.5 rounded-full bg-track text-foreground-strong appearance-none',
          'transition-[background-color,opacity] duration-base ease-enter',
          // as md, dragged: the held knob is 14 px
          'touch-pan-y [--switch-knob:0px] data-[dragging]:after:w-3.5! data-[dragging]:after:translate-x-(--switch-knob)!',
          'data-[dragging]:after:transition-none',
          // the knob, 10 px high
          'after:absolute after:top-1/2 after:h-2.5 after:transform-[translateY(-50%)] after:rounded-full',
          // as md, laid out 2 px from the start, its settled 10 px
          'after:start-0.5 after:w-2.5 after:bg-on-fill',
          // as md: it slides and grows from its start edge
          'after:transition-[translate,width] after:duration-base after:ease-enter',
          'motion-reduce:after:transition-none',
          'before:absolute before:-inset-1',
          // On hover the knob is 12 px wide, on or off (2 px more, as md's); pressed, 14 px (4 px more, as md's).
          'hover:not-disabled:after:w-3 active:not-disabled:after:w-3.5',
          // md's grey
          'hover:not-disabled:not-checked:tinted-strong-track active:not-disabled:not-checked:tinted-strong-track',
          'focus-visible:outline-solid focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-ring',
          // Checked, the knob slides 8 px toward the end, 10 px from the start and 2 px from the end.
          'checked:bg-primary checked:after:translate-x-2 rtl:checked:after:-translate-x-2',
          'hover:not-disabled:checked:bg-primary-hover',
          // Checked on hover, the knob's start gives way (10 → 8 px) and it is 12 px wide, its far side still 2 px from
          // the end.
          'hover:not-disabled:checked:after:translate-x-1.5 rtl:hover:not-disabled:checked:after:-translate-x-1.5',
          'active:not-disabled:checked:bg-primary-hover',
          // Pressed, checked: 14 px wide from 6 px, its far side still 2 px from the end.
          'active:not-disabled:checked:after:translate-x-1 rtl:active:not-disabled:checked:after:-translate-x-1',
          'disabled:opacity-disabled',
          'disabled:[color:revert]',
        ].join(' '),
      },
    },
    defaultVariants: { size: 'md' },
  },
);

/** A press that moves this far or less is a click; past it, a drag. */
const DEAD_ZONE = 2;
/** The held knob is the disc 4 px longer, at either size (the classes' pressed and dragged widths). */
const HELD_STRETCH = 4;

interface Drag {
  pointer: number;
  x: number;
  /** The held knob's travel along the track, px, and where it starts on it (0 off, `travel` on). */
  travel: number;
  from: number;
  /** 1, or -1 right to left: a drag toward the end is then leftward. */
  way: 1 | -1;
  moving: boolean;
  at: number;
}

/** The held knob's travel: the track less the knob's inset at both ends and the held knob, read from the browser. */
function travelOf(input: HTMLInputElement) {
  const knob = input.ownerDocument.defaultView?.getComputedStyle(input, '::after');
  const inset = Number.parseFloat(knob?.insetInlineStart ?? '');
  const disc = Number.parseFloat(knob?.height ?? '');
  const travel = input.offsetWidth - 2 * inset - (disc + HELD_STRETCH);
  return Number.isFinite(travel) && travel > 0 ? travel : 0;
}

/** The knob's drag (the header says how it behaves): pointer handlers for the input, and the click guard. */
function useKnobDrag() {
  const drag = useRef<Drag | null>(null);
  // The click a drag's release ends in switches nothing: the release has switched it already, or chose not to.
  const swallow = useRef(false);

  const end = (input: HTMLInputElement) => {
    drag.current = null;
    input.removeAttribute('data-dragging');
    input.style.removeProperty('--switch-knob');
  };

  const down = (event: ReactPointerEvent<HTMLInputElement>) => {
    swallow.current = false;
    const input = event.currentTarget;
    if (input.disabled || !event.isPrimary || event.button !== 0) return;
    const travel = travelOf(input);
    const way = input.ownerDocument.defaultView?.getComputedStyle(input).direction === 'rtl' ? -1 : 1;
    drag.current = {
      pointer: event.pointerId,
      x: event.clientX,
      travel,
      from: input.checked ? travel : 0,
      way,
      moving: false,
      at: input.checked ? travel : 0,
    };
  };

  const move = (event: ReactPointerEvent<HTMLInputElement>) => {
    const current = drag.current;
    if (!current || event.pointerId !== current.pointer) return;
    const by = (event.clientX - current.x) * current.way;
    const input = event.currentTarget;
    if (!current.moving) {
      if (Math.abs(by) <= DEAD_ZONE) return;
      current.moving = true;
      input.setAttribute('data-dragging', '');
      try {
        input.setPointerCapture?.(event.pointerId);
      } catch {
        // the pointer has gone already; its own events still reach the switch
      }
    }
    current.at = Math.min(current.travel, Math.max(0, Math.round(current.from + by)));
    input.style.setProperty('--switch-knob', `${current.at * current.way}px`);
  };

  const up = (event: ReactPointerEvent<HTMLInputElement>) => {
    const current = drag.current;
    if (!current || event.pointerId !== current.pointer) return;
    const input = event.currentTarget;
    end(input);
    if (!current.moving) return;
    const middle = current.travel / 2;
    const flip = input.checked ? current.at < middle : current.at > middle;
    // the platform's own click switches it, so its change, `onChange` and `onCheckedChange` run as for any click
    if (flip) input.click();
    swallow.current = true;
    // a touch that moved ends in no click: the next press, anywhere, ends the guard so its click is the user's own
    input.ownerDocument.addEventListener(
      'pointerdown',
      () => {
        swallow.current = false;
      },
      { capture: true, once: true },
    );
  };

  const cancel = (event: ReactPointerEvent<HTMLInputElement>) => {
    if (drag.current?.pointer === event.pointerId) end(event.currentTarget);
  };

  /** The click a drag ends in switches nothing (a key's click, `detail` 0, is never one). */
  const click = (event: ReactMouseEvent<HTMLInputElement>) => {
    if (!swallow.current || event.detail === 0) return;
    swallow.current = false;
    event.preventDefault();
    event.stopPropagation();
  };

  return { down, move, up, cancel, click };
}

/** A caller's handler, then the switch's own, on one event. */
function both<E>(caller: ((event: E) => void) | undefined, own: (event: E) => void) {
  return (event: E) => {
    caller?.(event);
    own(event);
  };
}

/**
 * An on/off control for a setting that takes effect at once; for a choice saved with a form use Checkbox.
 * An on/off control that takes effect at once: a native checkbox announced as a switch, the knob sliding along a pill
 * track. Use it for a setting that applies the moment it is flipped; give it a name (`aria-label`, or a label the field
 * draws) and drive it like any checkbox (`checked` / `defaultChecked`, `onChange` or `onCheckedChange`, `disabled`).
 * Its state is styled on the platform's `:checked` and reported in `data-state` (`checked` / `unchecked`), so a form's
 * reset puts it back too. Controlled by `checked` with no `defaultChecked`, its default is the controlled value, so its
 * markup, a hydrated page and a reset draw that value. Keys: Space switches it (the platform's own). Its knob can also
 * be dragged, with a finger or a mouse: released past the middle it switches, once; short of it, nothing. `size` md (30 ×
 * 20, the default: a settings row) or sm (22 × 14: a dialog's footer, a popover's row); the same control at either
 * size.
 */
export function Switch({
  className,
  size,
  checked,
  defaultChecked,
  onChange,
  onCheckedChange,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onClickCapture,
  ref,
  ...props
}: Omit<ComponentProps<'input'>, 'type' | 'role' | 'size'> &
  VariantProps<typeof switchVariants> & {
    /** Called after `onChange` with the switch's new state. */
    onCheckedChange?: (checked: boolean) => void;
  }) {
  // The native `checked` is a property, never an attribute: the state is mirrored for a caller's `data-state` selector.
  // swd: a controlled switch given no default takes the value it is held at as its default (the `checked` attribute),
  // so its markup, a hydrated page and a form's reset draw that value, never off.
  const state = useCheckedState(ref, checked, defaultChecked ?? checked);
  const knob = useKnobDrag();
  return (
    <input
      ref={state.ref}
      type="checkbox"
      // biome-ignore lint/a11y/useAriaPropsForRole: a native checkbox carries its own checked state, which a switch role reads; aria-checked must not restate it (ARIA in HTML).
      role="switch"
      data-slot="switch"
      data-state={state.on ? 'checked' : 'unchecked'}
      className={cn(switchVariants({ size }), className)}
      checked={state.on}
      onChange={(event) => {
        state.set(event.currentTarget.checked);
        onChange?.(event);
        onCheckedChange?.(event.currentTarget.checked);
      }}
      onPointerDown={both(onPointerDown, knob.down)}
      onPointerMove={both(onPointerMove, knob.move)}
      onPointerUp={both(onPointerUp, knob.up)}
      onPointerCancel={both(onPointerCancel, knob.cancel)}
      onClickCapture={both(onClickCapture, knob.click)}
      {...props}
    />
  );
}

/** The props `Switch` takes, by name. */
export type SwitchProps = ComponentProps<typeof Switch>;
