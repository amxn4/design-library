'use client';

import type { ComponentProps } from 'react';
import { tv } from 'tailwind-variants';
import { Children, cloneElement, Fragment, createContext, isValidElement, useContext, useState, type ComponentProps, type MouseEvent as ReactMouseEvent, type ReactNode } from 'react';
import { mergeProps } from '@base-ui/react/merge-props';
import { useRender } from '@base-ui/react/use-render';

// ---- inlined from PanelUI registry: spinner/spinner.tsx ----
/**
 * Spinner — shows that something is working and has not finished.
 *
 * ```tsx
 * <Spinner />
 * <Spinner variant="dots" size="lg" label="Sending" />
 * ```
 *
 * ## Six looks
 *
 * `ring` is an arc running round a faint track, for most waits. `spokes` is
 * twelve lines stepping round, the shape people read as "loading" from a
 * desktop. `dots` raises three dots in turn and sits on a line of text.
 * `orbit` sends two dots round one circle, meeting and parting. `pulse`
 * breathes a ring out of a dot, for waiting on somebody else rather than on
 * a computer. `dither` fills a three-by-three cell in ordered-dither order,
 * the collection's own pattern.
 *
 * ## Speed
 *
 * The motion is quick on purpose: a fast spinner makes the same wait feel
 * shorter. With reduced motion asked for it slows to a third of its speed
 * instead of stopping, because a spinner that stands still reads as frozen.
 *
 * ## Colour and size
 *
 * It draws in `currentColor`, so it takes the text colour of whatever it is
 * in. `size` gives three steps; a `size-*` class sets any other.
 */

/*
 * Every look runs on keyframes of its own, shipped with the component so it
 * needs nothing added to a stylesheet. `--panelui-spinner-pace` stretches all
 * of them at once, which is how reduced motion slows them.
 */
const KEYFRAMES =
  '@keyframes panelui-spinner-turn{to{transform:rotate(360deg)}}' +
  '@keyframes panelui-spinner-rise{0%,60%,100%{transform:translateY(0);opacity:.35}30%{transform:translateY(-4px);opacity:1}}' +
  '@keyframes panelui-spinner-orbit{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}' +
  '@keyframes panelui-spinner-breathe{0%{transform:scale(.35);opacity:.9}100%{transform:scale(1);opacity:0}}' +
  '@keyframes panelui-spinner-beat{0%,100%{transform:scale(.8)}50%{transform:scale(1)}}' +
  // One cycle per cell of the dither: it lights when the fill reaches its
  // rank and goes out when the fill falls back past it, so the cell fills in
  // ordered-dither order and empties in reverse.
  Array.from({ length: 9 }, (_, rank) => {
    const on = 4 + rank * 5;
    return `@keyframes panelui-spinner-cell-${rank}{0%,${on - 3}%{opacity:.14}${on}%,${100 - on}%{opacity:1}${103 - on}%,100%{opacity:.14}}`;
  }).join('') +
  '[data-slot=spinner]{--panelui-spinner-pace:1}' +
  '@media (prefers-reduced-motion:reduce){[data-slot=spinner]{--panelui-spinner-pace:3}}';

const spinnerVariants = tv({
  base: 'inline-block shrink-0 align-middle',
  variants: {
    size: {
      sm: 'size-3.5',
      md: 'size-4',
      lg: 'size-6',
    },
  },
  defaultVariants: { size: 'md' },
});

/** How long one cycle takes at normal speed, in seconds, multiplied by the pace. */
const pace = (seconds: number) => `calc(${seconds}s * var(--panelui-spinner-pace))`;

/** Lays the cells of a 3×3 ordered-dither matrix out in the order they light. */
const BAYER_3 = [
  [0, 7, 3],
  [6, 5, 2],
  [4, 1, 8],
] as const;

function Ring() {
  return (
    <>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2.5" opacity="0.2" />
      <g style={{ transformOrigin: '12px 12px', animation: `panelui-spinner-turn ${pace(0.7)} linear infinite` }}>
        <path d="M12 3a9 9 0 0 1 9 9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      </g>
    </>
  );
}

