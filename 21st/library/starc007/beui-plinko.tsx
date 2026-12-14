"use client"

import { Check, Loader2, Volume2, VolumeX, X, Zap, ZapOff, type LucideIcon } from "lucide-react"
import { AnimatePresence, motion, useAnimate, useIsPresent, useMotionValue, useReducedMotion, useSpring, type HTMLMotionProps, type Variants } from "motion/react"
import { cloneElement, createContext, forwardRef, isValidElement, useCallback, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ComponentProps, type MouseEvent, type PointerEvent, type PointerEvent as ReactPointerEvent, type ReactElement, type ReactNode, type Ref, type RefObject } from "react"
import { cn } from "@/lib/utils"
import { createPortal } from "react-dom"
import { arrow as arrowMiddleware, autoUpdate, computePosition, flip, hide, offset, shift, type Placement, type VirtualElement } from "@floating-ui/dom"

// ---- inlined from lib/ease.ts ----
// Shared motion tokens. Easing curves mirror the CSS custom properties in
// globals.css; springs are the canonical physics used across components.
// Strong custom variants - defaults like `ease-in`/`ease-out` feel weak.

export const EASE_OUT = [0.16, 1, 0.3, 1] as const;
/** Accelerating curve for things that fall (a dropped ball, a toppled block). Not for UI entrances. */
export const EASE_IN = [0.55, 0, 1, 0.45] as const;
export const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const;
export const EASE_DRAWER = [0.32, 0.72, 0, 1] as const;

/** CSS string form of EASE_OUT for inline style transitions. */
export const EASE_OUT_CSS = "cubic-bezier(0.16, 1, 0.3, 1)";

/** Press feedback on buttons and other tappable surfaces. */
export const SPRING_PRESS = {
  type: "spring",
  stiffness: 500,
  damping: 30,
  mass: 0.6,
} as const;

/** Content swaps - label/icon slots trading places inside a control. */
export const SPRING_SWAP = {
  type: "spring",
  stiffness: 460,
  damping: 30,
  mass: 0.55,
} as const;

/** Overlay panel entrances - modals and sheets summoned by pointer. */
export const SPRING_PANEL = {
  type: "spring",
  stiffness: 420,
  damping: 40,
  mass: 0.5,
} as const;

/** Shared-layout glides - pills, indicators and panels morphing between positions. */
export const SPRING_LAYOUT = {
  type: "spring",
  stiffness: 360,
  damping: 32,
  mass: 0.6,
} as const;

/** Cursor-follow physics for decorative mouse tracking (magnetic, tilt, dock). */
export const SPRING_MOUSE = {
  stiffness: 200,
  damping: 15,
  mass: 0.3,
} as const;

/** Dragged handles and fills (sliders) - critically damped `useSpring` config,
 * so the value follows the pointer butterily and never rebounds off an end. */
export const SPRING_GLIDE = {
  stiffness: 700,
  damping: 50,
  mass: 0.5,
} as const;

/** Shared-surface morphs: a trigger growing into its panel and back on one
 * weighted spring, so opening and closing travel the same path. */
export const SPRING_MORPH = {
  type: "spring",
  duration: 0.5,
  bounce: 0.22,
} as const;

// ---- inlined from components/motion/action-swap.tsx ----
export type ActionSwapItem = {
  /** Unique key, used as the button's value. */
  id: string;
  /** Text shown on the button while this item is active. Hidden when `iconOnly`. */
  label: ReactNode;
  /** Icon shown before the label while this item is active. */
  icon?: ReactNode;
  /** Accessible name while active. Falls back to a string label when `iconOnly`. */
  ariaLabel?: string;
};

export type ActionSwapButtonVariant = "primary" | "secondary" | "outline" | "ghost";
export type ActionSwapButtonSize = "sm" | "md" | "lg" | "icon";
export type ActionSwapAnimation = "blur" | "roll" | "cascade";

/** Animations with a single-element variant set (cascade animates per letter). */
type CoreAnimation = "blur" | "roll";

export interface ActionSwapButtonProps extends Omit<
  HTMLMotionProps<"button">,
  "children" | "onChange"
> {
  /** States the button steps through, each with a label and optional icon. */
  items: ActionSwapItem[];
  /** The id of the shown item, for controlled use. */
  value?: string;
  /** The initial item id when uncontrolled. Default: the first item. */
  defaultValue?: string;
  /** Called with the next item's id and the item when a press advances it. */
  onValueChange?: (value: string, item: ActionSwapItem) => void;
  /** Visual style of the button. Default: "secondary" */
  variant?: ActionSwapButtonVariant;
  /** Button height and padding. Default: "md" */
  size?: ActionSwapButtonSize;
  /** How the label and icon swap between items. Default: "blur" */
  animation?: ActionSwapAnimation;
  /** Show only the icon and use the label as the accessible name. Default: true for size "icon" */
  iconOnly?: boolean;
  /** Advance to the next item on each press, wrapping at the end. Default: true */
  cycle?: boolean;
}

export interface ActionSwapTextProps {
  /** Key for the current text; a new value plays the swap. */
  value: string;
  children: ReactNode;
  /** How the old text leaves and the new text enters. Default: "blur" */
  animation?: ActionSwapAnimation;
  /** Classes merged onto the root element. */
  className?: string;
}

export interface ActionSwapIconProps {
  /** Key for the current icon; a new value plays the swap. */
  value: string;
  children: ReactNode;
  /** How the old icon leaves and the new one enters. "cascade" plays as "roll". Default: "blur" */
  animation?: ActionSwapAnimation;
  /** Classes merged onto the root element. */
  className?: string;
}

// The arriving layer springs in, so a second press mid-swap bends it toward
// the new target instead of restarting. The leaving layer is a little quicker,
// still long enough to cross the arrival so the swap reads as one morph.
const BLUR_TRANSITION = SPRING_SWAP;
const BLUR_EXIT_TRANSITION = { duration: 0.16, ease: EASE_OUT } as const;
const ROLL_TRANSITION = SPRING_SWAP;
const ROLL_EXIT_TRANSITION = { duration: 0.14, ease: EASE_OUT } as const;
// A light blur softens the crossing without smearing small glyphs.
const SWAP_BLUR = "blur(2px)";
const ROLL_BLUR = "blur(3px)";

// Cascade rolls the label one letter at a time, left to right. The leaving
// and landing strings overlap as independent layers (no shared cells), so
// proportional glyph widths never jitter. Exits cascade at half the enter
// stagger so the tail of the old label lingers briefly.
const CASCADE_STAGGER = 0.025;

const CASCADE_LETTER_VARIANTS: Variants = {
  initial: { opacity: 0, y: "105%", filter: ROLL_BLUR },
  animate: (delay: number = 0) => ({
    opacity: 1,
    y: "0%",
    filter: "blur(0px)",
    transition: { ...SPRING_SWAP, delay },
  }),
  exit: (delay: number = 0) => ({
    opacity: 0,
    y: "-105%",
    filter: ROLL_BLUR,
    transition: { duration: 0.16, ease: EASE_OUT, delay: delay * 0.5 },
  }),
};

const TEXT_VARIANTS: Record<CoreAnimation, Variants> = {
  blur: {
    initial: { opacity: 0, scale: 0.9, filter: SWAP_BLUR },
    animate: {
      opacity: 1,
      scale: 1,
      filter: "blur(0px)",
      transition: BLUR_TRANSITION,
    },
    exit: {
      opacity: 0,
      scale: 0.96,
      filter: SWAP_BLUR,
      transition: BLUR_EXIT_TRANSITION,
    },
  },
  roll: {
    initial: { opacity: 0, y: "90%", filter: ROLL_BLUR },
    animate: {
      opacity: 1,
      y: "0%",
      filter: "blur(0px)",
      transition: ROLL_TRANSITION,
    },
    exit: {
      opacity: 0,
      y: "-90%",
      filter: ROLL_BLUR,
      transition: ROLL_EXIT_TRANSITION,
    },
  },
};

const ICON_VARIANTS: Record<CoreAnimation, Variants> = {
  blur: {
    initial: { opacity: 0, scale: 0.25, filter: SWAP_BLUR },
    animate: {
      opacity: 1,
      scale: 1,
      filter: "blur(0px)",
      transition: BLUR_TRANSITION,
    },
    exit: {
      opacity: 0,
      scale: 0.25,
      filter: SWAP_BLUR,
      transition: BLUR_EXIT_TRANSITION,
    },
  },
  roll: {
    initial: { opacity: 0, y: 12, filter: ROLL_BLUR },
    animate: {
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      transition: ROLL_TRANSITION,
    },
    exit: {
      opacity: 0,
      y: -12,
      filter: ROLL_BLUR,
      transition: ROLL_EXIT_TRANSITION,
    },
  },
};

const VARIANT_CLASS: Record<ActionSwapButtonVariant, string> = {
  primary: "bg-primary text-primary-foreground hover:bg-primary/90",
  secondary: "border border-border bg-card text-foreground hover:border-border",
  outline: "border border-border bg-transparent text-foreground hover:bg-muted/60",
  ghost: "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
};

const SIZE_CLASS: Record<ActionSwapButtonSize, string> = {
  sm: "h-8 gap-1.5 rounded-full px-3 text-xs",
  md: "h-10 gap-2 rounded-full px-4 text-sm",
  lg: "h-12 gap-2.5 rounded-full px-5 text-base",
  icon: "h-10 w-10 rounded-full",
};

export function ActionSwapText({
  value,
  children,
  animation = "blur",
  className,
}: ActionSwapTextProps) {
  const reduce = useReducedMotion();

  // Cascade needs a plain string to split into letters; non-string content
  // and reduced motion fall back to the closest single-element animation.
  const label = typeof children === "string" ? children : null;
  const cascade = animation === "cascade" && label !== null && !reduce;
  const coreAnimation: CoreAnimation =
    animation === "cascade" ? "roll" : animation;

  return (
    <span
      className={cn(
        "relative -my-[0.08em] inline-block max-w-full whitespace-nowrap py-[0.08em] align-bottom",
        className,
      )}
      style={{
        clipPath: "inset(0 -999px)",
        WebkitClipPath: "inset(0 -999px)",
      }}
    >
      <span
        aria-hidden
        className="invisible inline-block whitespace-nowrap"
      >
        {cascade
          ? label.split("").map((char, index) => (
              <span
                // biome-ignore lint/suspicious/noArrayIndexKey: position is the slot identity.
                key={index}
                className="inline-block whitespace-pre"
              >
                {char}
              </span>
            ))
          : children}
      </span>
      {cascade ? (
        <>
          {/* Letters are decorative fragments; readers get the whole label. */}
          <span className="sr-only">{label}</span>
          <AnimatePresence initial={false}>
            <motion.span
              key={`cascade-${value}`}
              aria-hidden
              initial="initial"
              animate="animate"
              exit="exit"
              className="absolute left-0 top-[0.08em] inline-block whitespace-pre"
            >
              {label.split("").map((char, i) => (
                <motion.span
                  // biome-ignore lint/suspicious/noArrayIndexKey: position is the slot identity - the letter at a position is exactly what rolls.
                  key={i}
                  custom={i * CASCADE_STAGGER}
                  variants={CASCADE_LETTER_VARIANTS}
                  // Own states: a label that swaps away and straight back
                  // re-enters mid-exit, and only owned targets are restored.
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  className="inline-block whitespace-pre will-change-[opacity,filter,transform]"
                >
                  {char}
                </motion.span>
              ))}
            </motion.span>
          </AnimatePresence>
        </>
      ) : (
        <AnimatePresence initial={false}>
          <motion.span
            key={`${animation}-${value}`}
            variants={TEXT_VARIANTS[coreAnimation]}
            initial={reduce ? false : "initial"}
            animate={reduce ? { opacity: 1, filter: "blur(0px)", scale: 1, y: 0 } : "animate"}
            exit={reduce ? undefined : "exit"}
            // Truncation lives on the layer that holds the text - the layer
            // moves as a whole, so clipping it never eats the roll.
            className="absolute left-0 top-[0.08em] inline-block max-w-full truncate will-change-[opacity,filter,transform]"
          >
            {children}
          </motion.span>
        </AnimatePresence>
      )}
    </span>
  );
}

export function ActionSwapIcon({
  value,
  children,
  animation = "blur",
  className,
}: ActionSwapIconProps) {
  const reduce = useReducedMotion();
  // Icons are single elements - cascade maps to its closest motion, roll.
  const coreAnimation: CoreAnimation =
    animation === "cascade" ? "roll" : animation;

  return (
    <span className={cn("relative inline-grid shrink-0 place-items-center overflow-hidden", className)}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={`${animation}-${value}`}
          aria-hidden
          variants={ICON_VARIANTS[coreAnimation]}
          initial={reduce ? false : "initial"}
          animate={reduce ? { opacity: 1, filter: "blur(0px)", scale: 1, y: 0 } : "animate"}
          exit={reduce ? undefined : "exit"}
          className="col-start-1 row-start-1 inline-flex items-center justify-center will-change-[opacity,filter,transform]"
        >
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export function ActionSwapButton({
  items,
  value,
  defaultValue,
  onValueChange,
  variant = "secondary",
  size = "md",
  animation = "blur",
  iconOnly = size === "icon",
  cycle = true,
  className,
  disabled,
  onClick,
  style,
  ...rest
}: ActionSwapButtonProps) {
  const reduce = useReducedMotion();
  const [internalValue, setInternalValue] = useState(defaultValue ?? items[0]?.id);
  const currentValue = value ?? internalValue;
  const activeIndex = Math.max(0, items.findIndex((item) => item.id === currentValue));
  const activeItem = items[activeIndex] ?? items[0];
  const hasIcon = items.some((item) => item.icon);
  const nextItem = cycle && items.length > 0 ? items[(activeIndex + 1) % items.length] : undefined;

  if (!activeItem) return null;

  const accessibleLabel = activeItem.ariaLabel ?? (iconOnly && typeof activeItem.label === "string" ? activeItem.label : undefined);
  const layoutTransition = reduce ? { duration: 0 } : SPRING_LAYOUT;

  return (
    <motion.button
      type="button"
      disabled={disabled}
      // A label of a different length resizes the button: glide the width on
      // the soft layout spring, and only when the value changes, so unrelated
      // page reflow never animates the button.
      layout
      layoutDependency={activeItem.id}
      whileTap={reduce || disabled ? undefined : { scale: 0.97 }}
      transition={{ ...SPRING_PRESS, layout: layoutTransition }}
      // Layout animations only correct a radius set inline.
      style={{ borderRadius: 9999, ...style }}
      className={cn(
        "inline-flex items-center justify-center overflow-hidden font-medium transition-colors",
        "disabled:pointer-events-none disabled:opacity-50",
        VARIANT_CLASS[variant],
        SIZE_CLASS[size],
        className,
      )}
      aria-label={accessibleLabel}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented || disabled || !cycle || !nextItem) return;
        if (value === undefined) setInternalValue(nextItem.id);
        onValueChange?.(nextItem.id, nextItem);
      }}
      {...rest}
    >
      {/* Position-only layout keeps the contents from stretching with the
          button while its width glides. */}
      {hasIcon ? (
        <motion.span
          layout="position"
          layoutDependency={activeItem.id}
          transition={layoutTransition}
          className="inline-flex shrink-0"
        >
          <ActionSwapIcon value={activeItem.id} animation={animation} className="h-4 w-4">
            {activeItem.icon ?? null}
          </ActionSwapIcon>
        </motion.span>
      ) : null}
      {!iconOnly ? (
        <motion.span
          layout="position"
          layoutDependency={activeItem.id}
          transition={layoutTransition}
          className="inline-flex min-w-0 max-w-full"
        >
          <ActionSwapText value={activeItem.id} animation={animation}>
            {activeItem.label}
          </ActionSwapText>
        </motion.span>
      ) : null}
    </motion.button>
  );
}

// ---- inlined from components/motion/action-swap-cascade.tsx ----
export type ActionSwapCascadeButtonProps = Omit<ActionSwapButtonProps, "animation">;
export type ActionSwapCascadeTextProps = Omit<ActionSwapTextProps, "animation">;
export type ActionSwapCascadeIconProps = Omit<ActionSwapIconProps, "animation">;

export function ActionSwapCascadeButton(props: ActionSwapCascadeButtonProps) {
  return <ActionSwapButton {...props} animation="cascade" />;
}

export function ActionSwapCascadeText(props: ActionSwapCascadeTextProps) {
  return <ActionSwapText {...props} animation="cascade" />;
}

export function ActionSwapCascadeIcon(props: ActionSwapCascadeIconProps) {
  return <ActionSwapIcon {...props} animation="cascade" />;
}

// ---- inlined from lib/audio-context.ts ----
// One AudioContext for every synthesized sound on the page: the sounds
// library (lib/sounds/), the WheelPicker tick (lib/tick-sound.ts), the casino
// games (lib/game-sounds.ts) and Bookshelf (lib/book-sounds.ts). Browsers cap
// concurrent contexts, and a page can show a date made of several WheelPickers
// next to a game, so they all share this one. It is created on first use and
// closed once every player is disposed.
//
// Every player connects to `audioOutput()` rather than the context's
// destination, so the page-wide volume and mute from `SoundProvider`
// (lib/sound.tsx) reach all of them in one place.

type AudioContextCtor = typeof AudioContext;

let context: AudioContext | null = null;
let master: GainNode | null = null;
let users = 0;

