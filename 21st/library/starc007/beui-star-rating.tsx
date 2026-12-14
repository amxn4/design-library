"use client"

import { Star } from "lucide-react"
import { animate, motion, useReducedMotion } from "motion/react"
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react"
import { cn } from "@/lib/utils"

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

// ---- inlined from lib/sounds/select.ts ----
/** A crisp detent, like a dial clicking into a notch, for tabs, segmented controls and menu choices. */
export const selectSound = defineSound({
  name: "Select",
  duration: 0.05,
  room: 0.08,
  build: (v) => {
    v.click({ freq: 4500, q: 2.5, decay: 0.003, gain: 0.45 });
    v.strike({ freq: 1700, material: "metal", decay: 0.028, gain: 0.3 });
    v.strike({ freq: 520, material: "wood", bend: 1.15, decay: 0.012, gain: 0.25 });
  },
});

export const starRatingMessages = {
  rating: "Rating",
  star: "{value} of {max} stars",
};

export type StarRatingMessages = typeof starRatingMessages;

export interface StarRatingProps {
  /** Selected stars, 0 for none. */
  value?: number;
  /** The initial rating when uncontrolled. Default: 0 */
  defaultValue?: number;
  /** Called with the new rating when a star is picked. */
  onValueChange?: (value: number) => void;
  /** Number of stars. Default: 5 */
  max?: number;
  /** Shows the value without taking input. */
  readOnly?: boolean;
  /** Dims the stars and stops input. Default: false */
  disabled?: boolean;
  /** Star size in pixels. */
  size?: number;
  /** Override any built-in string, e.g. for translation. */
  labels?: Partial<StarRatingMessages>;
  /** Play a select whose pitch rises with the rating. Off by default; a `SoundProvider` can mute it app-wide. */
  sound?: boolean;
  /** Classes merged onto the root element. */
  className?: string;
}

// One beat per star, so a new rating travels along the row as a wave.
const STAGGER = 0.06;
const FILL = { duration: 0.28, ease: EASE_OUT } as const;
const DRAIN = { duration: 0.18, ease: EASE_OUT } as const;
const PREVIEW = { duration: 0.12, ease: EASE_OUT } as const;
const HOP = { duration: 0.42, ease: EASE_OUT } as const;

// Six sparks around the chosen star, alternating near and far.
const SPARKS = Array.from({ length: 6 }, (_, index) => {
  const angle = (index / 6) * Math.PI * 2 - Math.PI / 2;
  const distance = index % 2 === 0 ? 1 : 0.72;
  return { id: index, x: Math.cos(angle) * distance, y: Math.sin(angle) * distance, far: index % 2 === 0 };
});

type Sweep = { from: number; to: number };

/**
 * A star rating built as a radio group. A new rating sends a wave down the
 * row: each newly lit star hops and fills in turn, and the chosen star lands
 * last with a pop and a burst of sparks. Lowering it drains the stars right
 * to left. Hovering lifts the star under the pointer and previews the fill.
 */