function Spokes() {
  // Twelve spokes fading from the leading one, turned a twelfth at a time, so
  // the fade appears to run round them without any spoke changing.
  return (
    <g style={{ transformOrigin: '12px 12px', animation: `panelui-spinner-turn ${pace(0.9)} steps(12) infinite` }}>
      {Array.from({ length: 12 }, (_, index) => (
        <line
          key={index}
          x1="12"
          y1="2.5"
          x2="12"
          y2="7"
          stroke="currentColor"
          strokeWidth="2.25"
          strokeLinecap="round"
          opacity={1 - index * 0.07}
          transform={`rotate(${-index * 30} 12 12)`}
        />
      ))}
    </g>
  );
}

function Dots() {
  return (
    <>
      {[5, 12, 19].map((cx, index) => (
        <circle
          key={cx}
          cx={cx}
          cy="13"
          r="2.4"
          fill="currentColor"
          style={{
            animation: `panelui-spinner-rise ${pace(0.9)} ease-in-out infinite`,
            animationDelay: `calc(${index * 0.14}s * var(--panelui-spinner-pace))`,
          }}
        />
      ))}
    </>
  );
}

function Orbit() {
  // Two dots on one circle, each eased round on its own clock: they bunch up
  // where the curve is slow and pull apart where it is fast.
  return (
    <>
      <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.5" opacity="0.18" />
      {[0, 0.18].map((delay, index) => (
        <g
          key={delay}
          style={{
            transformOrigin: '12px 12px',
            animation: `panelui-spinner-orbit ${pace(1.1)} cubic-bezier(0.65, 0, 0.35, 1) infinite`,
            animationDelay: `calc(${delay}s * var(--panelui-spinner-pace))`,
          }}
        >
          <circle cx="12" cy="4" r={index === 0 ? 2.6 : 1.9} fill="currentColor" />
        </g>
      ))}
    </>
  );
}

function Pulse() {
  return (
    <>
      {[0, 0.6].map((delay) => (
        <circle
          key={delay}
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="1.75"
          style={{
            transformOrigin: '12px 12px',
            animation: `panelui-spinner-breathe ${pace(1.2)} cubic-bezier(0.23, 1, 0.32, 1) infinite`,
            animationDelay: `calc(${delay}s * var(--panelui-spinner-pace))`,
          }}
        />
      ))}
      <circle
        cx="12"
        cy="12"
        r="3.5"
        fill="currentColor"
        style={{ transformOrigin: '12px 12px', animation: `panelui-spinner-beat ${pace(1.2)} ease-in-out infinite` }}
      />
    </>
  );
}

function Dither() {
  // Each cell runs its own window of the cycle; see the keyframes above.
  return (
    <>
      {BAYER_3.flatMap((row, y) =>
        row.map((rank, x) => (
          <rect
            key={`${x}-${y}`}
            x={2 + x * 7}
            y={2 + y * 7}
            width="6"
            height="6"
            rx="1.25"
            fill="currentColor"
            style={{ animation: `panelui-spinner-cell-${rank} ${pace(1.6)} linear infinite` }}
          />
        ))
      )}
    </>
  );
}

const LOOKS = { ring: Ring, spokes: Spokes, dots: Dots, orbit: Orbit, pulse: Pulse, dither: Dither } as const;

export type SpinnerVariant = keyof typeof LOOKS;

export interface SpinnerProps extends Omit<ComponentProps<'svg'>, 'children'> {
  /** Its look: `ring`, `spokes`, `dots`, `orbit`, `pulse` or `dither`. Default `ring`. */
  variant?: SpinnerVariant;
  /** `sm` is 14px, `md` 16px and `lg` 24px. A `size-*` class sets any other. Default `md`. */
  size?: 'sm' | 'md' | 'lg';
  /** What a screen reader announces. Default `Loading`. */
  label?: string;
  className?: string;
}