/** Settings one mounted `SoundProvider` asks for. */
export interface SoundSettingsEntry {
  /** Nesting depth: the deepest provider decides. */
  depth: number;
  enabled: boolean;
  volume: number;
}

// Mounted providers in mount order. Module state, so `sound.play()` called
// outside React obeys them too. The deepest provider wins; among equals, the
// one mounted last. Effects run child first, so this can't be "whoever ran
// last".
const providers = new Set<SoundSettingsEntry>();
let allowed = true;
let volume = 1;

function applySettings() {
  let chosen: SoundSettingsEntry | undefined;
  for (const entry of providers) {
    if (!chosen || entry.depth >= chosen.depth) chosen = entry;
  }
  allowed = chosen?.enabled ?? true;
  volume = Math.min(1, Math.max(0, chosen?.volume ?? 1));
  if (master) master.gain.value = volume;
}

/**
 * Registers a provider's settings; call `update` after changing the entry and
 * the returned release function when the provider unmounts.
 */
export function registerSoundSettings(entry: SoundSettingsEntry) {
  providers.add(entry);
  applySettings();
  return {
    update: applySettings,
    release() {
      providers.delete(entry);
      applySettings();
    },
  };
}

/**
 * Registers a sound player. Call the returned function when the player is
 * disposed; the context closes after the last one.
 */
export function retainAudioContext() {
  users++;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    users--;
    if (users === 0 && context) {
      void context.close();
      context = null;
      master = null;
    }
  };
}

/**
 * The shared context, created on first call and resumed if suspended. Null
 * during SSR, in browsers without Web Audio, and while sounds are muted or at
 * zero volume.
 */
export function getAudioContext(): AudioContext | null {
  if (!allowed || volume <= 0) return null;
  if (!context) {
    if (typeof window === "undefined") return null;
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: AudioContextCtor }).webkitAudioContext;
    if (!Ctor) return null;
    context = new Ctor();
  }
  // Browsers may refuse outside a user gesture. Players call this from
  // pointer and key handlers first, so a later call finds it running.
  if (context.state === "suspended") void context.resume().catch(() => undefined);
  return context;
}

/** The node every player connects to: the page-wide volume, then the speakers. */
export function audioOutput(ctx: AudioContext): AudioNode {
  if (master?.context !== ctx) {
    master = ctx.createGain();
    master.gain.value = volume;
    master.connect(ctx.destination);
  }
  return master;
}

const gains = new WeakMap<BaseAudioContext, Map<string, GainNode>>();

/**
 * A player's own level, made once per context and routed into `audioOutput`.
 * Players keep their mix this way without rebuilding nodes on every play, and
 * a context closed and recreated gets fresh ones.
 */
export function playerGain(ctx: AudioContext, key: string, level: number): GainNode {
  let byKey = gains.get(ctx);
  if (!byKey) {
    byKey = new Map();
    gains.set(ctx, byKey);
  }
  let gain = byKey.get(key);
  if (!gain) {
    gain = ctx.createGain();
    gain.gain.value = level;
    gain.connect(audioOutput(ctx));
    byKey.set(key, gain);
  }
  return gain;
}

// ---- inlined from lib/sounds/engine.ts ----
// Every beUI sound is a short recipe played with Web Audio the moment it is
// asked for. Nothing is downloaded. Recipes are built the way a real tap
// sounds: a contact click (a millisecond of filtered noise), a body that
// rings at a few inharmonic partials of a material and settles in pitch, and
// a little of a small room behind it.

/** Options for one play of a sound. */
export interface PlayOptions {
  /** 0 to 1, multiplied with the page-wide volume from `SoundProvider`. */
  volume?: number;
  /** Pitch multiplier; 1 is the designed pitch. */
  pitch?: number;
}

/** Where a sound renders: the live context, or an offline one for drawing. */
export interface SoundTarget {
  context: BaseAudioContext;
  destination: AudioNode;
  /** Start time on the context clock, in seconds. */
  when: number;
  volume: number;
  pitch: number;
}

/** A plain oscillator with an attack, a decay and an optional glide. */
export interface ToneSpec {
  type?: OscillatorType;
  /** Start frequency in Hz. */
  freq: number;
  /** End frequency in Hz; glides from `freq` over `glide`. */
  to?: number;
  /** Glide time in seconds; defaults to the attack plus decay. */
  glide?: number;
  /** Starts this many times higher and settles to `freq` in about 15 ms, like a struck object. */
  bend?: number;
  /** Delay from the sound's start, in seconds. */
  at?: number;
  /** Fade-in time in seconds. */
  attack?: number;
  /** Time to fade to silence after the attack, in seconds. */
  decay: number;
  gain: number;
}

/** A burst of filtered white noise. */
export interface NoiseSpec {
  filter?: BiquadFilterType;
  /** Filter frequency in Hz. */
  freq: number;
  /** End filter frequency in Hz; sweeps from `freq` over the decay. */
  to?: number;
  q?: number;
  /** Delay from the sound's start, in seconds. */
  at?: number;
  /** Fade-in time in seconds. */
  attack?: number;
  /** Time to fade to silence after the attack, in seconds. */
  decay: number;
  gain: number;
}

/** The contact of a tap: a few milliseconds of band-passed noise with an instant attack. */
export interface ClickSpec {
  /** Band center in Hz: 1-2 kHz is a soft knock, 3-5 kHz a crisp click. */
  freq: number;
  /** Band width; higher is narrower and more tonal. */
  q?: number;
  /** Delay from the sound's start, in seconds. */
  at?: number;
  /** Time to fade to silence, in seconds. */
  decay?: number;
  gain: number;
}

/** How a material rings: partials as [frequency ratio, level], and how fast high ones die. */
export interface Material {
  partials: readonly (readonly [ratio: number, level: number])[];
  /** Higher partials decay in `decay / ratio ** damping`; wood is high, metal low. */
  damping: number;
}

// Partial ratios follow the modes of small struck objects: a free bar for
// wood and metal, a cup for glass, a tuned bar for the mallet.
export const MATERIALS = {
  wood: { partials: [[1, 1], [2.76, 0.3], [5.4, 0.08]], damping: 1.3 },
  plastic: { partials: [[1, 1], [2.43, 0.4], [4.86, 0.14]], damping: 0.9 },
  glass: { partials: [[1, 1], [2.32, 0.42], [4.25, 0.2], [6.63, 0.08]], damping: 0.55 },
  metal: { partials: [[1, 1], [2.76, 0.5], [5.4, 0.26], [8.93, 0.1]], damping: 0.4 },
  mallet: { partials: [[1, 1], [3.99, 0.2], [9.14, 0.05]], damping: 0.8 },
  bell: { partials: [[1, 1], [2.0, 0.34], [2.76, 0.2], [5.4, 0.07]], damping: 0.5 },
} satisfies Record<string, Material>;

/** A struck object: one partial per mode of its material, each with its own decay. */
export interface StrikeSpec {
  /** Fundamental in Hz. */
  freq: number;
  /** A name from `MATERIALS` or your own partials. Default: "plastic". */
  material?: keyof typeof MATERIALS | Material;
  /** Starts this many times higher and settles in about 15 ms. Default: 1.01. */
  bend?: number;
  /** Delay from the sound's start, in seconds. */
  at?: number;
  /** Time for the fundamental to fade to silence, in seconds. */
  decay: number;
  gain: number;
}

export interface Voice {
  tone(spec: ToneSpec): void;
  noise(spec: NoiseSpec): void;
  click(spec: ClickSpec): void;
  strike(spec: StrikeSpec): void;
}

export interface Sound {
  /** Display name, like "Tap". */
  name: string;
  /** Length in seconds; the room tail rings a little past it. */
  duration: number;
  /** Plays the sound now. Silent during SSR and while sounds are muted. */
  play(options?: PlayOptions): void;
  /** Schedules the sound on any context; `play` uses the live one. */
  render(target: SoundTarget): void;
}

export interface SoundRecipe {
  /** Display name, like "Tap". */
  name: string;
  /** Length in seconds; the room tail rings a little past it. */
  duration: number;
  /** Random pitch spread per play (0.04 = ±4%), so repeats don't sound stamped. */
  vary?: number;
  /** How much of the small room the sound is played in, 0 (dry) to 1. Default: 0.12. */
  room?: number;
  /** Adds the sound's layers to the voice on each play. */
  build: (voice: Voice) => void;
}

// Keeps a sum of voices well under clipping at volume 1.
const MASTER_GAIN = 0.16;
const SILENT = 0.0001;
// Time a strike or bend takes to settle onto its pitch.
const SETTLE = 0.015;

const noiseBuffers = new WeakMap<BaseAudioContext, AudioBuffer>();

/** One second of white noise per context, shared by every noise voice. */
export function noiseBuffer(context: BaseAudioContext) {
  let buffer = noiseBuffers.get(context);
  if (!buffer) {
    buffer = context.createBuffer(1, context.sampleRate, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    noiseBuffers.set(context, buffer);
  }
  return buffer;
}

// A small, soft room: 8 early reflections, then a diffuse tail that falls
// 60 dB in 0.3 s and darkens as it fades, the way air and soft walls
// absorb highs first. Generated once per context.
const ROOM_LENGTH = 0.3;
// The convolver's equal-power normalization leaves the room about 15 dB
// under the dry sound; this brings `room: 0.12` to a tail heard only as space.
const ROOM_GAIN = 6;
const roomBuffers = new WeakMap<BaseAudioContext, AudioBuffer>();

function roomBuffer(context: BaseAudioContext) {
  let buffer = roomBuffers.get(context);
  if (!buffer) {
    const rate = context.sampleRate;
    const length = Math.ceil(ROOM_LENGTH * rate);
    buffer = context.createBuffer(2, length, rate);
    for (let channel = 0; channel < 2; channel++) {
      const data = buffer.getChannelData(channel);
      let smooth = 0;
      for (let i = Math.floor(0.004 * rate); i < length; i++) {
        const t = i / rate;
        // One-pole low-pass whose cutoff closes over the tail.
        const brightness = 0.7 * Math.exp(-t / 0.08) + 0.08;
        smooth += brightness * (Math.random() * 2 - 1 - smooth);
        data[i] = smooth * Math.exp(-t / 0.043);
      }
      for (let r = 0; r < 8; r++) {
        const at = Math.floor((0.005 + Math.random() * 0.022) * rate);
        data[at] += (Math.random() < 0.5 ? -1 : 1) * (0.5 - r * 0.05);
      }
    }
    roomBuffers.set(context, buffer);
  }
  return buffer;
}

// One convolver per output node, shared by every play: building one is the
// expensive part, sending to it is cheap.
const rooms = new WeakMap<AudioNode, ConvolverNode>();

function roomFor(context: BaseAudioContext, destination: AudioNode) {
  let room = rooms.get(destination);
  if (!room) {
    room = context.createConvolver();
    room.buffer = roomBuffer(context);
    room.connect(destination);
    rooms.set(destination, room);
  }
  return room;
}

/** A linear attack to `peak`, then an exponential fall to silence. */
function envelope(param: AudioParam, start: number, attack: number, decay: number, peak: number) {
  param.setValueAtTime(0, start);
  param.linearRampToValueAtTime(Math.max(peak, SILENT), start + attack);
  param.exponentialRampToValueAtTime(SILENT, start + attack + decay);
}

function voiceFor(target: SoundTarget, output: AudioNode): Voice {
  const { context, when, pitch } = target;
  // Partials above this only add hiss on small speakers, or alias near Nyquist.
  const ceiling = Math.min(12000, context.sampleRate * 0.45);

  const tone: Voice["tone"] = ({ type = "sine", freq, to, glide, bend, at = 0, attack = 0.002, decay, gain }) => {
    const start = when + at;
    const osc = context.createOscillator();
    const amp = context.createGain();
    osc.type = type;
    const base = freq * pitch;
    osc.frequency.setValueAtTime(base * (bend ?? 1), start);
    if (bend !== undefined) osc.frequency.exponentialRampToValueAtTime(base, start + SETTLE);
    if (to !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(to * pitch, start + Math.max(glide ?? attack + decay, SETTLE));
    }
    envelope(amp.gain, start, attack, decay, gain);
    osc.connect(amp).connect(output);
    osc.start(start);
    osc.stop(start + attack + decay + 0.02);
  };

  const noise: Voice["noise"] = ({ filter = "bandpass", freq, to, q = 1, at = 0, attack = 0.002, decay, gain }) => {
    const start = when + at;
    const source = context.createBufferSource();
    const shape = context.createBiquadFilter();
    const amp = context.createGain();
    source.buffer = noiseBuffer(context);
    shape.type = filter;
    shape.Q.value = q;
    shape.frequency.setValueAtTime(freq * pitch, start);
    if (to !== undefined) {
      shape.frequency.exponentialRampToValueAtTime(to * pitch, start + attack + decay);
    }
    envelope(amp.gain, start, attack, decay, gain);
    source.connect(shape).connect(amp).connect(output);
    // A random offset into the buffer keeps each burst a little different.
    source.start(start, Math.random() * 0.5);
    source.stop(start + attack + decay + 0.02);
  };

  return {
    tone,
    noise,
    click({ freq, q = 2, at = 0, decay = 0.005, gain }) {
      // A little spread on the band, so no two contacts are identical.
      noise({ freq: freq * (0.94 + Math.random() * 0.12), q, at, attack: 0.0005, decay, gain });
    },
    strike({ freq, material = "plastic", bend = 1.01, at = 0, decay, gain }) {
      const { partials, damping } = typeof material === "string" ? MATERIALS[material] : material;
      for (const [ratio, level] of partials) {
        if (freq * ratio * pitch * bend > ceiling) continue;
        tone({
          // Real objects are never perfectly tuned; a hair of detune per partial.
          freq: freq * ratio * (1 + (Math.random() * 2 - 1) * 0.003),
          bend,
          at,
          attack: 0.001,
          decay: decay / ratio ** damping,
          gain: gain * level,
        });
      }
    },
  };
}

/** Turns a recipe into a playable sound. */
export function defineSound({ name, duration, vary = 0, room = 0.12, build }: SoundRecipe): Sound {
  const render = (target: SoundTarget) => {
    const { context, destination } = target;
    const output = context.createGain();
    output.gain.value = MASTER_GAIN * target.volume;
    output.connect(destination);
    if (room > 0) {
      const send = context.createGain();
      send.gain.value = room * ROOM_GAIN;
      output.connect(send).connect(roomFor(context, destination));
    }
    build(voiceFor(target, output));
  };

  return {
    name,
    duration,
    render,
    play({ volume = 1, pitch = 1 } = {}) {
      const context = getAudioContext();
      if (!context || volume <= 0) return;
      const spread = vary ? 1 + (Math.random() * 2 - 1) * vary : 1;
      render({
        context,
        // The page-wide volume is applied there.
        destination: audioOutput(context),
        when: context.currentTime + 0.005,
        volume,
        pitch: pitch * spread,
      });
    },
  };
}

// ---- inlined from lib/sound.tsx ----
export interface SoundSettings {
  /** False mutes every beUI sound under the provider. */
  enabled: boolean;
  /** 0 to 1, scales every beUI sound. */
  volume: number;
}

const SoundContext = createContext<SoundSettings & { depth: number }>({
  enabled: true,
  volume: 1,
  depth: 0,
});

/**
 * App-wide sound settings. `enabled={false}` mutes every beUI sound, from
 * component `sound` props and `useSound` to the games, Wheel Picker and
 * Bookshelf, and `volume` scales them all. Without a provider, sounds play at
 * full volume. A nested provider overrides the one around it.
 */
export function SoundProvider({
  enabled = true,
  volume = 1,
  children,
}: Partial<SoundSettings> & { children: ReactNode }) {
  const depth = useContext(SoundContext).depth + 1;
  const value = useMemo(() => ({ enabled, volume, depth }), [enabled, volume, depth]);

  // Module-level as well (lib/audio-context.ts), so players outside React
  // and `sound.play()` obey it too.
  const entry = useRef<SoundSettingsEntry>({ depth, enabled, volume });
  const registration = useRef<ReturnType<typeof registerSoundSettings> | null>(null);
  useEffect(() => {
    registration.current = registerSoundSettings(entry.current);
    return () => {
      registration.current?.release();
      registration.current = null;
    };
  }, []);
  useEffect(() => {
    Object.assign(entry.current, { depth, enabled, volume });
    registration.current?.update();
  }, [depth, enabled, volume]);

  return <SoundContext.Provider value={value}>{children}</SoundContext.Provider>;
}

export function useSoundSettings(): SoundSettings {
  return useContext(SoundContext);
}

export interface UseSoundOptions {
  /** False makes `play` do nothing, for a component's `sound` prop. */
  enabled?: boolean;
  /** 0 to 1 for this sound, on top of the provider volume. */
  volume?: number;
}

/**
 * A stable `play()` for one sound. It does nothing while disabled or muted,
 * and keeps the shared audio context warm only while it can play.
 */
export function useSound(sound: Sound, { enabled = true, volume = 1 }: UseSoundOptions = {}) {
  const settings = useSoundSettings();
  const on = enabled && settings.enabled && settings.volume > 0 && volume > 0;
  // Read by the stable callback, so a caller's effects don't re-run when
  // the settings change.
  const latest = useRef({ on, volume, sound });
  useLayoutEffect(() => {
    latest.current = { on, volume, sound };
  });

  useEffect(() => {
    if (!on) return;
    return retainAudioContext();
  }, [on]);

  return useCallback((options?: PlayOptions) => {
    const current = latest.current;
    if (!current.on) return;
    current.sound.play({ ...options, volume: (options?.volume ?? 1) * current.volume });
  }, []);
}

// ---- inlined from lib/sounds/press.ts ----
/** A physical button: a switch click that settles twice over a soft thump and a little casing ring. */
export const pressSound = defineSound({
  name: "Press",
  duration: 0.1,
  vary: 0.03,
  room: 0.1,
  build: (v) => {
    v.click({ freq: 2800, q: 1.8, decay: 0.005, gain: 0.5 });
    v.click({ freq: 4200, q: 2.5, at: 0.011, decay: 0.003, gain: 0.16 });
    v.strike({ freq: 150, material: "wood", bend: 1.5, decay: 0.07, gain: 0.75 });
    v.strike({ freq: 1250, material: "plastic", decay: 0.022, gain: 0.14 });
  },
});

// ---- inlined from components/motion/button/base.tsx ----
export type ButtonVariant = "primary" | "secondary" | "ghost" | "outline";
export type ButtonSize = "sm" | "md" | "lg" | "icon";

export interface ButtonProps extends Omit<
  HTMLMotionProps<"button">,
  "children"
> {
  /** Visual style: filled, card, ghost or outline. Default: "primary" */
  variant?: ButtonVariant;
  /** Height and padding; "icon" is a square icon-only button. Default: "md" */
  size?: ButtonSize;
  /** Scale while pressed. Default 0.97: subtle, so the press reads as feedback, not a squash. */
  pressScale?: number;
  /** Spawn a Material-style ripple from the press point. Off by default. */
  ripple?: boolean;
  /** Play a soft press sound. Off by default; a `SoundProvider` can mute it app-wide. */
  sound?: boolean;
  children?: ReactNode;
}

export interface ButtonLinkProps extends Omit<
  HTMLMotionProps<"a">,
  "children"
> {
  /** Visual style: filled, card, ghost or outline. Default: "primary" */
  variant?: ButtonVariant;
  /** Height and padding; "icon" is a square icon-only link. Default: "md" */
  size?: ButtonSize;
  /** Scale while pressed. Default 0.97. */
  pressScale?: number;
  children?: ReactNode;
}

type Ripple = { id: number; x: number; y: number; size: number };

const VARIANT_CLASSBase: Record<ButtonVariant, string> = {
  primary: "bg-primary text-primary-foreground hover:bg-primary/90",
  secondary: "border border-border bg-card text-foreground hover:border-border",
  ghost: "text-muted-foreground hover:text-foreground hover:bg-muted/60",
  outline:
    "border border-border bg-transparent text-foreground hover:bg-muted/60",
};

const SIZE_CLASSBase: Record<ButtonSize, string> = {
  sm: "h-8 px-3 text-xs gap-1.5 rounded-full",
  md: "h-10 px-5 text-sm gap-2 rounded-full",
  lg: "h-12 px-6 text-base gap-2 rounded-full",
  icon: "h-8 w-8 rounded-full",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      variant = "primary",
      size = "md",
      pressScale = 0.97,
      ripple = false,
      sound = false,
      className,
      children,
      onPointerDown,
      onClick,
      ...rest
    },
    ref,
  ) {
    const reduce = useReducedMotion();
    const [ripples, setRipples] = useState<Ripple[]>([]);
    const nextId = useRef(0);
    const play = useSound(pressSound, { enabled: sound });

    const handleClick = useCallback(
      (event: MouseEvent<HTMLButtonElement>) => {
        // `detail` is 0 for a click the keyboard made; a pointer press already sounded.
        if (event.detail === 0) play();
        onClick?.(event);
      },
      [play, onClick],
    );

    const handlePointerDown = useCallback(
      (event: PointerEvent<HTMLButtonElement>) => {
        play();
        if (ripple && !reduce) {
          const rect = event.currentTarget.getBoundingClientRect();
          const size = Math.max(rect.width, rect.height) * 2;
          const id = nextId.current++;
          setRipples((prev) => [
            ...prev,
            {
              id,
              x: event.clientX - rect.left,
              y: event.clientY - rect.top,
              size,
            },
          ]);
        }
        onPointerDown?.(event);
      },
      [ripple, reduce, onPointerDown, play],
    );

    return (
      // Hover changes colour only: a hover scale blurs the label, and buttons
      // are hovered far too often for movement to earn its place.
      <motion.button
        ref={ref}
        type="button"
        whileTap={reduce ? undefined : { scale: pressScale }}
        transition={SPRING_PRESS}
        onPointerDown={handlePointerDown}
        onClick={handleClick}
        className={cn(
          "inline-flex items-center justify-center font-medium select-none",
          "transition-colors",
          "disabled:pointer-events-none disabled:opacity-50",
          ripple && "relative overflow-hidden",
          VARIANT_CLASSBase[variant],
          SIZE_CLASSBase[size],
          className,
        )}
        {...rest}
      >
        {ripple && !reduce ? (
          <span className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
            <AnimatePresence>
              {ripples.map((r) => (
                <motion.span
                  key={r.id}
                  className="absolute rounded-full bg-current"
                  style={{
                    left: r.x,
                    top: r.y,
                    width: r.size,
                    height: r.size,
                    x: "-50%",
                    y: "-50%",
                  }}
                  initial={{ scale: 0.05, opacity: 0.3 }}
                  animate={{ scale: 1, opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.8, ease: EASE_OUT }}
                  onAnimationComplete={() =>
                    setRipples((prev) => prev.filter((x) => x.id !== r.id))
                  }
                />
              ))}
            </AnimatePresence>
          </span>
        ) : null}
        {children}
      </motion.button>
    );
  },
);