export function StarRating({
  value: valueProp,
  defaultValue = 0,
  onValueChange,
  max = 5,
  readOnly = false,
  disabled = false,
  size = 20,
  labels,
  sound = false,
  className,
}: StarRatingProps) {
  const t = useMessages("StarRating", starRatingMessages, labels);
  const reduce = Boolean(useReducedMotion());
  const canHover = useHoverCapable();
  const [internal, setInternal] = useState(defaultValue);
  const value = valueProp ?? internal;
  const [hover, setHover] = useState<number | null>(null);
  const playSelect = useSound(selectSound, { enabled: sound });
  // The last change, so fills wave left to right and drains right to left.
  // A hover clears it: previews change at once.
  const [sweep, setSweep] = useState<Sweep | null>(null);
  // Each change to play out: the wave, the pop and the sparks. Its id replays
  // them even when the same star is chosen again.
  const [play, setPlay] = useState<(Sweep & { id: number }) | null>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const interactive = !readOnly && !disabled;

  const previewing = interactive && canHover && hover !== null;
  const shown = previewing ? hover : value;

  // Any change of value plays, whether it came from a click, a key, or a
  // parent setting `value`. Detected during render, so the wave starts in
  // the same commit as the new value.
  const [seen, setSeen] = useState(value);
  if (seen !== value) {
    // Wave from what was lit: the hover preview when there was one.
    const from = previewing ? Math.min(seen, shown) : seen;
    setSeen(value);
    setSweep({ from, to: value });
    setPlay((current) => ({ from, to: value, id: (current?.id ?? 0) + 1 }));
  }
  const burst = play && play.to > 0 ? { star: play.to, id: play.id } : null;

  // The hops and the pop are played on the star faces directly.
  // biome-ignore lint/correctness/useExhaustiveDependencies: plays once per change; `play.id` marks each one.
  useEffect(() => {
    if (!play || reduce || play.to === 0) return;
    const face = (star: number) => buttons.current[star - 1]?.querySelector("[data-star-face]");
    const { from, to } = play;
    const start = to > from ? from + 1 : to;
    for (let star = start; star < to; star++) {
      const el = face(star);
      if (el) animate(el, { y: [0, -6, 0], rotate: [0, -12, 0] }, { ...HOP, delay: (star - start) * STAGGER });
    }
    const chosen = face(to);
    const delay = Math.max(0, to - start) * STAGGER;
    if (chosen) animate(chosen, { scale: [0.6, 1], rotate: [-20, 0] }, { ...SPRING_PRESS, delay });
  }, [play?.id]);
  // Roving tab stop: the checked star, or the first one when nothing is rated.
  const tabStop = Math.max(1, Math.min(value, max));

  /** Where a star sits in the current wave, in seconds. */
  const waveDelay = (star: number) => {
    if (reduce || !sweep) return 0;
    const { from, to } = sweep;
    if (to > from && star > from && star <= to) return (star - from - 1) * STAGGER;
    if (to < from && star > to && star <= from) return (from - star) * STAGGER;
    return 0;
  };

  const select = (next: number) => {
    if (!interactive) return;
    const clamped = Math.max(1, Math.min(max, next));
    // Rises about a semitone per star, so the rating can be heard.
    playSelect({ pitch: 2 ** ((clamped - 1) / 12) });
    // Choosing the star that is already set replays its pop; any other
    // choice plays through the value change above.
    if (clamped === value) {
      setPlay((current) => ({ from: value, to: value, id: (current?.id ?? 0) + 1 }));
      return;
    }
    if (valueProp === undefined) setInternal(clamped);
    onValueChange?.(clamped);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, star: number) => {
    const moves: Record<string, number> = {
      ArrowRight: star + 1,
      ArrowUp: star + 1,
      ArrowLeft: star - 1,
      ArrowDown: star - 1,
      Home: 1,
      End: max,
    };
    const target = moves[event.key];
    if (target === undefined) return;
    event.preventDefault();
    const next = Math.max(1, Math.min(max, target));
    buttons.current[next - 1]?.focus();
    select(next);
  };

  return (
    <div
      role="radiogroup"
      aria-label={t("rating")}
      aria-readonly={readOnly || undefined}
      aria-disabled={disabled || undefined}
      onPointerLeave={() => setHover(null)}
      className={cn("inline-flex items-center", disabled && "opacity-50", className)}
    >
      {Array.from({ length: max }, (_, index) => {
        const star = index + 1;
        const filled = star <= shown;
        const lifted = previewing && star === hover && !reduce;
        const delay = previewing ? 0 : waveDelay(star);
        const sparks = burst?.star === star && !reduce ? burst : null;

        return (
          <motion.button
            key={star}
            ref={(node) => {
              buttons.current[index] = node;
            }}
            type="button"
            role="radio"
            aria-checked={star === value}
            aria-label={t("star", { value: star, max })}
            tabIndex={star === tabStop ? 0 : -1}
            disabled={disabled}
            onClick={() => select(star)}
            onKeyDown={(event) => onKeyDown(event, star)}
            onPointerEnter={() => {
              if (!interactive) return;
              setHover(star);
              setSweep(null);
            }}
            className={cn(
              "relative inline-flex items-center justify-center rounded-full p-0.5",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
              interactive ? "cursor-pointer" : "cursor-default",
              readOnly && "pointer-events-none",
            )}
          >
            {sparks ? (
              <span key={sparks.id} aria-hidden="true" className="pointer-events-none absolute inset-0">
                {SPARKS.map((spark) => (
                  <motion.span
                    key={spark.id}
                    className={cn(
                      "absolute top-1/2 left-1/2 rounded-full bg-amber-400",
                      spark.far ? "size-1" : "size-[3px]",
                    )}
                    style={{ translate: "-50% -50%" }}
                    initial={{ opacity: 0, x: 0, y: 0 }}
                    animate={{ opacity: [0, 1, 0], x: spark.x * size, y: spark.y * size }}
                    transition={{ duration: 0.45, ease: EASE_OUT, delay: waveDelay(star) + 0.05 }}
                  />
                ))}
              </span>
            ) : null}
            {/* Lift on hover lives on its own layer, so it never fights the
                hop and pop played on the face inside. */}
            <motion.span
              aria-hidden="true"
              className="inline-flex"
              initial={false}
              animate={{ y: lifted ? -3 : 0 }}
              transition={SPRING_PRESS}
            >
              <span data-star-face="" className="relative inline-flex">
                <Star style={{ width: size, height: size }} className="fill-muted text-muted-foreground/30" />
                {/* The fill blooms from the star's centre, and drains back to it. */}
                <motion.span
                  className="absolute inset-0 inline-flex"
                  initial={false}
                  animate={{ clipPath: filled ? "circle(75% at 50% 55%)" : "circle(0% at 50% 55%)" }}
                  transition={
                    reduce ? { duration: 0 } : { ...(previewing ? PREVIEW : filled ? FILL : DRAIN), delay }
                  }
                >
                  <Star
                    style={{ width: size, height: size }}
                    className={cn(
                      "fill-current transition-colors duration-150",
                      previewing && shown !== value ? "text-amber-300" : "text-amber-400",
                    )}
                  />
                </motion.span>
              </span>
            </motion.span>
          </motion.button>
        );
      })}
    </div>
  );
}

export default StarRating