/** A spinner in the colour of the text around it. Every attribute of `<svg>` passes through. */
export function Spinner({ variant = 'ring', size, label = 'Loading', className, ...props }: SpinnerProps) {
  const Look = LOOKS[variant];
  return (
    <svg
      role="status"
      aria-label={label}
      data-slot="spinner"
      data-variant={variant}
      viewBox="0 0 24 24"
      fill="none"
      className={spinnerVariants({ size, className })}
      {...props}
    >
      <style>{KEYFRAMES}</style>
      <Look />
    </svg>
  );
}
Spinner.displayName = 'Spinner';

// ---- inlined from PanelUI registry: steps/steps-state.ts ----
/**
 * What a step is, worked out from where the flow is.
 *
 * Every part of a step draws itself from this one answer. The circle, the
 * title, the connector after it and whether the trigger can be pressed are
 * not four decisions made in four places — they are four readings of one
 * state, so a step cannot be filled with a tick and still be counted as
 * still to come, and two steps cannot both call themselves current.
 *
 * Nothing here touches React or the DOM: the whole of the rule is a step's
 * number against the root's active one, which makes it the one part of the
 * component a test can pin down without rendering anything.
 */

/** Where a step sits in the flow, relative to the active one. */
export type StepState = 'completed' | 'current' | 'upcoming' | 'loading';

/** Which way the row of steps runs. */
export type StepsOrientation = 'horizontal' | 'vertical';

/** Everything the state of one step is decided from. */
export interface StepStateInput {
  /** This step's position in the flow, as the author numbers it. */
  step: number;
  /** The root's active step. */
  activeStep: number;
  /** Force the completed state, even ahead of the active step. */
  completed?: boolean;
  /** Show a spinner instead of the number, while this is the active step. */
  loading?: boolean;
  /** Keep this step from being chosen. */
  disabled?: boolean;
  /**
   * Let this step be chosen while it is still upcoming. A flow that is meant
   * to be taken one stop at a time leaves this out, and only steps already
   * reached can be gone back to.
   */
  reachable?: boolean;
}

/** What every part of a step needs to know about it. */
export interface StepStateResult {
  /** Which of the four states it is in. */
  state: StepState;
  /**
   * Whether the connector that leaves this step is filled. Only a completed
   * step fills it, so the line runs solid up to the active step and stops
   * there — the segment waiting for the step ahead stays muted.
   */
  filled: boolean;
  /** Whether the step can be chosen: a completed one, or any allowed ahead of time. */
  clickable: boolean;
  /** Whether the indicator should show a spinner rather than its number. */
  loading: boolean;
}

/**
 * Resolves one step against the active one.
 *
 * A step before the active one is complete, the active one is current — or
 * loading, if it says so — and anything after it is upcoming. `completed`
 * wins over all of it, because a flow may know a later stage was finished
 * out of order and the circle should say so; the active step still reads as
 * current, since only one step is ever the one you are on.
 */
export function deriveStepState({
  step,
  activeStep,
  completed = false,
  loading = false,
  disabled = false,
  reachable = false,
}: StepStateInput): StepStateResult {
  const state: StepState = completed || step < activeStep
    ? 'completed'
    : step === activeStep
      ? loading
        ? 'loading'
        : 'current'
      : 'upcoming';

  return {
    state,
    filled: state === 'completed',
    /*
     * What can be pressed is what would move the flow. A completed step goes
     * back to itself; the step the flow is on would only press itself, and a
     * step still to come has not been reached — both are marked up as
     * content rather than left in the tab order doing nothing. `reachable`
     * opens a step ahead of the flow for steppers that allow jumping in.
     */
    clickable: !disabled && (state === 'completed' || reachable),
    loading: state === 'loading',
  };
}

/**
 * How a step's state is said out loud, after its name.
 *
 * The active step adds nothing: it already carries `aria-current="step"`, and
 * "current" twice is a stutter. The others say which they are, so a reader
 * arriving at the middle of a wizard hears "Payment, step 2 of 3, completed".
 * Before the count is known — an item used where the root cannot place it —
 * the position is left out rather than guessed at.
 */
export function stepAnnouncement(position: number, total: number, state: StepState): string {
  const word =
    state === 'completed' ? 'completed' : state === 'loading' ? 'in progress' : state === 'upcoming' ? 'not started' : null;
  if (total < 1 || position < 0) return word ?? '';
  const at = `step ${position + 1} of ${total}`;
  return word ? `${at}, ${word}` : at;
}