export const ButtonLink = forwardRef<HTMLAnchorElement, ButtonLinkProps>(
  function ButtonLink(
    {
      variant = "primary",
      size = "md",
      pressScale = 0.97,
      className,
      children,
      ...rest
    },
    ref,
  ) {
    const reduce = useReducedMotion();

    return (
      <motion.a
        ref={ref}
        whileTap={reduce ? undefined : { scale: pressScale }}
        transition={SPRING_PRESS}
        className={cn(
          "inline-flex items-center justify-center font-medium select-none",
          "transition-colors",
          VARIANT_CLASSBase[variant],
          SIZE_CLASSBase[size],
          className,
        )}
        {...rest}
      >
        {children}
      </motion.a>
    );
  },
);

// ---- inlined from lib/hooks/use-hover-capable.ts ----
/**
 * Returns true only on devices that have a true hover (mouse / trackpad).
 * Touch devices fire phantom `:hover` on tap that sticks until tap-elsewhere
 * - gate hover-only effects (scale lifts, magnetic pulls) behind this.
 */
export function useHoverCapable() {
  const [canHover, setCanHover] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setCanHover(mq.matches);
    update();
    mq.addEventListener?.("change", update);
    return () => mq.removeEventListener?.("change", update);
  }, []);

  return canHover;
}

// ---- inlined from components/motion/magnetic.tsx ----
export interface MagneticProps {
  children: ReactNode;
  strength?: number;
  className?: string;
}

export function Magnetic({ children, strength = 0.35, className }: MagneticProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const canHover = useHoverCapable();
  // Decorative cursor-follow: skip on touch (phantom hover) and reduced motion.
  const enabled = !reduce && canHover;
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, SPRING_MOUSE);
  const sy = useSpring(y, SPRING_MOUSE);

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el || !enabled) return;
    const rect = el.getBoundingClientRect();
    x.set((e.clientX - rect.left - rect.width / 2) * strength);
    y.set((e.clientY - rect.top - rect.height / 2) * strength);
  };

  const onLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={{ x: sx, y: sy }}
      className={cn("inline-block", className)}
    >
      {children}
    </motion.div>
  );
}

// ---- inlined from components/motion/button/magnetic.tsx ----
export interface MagneticButtonProps extends ButtonProps {
  /** Magnetic pull strength. Default 0.25. */
  strength?: number;
  /** Class applied to the magnetic wrapper. */
  magneticClassName?: string;
}

export const MagneticButton = forwardRef<HTMLButtonElement, MagneticButtonProps>(function MagneticButton(
  { strength = 0.25, magneticClassName, children, ...rest },
  ref,
) {
  return (
    <Magnetic strength={strength} className={magneticClassName}>
      <Button ref={ref} {...rest}>
        {children}
      </Button>
    </Magnetic>
  );
});

// ---- inlined from components/motion/button/metallic.tsx ----
export interface MetallicButtonProps extends Omit<
  ButtonProps,
  "ripple" | "variant"
> {
  /** Stops the traveling reflection while preserving the chrome rim. */
  paused?: boolean;
}

// The rim and highlight drift separately so the material stays quiet and reflective.
const SILVER_DRIFT = {
  duration: 8,
  ease: EASE_IN_OUT,
  repeat: Infinity,
};

// One quick sweep on hover. Leaving resets it instantly: both ends sit outside
// the button, so the jump is invisible and no reverse sweep plays.
const CHROME_SHIMMER = {
  duration: 0.9,
  ease: EASE_OUT,
};
const CHROME_RESET = { duration: 0 };

export const MetallicButton = forwardRef<
  HTMLButtonElement,
  MetallicButtonProps
>(function MetallicButton(
  {
    size = "md",
    paused = false,
    className,
    children,
    onHoverStart,
    onHoverEnd,
    ...rest
  },
  ref,
) {
  const reduce = useReducedMotion();
  const still = paused || Boolean(reduce);
  const [hovered, setHovered] = useState(false);

  return (
    <Button
      ref={ref}
      variant="ghost"
      size={size}
      onHoverStart={(event, info) => {
        setHovered(true);
        onHoverStart?.(event, info);
      }}
      onHoverEnd={(event, info) => {
        setHovered(false);
        onHoverEnd?.(event, info);
      }}
      className={cn(
        "group relative isolate overflow-hidden border-0 bg-transparent text-foreground",
        "hover:bg-transparent hover:text-foreground",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        "shadow-[0_8px_22px_rgba(0,0,0,0.16)]",
        size === "icon" && "rounded-full",
        className,
      )}
      {...rest}
    >
      <motion.span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-[-18%] z-0 w-[136%] rounded-[inherit] bg-[linear-gradient(105deg,#111_0%,#737373_14%,#fafafa_26%,#525252_38%,#0a0a0a_50%,#a3a3a3_64%,#fff_75%,#404040_87%,#111_100%)]"
        animate={still ? undefined : { x: ["0%", "13%", "0%"] }}
        transition={still ? undefined : SILVER_DRIFT}
      />

      <motion.span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-[-58%] z-[1] w-[52%] -skew-x-12 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.5)_48%,transparent)] opacity-50 blur-[3px] mix-blend-screen"
        animate={still ? undefined : { x: hovered ? "310%" : "0%" }}
        transition={still ? undefined : hovered ? CHROME_SHIMMER : CHROME_RESET}
      />

      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-[2px] z-[2] rounded-[inherit] bg-background transition-colors group-hover:bg-muted/40"
      />

      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-[2px] z-[3] rounded-[inherit] shadow-[inset_0_1px_0_rgba(255,255,255,0.28),inset_0_-1px_0_rgba(0,0,0,0.16)]"
      />

      <span className="relative z-10 inline-flex items-center justify-center gap-2">
        {children}
      </span>
    </Button>
  );
});

// ---- inlined from lib/i18n.tsx ----
/**
 * A component's messages. Plain strings with `{name}` placeholders, so a
 * dictionary stays JSON-serializable and can be passed from a server layout.
 * There are no plural forms: write messages that read correctly for any count.
 */
export type Messages = Record<string, string>;

/** A language file: component namespace → any subset of that component's messages. */
export type LocaleMessages = Record<string, Partial<Messages>>;

type LocaleContextValue = {
  locale?: string;
  messages: LocaleMessages;
};

const NO_MESSAGES: LocaleMessages = {};

const LocaleContext = createContext<LocaleContextValue>({ messages: NO_MESSAGES });

/** Without a locale, digits stay plain so server and client render the same text. */
export function formatNumber(value: number, locale?: string) {
  return locale ? new Intl.NumberFormat(locale).format(value) : String(value);
}

export interface LocaleProviderProps {
  /** BCP 47 tag, e.g. `de`, `pt-BR`. Drives `Intl` number formatting. */
  locale: string;
  /**
   * Component namespace → translated strings. Missing keys fall back to English.
   * Pass a stable object (a module constant, imported JSON or a memoized value):
   * a new object each render gives every translated component a new `t`.
   */
  messages?: LocaleMessages;
  children: ReactNode;
}

export function LocaleProvider({ locale, messages = NO_MESSAGES, children }: LocaleProviderProps) {
  const value = useMemo(() => ({ locale, messages }), [locale, messages]);
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale(): { locale?: string } {
  return { locale: useContext(LocaleContext).locale };
}

/**
 * Resolves a component's strings: `labels` prop, then the provider's
 * messages for `namespace`, then the component's English `defaults`.
 * Numbers passed as values are formatted for the provider's locale.
 */
export function useMessages<T extends Messages>(
  namespace: string,
  defaults: T,
  labels?: Partial<T>,
) {
  const { locale, messages } = useContext(LocaleContext);
  const provided = messages[namespace];
  // Inline `labels={{ … }}` is a new object every render. Keying it by content
  // keeps `t` one identity until a label changes, so effects and memos that
  // depend on `t` don't re-run per render, and render-time reads never lag.
  const labelsKey = labels ? JSON.stringify(labels) : "";
  const stableLabels = useMemo(
    () => (labelsKey ? (JSON.parse(labelsKey) as Partial<T>) : undefined),
    [labelsKey],
  );

  return useCallback(
    (key: keyof T & string, values?: Record<string, string | number>) => {
      const template = stableLabels?.[key] ?? provided?.[key] ?? defaults[key];
      if (!values) return template;
      return template.replace(/\{(\w+)\}/g, (match, name: string) => {
        const value = values[name];
        if (value === undefined) return match;
        return typeof value === "number" ? formatNumber(value, locale) : value;
      });
    },
    [defaults, stableLabels, locale, provided],
  );
}

// ---- inlined from components/motion/button/stateful.tsx ----
export type ButtonState = "idle" | "loading" | "success" | "error";

/** English defaults. Override per instance with `labels`, or app-wide with `LocaleProvider`. */
export const statefulButtonMessages = {
  loading: "Loading",
  success: "Done",
  error: "Try again",
};

export type StatefulButtonMessages = typeof statefulButtonMessages;

export interface StatefulButtonProps extends Omit<ButtonProps, "children"> {
  /** Which state to show. Loading also disables the button. Default: "idle" */
  state?: ButtonState;
  children: ReactNode;
  /** Text shown while loading. Default: "Loading" */
  loadingText?: ReactNode;
  /** Text shown on success. Default: "Done" */
  successText?: ReactNode;
  /** Text shown on error. Default: "Try again" */
  errorText?: ReactNode;
  /** Trailing icon shown only while idle. */
  icon?: ReactNode;
  /** Override any built-in string. */
  labels?: Partial<StatefulButtonMessages>;
}

const CASCADE_STAGGERStateful = 0.025;
const ROLL_BLURStateful = "blur(6px)";

const CASCADE_LETTER_VARIANTSStateful: Variants = {
  initial: { opacity: 0, y: "105%", filter: ROLL_BLURStateful },
  animate: (delay: number = 0) => ({
    opacity: 1,
    y: "0%",
    filter: "blur(0px)",
    transition: { ...SPRING_SWAP, delay },
  }),
  exit: (delay: number = 0) => ({
    opacity: 0,
    y: "-105%",
    filter: ROLL_BLURStateful,
    transition: { duration: 0.16, ease: EASE_OUT, delay: delay * 0.5 },
  }),
};

const ICON_VARIANTSStateful: Variants = {
  // Width collapses too, so the icon adds/removes its own space smoothly
  // instead of popping the row width in a single frame.
  initial: { opacity: 0, width: 0, scale: 0.7, filter: ROLL_BLURStateful },
  animate: {
    opacity: 1,
    width: "1.5rem",
    scale: 1,
    filter: "blur(0px)",
    transition: SPRING_SWAP,
  },
  exit: {
    opacity: 0,
    width: 0,
    scale: 0.7,
    filter: ROLL_BLURStateful,
    transition: { duration: 0.16, ease: EASE_OUT },
  },
};

function IconSlot({ keyId, children }: { keyId: string; children: ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <motion.span
      key={keyId}
      variants={ICON_VARIANTSStateful}
      initial={reduce ? { opacity: 0 } : "initial"}
      animate={reduce ? { opacity: 1 } : "animate"}
      exit={reduce ? { opacity: 0 } : "exit"}
      transition={reduce ? { duration: 0.15 } : undefined}
      className="inline-grid shrink-0 place-items-center overflow-hidden"
    >
      {children}
    </motion.span>
  );
}

function TextSlot({
  value,
  children,
}: {
  value: string;
  children: ReactNode;
}) {
  const reduce = useReducedMotion();
  const measureRef = useRef<HTMLSpanElement>(null);
  const [width, setWidth] = useState<number>();
  const label = typeof children === "string" ? children : null;
  const cascade = label !== null && !reduce;

  // Measure strings with the same per-letter layout as the cascade. Measuring
  // the whole string preserves kerning, which can make it narrower than the
  // inline-block letters and clip the final glyph during the width animation.
  useLayoutEffect(() => {
    const nextWidth = measureRef.current?.offsetWidth;
    if (!nextWidth) return;
    setWidth((current) => (current === nextWidth ? current : nextWidth));
  });

  return (
    <motion.span
      initial={false}
      animate={{ width }}
      transition={reduce ? { duration: 0 } : SPRING_SWAP}
      className="relative inline-block overflow-hidden whitespace-nowrap align-bottom"
    >
      <span
        ref={measureRef}
        aria-hidden
        className="invisible inline-block whitespace-nowrap"
      >
        {cascade
          ? label.split("").map((char, index) => (
              <span
                // biome-ignore lint/suspicious/noArrayIndexKey: position is the slot identity.
                key={index}
                className="inline-block whitespace-pre"
              >
                {char}
              </span>
            ))
          : children}
      </span>

      {cascade ? (
        <>
          <span className="sr-only">{label}</span>
          <AnimatePresence initial={false}>
            <motion.span
              key={`cascade-${value}`}
              aria-hidden
              initial="initial"
              animate="animate"
              exit="exit"
              className="absolute left-0 top-0 inline-block whitespace-pre"
            >
              {label.split("").map((char, index) => (
                <motion.span
                  // biome-ignore lint/suspicious/noArrayIndexKey: position is the slot identity.
                  key={index}
                  custom={index * CASCADE_STAGGERStateful}
                  variants={CASCADE_LETTER_VARIANTSStateful}
                  // Own states: a label that swaps away and straight back
                  // re-enters mid-exit, and only owned targets are restored.
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  className="inline-block whitespace-pre will-change-[opacity,filter,transform]"
                >
                  {char}
                </motion.span>
              ))}
            </motion.span>
          </AnimatePresence>
        </>
      ) : (
        <AnimatePresence initial={false}>
          <motion.span
            key={`text-${value}`}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 14, filter: ROLL_BLURStateful }}
            animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -14, filter: ROLL_BLURStateful }}
            transition={reduce ? { duration: 0.15 } : SPRING_SWAP}
            className="absolute left-0 top-0 inline-block will-change-[opacity,filter,transform]"
          >
            {children}
          </motion.span>
        </AnimatePresence>
      )}
    </motion.span>
  );
}