/**
 * Steps — a flow that moves one stop at a time: a checkout, a wizard, an
 * onboarding, anything with a beginning, a middle and an end.
 *
 * ```tsx
 * <Steps defaultValue={1}>
 *   <Steps.Item step={0}>
 *     <Steps.Trigger>
 *       <Steps.Indicator />
 *       <Steps.Title>Basket</Steps.Title>
 *     </Steps.Trigger>
 *   </Steps.Item>
 *   <Steps.Item step={1}>
 *     <Steps.Trigger>
 *       <Steps.Indicator />
 *       <Steps.Title>Delivery</Steps.Title>
 *     </Steps.Trigger>
 *   </Steps.Item>
 *   <Steps.Item step={2}>
 *     <Steps.Trigger>
 *       <Steps.Indicator />
 *       <Steps.Title>Payment</Steps.Title>
 *     </Steps.Trigger>
 *   </Steps.Item>
 * </Steps>
 * ```
 *
 * ## The state is worked out, not handed in
 *
 * An item knows whether it is complete, current or still to come by comparing
 * its own `step` with the root's active one. There is nothing to keep in sync
 * and no way to write a step that is both done and ahead: the circle, the
 * label and the connector after it all read the same answer, which is why a
 * flow of four steps cannot end up with two of them lit.
 *
 * The root decides which step is active. Pass `value` to hold it yourself, or
 * `defaultValue` to let the stepper keep its own, and `onValueChange` to hear
 * about every move. `Steps.Trigger` moves it; without a trigger an item is a
 * label with no button in it.
 *
 * ## The connectors are the component's job
 *
 * The root counts the items it holds, so a step with one after it draws the
 * connector to it — there is no separator to forget, mis-order, or leave
 * hanging past the last stop. The line fills as far as the flow has got: the
 * segment after a completed step is primary, the segment waiting for the step
 * ahead is muted. `separators={false}` turns the automatic ones off for a
 * stepper that wants none at all. An item holding its own `Steps.Separator`
 * keeps it and is given no second one, so a connector can still be dressed by
 * hand.
 *
 * ## Going back, not skipping ahead
 *
 * A completed step is a button: it can be reached with Tab, pressed with
 * Enter or Space, and takes you back to where it is. The step the flow is on
 * would only press itself, so it is marked with `aria-current="step"` instead
 * of being a control that does nothing, and a step still to come has not been
 * earned, so it is neither — no dead stops between the ones that work. A flow
 * that can be entered part-way says so with `reachable` on the item.
 *
 * ## A flow, not tabs
 *
 * These are not tablist semantics. The steps are a sequence moving forward,
 * so the current trigger carries `aria-current="step"` and its name carries
 * its position — "Payment, step 2 of 3" — while a completed one says so. The
 * arrow keys do nothing: a row of tabs is a set to browse, a stepper is a
 * line to walk.
 *
 * ## Two directions
 *
 * `orientation="horizontal"` runs left to right with the labels under the
 * circles and the connectors between them; `vertical` runs top to bottom with
 * the circle beside each label and the connector dropping to the next. The
 * rules for which state is which, and which steps can be pressed, are the same
 * either way.
 */


/** The one curve every state change here uses: quick enough to feel like a reply, slow enough to follow. */
const SETTLE = 'transition-[background-color,color,box-shadow,opacity] duration-200 ease-out motion-reduce:transition-none';

const stepsVariants = tv({
  slots: {
    root: 'flex w-full',
    item: 'relative flex min-w-0',
    trigger: [
      'outline-none select-none',
      SETTLE,
      'focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background',
      '[&_svg]:pointer-events-none [&_svg]:shrink-0',
    ],
    indicator: [
      'relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold tabular-nums',
      SETTLE,
    ],
    title: ['text-sm font-medium leading-5', SETTLE].join(' '),
    description: ['text-sm leading-5 text-muted-foreground', SETTLE].join(' '),
    separator: [
      'pointer-events-none z-0 rounded-full bg-border',
      'transition-[background-color] duration-300 ease-out motion-reduce:transition-none',
    ],
  },
  variants: {
    orientation: {
      /*
       * Across: the label sits under the circle and the connector runs from
       * the edge of one circle to the edge of the next, at circle height.
       * The calc is half the item either side of its own circle.
       */
      horizontal: {
        root: 'items-start',
        item: 'flex-1 flex-col items-center',
        trigger: 'grid grid-cols-1 justify-items-center gap-2 px-2 pb-1.5 text-center',
        separator: 'absolute top-4 start-[calc(50%_+_1.25rem)] end-[calc(-50%_+_1.25rem)] h-0.5 -translate-y-1/2',
      },
      /*
       * Down: the circle stays in a column of its own and the label sits
       * beside it, so a description can run on under a title without moving
       * the line. The connector drops from the circle's column to the next.
       */
      vertical: {
        root: 'flex-col',
        item: 'w-full flex-col items-start',
        trigger: 'grid w-full grid-cols-[auto_minmax(0,1fr)] items-start gap-x-3 gap-y-1 pe-4 text-start',
        indicator: 'row-span-2',
        title: 'mt-1.5',
        separator: 'ms-4 h-8 w-0.5',
      },
    },
    state: {
      upcoming: {
        indicator: 'bg-muted text-muted-foreground ring-1 ring-border',
        title: 'text-muted-foreground',
      },
      current: {
        indicator: 'bg-primary text-primary-foreground ring-4 ring-primary/15',
        title: 'text-foreground',
      },
      completed: {
        indicator: 'bg-primary text-primary-foreground',
        title: 'text-foreground',
        separator: 'bg-primary',
      },
      loading: {
        indicator: 'bg-primary/10 text-primary ring-4 ring-primary/15',
        title: 'text-foreground',
      },
    },
    clickable: {
      true: { trigger: 'cursor-pointer rounded-xl hover:bg-muted/50' },
      false: { trigger: 'cursor-default' },
    },
    disabled: {
      true: { trigger: 'opacity-60' },
    },
  },
  defaultVariants: { orientation: 'horizontal', state: 'upcoming', clickable: false, disabled: false },
});

interface StepsContextValue {
  activeStep: number;
  setActiveStep: (step: number) => void;
  orientation: StepsOrientation;
  separators: boolean;
}

interface StepItemContextValue {
  step: number;
  state: StepState;
  filled: boolean;
  loading: boolean;
  disabled: boolean;
  reachable: boolean;
  completed: boolean;
}

/**
 * Where an item sits among its siblings, published by the root.
 *
 * Deliberately not the item's own `step`: that is the author's numbering of
 * the flow and may skip, repeat or start anywhere, while the connector and
 * the "2 of 3" announcement both need the position in the row as rendered.
 */
interface StepPlacementContextValue {
  position: number;
  total: number;
}

const StepsContext = createContext<StepsContextValue | null>(null);
const StepItemContext = createContext<StepItemContextValue | null>(null);
const StepPlacementContext = createContext<StepPlacementContextValue | null>(null);

function useSteps(component: string): StepsContextValue {
  const context = useContext(StepsContext);
  if (!context) throw new Error(`${component} must be used within a <Steps>`);
  return context;
}

function useStepItem(component: string): StepItemContextValue {
  const context = useContext(StepItemContext);
  if (!context) throw new Error(`${component} must be used within a <Steps.Item>`);
  return context;
}

/**
 * Runs the children through fragments, so a step wrapped in one still gets
 * its position. Only the top level is looked at, which is where a step has to
 * be: an item buried inside another component cannot be given a connector
 * that lines up with its siblings.
 */
function flattenSteps(children: ReactNode, prefix = ''): ReactNode[] {
  return Children.toArray(children).flatMap((node) => {
    if (isValidElement<{ children?: ReactNode }>(node) && node.type === Fragment) {
      return flattenSteps(node.props.children, `${prefix}${String(node.key ?? '')}/`);
    }
    if (prefix && isValidElement(node)) {
      return [cloneElement(node, { key: `${prefix}${String(node.key ?? '')}` })];
    }
    return [node];
  });
}