export const StatefulButton = forwardRef<HTMLButtonElement, StatefulButtonProps>(function StatefulButton(
  {
    state = "idle",
    children,
    loadingText,
    successText,
    errorText,
    icon,
    labels,
    disabled,
    ...rest
  },
  ref,
) {
  const t = useMessages("statefulButton", statefulButtonMessages, labels);
  const isBusy = state === "loading";
  const stateText =
    state === "loading"
      ? (loadingText ?? t("loading"))
      : state === "success"
        ? (successText ?? t("success"))
        : state === "error"
        ? (errorText ?? t("error"))
        : children;
  const textKey =
    typeof stateText === "string" ? `${state}-${stateText}` : state;

  return (
    <Button ref={ref} disabled={disabled || isBusy} aria-busy={isBusy} {...rest}>
      <span
        aria-live="polite"
        className="relative inline-flex items-center justify-center overflow-hidden"
      >
        <AnimatePresence initial={false}>
          {state === "loading" ? (
            <IconSlot keyId="loading-icon">
              <Loader2 className="h-4 w-4 animate-spin" />
            </IconSlot>
          ) : null}
          {state === "success" ? (
            <IconSlot keyId="success-icon">
              <Check className="h-4 w-4" />
            </IconSlot>
          ) : null}
          {state === "error" ? (
            <IconSlot keyId="error-icon">
              <X className="h-4 w-4" />
            </IconSlot>
          ) : null}
        </AnimatePresence>

        <TextSlot value={textKey}>{stateText}</TextSlot>

        <AnimatePresence initial={false}>
          {state === "idle" && icon ? (
            <IconSlot keyId="idle-icon">{icon}</IconSlot>
          ) : null}
        </AnimatePresence>
      </span>
    </Button>
  );
});

// ---- inlined from components/motion/button/index.tsx ----

// ---- inlined from components/motion/tooltip-surface.tsx ----
const ENTER = { duration: 0.18, ease: EASE_OUT };
const EXIT = { duration: 0.12, ease: EASE_OUT };
const INSTANT = { duration: 0 };

/**
 * `custom` is the `instant` flag. An exiting surface reads it from its
 * `AnimatePresence`, so a tooltip replaced by a neighbour vanishes at once
 * even though it has already left the React tree.
 */
const variants = (reduce: boolean): Variants => ({
  closed: (instant = false) => ({
    opacity: 0,
    scale: reduce ? 1 : 0.97,
    transition: instant ? INSTANT : EXIT,
  }),
  open: (instant = false) => ({
    opacity: 1,
    scale: 1,
    transition: instant ? INSTANT : ENTER,
  }),
});

/** Presentation only: the unanimated parent owns measurement and positioning. */
export function TooltipSurface({
  children,
  className,
  ref,
  ready = true,
  instant = false,
  style,
  ...props
}: Omit<ComponentProps<typeof motion.span>, "children"> & {
  children?: ReactNode;
  /** Start the entrance only after the positioning layer has been measured. */
  ready?: boolean;
  /**
   * Appear and disappear without animating: a label opened from the keyboard,
   * or one of a row of tooltips the pointer is moving along.
   */
  instant?: boolean;
  ref?: Ref<HTMLSpanElement>;
}) {
  const reduce = useReducedMotion() ?? false;
  return (
    <motion.span
      ref={ref}
      role="tooltip"
      custom={instant}
      variants={variants(reduce)}
      initial="closed"
      animate={ready ? "open" : "closed"}
      exit="closed"
      style={{ transformOrigin: "var(--tooltip-origin, center)", ...style }}
      className={cn(
        "block whitespace-nowrap rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-foreground shadow-[0_8px_24px_-8px_rgb(0_0_0/0.16)]",
        className,
      )}
      {...props}
    >
      {children}
    </motion.span>
  );
}

// ---- inlined from lib/layers.ts ----
/**
 * Every open overlay on the page, innermost last: focus traps, modal scopes
 * and dismissable menus all register here. Overlays have no shared z-order to
 * consult, and a menu inside a drawer portals out of it, so this stack is how
 * they agree on who answers Escape and where focus may go.
 */

export interface Layer {
  /** Whether `target` belongs to this layer for outside presses and focus. */
  contains: (target: Node) => boolean;
  /** True for focus traps and modal scopes, which pull stray focus back. */
  traps?: boolean;
  /** False for a layer that ignores Escape, so the key reaches the one below. */
  escape?: boolean;
}

const stack: Layer[] = [];
// The innermost layer when each Escape began, read before any handler runs,
// so a layer that closes itself mid-event can't hand the key to the one below.
const escapeOwners = new WeakMap<Event, Layer | undefined>();
let listening = false;

function innermostEscapeLayer() {
  for (let index = stack.length - 1; index >= 0; index--) {
    if (stack[index].escape !== false) return stack[index];
  }
  return undefined;
}

function recordEscapeOwner(event: KeyboardEvent) {
  if (event.key === "Escape") escapeOwners.set(event, innermostEscapeLayer());
}

/** Registers an open layer. Call the returned function when it closes. */
export function openLayer(layer: Layer) {
  if (!listening) {
    document.addEventListener("keydown", recordEscapeOwner, true);
    listening = true;
  }
  stack.push(layer);
  return () => {
    const index = stack.indexOf(layer);
    if (index !== -1) stack.splice(index, 1);
  };
}

/** Whether this Escape is `layer`'s to answer: it was innermost when the key went down. */
export function ownsEscape(layer: Layer, event: KeyboardEvent) {
  if (event.defaultPrevented) return false;
  const owner = escapeOwners.has(event)
    ? escapeOwners.get(event)
    : innermostEscapeLayer();
  return owner === layer;
}

/** Whether `target` sits in a layer opened on top of `layer`. */
export function inLayerAbove(layer: Layer, target: Node) {
  const index = stack.indexOf(layer);
  return stack.slice(index + 1).some((above) => above.contains(target));
}

/** Whether a focus trap is open on top of `layer`; stray focus is that one's to pull back. */
export function trapAbove(layer: Layer) {
  const index = stack.indexOf(layer);
  return stack.slice(index + 1).some((above) => above.traps);
}

/**
 * Whether `target` belongs to any open layer other than `layer`. Pass
 * `traps: false` to count only dismissable overlays, not the traps under them.
 */
export function inOtherLayer(layer: Layer, target: Node, { traps = true } = {}) {
  return stack.some(
    (other) => other !== layer && (traps || !other.traps) && other.contains(target),
  );
}

// ---- inlined from lib/hooks/use-dismiss.ts ----
/**
 * What the dismissing gesture does to the control it landed on.
 *
 * `"pass-through"` is the platform norm (native popover light-dismiss): the
 * tap closes the overlay *and* activates whatever was under it. Use
 * `"consume"` where the open overlay sits over or beside controls that would
 * be costly to trigger by accident - the dismissal then swallows the
 * activation too, so the gesture only closes.
 */
export type DismissBehavior = "pass-through" | "consume";

/** What closed the overlay: Escape, a pointerdown outside it, or focus leaving it. */
export type DismissReason = "escape" | "pointer" | "focus";

export interface DismissOptions {
  /** Default `"pass-through"`. */
  behavior?: DismissBehavior;
  /** Dismiss on Escape as well. Default true. */
  escape?: boolean;
  /** Dismiss when focus moves outside, as a combobox does on Tab. Default false. */
  focusOutside?: boolean;
  /**
   * Dismiss on a pointerdown outside. Default true. Turn it off for an overlay
   * whose own backdrop handles presses and only needs Escape and layering.
   */
  outsidePress?: boolean;
  /** Return true for an outside target that should *not* dismiss. */
  ignore?: (target: Element) => boolean;
  /**
   * Element other overlays treat as part of this layer for outside presses
   * and focus traps. When set, the layer uses this element alone.
   * Default: the elements matched by `ref` and `ignore`.
   */
  layerRef?: RefObject<HTMLElement | SVGElement | null>;
}

// preventDefault on pointerdown does not suppress the click that follows, so
// consuming a gesture means swallowing that click itself. The swallower
// deliberately outlives the effect that installed it - the dismissal it
// belongs to has already unmounted or re-rendered by the time the click lands.
// It releases on that click, or on the next gesture if the pointer is dragged
// away and no click ever arrives, so it can never eat a later one. A keydown
// releases it too: a gesture that ends with neither a click nor a cancel would
// otherwise leave it armed, and the click Enter synthesizes on some focused
// control is not the one this dismissal was owed.
function consumeActivation(source: Event) {
  const swallow = (event: MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    release();
  };
  const restart = (event: Event) => {
    if (event !== source) release();
  };
  const release = () => {
    window.removeEventListener("click", swallow, true);
    window.removeEventListener("pointerdown", restart, true);
    window.removeEventListener("pointercancel", restart, true);
    window.removeEventListener("keydown", release, true);
  };
  window.addEventListener("click", swallow, true);
  window.addEventListener("pointerdown", restart, true);
  window.addEventListener("pointercancel", restart, true);
  window.addEventListener("keydown", release, true);
}

/**
 * Close an open overlay on Escape or a pointerdown outside `ref`. Pass `null`
 * for `ref` when what counts as inside isn't one element, and say so with
 * `ignore` instead.
 *
 * The pointerdown listener is capture-phase: a bubble-phase one is blinded by
 * any handler in between that stops propagation, and an overlay cannot know
 * what it is layered over.
 *
 * Each open dismissal is a layer in `lib/layers.ts`, so only the innermost
 * open overlay answers Escape (a menu inside a drawer closes, the drawer
 * stays), and a drawer's focus trap leaves focus in a menu it portaled out.
 * Pass `layerRef` when other overlays should recognize a different boundary.
 * The hook still uses `ref` and `ignore` for its own dismissal checks.
 */
export function useDismiss(
  open: boolean,
  onDismiss: (reason: DismissReason) => void,
  ref: RefObject<HTMLElement | SVGElement | null> | null,
  {
    behavior = "pass-through",
    escape: dismissOnEscape = true,
    focusOutside = false,
    outsidePress = true,
    ignore,
    layerRef,
  }: DismissOptions = {},
) {
  // Read through refs, so a callback rebuilt each render neither re-binds the
  // listeners nor moves this layer to the top of the stack.
  const dismissRef = useRef(onDismiss);
  const ignoreRef = useRef(ignore);
  useLayoutEffect(() => {
    dismissRef.current = onDismiss;
    ignoreRef.current = ignore;
  });

  useEffect(() => {
    if (!open) return;
    const inside = (target: Node) =>
      Boolean(ref?.current?.contains(target)) ||
      (target instanceof Element && Boolean(ignoreRef.current?.(target)));
    const layer: Layer = {
      contains: layerRef
        ? (target) => Boolean(layerRef.current?.contains(target))
        : inside,
      escape: dismissOnEscape,
    };
    const closeLayer = openLayer(layer);
    const onKey = (event: KeyboardEvent) => {
      if (!dismissOnEscape || event.key !== "Escape" || !ownsEscape(layer, event)) return;
      event.preventDefault();
      dismissRef.current("escape");
    };
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Element | null;
      if (!target || inside(target)) return;
      // A press in an overlay opened on top of this one (a tooltip or menu
      // portaled to the body) belongs to that overlay, not outside this one.
      if (inLayerAbove(layer, target)) return;
      // Outside this overlay, but inside another open one: the gesture is
      // that overlay's to answer, and swallowing its click from behind would
      // cost the user the control they actually aimed at.
      if (behavior === "consume" && !inOtherLayer(layer, target, { traps: false })) {
        consumeActivation(event);
      }
      dismissRef.current("pointer");
    };
    const onFocus = (event: FocusEvent) => {
      const target = event.target;
      if (target instanceof Node && !inside(target)) dismissRef.current("focus");
    };
    window.addEventListener("keydown", onKey);
    if (outsidePress) window.addEventListener("pointerdown", onPointer, true);
    if (focusOutside) window.addEventListener("focusin", onFocus);
    return () => {
      closeLayer();
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer, true);
      window.removeEventListener("focusin", onFocus);
    };
  }, [open, ref, behavior, dismissOnEscape, focusOutside, outsidePress, layerRef]);
}

// ---- inlined from lib/touch.ts ----
// Shared touch primitives. iOS and iPadOS run their own gestures on top of the
// page - the long-press selection callout and the selection it drags in with
// it - and they win: once the platform claims a touch it cancels ours
// mid-gesture, so a press-and-hold or a drag simply dies. Surfaces that own
// their gesture have to opt out.
//
// What the two classes below cover, precisely:
// - `-webkit-touch-callout: none` stops iOS's long-press callout. WebKit-only:
//   it is not a property other engines have, so it is inert everywhere else.
// - `user-select: none` stops the long-press selection on every engine,
//   Android included, and stops a drag from painting a selection under the
//   cursor. It is inherited, so it reaches every descendant - which is why the
//   two classes differ only in whether they apply it unconditionally.
// What neither covers:
// - Chrome for Android's long-press menu on a link or an image. No CSS
//   suppresses it; a gesture surface that wraps one needs its own
//   `onContextMenu` with `preventDefault()`.
// - The native drag of an `<img>` or `<a>` descendant. `-webkit-user-drag` is
//   not inherited and plain divs and buttons are not drag sources, so setting
//   it on the surface does nothing - the child itself needs `draggable={false}`.

/**
 * Classes for a surface that *is* the control: a thumb, a drum, a stage, a
 * handle, a hold button. Selection is suppressed on every input, because a
 * drag that highlights the control's own label is wrong on a mouse too.
 * Compose with `touch-none` when the surface also owns the scroll axis - leave
 * it off when the page must still scroll from there.
 */
export const TOUCH_GESTURE_CLASS = "select-none [-webkit-touch-callout:none]";

/**
 * The same opt-out for a gesture surface that wraps content the consumer owns:
 * a scroller, a context-menu trigger, a sheet header, a list row. Selection is
 * suppressed only where the platform runs its own press gestures - a coarse
 * pointer - so a mouse user can still select and copy that content. If the
 * gesture itself would paint a selection under the cursor, add `select-none`
 * for the duration of the gesture rather than reaching for
 * `TOUCH_GESTURE_CLASS`.
 *
 * `pointer: coarse` describes the *primary* pointer and nothing else, so a
 * hybrid machine reads it wrong in both directions: a tablet with a mouse
 * plugged in keeps touch as primary and loses mouse selection, and a laptop
 * with a touchscreen keeps the mouse as primary and leaves selection live
 * under a finger. No media query can answer per interaction - the query is
 * about the device, and the question is about the gesture in progress. The
 * default stays here because it is right on the machines that are one thing or
 * the other, and losing a selection is a nuisance; where the miss costs a
 * *gesture* instead, the surface pairs it with `holdSelection` on the press.
 */
export const TOUCH_GESTURE_CONTENT_CLASS =
  "[-webkit-touch-callout:none] pointer-coarse:select-none";

/**
 * Suppress selection on `element` for as long as a gesture is running on it,
 * whatever the primary pointer of the machine happens to be. Returns the
 * release. Inline, so it wins over the class above and is gone again the
 * moment the gesture ends.
 *
 * For the press gestures a native selection would otherwise steal - a
 * long-press that opens a menu. Elsewhere prefer the classes: a surface that
 * takes selection away for the whole session is a surface whose text nobody
 * can copy.
 */