export interface StepsProps extends Omit<ComponentProps<'div'>, 'defaultValue' | 'onChange'> {
  /** The active step, when the caller holds it. */
  value?: number;
  /** The step it starts on, when the caller does not. Default `0`. */
  defaultValue?: number;
  /** Called with the step chosen, whether by a trigger or by your own controls. */
  onValueChange?: (value: number) => void;
  /** Which way the flow runs. Default `horizontal`. */
  orientation?: StepsOrientation;
  /**
   * Draw the connector between one step and the next. On by default. An item
   * holding its own `Steps.Separator` is left alone either way, so this is for
   * a stepper that wants no connectors at all.
   */
  separators?: boolean;
  /** Classes for the row, or column, that holds the steps. */
  className?: string;
  /** The steps, in order, and anything else that belongs in the row. */
  children?: ReactNode;
}

/** Holds which step is active for every part inside it. */
function StepsRoot({
  value,
  defaultValue = 0,
  onValueChange,
  orientation = 'horizontal',
  separators = true,
  className,
  children,
  ...props
}: StepsProps) {
  const [innerStep, setInnerStep] = useState(defaultValue);
  const controlled = value !== undefined;
  const activeStep = controlled ? value : innerStep;

  const setActiveStep = (next: number) => {
    if (!controlled) setInnerStep(next);
    onValueChange?.(next);
  };

  const nodes = flattenSteps(children);
  const total = nodes.filter((node) => isValidElement(node) && node.type === StepsItem).length;
  const slots = stepsVariants({ orientation });

  /*
   * Positions are counted here rather than registered by each item on mount,
   * so the count is right on the first frame: a connector that appears only
   * after the items have reported in would flicker on every mount, and the
   * announcement would say "of 1" until it did. A Provider adds no element,
   * so wrapping an item in one leaves the layout exactly as it was.
   */
  let position = -1;
  const placed = nodes.map((node, at) => {
    if (!isValidElement(node) || node.type !== StepsItem) return node;
    position += 1;
    const placement = { position, total };
    return (
      <StepPlacementContext.Provider key={node.key ?? `step-${position}-${at}`} value={placement}>
        {node}
      </StepPlacementContext.Provider>
    );
  });

  return (
    <StepsContext.Provider value={{ activeStep, setActiveStep, orientation, separators }}>
      <div
        data-slot="steps"
        data-orientation={orientation}
        data-separators={separators ? '' : undefined}
        className={slots.root({ className })}
        {...props}
      >
        {placed}
      </div>
    </StepsContext.Provider>
  );
}
StepsRoot.displayName = 'Steps';

export interface StepsItemProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** This step's position in the flow, as you number it. */
  step: number;
  /** Force it complete, whatever the active step is. */
  completed?: boolean;
  /** Keep it from being chosen, and quiet its trigger. */
  disabled?: boolean;
  /** Show a spinner in the indicator while this is the active step. */
  loading?: boolean;
  /**
   * Let this step be chosen while it is still ahead of the active one. For a
   * flow that can be entered at any point; without it only steps already
   * reached are pressable.
   */
  reachable?: boolean;
  /** Classes for the box holding the trigger and its connector. */
  className?: string;
  /** The trigger, and a separator of your own if you want to dress this one. */
  children?: ReactNode;
}

/**
 * One stop. It works out its own state from `step` and the root's active
 * step, and draws the connector to the next item unless it is the last one or
 * holds a separator of its own.
 */