export function holdSelection(element: HTMLElement) {
  element.style.setProperty("user-select", "none");
  element.style.setProperty("-webkit-user-select", "none");
  return () => {
    element.style.removeProperty("user-select");
    element.style.removeProperty("-webkit-user-select");
  };
}

/**
 * Pointer capture, best effort. WebKit throws `NotFoundError` when the pointer
 * is already gone by the time the handler runs - routine on iOS, where the
 * system can claim the touch first - and an uncaught throw takes the rest of
 * the handler, the gesture included, down with it. Touch pointers carry
 * implicit capture anyway, so losing it is never fatal.
 */
export function capturePointer(element: Element, pointerId: number) {
  try {
    element.setPointerCapture(pointerId);
  } catch {
    // Pointer is no longer active - implicit capture still applies on touch.
  }
}

/** Release a capture taken with `capturePointer`, ignoring a stale pointer. */
export function releasePointer(element: Element, pointerId: number) {
  try {
    if (element.hasPointerCapture(pointerId)) {
      element.releasePointerCapture(pointerId);
    }
  } catch {
    // Capture was already dropped by the browser.
  }
}

/**
 * Whether this event came from a pointer that is *hovering*: not a touch, and
 * not currently pressed. Which input the user is holding right now is not
 * something a device capability can answer - a touchscreen laptop hovers and
 * taps, and iPadOS reports a fine hovering pointer for a finger - so both
 * paths stay live and each handler branches on the event it was given.
 *
 * A pen resting on the glass is making contact, not hovering: `buttons` is the
 * tell, and it sends a pen tap down the same route a finger takes.
 *
 * This answers what an *enter* asks. A leave is the other half of a pair and
 * has to be read against the enter that started it - `useHoverGesture` in
 * `lib/hooks/use-hover-gesture` does that, and hover surfaces should use it
 * rather than asking this question twice.
 */
export const isHoveringPointer = (event: {
  pointerType: string;
  buttons: number;
}) => event.pointerType !== "touch" && event.buttons === 0;

// ---- inlined from lib/hooks/use-hover-gesture.ts ----
interface BoundaryEvent {
  pointerId: number;
  pointerType: string;
  buttons: number;
}

export interface HoverGesture {
  /** True when this enter starts a hover: the pointer arrived resting, not pressing. */
  enter: (event: BoundaryEvent) => boolean;
  /** True when this leave ends a hover that entered as one. */
  leave: (event: BoundaryEvent) => boolean;
}

/**
 * Pairs a surface's enter with its leave, per pointer.
 *
 * `isHoveringPointer` answers the question the *enter* asks - is this pointer
 * resting on the surface or pressing it - and both boundary cases go wrong if
 * the leave is asked the same question again:
 *
 * - A pen with no hover never rests. It arrives in contact, taps, and the spec
 *   then requires its boundary events after `pointerup`, so the leave carries
 *   `buttons: 0` and reads as a mouse gliding off. Hover teardown then undid
 *   the tap - the panel the pen had just opened closed under it.
 * - A mouse pressed on the surface and dragged off leaves with `buttons: 1`.
 *   Skipping teardown there strands the surface open: the release happens
 *   outside, and no second leave ever comes.
 *
 * So the state a hover holds is released by the pointer that took it, whatever
 * the buttons say at the boundary, and a pointer that arrived in contact never
 * took it in the first place. Contact is the exception tracked here, not
 * hover: a leave from a pointer this surface never saw enter - mounted under
 * the cursor, say - still counts, since the alternative is state with no way
 * out.
 */
export function useHoverGesture(): HoverGesture {
  const contact = useRef(new Set<number>());

  return useMemo(
    () => ({
      enter: (event) => {
        if (isHoveringPointer(event)) {
          contact.current.delete(event.pointerId);
          return true;
        }
        contact.current.add(event.pointerId);
        return false;
      },
      leave: (event) => {
        const arrivedInContact = contact.current.delete(event.pointerId);
        return !arrivedInContact && event.pointerType !== "touch";
      },
    }),
    [],
  );
}

// ---- inlined from lib/hooks/use-tap-gesture.ts ----
/** What a pointerdown recorded, read back by the click that ends its gesture. */
export interface TapRecord<S> {
  /** Which input started the gesture. */
  pointerType: string;
  /** What the surface was showing when it started. */
  state: S;
}

export interface TapGesture<S> {
  /** Record the gesture a pointerdown starts, with the state it starts in. */
  start: (event: { pointerType: string }, state: S) => void;
  /** Read the record and clear it. `null` when no pointer is behind this click. */
  take: () => TapRecord<S> | null;
  /** Drop the record: this gesture will never spend it on a click. */
  drop: () => void;
}

/**
 * The pointer gesture behind a click, recorded where the click cannot report
 * it. A `click` carries no `pointerType` in the engines that matter, so the
 * `pointerdown` before it is the only thing that says which input activated
 * the control - and whether one did at all, since keyboard activation
 * synthesizes a click with no pointer behind it.
 *
 * State goes in with the record because a click reports that no better: a
 * browser that focuses a control on contact can open the very panel the tap
 * was meant to open, and reading "is it open" at click time then undoes it.
 * What the gesture started against is what it acts on.
 *
 * The record is spent by one click and dropped by everything else, because a
 * record that outlives its gesture is worse than none:
 *
 * - A scroll or an OS gesture takes the touch away - `pointercancel`, no click
 *   ever - and the finger would sit in the record until some later click.
 * - That later click is often `Enter` on a keyboard, which arrives with no
 *   pointerdown of its own and would inherit the abandoned finger. A keydown
 *   is the start of a keyboard activation and never part of a tap, so it drops
 *   the record too.
 *
 * Both ends have to be wired by the surface: `drop` on `onPointerCancel` and
 * on `onKeyDown`.
 */
export function useTapGesture<S>(): TapGesture<S> {
  const record = useRef<TapRecord<S> | null>(null);

  return useMemo(
    () => ({
      start: (event, state) => {
        record.current = { pointerType: event.pointerType, state };
      },
      take: () => {
        const spent = record.current;
        record.current = null;
        return spent;
      },
      drop: () => {
        record.current = null;
      },
    }),
    [],
  );
}

// ---- inlined from lib/merge-refs.ts ----
/** Points a callback or object ref at `value`. */
export function assignRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (typeof ref === "function") ref(value);
  else if (ref) ref.current = value;
}

/** One callback ref that sets every ref it is given. */
export function mergeRefs<T>(...refs: Array<Ref<T> | undefined>) {
  return (node: T | null) => {
    for (const ref of refs) assignRef(ref, node);
  };
}

// ---- inlined from components/motion/tooltip/grace.ts ----
type Point = { x: number; y: number };
type Box = { left: number; top: number; right: number; bottom: number };

/**
 * The corridor a pointer may cross between the trigger and the open tooltip
 * without closing it: the convex hull of where it left and the box it is
 * heading for. A fixed timeout either cuts a slow diagonal move short or keeps
 * the label alive after the pointer has plainly gone elsewhere; this follows
 * the path itself.
 */
export function graceArea(exit: Point, target: Box): Point[] {
  // A few pixels either side of the exit point give the corridor some width at
  // its narrow end, so a hand that drifts sideways while it moves stays inside.
  const pad = 5;
  return hull([
    { x: exit.x - pad, y: exit.y - pad },
    { x: exit.x + pad, y: exit.y - pad },
    { x: exit.x - pad, y: exit.y + pad },
    { x: exit.x + pad, y: exit.y + pad },
    { x: target.left, y: target.top },
    { x: target.right, y: target.top },
    { x: target.right, y: target.bottom },
    { x: target.left, y: target.bottom },
  ]);
}

export function inBox(point: Point, box: Box) {
  return (
    point.x >= box.left && point.x <= box.right && point.y >= box.top && point.y <= box.bottom
  );
}

export function inPolygon(point: Point, polygon: Point[]) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const a = polygon[i];
    const b = polygon[j];
    if (
      a.y > point.y !== b.y > point.y &&
      point.x < ((b.x - a.x) * (point.y - a.y)) / (b.y - a.y) + a.x
    ) {
      inside = !inside;
    }
  }
  return inside;
}

// Monotone chain; the corridor is always convex, so a hull is all it needs.
function hull(points: Point[]) {
  const sorted = [...points].sort((a, b) => a.x - b.x || a.y - b.y);
  const cross = (o: Point, a: Point, b: Point) =>
    (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
  const lower: Point[] = [];
  for (const p of sorted) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) {
      lower.pop();
    }
    lower.push(p);
  }
  const upper: Point[] = [];
  for (let i = sorted.length - 1; i >= 0; i--) {
    const p = sorted[i];
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) {
      upper.pop();
    }
    upper.push(p);
  }
  lower.pop();
  upper.pop();
  return lower.concat(upper);
}

/**
 * How the user last reached for the page. A focus that a mouse press caused is
 * not a request to read the label: the pointer is already on the control and
 * hovering showed it. A focus that followed a key - Tab, or a roving arrow key
 * moving focus in script - is the only way a keyboard user sees it at all.
 */
let modality: "keyboard" | "pointer" = "keyboard";
let listeningGrace = false;

export function watchModality() {
  if (listeningGrace || typeof window === "undefined") return;
  listeningGrace = true;
  window.addEventListener("keydown", () => (modality = "keyboard"), true);
  window.addEventListener("pointerdown", () => (modality = "pointer"), true);
}

export function focusFromKeyboard() {
  return modality === "keyboard";
}

// ---- inlined from components/motion/tooltip/use-position.ts ----
export type TooltipSide = "top" | "right" | "bottom" | "left";
export type TooltipAlign = "start" | "center" | "end";
export type TooltipPoint = {
  /** Horizontal position; for `anchorPoint`, a 0 to 1 fraction of the anchor's width. */
  x: number;
  /** Vertical position; for `anchorPoint`, a 0 to 1 fraction of the anchor's height. */
  y: number;
};
export type TooltipAnchor = HTMLElement | SVGElement;

const ORIGIN: Record<TooltipSide, string> = {
  top: "center bottom",
  bottom: "center top",
  left: "right center",
  right: "left center",
};

/** `top` painted over `bottom`, as one opaque colour. Falls back to `top`. */
function blend(top: string, bottom: string) {
  const context = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  if (!context) return top;
  context.fillStyle = bottom;
  context.fillRect(0, 0, 1, 1);
  context.fillStyle = top;
  context.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data;
  // A see-through background has nothing solid to blend onto.
  return a === 255 ? `rgb(${r}, ${g}, ${b})` : top;
}

/** The arrow element's box, which the arrow middleware centres along the edge. */
const ARROW_SIZE = 12;
/** How far the tip reaches past the border's inner edge. */
const ARROW_REACH = 6;

/**
 * How far a rounded edge has curved in from its straight line at `position`
 * along an edge of `length`, with corners of `radius`. Zero on the straight
 * stretch between the corners.
 */
function curveDepth(position: number, length: number, radius: number) {
  const offset =
    position < radius ? radius - position : position > length - radius ? position - (length - radius) : 0;
  if (offset <= 0) return 0;
  return radius - Math.sqrt(Math.max(radius * radius - offset * offset, 0));
}

/**
 * The arrow's two paths, in the surface's border-box coordinates. Each 45°
 * side runs from the tip until it meets the middle of the surface's border,
 * wherever that is: on a straight stretch, or partway round a pill's curved
 * end. The stroke covers only those two sides, so the border flows straight
 * into them. The fill closes a little inside the surface, hiding the stretch
 * of border the arrow sits on.
 */
function arrowShape({
  side,
  center,
  width,
  height,
  radius,
  border,
}: {
  side: TooltipSide;
  center: number;
  width: number;
  height: number;
  radius: number;
  border: number;
}) {
  const vertical = side === "top" || side === "bottom";
  const length = vertical ? width : height;
  // Work on one edge: `depth` runs inward from the edge's outer line, `along` runs down it.
  const tip = { depth: border - ARROW_REACH, along: center };
  // The border's centre line: the stroke meets it there, so the two line up.
  const line = border / 2;
  // Both sides follow the same rule, so an arrow a pixel off-centre stays symmetric.
  const curved =
    curveDepth(center - ARROW_SIZE / 2, length, radius) > 0 ||
    curveDepth(center + ARROW_SIZE / 2, length, radius) > 0;
  const meet = (direction: -1 | 1) => {
    // On a straight stretch the 45° side meets the border directly.
    if (!curved) {
      for (let t = 0; t <= ARROW_SIZE; t += 0.05) {
        const along = center + direction * t;
        const depth = tip.depth + t;
        if (depth >= line) return { depth, along };
      }
    }
    // On a pill's round end a 45° side passes outside the curve, or meets it
    // at a kink. Run the side tangent to the curve instead, so the border
    // flows into it without a corner.
    const curve = radius - line;
    const centre = { depth: radius, along: direction < 0 ? radius : length - radius };
    const dx = tip.depth - centre.depth;
    const dy = tip.along - centre.along;
    const distance = Math.hypot(dx, dy);
    if (distance <= curve) return { depth: line, along: center + direction * ARROW_REACH };
    const base = Math.atan2(dy, dx);
    const spread = Math.acos(curve / distance);
    const candidates = [base + spread, base - spread].map((angle) => ({
      depth: centre.depth + curve * Math.cos(angle),
      along: centre.along + curve * Math.sin(angle),
    }));
    // The tangent on this side of the tip.
    return direction < 0
      ? candidates[0].along < candidates[1].along
        ? candidates[0]
        : candidates[1]
      : candidates[0].along > candidates[1].along
        ? candidates[0]
        : candidates[1];
  };
  const start = meet(-1);
  const end = meet(1);
  const inside = Math.max(start.depth, end.depth) + border + 1;
  const point = ({ depth, along }: { depth: number; along: number }) => {
    const [x, y] =
      side === "right"
        ? [depth, along]
        : side === "left"
          ? [width - depth, along]
          : side === "bottom"
            ? [along, depth]
            : [along, height - depth];
    return `${x.toFixed(2)} ${y.toFixed(2)}`;
  };
  return {
    fill: `M${point(tip)}L${point(start)}L${point({ depth: inside, along: start.along })}L${point({ depth: inside, along: end.along })}L${point(end)}Z`,
    stroke: `M${point(start)}L${point(tip)}L${point(end)}`,
  };
}

/** Position is geometry, not animation. One write per frame, never a spring chasing a pointer. */
export function useTooltipPosition({
  open,
  anchor,
  floatingRef,
  arrowRef,
  anchorPoint,
  followCursor,
  side,
  align,
  sideOffset,
  onDismiss,
  onPosition,
  pointer,
}: {
  open: boolean;
  anchor: TooltipAnchor | null;
  floatingRef: RefObject<HTMLSpanElement | null>;
  arrowRef?: RefObject<SVGSVGElement | null>;
  anchorPoint?: TooltipPoint;
  followCursor: boolean;
  side: TooltipSide;
  align: TooltipAlign;
  sideOffset?: number;
  onDismiss: () => void;
  onPosition: (side: TooltipSide) => void;
  pointer: ReturnType<typeof useTooltipPointer>;
}) {
  const { cursor, onMove } = pointer;
  const preferred: Placement = align === "center" ? side : `${side}-${align}`;
  const cursorSide = useRef<Placement | null>(null);
  useLayoutEffect(() => {
    cursorSide.current = open ? preferred : null;
  }, [open, preferred]);
  const frame = useRef<number | null>(null);
  const version = useRef(0);
  const update = useRef<() => void>(() => {});
  const schedule = useCallback(() => {
    // Invalidate older async calculations as soon as new geometry is requested.
    version.current++;
    if (frame.current !== null) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = null;
      update.current();
    });
  }, []);
  useLayoutEffect(() => {
    onMove.current = schedule;
    return () => {
      onMove.current = null;
    };
  }, [onMove, schedule]);
  const pointX = anchorPoint?.x;
  const pointY = anchorPoint?.y;

  // Latest committed inputs are read without recreating observers for every period/content update.
  useLayoutEffect(() => {
    update.current = () => {
      const floating = floatingRef.current;
      if (!open || !anchor || !floating) return;
      const revision = ++version.current;
      const currentCursor = followCursor ? cursor.current : null;
      const virtual = Boolean(currentCursor) || pointX !== undefined || pointY !== undefined;
      const reference: Element | VirtualElement = virtual
        ? {
            contextElement: anchor,
            getBoundingClientRect: () => {
              const rect = anchor.getBoundingClientRect();
              const x = currentCursor?.x ?? rect.left + rect.width * (pointX ?? 0.5);
              const y = currentCursor?.y ?? rect.top + rect.height * (pointY ?? 0.5);
              return { x, y, left: x, right: x, top: y, bottom: y, width: 0, height: 0 };
            },
          }
        : anchor;
      const arrowElement = arrowRef?.current ?? null;
      void computePosition(reference, floating, {
        strategy: "fixed",
        placement: currentCursor ? (cursorSide.current ?? preferred) : preferred,
        middleware: [
          offset(sideOffset ?? (currentCursor ? 12 : 8)),
          flip({ padding: 8 }),
          shift({ padding: 8 }),
          ...(arrowElement ? [arrowMiddleware({ element: arrowElement, padding: 10 })] : []),
          // A label left floating over whatever scrolled into its trigger's place
          // describes nothing there. Points inside a chart move with the chart.
          ...(virtual ? [] : [hide({ strategy: "referenceHidden" })]),
        ],
      }).then(({ x, y, placement, middlewareData }) => {
        if (version.current !== revision || !floating.isConnected) return;
        // Hold the chosen side for this hover session. Crossing a flip threshold
        // repeatedly must not bounce the surface above and below the pointer.
        if (currentCursor) cursorSide.current = placement;
        else cursorSide.current = null;
        const placedSide = placement.split("-")[0] as TooltipSide;
        const dpr = window.devicePixelRatio || 1;
        floating.style.transform = `translate3d(${Math.round(x * dpr) / dpr}px, ${Math.round(y * dpr) / dpr}px, 0)`;
        floating.style.setProperty("--tooltip-origin", ORIGIN[placedSide]);
        // A box with no size has no clipped state to report, only a missing layout.
        const box = anchor.getBoundingClientRect();
        const clipped =
          Boolean(middlewareData.hide?.referenceHidden) && (box.width > 0 || box.height > 0);
        floating.style.visibility = clipped ? "hidden" : "visible";
        floating.dataset.placement = placement;
        const surface = arrowElement?.parentElement;
        if (arrowElement && surface) {
          // The middleware centres the 12px arrow box along the edge; its
          // centre is where the tip points. The paths are drawn in the
          // surface's border-box coordinates, so the svg sits at its corner.
          const { x: ax, y: ay } = middlewareData.arrow ?? {};
          const vertical = placedSide === "top" || placedSide === "bottom";
          const width = surface.offsetWidth;
          const height = surface.offsetHeight;
          const along = (vertical ? ax : ay) ?? ((vertical ? width : height) - ARROW_SIZE) / 2;
          const style = getComputedStyle(surface);
          const shape = arrowShape({
            side: placedSide,
            center: along + ARROW_SIZE / 2,
            width,
            height,
            // `rounded-full` resolves to a huge radius; the box clamps it to half its short side.
            radius: Math.min(Number.parseFloat(style.borderTopLeftRadius) || 0, width / 2, height / 2),
            border: surface.clientLeft,
          });
          Object.assign(arrowElement.style, {
            left: `${-surface.clientLeft}px`,
            top: `${-surface.clientTop}px`,
            right: "auto",
            bottom: "auto",
          });
          arrowElement.querySelector("[data-arrow-fill]")?.setAttribute("d", shape.fill);
          arrowElement.querySelector("[data-arrow-stroke]")?.setAttribute("d", shape.stroke);
          // Paint with whatever the surface resolved to, so a restyled tooltip
          // keeps a matching arrow without a second set of classes. A
          // see-through border is drawn over the surface's own background, so
          // the stroke takes that blended colour: half of it sits over the
          // page, and it overlaps the border where the two meet.
          arrowElement.style.setProperty("--tooltip-arrow-fill", style.backgroundColor);
          arrowElement.style.setProperty(
            "--tooltip-arrow-stroke",
            blend(style.borderTopColor, style.backgroundColor),
          );
        }
        onPosition(placedSide);
      });
    };
    if (open) schedule();
  }, [
    open,
    anchor,
    floatingRef,
    arrowRef,
    followCursor,
    pointX,
    pointY,
    preferred,
    sideOffset,
    schedule,
    onPosition,
    cursor,
  ]);

  useLayoutEffect(() => {
    const floating = floatingRef.current;
    if (!open || !anchor || !floating) return;
    const stop = autoUpdate(anchor, floating, schedule);
    const onScroll = () => {
      // A stationary pointer no longer describes the same chart point after scrolling.
      if (followCursor && cursor.current) onDismiss();
    };
    window.addEventListener("scroll", onScroll, true);
    return () => {
      stop();
      window.removeEventListener("scroll", onScroll, true);
      version.current++;
      if (frame.current !== null) cancelAnimationFrame(frame.current);
      frame.current = null;
    };
  }, [open, anchor, floatingRef, followCursor, onDismiss, schedule, cursor]);

  useLayoutEffect(
    () => () => {
      version.current++;
      if (frame.current !== null) cancelAnimationFrame(frame.current);
    },
    [],
  );
}

/** Pointer lifetime belongs to the anchor, including the opening delay. */
export function useTooltipPointer(anchor: TooltipAnchor | null, followCursor: boolean) {
  const cursor = useRef<TooltipPoint | null>(null);
  const onMove = useRef<(() => void) | null>(null);
  const pointerFocus = useRef(false);
  useLayoutEffect(() => {
    if (!anchor || !followCursor) return;
    const point = (event: PointerEvent) => {
      if (event.type === "pointermove" && event.pointerType === "touch" && !event.buttons) return;
      cursor.current = { x: event.clientX, y: event.clientY };
      if (event.type === "pointerdown") pointerFocus.current = true;
      onMove.current?.();
    };
    const keyboard = () => {
      cursor.current = null;
      pointerFocus.current = false;
      onMove.current?.();
    };
    const focus = () => {
      if (!pointerFocus.current) cursor.current = null;
      pointerFocus.current = false;
      onMove.current?.();
    };
    const leave = () => {
      cursor.current = null;
    };
    anchor.addEventListener("pointerenter", point as EventListener, { passive: true });
    anchor.addEventListener("pointermove", point as EventListener, { passive: true });
    anchor.addEventListener("pointerdown", point as EventListener, { passive: true });
    anchor.addEventListener("pointerleave", leave);
    anchor.addEventListener("pointercancel", leave);
    anchor.addEventListener("keydown", keyboard);
    anchor.addEventListener("focusin", focus);
    return () => {
      cursor.current = null;
      anchor.removeEventListener("pointerenter", point as EventListener);
      anchor.removeEventListener("pointermove", point as EventListener);
      anchor.removeEventListener("pointerdown", point as EventListener);
      anchor.removeEventListener("pointerleave", leave);
      anchor.removeEventListener("pointercancel", leave);
      anchor.removeEventListener("keydown", keyboard);
      anchor.removeEventListener("focusin", focus);
    };
  }, [anchor, followCursor]);

  return useMemo(() => ({ cursor, onMove }), []);
}

// ---- inlined from components/motion/tooltip/positioner.tsx ----
type PositionProps = Parameters<typeof useTooltipPosition>[0];

/** Readiness lives with the mounted overlay, not a trigger ref's attach/detach cycle. */
export function TooltipPositioner({
  children,
  ...position
}: Omit<PositionProps, "open" | "onPosition"> & {
  children: (ready: boolean, present: boolean, side: TooltipSide) => ReactNode;
}) {
  const present = useIsPresent();
  const [ready, setReady] = useState(false);
  const [side, setSide] = useState<TooltipSide>(position.side);
  const onPosition = useCallback((placed: TooltipSide) => {
    setReady(true);
    setSide(placed);
  }, []);
  useTooltipPosition({ ...position, open: present, onPosition });
  return (
    <span
      ref={position.floatingRef}
      inert={!present}
      aria-hidden={!present || undefined}
      className="pointer-events-none fixed left-0 top-0 z-[9999] w-max"
      style={{ visibility: "hidden", maxWidth: "calc(100vw - 16px)" }}
    >
      {children(ready, present, side)}
    </span>
  );
}

// Each arrow is a 12px box whose base sits on the surface's inner border edge,
// so its fill covers the border beneath it and only the two outer edges stroke.
const ARROW: Record<TooltipSide, { path: string; style: CSSProperties }> = {
  top: { path: "M0 6L6 12L12 6", style: { top: "calc(100% - 6px)" } },
  bottom: { path: "M0 6L6 0L12 6", style: { bottom: "calc(100% - 6px)" } },
  left: { path: "M6 0L12 6L6 12", style: { left: "calc(100% - 6px)" } },
  right: { path: "M6 0L0 6L6 12", style: { right: "calc(100% - 6px)" } },
};

export function TooltipArrow({ side, ref }: { side: TooltipSide; ref: Ref<SVGSVGElement> }) {
  const { path, style } = ARROW[side];
  return (
    <svg
      ref={ref}
      aria-hidden="true"
      width="12"
      height="12"
      viewBox="0 0 12 12"
      className="pointer-events-none absolute overflow-visible"
      style={style}
    >
      {/* Redrawn to fit the surface's edge once placed (see arrowShape). */}
      <path data-arrow-fill="" d={`${path}Z`} style={{ fill: "var(--tooltip-arrow-fill, transparent)" }} />
      <path
        data-arrow-stroke=""
        d={path}
        fill="none"
        strokeWidth="1"
        style={{ stroke: "var(--tooltip-arrow-stroke, transparent)" }}
      />
    </svg>
  );
}

// ---- inlined from components/motion/tooltip.tsx ----
export type { TooltipAlign, TooltipSide };

/* -------------------------------------------------------------------------- */
/* Provider                                                                   */
/* -------------------------------------------------------------------------- */

interface TooltipTiming {
  /** Delay before a hover opens a tooltip (ms). */
  delay: number;
  /** Delay before a tooltip closes once the pointer has left it (ms). */
  closeDelay: number;
  /** After one tooltip closes, others open instantly for this long (ms). */
  skipDelay: number;
}

const TimingContext = createContext<TooltipTiming>({ delay: 120, closeDelay: 0, skipDelay: 300 });

export interface TooltipProviderProps extends Partial<TooltipTiming> {
  children: ReactNode;
}

/** Shared timing for every tooltip inside it. Optional: tooltips work without one. */
export function TooltipProvider({ children, ...timing }: TooltipProviderProps) {
  const parent = useContext(TimingContext);
  const { delay = parent.delay, closeDelay = parent.closeDelay, skipDelay = parent.skipDelay } =
    timing;
  const value = useMemo(() => ({ delay, closeDelay, skipDelay }), [delay, closeDelay, skipDelay]);
  return <TimingContext.Provider value={value}>{children}</TimingContext.Provider>;
}

/* -------------------------------------------------------------------------- */
/* Root                                                                       */
/* -------------------------------------------------------------------------- */

// Moving along a toolbar should feel instant after the first label, and only
// one label may show at a time: a keyboard-focused control and a hovered one
// would otherwise both claim the screen.
let lastClosedAt = 0;
let current: { close: () => void } | null = null;

function isEmpty(content: ReactNode) {
  return content == null || content === false || content === "";
}

interface TooltipContextValue {
  open: boolean;
  /** Show and hide without animating (keyboard focus, a warm toolbar, a replaced label). */
  instant: boolean;
  contentId: string;
  labelId: string;
  asLabel: boolean;
  empty: boolean;
  followCursor: boolean;
  anchor: TooltipAnchor | null;
  /** True when a TooltipTrigger owns the anchor; false for an external `anchorRef`. */
  triggered: boolean;
  floatingRef: RefObject<HTMLSpanElement | null>;
  pointer: ReturnType<typeof useTooltipPointer>;
  setTrigger: (element: TooltipAnchor | null) => void;
  setEmpty: (empty: boolean) => void;
  close: () => void;
  onContentEnter: () => void;
  onContentLeave: (event: ReactPointerEvent) => void;
}

const TooltipContext = createContext<TooltipContextValue | null>(null);

function useTooltipContext(part: string) {
  const context = useContext(TooltipContext);
  if (!context) throw new Error(`${part} must be used inside <Tooltip>`);
  return context;
}

export interface TooltipRootProps {
  children?: ReactNode;
  /** Whether to show the tooltip in controlled use. An inert anchor keeps it hidden. */
  open?: boolean;
  /** Whether the tooltip starts shown when uncontrolled. Default: false */
  defaultOpen?: boolean;
  /** Called when the tooltip requests to show or hide, including when its anchor becomes inert. */
  onOpenChange?: (open: boolean) => void;
  /** Delay before showing on hover (ms). Keyboard focus shows immediately. */
  delay?: number;
  /** Delay before hiding once the pointer has left (ms). */
  closeDelay?: number;
  /** Never show, e.g. while the label it carries is already visible. */
  disabled?: boolean;
  /**
   * Use the tooltip as the trigger's accessible name rather than its
   * description. For icon-only controls whose only label is the tooltip.
   */
  asLabel?: boolean;
  /** Follow real pointer coordinates; keyboard focus still uses the anchor. */
  followCursor?: boolean;
  /** Existing anchor for controlled integrations such as chart cells. */
  anchorRef?: RefObject<TooltipAnchor | null>;
  /** Id of the tooltip surface, for anchors that reference it themselves. */
  id?: string;
}