function StepsItem({
  step,
  completed = false,
  disabled = false,
  loading = false,
  reachable = false,
  className,
  children,
  ...props
}: StepsItemProps) {
  const { activeStep, orientation, separators } = useSteps('Steps.Item');
  const placement = useContext(StepPlacementContext);

  const { state, filled, loading: busy } = deriveStepState({
    step,
    activeStep,
    completed,
    loading,
    disabled,
    reachable,
  });

  /*
   * The last item has nothing to connect to, and one placed by hand is the
   * author's — adding a second beside it would double the line rather than
   * replace it. Only the top level is inspected, which is where a connector
   * has to be anyway: it is a sibling of the trigger, not something buried
   * inside it.
   */
  const isLast = placement ? placement.position === placement.total - 1 : true;
  const hasOwnSeparator = flattenSteps(children).some(
    (child) => isValidElement(child) && child.type === StepsSeparator
  );
  const slots = stepsVariants({ orientation, state });

  return (
    <StepItemContext.Provider
      value={{ step, state, filled, loading: busy, disabled, reachable, completed }}
    >
      <div
        data-slot="steps-item"
        data-state={state}
        data-position={placement?.position}
        data-last={isLast ? '' : undefined}
        className={slots.item({ className })}
        {...props}
      >
        {children}
        {separators && !isLast && !hasOwnSeparator ? <StepsSeparator /> : null}
      </div>
    </StepItemContext.Provider>
  );
}
StepsItem.displayName = 'Steps.Item';

export interface StepsTriggerProps extends Omit<ComponentProps<'button'>, 'className'> {
  /** Classes for the button, or the element `render` draws. */
  className?: string;
  /**
   * Draw the trigger as another element, or compose it with a component:
   * `render={<a href="/step-2" />}`. The step's classes, handlers and
   * announcement are put on it.
   */
  render?: useRender.ComponentProps<'button'>['render'];
}

/** The circle. A number, a tick once completed, or a spinner while loading. */
export interface StepsIndicatorProps extends Omit<ComponentProps<'span'>, 'className' | 'children'> {
  /** Classes for the circle. */
  className?: string;
  /** Replaces the number, tick or spinner with something of your own. */
  children?: ReactNode;
  /** Draw it as another element, or compose it with a component. */
  render?: useRender.ComponentProps<'span'>['render'];
}

function StepsIndicator({ className, children, render, ...props }: StepsIndicatorProps) {
  const { orientation } = useSteps('Steps.Indicator');
  const { state, step } = useStepItem('Steps.Indicator');
  const placement = useContext(StepPlacementContext);
  const slots = stepsVariants({ orientation, state });
  const shown = children ?? (
    state === 'loading' ? (
      <Spinner size="sm" aria-hidden />
    ) : state === 'completed' ? (
      <CheckIcon />
    ) : (
      // Steps are numbered by where they sit in the row, not by the value the
      // caller compares; `step` may skip or start anywhere.
      <span aria-hidden>{placement ? placement.position + 1 : step + 1}</span>
    )
  );

  return useRender({
    defaultTagName: 'span',
    render,
    props: mergeProps(
      {
        'data-slot': 'steps-indicator',
        'data-state': state,
        className: slots.indicator({ className }),
        children: shown,
      },
      props
    ),
  });
}
StepsIndicator.displayName = 'Steps.Indicator';

function CheckIcon() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-4"
    >
      <path d="m3.4 8.4 3 3 6.2-6.8" />
    </svg>
  );
}

export interface StepsTitleProps extends Omit<ComponentProps<'span'>, 'className'> {
  /** Classes for the step's name. */
  className?: string;
  /** Draw it as another element, such as a heading: `render={<h3 />}`. */
  render?: useRender.ComponentProps<'span'>['render'];
}

/** What the step is called. */
function StepsTitle({ className, render, ...props }: StepsTitleProps) {
  const { orientation } = useSteps('Steps.Title');
  const { state } = useStepItem('Steps.Title');
  const slots = stepsVariants({ orientation, state });
  return useRender({
    defaultTagName: 'span',
    render,
    props: mergeProps(
      { 'data-slot': 'steps-title', className: slots.title({ className }) },
      props
    ),
  });
}
StepsTitle.displayName = 'Steps.Title';

export interface StepsDescriptionProps extends Omit<ComponentProps<'span'>, 'className'> {
  /** Classes for the quieter line under the name. */
  className?: string;
  /** Draw it as another element. */
  render?: useRender.ComponentProps<'span'>['render'];
}

/** A quieter line about the step: what it asks for, or what happened there. */
function StepsDescription({ className, render, ...props }: StepsDescriptionProps) {
  const { orientation } = useSteps('Steps.Description');
  const { state } = useStepItem('Steps.Description');
  const slots = stepsVariants({ orientation, state });
  return useRender({
    defaultTagName: 'span',
    render,
    props: mergeProps(
      { 'data-slot': 'steps-description', className: slots.description({ className }) },
      props
    ),
  });
}
StepsDescription.displayName = 'Steps.Description';