function TooltipRoot({
  children,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  delay: delayProp,
  closeDelay: closeDelayProp,
  disabled = false,
  asLabel = false,
  followCursor = false,
  anchorRef,
  id,
  initialEmpty = false,
}: TooltipRootProps & { initialEmpty?: boolean }) {
  const timing = useContext(TimingContext);
  const delay = delayProp ?? timing.delay;
  const closeDelay = closeDelayProp ?? timing.closeDelay;
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const requestedOpen = controlledOpen ?? uncontrolledOpen;
  const [anchorInert, setAnchorInert] = useState(false);
  const open = requestedOpen && !anchorInert;
  // Keyboard focus and a warm toolbar show the label at once; animating
  // something seen this often only makes it feel slow.
  const [instant, setInstant] = useState(false);
  const [empty, setEmpty] = useState(initialEmpty);
  const [trigger, setTrigger] = useState<TooltipAnchor | null>(null);
  const [external, setExternal] = useState<TooltipAnchor | null>(null);
  const anchor = anchorRef ? external : trigger;
  const generatedId = useId();
  const contentId = id ?? `${generatedId}-content`;
  const labelId = `${generatedId}-label`;
  const floatingRef = useRef<HTMLSpanElement | null>(null);
  const anchorObject = useRef<TooltipAnchor | null>(null);
  const pointer = useTooltipPointer(anchor, followCursor);

  // An external ref can attach after this component renders; read it once it has.
  useLayoutEffect(() => {
    if (!anchorRef) return;
    const element = anchorRef.current ?? null;
    if (element !== external) setExternal(element);
  });

  // Everything the event listeners read, current without re-binding them.
  const latest = useRef({
    open: requestedOpen,
    delay,
    closeDelay,
    disabled,
    empty,
    onOpenChange,
    controlled: false,
  });
  useLayoutEffect(() => {
    anchorObject.current = anchor;
    latest.current = {
      open: requestedOpen,
      delay,
      closeDelay,
      disabled,
      empty,
      onOpenChange,
      controlled: controlledOpen !== undefined,
    };
  });

  const openTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const grace = useRef<(() => void) | null>(null);
  const self = useRef<{ close: () => void }>({ close: () => {} });

  const clearTimers = useCallback(() => {
    if (openTimer.current) clearTimeout(openTimer.current);
    if (closeTimer.current) clearTimeout(closeTimer.current);
    openTimer.current = null;
    closeTimer.current = null;
  }, []);

  const stopGrace = useCallback(() => {
    grace.current?.();
    grace.current = null;
  }, []);

  // Only a real change reaches the consumer: a pointer leaving a closed
  // tooltip is not news.
  const commit = useCallback((next: boolean) => {
    if (latest.current.open === next) return;
    if (!latest.current.controlled) setUncontrolledOpen(next);
    latest.current.onOpenChange?.(next);
  }, []);

  const openNow = useCallback(
    (now = false) => {
      clearTimers();
      stopGrace();
      if (
        latest.current.disabled ||
        latest.current.empty ||
        anchorObject.current?.closest("[inert]")
      ) return;
      // The label being replaced leaves at once, so two never show together.
      if (current && current !== self.current) current.close();
      current = self.current;
      setInstant(now);
      commit(true);
    },
    [clearTimers, stopGrace, commit],
  );

  const finish = useCallback(
    (now: boolean) => {
      clearTimers();
      stopGrace();
      if (latest.current.open) lastClosedAt = Date.now();
      if (current === self.current) current = null;
      if (latest.current.open) setInstant(now);
      commit(false);
    },
    [clearTimers, stopGrace, commit],
  );
  // Also a listener (window blur, outside press), so it takes no arguments.
  const close = useCallback(() => finish(false), [finish]);
  useLayoutEffect(() => {
    self.current.close = () => finish(true);
  }, [finish]);

  useLayoutEffect(() => {
    if (!requestedOpen || !anchor) {
      setAnchorInert(false);
      return;
    }
    // Inerting the anchor need not move the pointer. Close even if a pointer
    // corridor or close delay would otherwise keep the portaled label visible.
    let wasInert: boolean | undefined;
    const check = () => {
      const isInert = Boolean(anchor.closest("[inert]"));
      if (isInert === wasInert) return;
      wasInert = isInert;
      setAnchorInert(isInert);
      if (isInert) finish(true);
    };
    const observer = new MutationObserver((records) => {
      if (records.some((record) => record.type === "childList")) observeAncestors();
      check();
    });
    const observeAncestors = () => {
      observer.disconnect();
      observer.observe(anchor, { attributes: true, attributeFilter: ["inert"] });
      for (let parent = anchor.parentElement; parent; parent = parent.parentElement) {
        observer.observe(parent, { attributes: true, attributeFilter: ["inert"], childList: true });
      }
      // A detached external anchor can reattach outside its old ancestry.
      if (!anchor.isConnected) {
        observer.observe(anchor.ownerDocument, { childList: true, subtree: true });
      }
    };
    observeAncestors();
    check();
    return () => observer.disconnect();
  }, [anchor, requestedOpen, finish]);

  const requestOpen = useCallback(() => {
    clearTimers();
    if (
      latest.current.open ||
      latest.current.disabled ||
      latest.current.empty ||
      anchorObject.current?.closest("[inert]")
    ) return;
    // Warm: another label is still showing (the pointer is crossing to this
    // one), or one closed a moment ago. Either way, skip the delay and the fade.
    const warm =
      (current !== null && current !== self.current) ||
      Date.now() - lastClosedAt < timing.skipDelay;
    if (warm) openNow(true);
    else if (latest.current.delay <= 0) openNow();
    else openTimer.current = setTimeout(() => openNow(), latest.current.delay);
  }, [clearTimers, openNow, timing.skipDelay]);

  const requestClose = useCallback(() => {
    clearTimers();
    if (latest.current.closeDelay > 0) {
      closeTimer.current = setTimeout(close, latest.current.closeDelay);
    } else close();
  }, [clearTimers, close]);

  // Hold the label open while the pointer crosses from one box toward the other.
  const startGrace = useCallback(
    (exit: TooltipPoint, from: Element, to: Element | null) => {
      stopGrace();
      if (!to) return requestClose();
      const target = to.getBoundingClientRect();
      const origin = from.getBoundingClientRect();
      const corridor = graceArea(exit, target);
      const onMove = (event: PointerEvent) => {
        const point = { x: event.clientX, y: event.clientY };
        if (inBox(point, target) || inBox(point, origin)) return;
        if (!inPolygon(point, corridor)) requestClose();
      };
      document.addEventListener("pointermove", onMove);
      grace.current = () => document.removeEventListener("pointermove", onMove);
    },
    [stopGrace, requestClose],
  );

  const hover = useHoverGesture();
  const tap = useTapGesture<boolean>();

  // Listeners go on the trigger itself rather than on cloned props, so a
  // component that owns its own handlers keeps them, and no wrapper element
  // sits between the control and its layout.
  useEffect(() => {
    if (anchorRef || !trigger) return;
    watchModality();
    // A mouse press dismisses the label and keeps it away until the pointer
    // leaves; hovering a control you just clicked should not bring it back.
    let suppressed = false;
    // Focus that came from the keyboard holds the label open on its own.
    let keyboardFocus = false;

    const onEnter = (event: PointerEvent) => {
      if (!hover.enter(event)) return;
      stopGrace();
      if (closeTimer.current) clearTimeout(closeTimer.current);
      if (!suppressed) requestOpen();
    };
    const onLeave = (event: PointerEvent) => {
      if (!hover.leave(event)) return;
      suppressed = false;
      if (keyboardFocus) return;
      if (openTimer.current) {
        clearTimers();
        return;
      }
      if (latest.current.open && !followCursor) {
        startGrace({ x: event.clientX, y: event.clientY }, trigger, floatingRef.current);
      } else requestClose();
    };
    const onDown = (event: PointerEvent) => {
      tap.start(event, latest.current.open);
      if (event.pointerType === "mouse") {
        suppressed = true;
        close();
      }
    };
    // A finger never hovers, and Safari does not focus a button on tap either,
    // so the label is only reachable if the tap itself toggles it. The click
    // carries no pointerType; the pointerdown before it says whether it was a
    // tap, and keyboard activation has none at all.
    const onClick = () => {
      const gesture = tap.take();
      if (!gesture || gesture.pointerType === "mouse") return;
      if (gesture.state) close();
      else openNow();
    };
    const onKey = () => tap.drop();
    const onFocusIn = () => {
      if (!focusFromKeyboard()) return;
      keyboardFocus = true;
      openNow(true);
    };
    const onFocusOut = (event: FocusEvent) => {
      if (trigger.contains(event.relatedTarget as Node | null)) return;
      const fromKeyboard = keyboardFocus;
      keyboardFocus = false;
      // The inert observer owns this close, even when focus moves first.
      if (trigger.closest("[inert]")) return;
      finish(fromKeyboard);
    };

    // Both element kinds dispatch the same events; one type keeps the listeners typed.
    const el = trigger as HTMLElement;
    el.addEventListener("pointerenter", onEnter);
    el.addEventListener("pointerleave", onLeave);
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointercancel", tap.drop);
    el.addEventListener("click", onClick);
    el.addEventListener("keydown", onKey);
    el.addEventListener("focusin", onFocusIn);
    el.addEventListener("focusout", onFocusOut);
    return () => {
      el.removeEventListener("pointerenter", onEnter);
      el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointercancel", tap.drop);
      el.removeEventListener("click", onClick);
      el.removeEventListener("keydown", onKey);
      el.removeEventListener("focusin", onFocusIn);
      el.removeEventListener("focusout", onFocusOut);
    };
  }, [
    anchorRef,
    trigger,
    followCursor,
    hover,
    tap,
    requestOpen,
    requestClose,
    openNow,
    close,
    finish,
    clearTimers,
    stopGrace,
    startGrace,
  ]);

  // While open, a trigger that turns disabled loses focus without a blur event,
  // and a window that loses focus never reports the pointer leaving.
  useEffect(() => {
    if (!open || anchorRef || !trigger) return;
    const observer = new MutationObserver(() => {
      if (trigger.matches(":disabled, [aria-disabled='true']")) close();
    });
    observer.observe(trigger, { attributes: true, attributeFilter: ["disabled", "aria-disabled"] });
    window.addEventListener("blur", close);
    return () => {
      observer.disconnect();
      window.removeEventListener("blur", close);
    };
  }, [open, anchorRef, trigger, close]);

  // A chart drives its own open state and swaps content as it goes; only a
  // trigger-owned label closes itself for having nothing to say.
  useEffect(() => {
    if (disabled || (empty && !anchorRef)) close();
  }, [disabled, empty, anchorRef, close]);

  useEffect(
    () => () => {
      clearTimers();
      stopGrace();
      if (current === self.current) current = null;
    },
    [clearTimers, stopGrace],
  );

  const insideTooltip = useCallback(
    (target: Element) => Boolean(floatingRef.current?.contains(target)),
    [],
  );
  // ...and closed by the next tap that lands somewhere else, or Escape. The
  // label covers nothing interactive, so that tap passes through to what it hit.
  // Escape is a key press, so the label goes at once.
  const dismiss = useCallback((reason: DismissReason) => finish(reason === "escape"), [finish]);
  // Let other overlays handle presses and Tab on the anchor. The tooltip
  // still leaves anchor presses to the trigger, which records open on touch.
  useDismiss(open, dismiss, anchorObject, { ignore: insideTooltip, layerRef: floatingRef });

  const onContentEnter = useCallback(() => {
    stopGrace();
    clearTimers();
  }, [stopGrace, clearTimers]);

  const onContentLeave = useCallback(
    (event: ReactPointerEvent) => {
      const floating = floatingRef.current;
      if (!floating) return;
      if (anchorRef) {
        // Bridge the small gap back onto a chart; it reopens on its own terms.
        clearTimers();
        closeTimer.current = setTimeout(close, 100);
        return;
      }
      startGrace({ x: event.clientX, y: event.clientY }, floating, anchorObject.current);
    },
    [anchorRef, clearTimers, close, startGrace],
  );

  const value = useMemo<TooltipContextValue>(
    () => ({
      open,
      instant,
      contentId,
      labelId,
      asLabel,
      empty,
      followCursor,
      anchor,
      triggered: !anchorRef,
      floatingRef,
      pointer,
      setTrigger,
      setEmpty,
      close,
      onContentEnter,
      onContentLeave,
    }),
    [
      open,
      instant,
      contentId,
      labelId,
      asLabel,
      empty,
      followCursor,
      anchor,
      anchorRef,
      pointer,
      close,
      onContentEnter,
      onContentLeave,
    ],
  );

  return <TooltipContext.Provider value={value}>{children}</TooltipContext.Provider>;
}

/* -------------------------------------------------------------------------- */
/* Trigger                                                                    */
/* -------------------------------------------------------------------------- */

function mergeIds(...ids: unknown[]) {
  return ids.filter((value) => typeof value === "string" && value).join(" ") || undefined;
}

export interface TooltipTriggerProps extends ComponentProps<"button"> {
  /** Use the single child element as the trigger instead of rendering a button. */
  asChild?: boolean;
}

export function TooltipTrigger({ asChild = false, children, ref, ...props }: TooltipTriggerProps) {
  const { open, contentId, labelId, asLabel, empty, setTrigger } =
    useTooltipContext("TooltipTrigger");
  const child = asChild && isValidElement(children) ? children : null;
  const childProps = (child?.props ?? props) as Record<string, unknown>;
  const childRef = child ? (childProps.ref as Ref<TooltipAnchor> | undefined) : undefined;
  const attached = useRef<TooltipAnchor | null>(null);

  const setRef = useCallback(
    (element: TooltipAnchor | null) => {
      attached.current = element;
      setTrigger(element);
      assignRef(childRef ?? (ref as Ref<TooltipAnchor> | undefined), element);
    },
    [setTrigger, childRef, ref],
  );

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" && child && !attached.current) {
      console.warn(
        "TooltipTrigger: the child did not attach a ref, so the tooltip has nothing to listen to. Render a DOM element or a component that passes `ref` through.",
      );
    }
  }, [child]);

  const aria = asLabel
    ? {
        "aria-labelledby": empty
          ? (childProps["aria-labelledby"] as string | undefined)
          : labelId,
      }
    : {
        "aria-describedby": mergeIds(
          childProps["aria-describedby"],
          open && !empty ? contentId : undefined,
        ),
      };

  if (asChild) {
    if (!child) return children;
    return cloneElement(child as ReactElement<Record<string, unknown>>, { ref: setRef, ...aria });
  }

  return (
    <button
      type="button"
      data-state={open ? "open" : "closed"}
      {...props}
      ref={setRef as Ref<HTMLButtonElement>}
      {...aria}
    >
      {children}
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/* Content                                                                    */
/* -------------------------------------------------------------------------- */

export interface TooltipContentProps {
  children?: ReactNode;
  /** Preferred side of the anchor. Flips when there is no room. Default: "top" */
  side?: TooltipSide;
  /** Alignment along the chosen side. Default: "center" */
  align?: TooltipAlign;
  /** Gap between anchor and tooltip (px). */
  sideOffset?: number;
  /** Draw an arrow pointing at the anchor. */
  arrow?: boolean;
  /** Point within the anchor, as fractions of its rendered width and height. */
  anchorPoint?: TooltipPoint;
  /** Classes merged onto the tooltip surface. */
  className?: string;
}

export function TooltipContent({
  children,
  side = "top",
  align = "center",
  sideOffset,
  arrow = false,
  anchorPoint,
  className,
}: TooltipContentProps) {
  const {
    open,
    instant,
    contentId,
    labelId,
    asLabel,
    followCursor,
    anchor,
    floatingRef,
    pointer,
    setEmpty,
    close,
    onContentEnter,
    onContentLeave,
  } = useTooltipContext("TooltipContent");
  const empty = isEmpty(children);
  const arrowRef = useRef<SVGSVGElement | null>(null);

  useLayoutEffect(() => {
    setEmpty(empty);
  }, [empty, setEmpty]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <>
      {/* The name has to exist while the label is closed, so it lives apart from the surface. */}
      {asLabel && !empty ? (
        <span id={labelId} hidden>
          {children}
        </span>
      ) : null}
      {/* `custom` reaches a surface that is already exiting, so a label closed
          from the keyboard or replaced by a neighbour leaves without animating. */}
      <AnimatePresence custom={instant}>
        {open && !empty ? (
          <TooltipPositioner
            key="tooltip"
            anchor={anchor}
            floatingRef={floatingRef}
            arrowRef={arrow ? arrowRef : undefined}
            anchorPoint={anchorPoint}
            followCursor={followCursor}
            side={side}
            align={align}
            sideOffset={sideOffset}
            onDismiss={close}
            pointer={pointer}
          >
            {(positioned, isPresent, placedSide) => (
              <TooltipSurface
                id={asLabel ? undefined : contentId}
                aria-hidden={asLabel || undefined}
                ready={positioned}
                instant={instant}
                onPointerEnter={onContentEnter}
                onPointerLeave={onContentLeave}
                style={{ pointerEvents: isPresent && !followCursor ? "auto" : "none" }}
                className={cn(
                  "max-w-[min(20rem,calc(100vw-16px))] whitespace-normal break-words",
                  arrow && "relative",
                  className,
                )}
              >
                {children}
                {arrow ? <TooltipArrow ref={arrowRef} side={placedSide} /> : null}
              </TooltipSurface>
            )}
          </TooltipPositioner>
        ) : null}
      </AnimatePresence>
    </>,
    document.body,
  );
}

/* -------------------------------------------------------------------------- */
/* Tooltip (root, or one-line shorthand when given `content`)                 */
/* -------------------------------------------------------------------------- */

export interface TooltipProps
  extends TooltipRootProps,
    Omit<TooltipContentProps, "children" | "className"> {
  /**
   * Shorthand: the tooltip's content. With it, `children` is the trigger
   * element; without it, compose `TooltipTrigger` and `TooltipContent`.
   */
  content?: ReactNode;
  /** Shorthand only: classes for the tooltip surface. */
  className?: string;
}

export function Tooltip(props: TooltipProps) {
  if (!("content" in props)) return <TooltipRoot {...props} />;
  const {
    content,
    children,
    side,
    align,
    sideOffset,
    arrow,
    anchorPoint,
    className,
    ...root
  } = props;
  if (!root.anchorRef && !isValidElement(children)) return children ?? null;
  return (
    <TooltipRoot {...root} initialEmpty={isEmpty(content)}>
      {isValidElement(children) ? <TooltipTrigger asChild>{children}</TooltipTrigger> : null}
      <TooltipContent
        side={side}
        align={align}
        sideOffset={sideOffset}
        arrow={arrow}
        anchorPoint={anchorPoint}
        className={className}
      >
        {content}
      </TooltipContent>
    </TooltipRoot>
  );
}

// ---- inlined from lib/tick-sound.ts ----
// Synthesizes a short, dry mechanical detent for gesture feedback (e.g. the
// WheelPicker row-cross click) entirely at runtime. Several inharmonic modes
// make it read as a tiny physical impact instead of an oscillator beep, while
// the high-passed transient gives it definition through phone speakers.

const DURATION = 0.016; // seconds, short enough to stay distinct during a fling
const MASTER_GAINTickSound = 0.055;

const MODES = [
  { frequency: 980, decay: 0.0038, gain: 0.5, phase: 0 },
  { frequency: 1820, decay: 0.0024, gain: 0.3, phase: 0.65 },
  { frequency: 3160, decay: 0.00115, gain: 0.12, phase: 1.3 },
] as const;

// The context is shared page-wide (lib/audio-context.ts). The click buffer
// belongs to it, so it is rebuilt if the context was closed and recreated.
const buffers = new WeakMap<AudioContext, AudioBuffer>();

function buildClickBuffer(context: AudioContext): AudioBuffer {
  const sampleRate = context.sampleRate;
  const length = Math.ceil(DURATION * sampleRate);
  const buffer = context.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);

  let peak = 0;
  let previousNoise = 0;
  for (let i = 0; i < length; i++) {
    const t = i / sampleRate;
    const attack = Math.min(1, t / 0.00012);
    const fadeOut = Math.min(1, (DURATION - t) / 0.001);
    let resonance = 0;
    for (const mode of MODES) {
      resonance +=
        Math.sin(2 * Math.PI * mode.frequency * t + mode.phase) *
        Math.exp(-t / mode.decay) *
        mode.gain;
    }

    // Differencing consecutive noise samples removes the low, papery part of
    // white noise and leaves only a tiny impact at the front of the sound.
    const noise = Math.random() * 2 - 1;
    const transient =
      (noise - previousNoise) * Math.exp(-t / 0.00038) * 0.035;
    previousNoise = noise;

    data[i] = (resonance + transient) * attack * fadeOut;
    peak = Math.max(peak, Math.abs(data[i]));
  }
  if (peak > 0) {
    const norm = 0.9 / peak;
    for (let i = 0; i < length; i++) data[i] *= norm;
  }

  return buffer;
}

function prepareOutput() {
  const ctx = getAudioContext();
  if (!ctx) return null;
  let buffer = buffers.get(ctx);
  if (!buffer) {
    buffer = buildClickBuffer(ctx);
    buffers.set(ctx, buffer);
  }
  return { ctx, gain: playerGain(ctx, "tick", MASTER_GAINTickSound), buffer };
}

interface TickPlayer {
  prepare: () => void;
  /** `rate` below 1 plays a lower, longer tick; above 1 a higher, shorter one. */
  play: (rate?: number) => void;
  dispose: () => void;
}

/**
 * Lazily-initialized tick player. No `AudioContext` is created until the first
 * `prepare()` or `play()` call anywhere on the page. Every player shares the
 * same context and buffer; the context closes once the last player anywhere
 * on the page is disposed. Safe during SSR or in browsers without Web Audio:
 * `prepare()` and `play()` become silent no-ops.
 */
export function createTickPlayer(): TickPlayer {
  const release = retainAudioContext();
  let disposed = false;
  let activeSource: AudioBufferSourceNode | null = null;

  return {
    prepare() {
      if (disposed) return;
      prepareOutput();
    },
    play(rate = 1) {
      if (disposed) return;
      const ready = prepareOutput();
      if (!ready) return;
      const { ctx, gain, buffer } = ready;
      // A fast fling can cross rows more quickly than the tail of a tick.
      // Cutting that tail keeps the feedback dry instead of stacking into a
      // louder metallic ring.
      activeSource?.stop();
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.playbackRate.value = rate;
      source.connect(gain);
      source.onended = () => {
        source.disconnect();
        if (activeSource === source) activeSource = null;
      };
      activeSource = source;
      source.start();
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      activeSource?.stop();
      activeSource = null;
      release();
    },
  };
}