export interface StepsSeparatorProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** Classes for the connector. */
  className?: string;
}

/**
 * The connector between one step and the next. It fills with the primary
 * colour once the step before it is complete.
 *
 * Every item draws one automatically, so this is only worth writing to dress
 * a particular connector — an item that holds its own keeps it and gets no
 * second. It belongs inside a `Steps.Item`, so it can read that item's state.
 */
function StepsSeparator({ className, ...props }: StepsSeparatorProps) {
  const { orientation } = useSteps('Steps.Separator');
  const { state, filled } = useStepItem('Steps.Separator');
  const slots = stepsVariants({ orientation, state });
  return (
    <div
      data-slot="steps-separator"
      data-state={state}
      data-filled={filled ? '' : undefined}
      aria-hidden
      className={slots.separator({ className })}
      {...props}
    />
  );
}
StepsSeparator.displayName = 'Steps.Separator';

/**
 * Makes its item selectable. Omit it for a stepper that only reports where
 * the flow is.
 *
 * It is always a `<button>`, so the element does not change under a reader
 * when a completed step becomes the current one and focus would otherwise be
 * thrown away. A step that cannot be chosen is `aria-disabled` and
 * `tabIndex={-1}` instead of being a different tag: it is out of the tab
 * order, but a reader already on it keeps their place. Pass `render` to make
 * it a link instead.
 */
function StepsTrigger({
  className,
  children,
  type = 'button',
  disabled: disabledProp,
  onClick,
  render,
  ...props
}: StepsTriggerProps) {
  const { activeStep, setActiveStep, orientation } = useSteps('Steps.Trigger');
  const item = useStepItem('Steps.Trigger');
  const placement = useContext(StepPlacementContext);
  const disabled = item.disabled || disabledProp === true;
  const { state, clickable } = deriveStepState({
    step: item.step,
    activeStep,
    completed: item.completed,
    loading: item.loading,
    disabled,
    reachable: item.reachable,
  });
  const slots = stepsVariants({ orientation, state, clickable, disabled });
  // Loading is still the step the flow is on, so it is marked as current too.
  const current = state === 'current' || state === 'loading';
  const unavailable = disabled || !clickable;

  const announcement = stepAnnouncement(
    placement?.position ?? -1,
    placement?.total ?? 0,
    state
  );

  return useRender({
    defaultTagName: 'button',
    render,
    props: mergeProps(
      {
        'data-slot': 'steps-trigger',
        'data-state': state,
        'data-clickable': clickable ? '' : undefined,
        'data-disabled': disabled ? '' : undefined,
        'aria-current': current ? 'step' : undefined,
        'aria-disabled': unavailable ? true : undefined,
        'aria-busy': state === 'loading' ? true : undefined,
        // Only a rendered tag gets `type`; a link keeps its own.
        ...(render === undefined ? { type, tabIndex: unavailable ? -1 : undefined } : { tabIndex: unavailable ? -1 : undefined }),
        className: slots.trigger({ className }),
        onClick: (event: ReactMouseEvent<HTMLElement>) => {
          if (unavailable) {
            event.preventDefault();
            return;
          }
          onClick?.(event as ReactMouseEvent<HTMLButtonElement>);
          setActiveStep(item.step);
        },
        children: (
          <>
            {children}
            {announcement ? <span className="sr-only">, {announcement}</span> : null}
          </>
        ),
      },
      props
    ),
  });
}
StepsTrigger.displayName = 'Steps.Trigger';

export const Steps = Object.assign(StepsRoot, {
  Item: StepsItem,
  Trigger: StepsTrigger,
  Indicator: StepsIndicator,
  Title: StepsTitle,
  Description: StepsDescription,
  Separator: StepsSeparator,
});

export { StepsItem, StepsTrigger, StepsIndicator, StepsTitle, StepsDescription, StepsSeparator, stepsVariants };

export default Steps;