export type PlinkoValue = string | number;

/** English defaults. Override per instance with `labels`, or app-wide with `LocaleProvider`. */
export const plinkoMessages = {
  board: "Plinko board",
  drop: "Drop ball",
  pegFlash: "Peg flash",
  sound: "Sound",
  landed: "Ball {ball} landed in slot {slot}: {value}",
};
export type PlinkoMessages = typeof plinkoMessages;

export interface PlinkoProps {
  /** Rows of pegs when `slots` isn't passed. Default 12. */
  rows?: number;
  /**
   * Slot values, left to right. Their count sets the board: n slots get
   * n - 1 rows of pegs, so `rows` is ignored when this is passed. Without it
   * the slots come from `plinkoSlots(rows)`. Fewer than 2 slots render nothing.
   */
  slots?: PlinkoValue[];
  /** Called with the slot index and its value when a ball lands. */
  onLand?: (slot: number, value: PlinkoValue) => void;
  /** Balls allowed in flight at once. Default 12. */
  maxBalls?: number;
  /** Label of the drop button. Default "Drop ball". */
  dropLabel?: string;
  /** Flash each peg as the ball hits it (controlled). Its button is hidden with reduced motion, where no pegs are hit. */
  pegFlash?: boolean;
  /** Initial peg flash state when uncontrolled. Default true. */
  defaultPegFlash?: boolean;
  /** Called when the peg flash button is toggled. */
  onPegFlashChange?: (pegFlash: boolean) => void;
  /** Tooltip and accessible name of the peg flash button. Default "Peg flash". */
  pegFlashLabel?: string;
  /** Click on every peg hit and landing (controlled). */
  sound?: boolean;
  /** Initial sound state when uncontrolled. Default false. */
  defaultSound?: boolean;
  /** Called when the sound button is toggled. */
  onSoundChange?: (sound: boolean) => void;
  /** Tooltip and accessible name of the sound button. Default "Sound". */
  soundLabel?: string;
  /** Accessible name for the board. Default "Plinko board". */
  "aria-label"?: string;
  /** Override built-in text for this instance. */
  labels?: Partial<PlinkoMessages>;
  /** Classes merged onto the root element. */
  className?: string;
}

// Board geometry in SVG units; the board scales to its container's width.
const GAP = 32; // horizontal space between pegs
const ROW = 30; // vertical space between peg rows
const PEG = 3.5;
const BALL = 7;
const TOP = 48; // first peg row
const SLOT = 34; // slot height

// A ball falls between pegs under gravity and rises a little after each hit.
// A drop speeds up (EASE_IN); RISE, its mirror, slows down like a hop and is
// local because only a bounce needs it.
const RISE = [0, 0.55, 0.45, 1] as const;
const HOP_TIME = 0.09; // seconds rising after a peg
const DROP_TIME = 0.16; // seconds falling to the next peg
const HOP_HEIGHT = 7;
// Landing tick playback rates: 0.55 in the centre slot, up to 0.95 at the edges.
const LANDING_RATE = 0.55;
const LANDING_SPREAD = 0.4;

type Ball = {
  id: number;
  path: { x: number; y: number }[];
  times: number[];
  slot: number;
  duration: number;
  /** Id of the peg hit on each row, top to bottom. */
  pegs: string[];
  /** Row of the last peg hit, -1 before the first. */
  lastRow: number;
  /** Last rendered y, to catch the frame the ball turns back up off a peg. */
  y: number;
  /** Moving up on the last frame: still on the hop from the last peg. */
  rising: boolean;
  /** Set once the ball reaches its slot; its exit fade must not land again. */
  landed?: boolean;
};

let nextBall = 0;

/** Height of the ball's centre where it touches a peg on `row`. */
const contactY = (row: number) => TOP + row * ROW - PEG - BALL;

/** Random left/right steps from the top peg to a slot, as keyframes. */
function plan(rows: number, width: number): Omit<Ball, "id" | "lastRow" | "y" | "rising"> {
  const center = width / 2;
  const points = [{ x: center, y: BALL }]; // enters fully inside the board
  const steps: number[] = [0.22]; // first fall from the chute to the top peg
  const pegs: string[] = [];
  let k = 0; // rightward steps so far
  for (let row = 0; row < rows; row++) {
    const x = center + (k - row / 2) * GAP;
    pegs.push(`${row}-${k}`);
    points.push({ x, y: contactY(row) });
    const right = Math.random() < 0.5;
    points.push({ x: x + (right ? GAP / 4 : -GAP / 4), y: contactY(row) - HOP_HEIGHT });
    steps.push(HOP_TIME, DROP_TIME);
    if (right) k++;
  }
  // Come to rest just inside the slot's top edge, clear of its label.
  const slotY = TOP + rows * ROW - BALL + 3;
  points.push({ x: center + (k - rows / 2) * GAP, y: slotY });
  const duration = steps.reduce((sum, step) => sum + step, 0);
  const times = [0];
  for (const step of steps) times.push(times[times.length - 1] + step / duration);
  return { path: points, times, slot: k, duration, pegs };
}

/**
 * A Plinko board: balls drop through rows of pegs, bounce left or right off
 * each one and land in a slot. Pegs flash when hit and the slot pulses on
 * landing. Optional sound clicks on every peg and lands with a thunk that
 * brightens toward the rarer edge slots. With reduced motion a ball lands at
 * once.
 */
export function Plinko({
  rows: rowsProp = 12,
  slots,
  onLand,
  maxBalls = 12,
  dropLabel,
  pegFlash,
  defaultPegFlash = true,
  onPegFlashChange,
  pegFlashLabel,
  sound,
  defaultSound = false,
  onSoundChange,
  soundLabel,
  "aria-label": ariaLabel,
  labels,
  className,
}: PlinkoProps) {
  const t = useMessages("plinko", plinkoMessages, labels);
  const reduce = useReducedMotion() ?? false;
  const [scope, animate] = useAnimate();
  const [balls, setBalls] = useState<Ball[]>([]);
  const [announcement, setAnnouncement] = useState("");
  // The last slot hit stays marked after its flash fades.
  const [lastSlot, setLastSlot] = useState<number | null>(null);
  const [internalSound, setInternalSound] = useState(defaultSound);
  const soundOn = sound ?? internalSound;
  const [internalFlash, setInternalFlash] = useState(defaultPegFlash);
  const flashOn = pegFlash ?? internalFlash;

  // Landings are numbered so a second ball in the same slot still changes
  // the live region's text and is announced again.
  const landings = useRef(0);
  // Each player cuts its own previous tick, so landings get their own player:
  // another ball's peg click would otherwise cut the longer landing thunk.
  const players = useRef<Record<"peg" | "landing", ReturnType<typeof createTickPlayer>> | null>(null);
  const getPlayers = () => {
    if (!players.current) players.current = { peg: createTickPlayer(), landing: createTickPlayer() };
    return players.current;
  };
  useEffect(
    () => () => {
      players.current?.peg.dispose();
      players.current?.landing.dispose();
      players.current = null;
    },
    [],
  );

  const togglePegFlash = () => {
    const next = !flashOn;
    if (pegFlash === undefined) setInternalFlash(next);
    onPegFlashChange?.(next);
  };

  const toggleSound = () => {
    const next = !soundOn;
    // Unlock audio inside the click, where browsers allow it.
    if (next) getPlayers().peg.prepare();
    if (sound === undefined) setInternalSound(next);
    onSoundChange?.(next);
  };

  const values = slots ?? plinkoSlots(rowsProp);
  const rows = values.length - 1;
  const invalid = values.length < 2;
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" && invalid)
      console.warn("Plinko needs at least 2 slots; it renders nothing until it has them.");
  }, [invalid]);

  // A new board size makes every ball in flight point at pegs that moved, so
  // drop them in the same render. Clearing them in an effect would mount them
  // in the new board first, and their exit would land in a slot that may not
  // exist any more.
  const [boardRows, setBoardRows] = useState(rows);
  if (boardRows !== rows) {
    setBoardRows(rows);
    setBalls([]);
    setLastSlot(null);
  }

  const width = (rows + 2) * GAP;
  const height = TOP + rows * ROW + SLOT;
  // Each row runs one peg past the ball's reach on both sides, so the board
  // reads as a triangle that widens down to the slots.
  const pegs = Array.from({ length: rows }, (_, row) =>
    Array.from({ length: row + 3 }, (_, i) => ({
      id: `${row}-${i - 1}`,
      x: width / 2 + (i - 1 - row / 2) * GAP,
      y: TOP + row * ROW,
    })),
  ).flat();

  const land = (slot: number) => {
    animate(`[data-slot="${slot}"]`, { opacity: [0.9, 0] }, { duration: 0.3, ease: EASE_OUT });
    // A lower thunk than a peg hit marks the landing. It brightens toward
    // the edges, where landing is rarest, so a good drop is heard.
    if (soundOn)
      getPlayers().landing.play(LANDING_RATE + LANDING_SPREAD * (Math.abs(slot - rows / 2) / (rows / 2)));
    setLastSlot(slot);
    landings.current++;
    setAnnouncement(t("landed", { ball: landings.current, slot: slot + 1, value: values[slot] }));
    onLand?.(slot, values[slot]);
  };

  // Flash and click a peg on the frame the ball turns back up off it. Reading
  // the ball's own frames keeps both on its clock: a background tab pauses
  // them together. motion rebinds onUpdate every render, so the settings
  // read here are always current.
  const hitPegs = (ball: Ball, y: number) => {
    const rising = y < ball.y;
    // The row comes from where the ball turned, not from counting turns, so
    // a slow frame that skips a whole hop misses only that peg. Both frames
    // sit within a hop height above the contact, which rounds to its row.
    const row = Math.round((Math.max(ball.y, y) - contactY(0)) / ROW);
    if (rising && !ball.rising && row > ball.lastRow && row < ball.pegs.length) {
      ball.lastRow = row;
      const peg = ball.pegs[row];
      if (flashOn) {
        // Fast attack, slower decay: the pop peaks a third of the way in.
        animate(
          `[data-peg="${peg}"]`,
          { scale: [1, 1.8, 1], opacity: [0.4, 1, 0.4] },
          { duration: 0.3, times: [0, 0.3, 1], ease: EASE_OUT },
        );
      }
      if (soundOn) getPlayers().peg.play();
    }
    ball.y = y;
    ball.rising = rising;
  };

  const full = balls.length >= maxBalls;
  const drop = () => {
    if (full) return;
    const ball: Ball = { id: nextBall++, lastRow: -1, y: 0, rising: false, ...plan(rows, width) };
    if (soundOn) getPlayers().peg.prepare();
    if (reduce) {
      land(ball.slot);
      return;
    }
    setBalls((current) => [...current, ball]);
  };

  if (invalid) return null;

  return (
    <section aria-label={ariaLabel ?? t("board")} className={cn("flex w-full flex-col items-center gap-4", className)}>
      <svg
        ref={scope}
        viewBox={`0 0 ${width} ${height}`}
        // Grow with the board so pegs keep the same on-screen spacing at any
        // row count, until the container's width runs out.
        style={{ maxWidth: width * 1.4 }}
        className="w-full"
        aria-hidden="true"
      >
        {pegs.map((peg) => (
          <circle
            key={peg.id}
            data-peg={peg.id}
            cx={peg.x}
            cy={peg.y}
            r={PEG}
            className="fill-foreground opacity-40 [transform-box:fill-box] [transform-origin:center]"
          />
        ))}

        {values.map((label, slot) => {
          const x = width / 2 + (slot - rows / 2) * GAP - GAP / 2;
          const y = TOP + rows * ROW;
          return (
            // biome-ignore lint/suspicious/noArrayIndexKey: slots are positional
            <g key={slot}>
              <rect
                x={x + 2}
                y={y}
                width={GAP - 4}
                height={SLOT - 4}
                rx={6}
                className={slot === lastSlot ? "fill-primary/20" : "fill-muted"}
              />
              <rect data-slot={slot} x={x + 2} y={y} width={GAP - 4} height={SLOT - 4} rx={6} className="fill-primary opacity-0" />
              <text
                x={x + GAP / 2}
                y={y + (SLOT - 4) / 2}
                textAnchor="middle"
                dominantBaseline="central"
                // Long values shrink to fit their slot.
                fontSize={Math.min(9, (GAP - 8) / (String(label).length * 0.6))}
                className="fill-foreground font-medium tabular-nums"
              >
                {label}
              </text>
            </g>
          );
        })}

        {/* Keyed by size: balls from a board that changed size leave at once. */}
        <AnimatePresence key={rows}>
        {balls.map((ball) => (
          <motion.circle
            key={ball.id}
            r={BALL}
            cx={0}
            cy={0}
            className="fill-primary"
            // Enters from 90% scale and transparent, never from nothing. The
            // circle is drawn at 0,0 and placed by translate, so it scales
            // about its own centre.
            initial={{ x: ball.path[0].x, y: ball.path[0].y, opacity: 0, scale: 0.9 }}
            animate={{
              x: ball.path.map((point) => point.x),
              y: ball.path.map((point) => point.y),
              opacity: 1,
              scale: 1,
            }}
            // Settle into the slot: a short fade with a small drop.
            exit={{
              opacity: 0,
              y: (ball.path.at(-1)?.y ?? 0) + 4,
              transition: { duration: 0.12, ease: EASE_OUT },
            }}
            transition={{
              opacity: { duration: 0.15, ease: EASE_OUT },
              scale: { duration: 0.15, ease: EASE_OUT },
              x: { duration: ball.duration, times: ball.times, ease: "linear" },
              y: {
                duration: ball.duration,
                times: ball.times,
                // Fall into the first peg, then hop up and fall down per row.
                ease: ball.times.slice(1).map((_, i) => (i % 2 === 1 ? RISE : EASE_IN)),
              },
            }}
            onUpdate={(latest) => {
              if (typeof latest.y === "number") hitPegs(ball, latest.y);
            }}
            onAnimationComplete={() => {
              if (ball.landed) return;
              ball.landed = true;
              land(ball.slot);
              setBalls((current) => current.filter((other) => other.id !== ball.id));
            }}
          />
        ))}
        </AnimatePresence>
      </svg>

      <div className="flex items-center gap-2">
        {/* aria-disabled, not disabled: a disabled button drops keyboard focus. */}
        <Button
          onClick={drop}
          aria-disabled={full || undefined}
          pressScale={0.96}
          className="aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
        >
          {dropLabel ?? t("drop")}
        </Button>
        {/* With reduced motion balls land at once and hit no pegs. */}
        {reduce ? null : (
          <ToggleButton on={flashOn} onToggle={togglePegFlash} label={pegFlashLabel ?? t("pegFlash")} onIcon={Zap} offIcon={ZapOff} />
        )}
        <ToggleButton on={soundOn} onToggle={toggleSound} label={soundLabel ?? t("sound")} onIcon={Volume2} offIcon={VolumeX} />
      </div>
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </section>
  );
}

/**
 * Slot values for a board of `rows`: `center` in the middle, growing evenly
 * (geometrically) to `edge` at both ends, where landing is rarest. Rounded to
 * readable numbers: 12 rows give 100, 50, 20, 10, 5, 2, 1, 2, 5, 10, 20, 50, 100.
 * Values from 1 to 10 round to whole numbers, the rest to one significant
 * figure, so fractional curves work: 8 rows with `center: 0.5, edge: 10`
 * give 10, 5, 2, 1, 0.5, 1, 2, 5, 10.
 * `rows` is rounded to at least 1, `center` raised to at least 0.01 and
 * `edge` to at least `center`.
 */
export function plinkoSlots(
  rowCount: number,
  options: { center?: number; edge?: number } = {},
): number[] {
  const rows = Math.max(1, Math.round(rowCount) || 1);
  // Any positive center works; zero or below would divide by zero.
  const center = Math.max(0.01, options.center ?? 1);
  const edge = Math.max(center, options.edge ?? 100);
  const half = rows / 2;
  return Array.from({ length: rows + 1 }, (_, slot) => {
    const value = center * (edge / center) ** (Math.abs(slot - half) / half);
    if (value >= 1 && value < 10) return Math.round(value);
    // One significant figure: 46 reads as 50, 315 as 300, 0.46 as 0.5.
    return Number(value.toPrecision(1));
  });
}

/** An icon button that shows and toggles one on/off setting. */
function ToggleButton({
  on,
  onToggle,
  label,
  onIcon: OnIcon,
  offIcon: OffIcon,
}: {
  on: boolean;
  onToggle: () => void;
  label: string;
  onIcon: LucideIcon;
  offIcon: LucideIcon;
}) {
  return (
    // aria-label names the button; the tooltip shows the same label on hover
    // and focus. Tooltip's asLabel would hydrate differently from the server.
    <Tooltip content={label} side="top">
      <Button
        variant="secondary"
        onClick={onToggle}
        aria-label={label}
        aria-pressed={on}
        pressScale={0.96}
        // Full strength when on, muted when off: the slash alone is a thin cue.
        className={cn("w-10 px-0", on ? "text-foreground" : "text-muted-foreground")}
      >
        <ActionSwapCascadeIcon value={on ? "on" : "off"} className="size-4">
          {on ? <OnIcon aria-hidden="true" className="size-4" /> : <OffIcon aria-hidden="true" className="size-4" />}
        </ActionSwapCascadeIcon>
      </Button>
    </Tooltip>
  );
}

export default Plinko
