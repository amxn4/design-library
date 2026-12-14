"use client"

// Composer — fancy-ui (https://github.com/RamaHerbin/fancy-ui, react 0.8.0). MIT License, Copyright (c) 2025 RamaHerbin.
import { useEffect, useLayoutEffect, useRef, useSyncExternalStore, useCallback, useInsertionEffect, useMemo, useState, type RefCallback, type Ref, createContext, forwardRef, useContext, type ChangeEvent, type ComponentPropsWithoutRef, type KeyboardEvent, type MouseEvent, type ReactNode, useId, type MouseEvent as ReactMouseEvent, type FormEvent } from "react"
import { cn } from "@/lib/utils"

/**
 * `useLayoutEffect` in the browser, `useEffect` on the server. Everything whose
 * absence is visible in the first painted frame — position, focus, scroll lock, a
 * transition leg — runs through this.
 *
 * The branch is taken once at module scope, never in a render path, so it costs
 * nothing per render and cannot desynchronise a hydration.
 */
export const useIsomorphicLayoutEffect: typeof useLayoutEffect =
	typeof document !== "undefined" ? useLayoutEffect : useEffect;

const emptySubscribe = () => () => {};
const getSnapshot = () => true;
const getServerSnapshot = () => false;

/**
 * `false` on the server AND during the hydration render, `true` from the first
 * post-hydration render on. useSyncExternalStore, not useState+useEffect: no extra
 * commit, and tear-free under concurrent rendering.
 */
export function useIsHydrated(): boolean {
	return useSyncExternalStore(emptySubscribe, getSnapshot, getServerSnapshot);
}

/** Nothing a caller can produce is this symbol, so it is a safe "not created yet". */
const UNSET = Symbol("useConstant.unset");

/**
 * Lazily create a per-instance value exactly once. StrictMode-safe only because every
 * `create*` factory in this contract is allocation-only — no listeners, no timers.
 */
export function useConstant<T>(create: () => T): T {
	const ref = useRef<T | typeof UNSET>(UNSET);
	if (ref.current === UNSET) ref.current = create();
	return ref.current as T;
}

/**
 * A permanently identity-stable wrapper that always calls the most recent `fn`.
 * `undefined` yields a stable no-op returning `undefined`.
 *
 * The ref is written inside `useInsertionEffect`, NOT during render. Insertion effects
 * run before every layout effect, so a listener always sees the current callback, and
 * a concurrent render that React throws away can never publish a stale one. This is
 * the React counterpart of the getter-object call sites the Svelte sources use.
 *
 * Every `on*` option on every internals hook goes through this. It is also why
 * anchor-position's `newOpts.onPlacement !== options.onPlacement` reset branch is
 * unreachable from the hook path: the identity never changes.
 */
export function useEventCallback<A extends unknown[], R>(
	fn: ((...args: A) => R) | undefined
): (...args: A) => R | undefined {
	// Seeded with the first render's `fn` so a call made before the first
	// insertion effect — a mount-time layout effect — already reaches it.
	const ref = useRef<((...args: A) => R) | undefined>(fn);

	useInsertionEffect(() => {
		ref.current = fn;
	}, [fn]);

	return useCallback((...args: A) => ref.current?.(...args), []);
}

/**
 * A read-only ref mirroring `value`, written in `useInsertionEffect` for the same
 * reason as `useEventCallback`. The React counterpart of a Svelte getter for a
 * NON-callback value: a long-lived closure (a document listener, an observer
 * callback, a stack entry) reads `ref.current` and sees the latest render's value
 * without being rebuilt.
 */
export function useLiveRef<T>(value: T): { readonly current: T } {
	const ref = useRef<T>(value);

	useInsertionEffect(() => {
		ref.current = value;
	}, [value]);

	return ref;
}

/**
 * Sound design — shared types and constants.
 *
 * Themes are DATA (a map from semantic cue to a synthesis recipe) and the
 * engine is the interpreter. Components only ever name a cue; they never
 * know how it sounds, which is what lets a future sound theme follow a visual
 * skin without coupling audio code to it.
 *
 * This module has no runtime side effects and touches no browser global.
 */

/** Semantic UI cues. Every theme defines a recipe for each one. */
export const SOUND_CUES = [
	"hover",
	"press",
	"toggle-on",
	"toggle-off",
	"open",
	"close",
	"select",
	"success",
	"error",
	"tick",
	"copy",
] as const;
export type SoundCue = (typeof SOUND_CUES)[number];

export const SOUND_THEME_NAMES = ["fancy"] as const;
export type SoundThemeName = (typeof SOUND_THEME_NAMES)[number];

export interface SoundPlayOptions {
	/** Multiplier on the cue's own gain, clamped to [0, 1]. Default 1. */
	volume?: number;
	/** Semitone offset applied to every oscillator layer, clamped to [-24, 24]. Noise layers are unaffected. Default 0. */
	pitch?: number;
	/** Time-stretch divisor on every envelope, duration and delay, clamped to [0.25, 4]. 2 = twice as fast. Default 1. */
	playbackRate?: number;
}

export interface SoundPreferences {
	/** Master switch. Default false — sound is strictly opt-in. */
	enabled: boolean;
	/** 0..1, default 0.5. The engine multiplies it again by SOUND_LIMITS.MASTER_CEILING. */
	volume: number;
	theme: SoundThemeName;
}

export const DEFAULT_SOUND_PREFERENCES: Readonly<SoundPreferences> = Object.freeze({
	enabled: false,
	volume: 0.5,
	theme: "fancy",
});

/** What `localStorage["fancy-ui-sound"]` holds: `{ v: 1, ...SoundPreferences }`. */
export interface SoundPreferencesV1 extends SoundPreferences {
	v: 1;
}
export const SOUND_STORAGE_KEY = "fancy-ui-sound";

// ---------------------------------------------------------------------------
// Synthesis description
// ---------------------------------------------------------------------------

export type SoundWave = "sine" | "triangle" | "square" | "sawtooth";

/** All times in milliseconds (before `playbackRate`). `sustain` is a level 0..1. */
export interface SoundEnvelope {
	attack: number;
	decay: number;
	sustain: number;
	release: number;
	/**
	 * Shape of the decay and release segments. `"linear"` (default) ramps
	 * straight to the target; `"exponential"` falls off like a struck object,
	 * which is what makes short percussive taps sound natural. Attack is always linear.
	 */
	curve?: "linear" | "exponential";
}

export interface SoundFilter {
	type: "lowpass" | "highpass" | "bandpass" | "notch" | "peaking";
	/** Hz at the layer's start. */
	frequency: number;
	/** Hz at the layer's end; exponential glide over the layer's `duration` when set. */
	frequencyEnd?: number;
	q?: number;
}

interface SoundLayerBase {
	/** Peak linear gain 0..1 (engine clamps to SOUND_LIMITS.LAYER_PEAK_CEILING). */
	gain: number;
	envelope: SoundEnvelope;
	filter?: SoundFilter;
	/** Ms after the cue's start before this layer begins. Default 0. */
	delay?: number;
	/** Total ms from this layer's start to the end of its release. Release begins at `duration - envelope.release`. */
	duration: number;
}

export interface SoundOscillatorLayer extends SoundLayerBase {
	kind: "oscillator";
	wave: SoundWave;
	/** Hz at start. */
	frequency: number;
	/** Hz at end; exponential glide over `glide` (default `duration`) when set. */
	frequencyEnd?: number;
	/** Ms to reach `frequencyEnd`, > 0 and <= `duration`. Default `duration`. */
	glide?: number;
	/** Cents. Default 0. */
	detune?: number;
}

export interface SoundNoiseLayer extends SoundLayerBase {
	kind: "noise";
}

export type SoundLayer = SoundOscillatorLayer | SoundNoiseLayer;

export interface CueRecipe {
	layers: SoundLayer[];
	/** Trim applied to every layer, 0..1. Default 1. */
	gain?: number;
}

export interface SoundThemeDefinition {
	name: SoundThemeName;
	cues: Record<SoundCue, CueRecipe>;
}

// ---------------------------------------------------------------------------
// Engine
// ---------------------------------------------------------------------------

/**
 * idle         — no AudioContext yet (nothing attempted, or attempted outside a user gesture)
 * ready        — context running
 * suspended    — context exists but is suspended/interrupted; resume pending or awaiting next gesture
 * unsupported  — no AudioContext constructor, or construction threw (also SSR)
 * blocked      — resume() rejected, or the context is closed
 */
export type SoundEngineState = "idle" | "ready" | "suspended" | "unsupported" | "blocked";

/** Default same-cue minimum interval, ms. Engine-enforced, independent of the action's own guards. */
export const SOUND_MIN_INTERVAL_MS: Readonly<Record<SoundCue, number>> = Object.freeze({
	hover: 30,
	tick: 15,
	select: 40,
	press: 15,
	"toggle-on": 15,
	"toggle-off": 15,
	open: 15,
	close: 15,
	success: 15,
	error: 15,
	copy: 15,
});

/** Hard safety limits. Not configurable. */
export const SOUND_LIMITS = Object.freeze({
	/** Master gain = prefs.volume * MASTER_CEILING. */
	MASTER_CEILING: 0.8,
	/** Per-layer peak gain clamp. */
	LAYER_PEAK_CEILING: 0.9,
	/** Concurrent voices; extra `play()` calls are dropped, never steal. */
	MAX_VOICES: 8,
	/** Minimum attack / release enforced for click-free edges. */
	MIN_ATTACK_MS: 2,
	MIN_RELEASE_MS: 8,
	/** Longest any single layer may run (guards a malformed theme). */
	MAX_LAYER_MS: 400,
});

export interface SoundStatus {
	/** `true` once an AudioContext constructor was found in this environment. `false` on the server and until first probe. */
	supported: boolean;
	enabled: boolean;
	volume: number;
	theme: SoundThemeName;
	engine: SoundEngineState;
	/** Outcome of the most recent storage read/write. */
	storage: "untouched" | "ok" | "unavailable" | "error";
	lastCue: SoundCue | null;
	/** `performance.now()` of the last cue actually scheduled, or null. */
	lastPlayedAt: number | null;
	/** Last swallowed Web Audio / storage error message, for the Sound Lab status line. */
	lastError: string | null;
}

/**
 * Sound themes — pure data plus a validator.
 *
 * `FANCY_SOUND_THEME` is the FancyUI palette: short tactile taps (one
 * oscillator, a fast downward pitch sweep under an exponential decay) and a
 * quiet sine bell kept for success. No noise, no held notes. Ascending pairs
 * and sweeps read as positive/open, descending ones as negative/close.
 */


function env(attack: number, decay: number, sustain: number, release: number): SoundEnvelope {
	return { attack, decay, sustain, release };
}

function exp(attack: number, decay: number, sustain: number, release: number): SoundEnvelope {
	return { attack, decay, sustain, release, curve: "exponential" };
}

function deepFreeze<T>(value: T): T {
	if (value && typeof value === "object" && !Object.isFrozen(value)) {
		for (const key of Object.keys(value as Record<string, unknown>)) {
			deepFreeze((value as Record<string, unknown>)[key]);
		}
		Object.freeze(value);
	}
	return value;
}

/**
 * A tap: one oscillator whose pitch falls a couple of octaves over the whole
 * decay while its level falls off exponentially. That fast, the ear hears no
 * note, only a soft knock. Every gesture cue below is built from taps.
 */
function tap(
	frequency: number,
	frequencyEnd: number,
	gain: number,
	decay: number,
	extra: Partial<SoundOscillatorLayer> = {}
): SoundOscillatorLayer {
	return {
		kind: "oscillator",
		wave: "triangle",
		frequency,
		frequencyEnd,
		glide: 2 + decay,
		gain,
		envelope: exp(2, decay, 0, 8),
		duration: 2 + decay + 8,
		...extra,
	};
}

/** A quiet sine bell that rings out, reserved for outcomes (success). */
function bell(frequency: number, gain: number, decay: number, delay = 0): SoundOscillatorLayer {
	return {
		kind: "oscillator",
		wave: "sine",
		frequency,
		gain,
		envelope: exp(2, decay, 0, 10),
		duration: 2 + decay + 10,
		delay,
	};
}

const FANCY_CUES: Record<SoundCue, CueRecipe> = {
	// Bright and tiny: present under the pointer, gone before it registers as a sound.
	hover: {
		layers: [tap(1680, 420, 0.5, 10, { wave: "sine" })],
	},
	// The reference cue every other one is tuned against.
	press: {
		layers: [tap(850, 160, 0.8, 18)],
	},
	"toggle-on": {
		layers: [tap(700, 150, 0.6, 16), tap(1100, 240, 0.6, 16, { delay: 45 })],
	},
	"toggle-off": {
		layers: [tap(1100, 240, 0.55, 16), tap(700, 150, 0.55, 16, { delay: 45 })],
	},
	// Rising and falling sine sweeps: direction tells open from close.
	open: {
		layers: [
			tap(420, 1260, 0.45, 34, { wave: "sine", glide: 24 }),
			tap(850, 160, 0.35, 14, { delay: 4 }),
		],
	},
	close: {
		layers: [
			tap(1260, 380, 0.4, 34, { wave: "sine", glide: 24 }),
			tap(700, 140, 0.35, 14, { delay: 26 }),
		],
	},
	select: {
		layers: [tap(1150, 230, 0.7, 14)],
	},
	success: {
		layers: [tap(850, 160, 0.6, 18), bell(1046.5, 0.22, 110, 30), bell(1568, 0.18, 140, 90)],
	},
	error: {
		layers: [
			tap(320, 120, 0.3, 40, { filter: { type: "lowpass", frequency: 1600 } }),
			tap(240, 95, 0.3, 50, { delay: 95, filter: { type: "lowpass", frequency: 1600 } }),
		],
	},
	tick: {
		layers: [tap(2700, 675, 0.3, 8, { wave: "sine" })],
	},
	copy: {
		layers: [tap(1300, 260, 0.6, 14), tap(1800, 360, 0.55, 14, { delay: 40 })],
	},
};

export const FANCY_SOUND_THEME: SoundThemeDefinition = deepFreeze({
	name: "fancy",
	cues: FANCY_CUES,
});

export const SOUND_THEMES: Readonly<Record<SoundThemeName, SoundThemeDefinition>> = Object.freeze({
	fancy: FANCY_SOUND_THEME,
});

/** Falls back to the fancy theme for unknown names (runtime safety for stored prefs). */
export function getSoundTheme(name: SoundThemeName): SoundThemeDefinition {
	return SOUND_THEMES[name] ?? FANCY_SOUND_THEME;
}

const VALID_WAVES = new Set(["sine", "triangle", "square", "sawtooth"]);
const VALID_FILTERS = new Set(["lowpass", "highpass", "bandpass", "notch", "peaking"]);

/**
 * Returns human-readable problems; [] when valid. Checks: every cue present, ≥1
 * layer, all numbers finite/non-negative, gains ≤ 1, sustain 0..1,
 * duration ≥ attack+decay+release, layer ≤ SOUND_LIMITS.MAX_LAYER_MS, whole-cue
 * span (max(delay+duration)) ≤ 120ms except success/error ≤ 300ms.
 */
export function validateSoundTheme(theme: SoundThemeDefinition): string[] {
	const problems: string[] = [];

	for (const cue of SOUND_CUES) {
		const recipe = theme.cues[cue];
		if (!recipe || !recipe.layers || recipe.layers.length === 0) {
			problems.push(`${cue}: missing recipe or no layers`);
			continue;
		}

		if (recipe.gain != null) {
			if (!Number.isFinite(recipe.gain) || recipe.gain < 0) {
				problems.push(`${cue}: recipe gain must be a finite number >= 0`);
			} else if (recipe.gain > 1) {
				problems.push(`${cue}: recipe gain must be <= 1`);
			}
		}

		let maxSpan = 0;

		recipe.layers.forEach((layer, index) => {
			const label = `${cue}[${index}]`;
			const delay = layer.delay ?? 0;

			const numericFields: Array<[string, number]> = [
				["gain", layer.gain],
				["duration", layer.duration],
				["delay", delay],
				["envelope.attack", layer.envelope.attack],
				["envelope.decay", layer.envelope.decay],
				["envelope.sustain", layer.envelope.sustain],
				["envelope.release", layer.envelope.release],
			];
			for (const [field, value] of numericFields) {
				if (!Number.isFinite(value) || value < 0) {
					problems.push(`${label}: ${field} must be a finite number >= 0`);
				}
			}

			if (Number.isFinite(layer.gain) && layer.gain > 1) {
				problems.push(`${label}: gain must be <= 1`);
			}
			if (
				Number.isFinite(layer.envelope.sustain) &&
				(layer.envelope.sustain < 0 || layer.envelope.sustain > 1)
			) {
				problems.push(`${label}: envelope.sustain must be between 0 and 1`);
			}

			if (
				layer.envelope.curve != null &&
				layer.envelope.curve !== "linear" &&
				layer.envelope.curve !== "exponential"
			) {
				problems.push(`${label}: invalid envelope.curve "${layer.envelope.curve}"`);
			}

			const requiredSpan = layer.envelope.attack + layer.envelope.decay + layer.envelope.release;
			if (Number.isFinite(layer.duration) && layer.duration < requiredSpan) {
				problems.push(`${label}: duration must be >= attack + decay + release`);
			}
			if (Number.isFinite(layer.duration) && layer.duration > SOUND_LIMITS.MAX_LAYER_MS) {
				problems.push(`${label}: duration must be <= ${SOUND_LIMITS.MAX_LAYER_MS}ms`);
			}

			if (layer.kind === "oscillator") {
				if (!VALID_WAVES.has(layer.wave)) {
					problems.push(`${label}: invalid wave "${layer.wave}"`);
				}
				if (!Number.isFinite(layer.frequency) || layer.frequency <= 0) {
					problems.push(`${label}: frequency must be a finite number > 0`);
				}
				if (
					layer.frequencyEnd != null &&
					(!Number.isFinite(layer.frequencyEnd) || layer.frequencyEnd <= 0)
				) {
					problems.push(`${label}: frequencyEnd must be a finite number > 0`);
				}
				if (
					layer.glide != null &&
					(!Number.isFinite(layer.glide) ||
						layer.glide <= 0 ||
						(Number.isFinite(layer.duration) && layer.glide > layer.duration))
				) {
					problems.push(`${label}: glide must be a finite number > 0 and <= duration`);
				}
				if (layer.detune != null && !Number.isFinite(layer.detune)) {
					problems.push(`${label}: detune must be a finite number`);
				}
			}

			if (layer.filter) {
				if (!VALID_FILTERS.has(layer.filter.type)) {
					problems.push(`${label}: invalid filter type "${layer.filter.type}"`);
				}
				if (!Number.isFinite(layer.filter.frequency) || layer.filter.frequency <= 0) {
					problems.push(`${label}: filter frequency must be a finite number > 0`);
				}
				if (
					layer.filter.frequencyEnd != null &&
					(!Number.isFinite(layer.filter.frequencyEnd) || layer.filter.frequencyEnd <= 0)
				) {
					problems.push(`${label}: filter frequencyEnd must be a finite number > 0`);
				}
				if (layer.filter.q != null && !Number.isFinite(layer.filter.q)) {
					problems.push(`${label}: filter q must be a finite number`);
				}
			}

			if (Number.isFinite(delay) && Number.isFinite(layer.duration)) {
				maxSpan = Math.max(maxSpan, delay + layer.duration);
			}
		});

		const spanLimit = cue === "success" || cue === "error" ? 300 : 120;
		if (maxSpan > spanLimit) {
			problems.push(`${cue}: total span ${maxSpan}ms exceeds ${spanLimit}ms limit`);
		}
	}

	return problems;
}

/**
 * Sound engine — a lazy, rune-free Web Audio interpreter for cue recipes.
 *
 * Owned by Agent 03. Exported names and signatures are the contract
 * (see workflow/contracts.md §3) and must not change.
 *
 * Invariants every implementation must keep:
 * - `createSoundEngine()` allocates nothing. Only `play()` / `unlock()` may
 *   touch Web Audio, and only through `ensureContext()`.
 * - Never throws. Every failure is swallowed into `state` / `lastError`.
 * - No module-evaluation access to window/navigator/AudioContext.
 */


export interface SoundEngineOptions {
	/**
	 * Returns the context to use, or null when none can/should be created.
	 * Default: lazily `new (window.AudioContext ?? window.webkitAudioContext)()`, memoised.
	 * Tests inject a FakeAudioContext here.
	 */
	getContext?: () => AudioContext | null;
	/** Monotonic clock in ms for rate limiting. Default `performance.now`, falling back to `Date.now`. */
	now?: () => number;
	/**
	 * Whether a context may be created right now. Default:
	 * `typeof navigator === "undefined" ? false : (navigator.userActivation?.isActive ?? true)`.
	 * Keeps context creation inside a user gesture; when it returns false and no
	 * context exists yet, `play()` returns false and state stays "idle".
	 */
	canCreateContext?: () => boolean;
	/** Initial theme. Default `FANCY_SOUND_THEME`. */
	theme?: SoundThemeDefinition;
	/** Overrides for `SOUND_MIN_INTERVAL_MS`. */
	minIntervals?: Partial<Record<SoundCue, number>>;
	/** Initial master volume 0..1. Default 0.5. */
	masterVolume?: number;
	/** Mirrors every state transition (the controller lifts this into `$state`). */
	onStateChange?: (state: SoundEngineState, error: string | null) => void;
}

export interface SoundEngine {
	readonly state: SoundEngineState;
	readonly lastError: string | null;
	/** Voices currently sounding (for leak tests and the status line). */
	readonly voiceCount: number;
	/**
	 * `true` once an AudioContext constructor was found in this environment
	 * (probed without constructing). `false` on the server.
	 */
	readonly supported: boolean;
	/**
	 * Schedules `cue` now. Returns true only if a voice was actually scheduled.
	 * Returns false (never throws) when: unsupported, no context and creation not
	 * allowed, context not running (resume is kicked off, cue dropped), rate-limited,
	 * MAX_VOICES reached, unknown cue.
	 */
	play(cue: SoundCue, options?: SoundPlayOptions): boolean;
	/**
	 * Creates the context if allowed and resumes it if suspended. Resolves true
	 * when the context is running afterwards. Never rejects. Call from a gesture.
	 */
	unlock(): Promise<boolean>;
	/** 0..1; engine multiplies by SOUND_LIMITS.MASTER_CEILING. Ramped over ~20ms. */
	setMasterVolume(volume: number): void;
	setTheme(theme: SoundThemeDefinition): void;
	/** Fades live voices out, stops/disconnects all nodes, closes an owned context, state → "idle". Idempotent. */
	dispose(): void;
}

interface VoiceHandle {
	nodes: AudioNode[];
	source: OscillatorNode | AudioBufferSourceNode;
}

/** Where exponential envelope segments bottom out before the final step to 0. */
const EXP_FLOOR = 1e-4;

function engineClamp(value: number, min: number, max: number): number {
	return Math.min(max, Math.max(min, value));
}

function errorMessage(err: unknown): string {
	return err instanceof Error ? err.message : String(err);
}

function defaultGetContext(): AudioContext | null {
	if (typeof window === "undefined") return null;
	const w = window as unknown as {
		AudioContext?: typeof AudioContext;
		webkitAudioContext?: typeof AudioContext;
	};
	const Ctor = w.AudioContext ?? w.webkitAudioContext;
	return Ctor ? new Ctor() : null;
}

function defaultCanCreateContext(): boolean {
	if (typeof navigator === "undefined") return false;
	const nav = navigator as Navigator & { userActivation?: { isActive: boolean } };
	return nav.userActivation?.isActive ?? true;
}

function defaultNow(): number {
	return typeof performance !== "undefined" ? performance.now() : Date.now();
}

function probeSupported(): boolean {
	if (typeof window === "undefined") return false;
	const w = window as unknown as { AudioContext?: unknown; webkitAudioContext?: unknown };
	return typeof w.AudioContext !== "undefined" || typeof w.webkitAudioContext !== "undefined";
}

/** Seeded xorshift32 noise, mapped to [-1, 1]. Deterministic for a given length. */
function fillNoise(data: Float32Array): void {
	let s = 0x9e3779b9;
	for (let i = 0; i < data.length; i++) {
		s ^= s << 13;
		s >>>= 0;
		s ^= s >>> 17;
		s >>>= 0;
		s ^= s << 5;
		s >>>= 0;
		data[i] = (s / 0xffffffff) * 2 - 1;
	}
}

export function createSoundEngine(options: SoundEngineOptions = {}): SoundEngine {
	const getContextFn = options.getContext ?? defaultGetContext;
	const canCreateContextFn = options.canCreateContext ?? defaultCanCreateContext;
	const nowFn = options.now ?? defaultNow;
	const minIntervals = options.minIntervals ?? {};
	let theme = options.theme ?? FANCY_SOUND_THEME;
	let masterVolume = engineClamp(
		Number.isFinite(options.masterVolume) ? (options.masterVolume as number) : 0.5,
		0,
		1
	);
	const onStateChangeCb = options.onStateChange;

	let ctx: AudioContext | null = null;
	let master: GainNode | null = null;
	let limiter: DynamicsCompressorNode | null = null;
	let statechangeListener: (() => void) | null = null;
	let noiseBuffer: AudioBuffer | null = null;
	let resumePromise: Promise<void> | null = null;
	// Bumped by dispose(). Async continuations captured before a teardown compare
	// against it and stay silent when they belong to a previous life.
	let disposeGeneration = 0;
	let state: SoundEngineState = "idle";
	let lastError: string | null = null;
	let voiceCount = 0;
	const activeVoices = new Set<VoiceHandle>();
	const lastAt: Partial<Record<SoundCue, number>> = {};

	function setState(next: SoundEngineState, error: string | null): void {
		if (next === state) {
			if (error) lastError = error;
			return;
		}
		state = next;
		lastError = error;
		onStateChangeCb?.(next, error);
	}

	function syncFromContextState(rawState: string): void {
		if (rawState === "running") setState("ready", null);
		else if (rawState === "suspended" || rawState === "interrupted") setState("suspended", null);
		else if (rawState === "closed") setState("blocked", null);
	}

	function attachContext(context: AudioContext): void {
		ctx = context;
		const listener = () => syncFromContextState(context.state);
		context.addEventListener("statechange", listener);
		statechangeListener = listener;

		master = context.createGain();
		master.gain.value = masterVolume * SOUND_LIMITS.MASTER_CEILING;

		if (typeof context.createDynamicsCompressor === "function") {
			try {
				const comp = context.createDynamicsCompressor();
				// A safety limiter, not a colour: it only engages near full scale.
				// Set lower, its ~3 ms attack shaved the first transient of every
				// short tap (the part that makes a tap sound crisp) by up to 8 dB.
				comp.threshold.value = -3;
				comp.knee.value = 0;
				comp.ratio.value = 20;
				comp.attack.value = 0.001;
				comp.release.value = 0.1;
				master.connect(comp);
				comp.connect(context.destination);
				limiter = comp;
			} catch {
				limiter = null;
				master.connect(context.destination);
			}
		} else {
			master.connect(context.destination);
		}

		syncFromContextState(context.state);
	}

	function ensureContext(): AudioContext | null {
		if (ctx) return ctx;
		if (!canCreateContextFn()) return null;
		let created: AudioContext | null;
		try {
			created = getContextFn();
			if (!created) {
				setState("unsupported", null);
				return null;
			}
			// A context whose createGain()/addEventListener throws degrades to
			// "unsupported" here instead of throwing out through a click handler.
			attachContext(created);
		} catch (err) {
			setState("unsupported", errorMessage(err));
			return null;
		}
		return created;
	}

	function kickResume(context: AudioContext): Promise<void> {
		if (resumePromise) return resumePromise;
		// dispose() can land while resume() is still pending. The continuations
		// below then hold a context this engine no longer owns, so they may only
		// touch state while that context is still the current one — otherwise a
		// disposed engine would report itself ready/blocked again and call its
		// state callback from an obsolete context.
		const generation = disposeGeneration;
		const isCurrent = () => generation === disposeGeneration && ctx === context;
		resumePromise = context
			.resume()
			.then(() => {
				if (isCurrent()) syncFromContextState(context.state);
			})
			.catch((err: unknown) => {
				if (isCurrent()) setState("blocked", errorMessage(err));
			})
			.finally(() => {
				// A dispose() already cleared this slot (and a later kickResume may
				// own it now); only the current generation may null it out.
				if (generation === disposeGeneration) resumePromise = null;
			});
		return resumePromise;
	}

	// 250 ms is longer than any noise layer a valid theme may contain
	// (SOUND_LIMITS.MAX_LAYER_MS is 400 but every transient is < 100 ms), and
	// sources loop — a full second would cost ~190 KiB and ~0.8 ms of fill on
	// the user's very first cue for nothing.
	const NOISE_BUFFER_SECONDS = 0.25;
	function getNoiseBuffer(context: AudioContext): AudioBuffer {
		if (noiseBuffer) return noiseBuffer;
		const length = Math.max(1, Math.round(context.sampleRate * NOISE_BUFFER_SECONDS));
		const buffer = context.createBuffer(1, length, context.sampleRate);
		fillNoise(buffer.getChannelData(0));
		noiseBuffer = buffer;
		return buffer;
	}
	// Each noise voice starts at a different offset into the shared buffer so
	// consecutive transients are not bit-identical; the rotation is
	// deterministic (no Math.random) so tests stay reproducible.
	let noiseOffsetStep = 0;
	function nextNoiseOffset(buffer: AudioBuffer): number {
		noiseOffsetStep = (noiseOffsetStep + 1) % 8;
		return (buffer.duration * noiseOffsetStep) / 8;
	}

	function renderLayer(
		context: AudioContext,
		masterNode: AudioNode,
		layer: SoundLayer,
		recipeGain: number,
		opts: { volume: number; pitch: number; rate: number }
	): VoiceHandle {
		const { volume, pitch, rate } = opts;
		const delayMs = layer.delay ?? 0;
		const t0 = context.currentTime + delayMs / 1000 / rate;
		// MAX_LAYER_MS is documented as a non-configurable hard guard, but only
		// validateSoundTheme() enforces it — a theme passed straight to setTheme()
		// is never validated. Clamp here too so a huge finite duration cannot keep
		// a source/voice slot alive for minutes.
		const durationMs = Math.min(layer.duration, SOUND_LIMITS.MAX_LAYER_MS);
		const durationSec = durationMs / 1000 / rate;
		const pitchMul = 2 ** (pitch / 12);

		let source: OscillatorNode | AudioBufferSourceNode;
		let noiseStartOffset = 0;
		if (layer.kind === "oscillator") {
			const osc = context.createOscillator();
			osc.type = layer.wave;
			const freqStart = layer.frequency * pitchMul;
			osc.frequency.value = freqStart;
			if (layer.detune) osc.detune.value = layer.detune;
			if (layer.frequencyEnd != null) {
				const freqEnd = layer.frequencyEnd * pitchMul;
				// A glide shorter than the layer lets a fast pitch drop ring out on
				// its landing note; unset or out-of-range falls back to the whole layer.
				const glideMs =
					layer.glide != null && Number.isFinite(layer.glide) && layer.glide > 0
						? Math.min(layer.glide, durationMs)
						: durationMs;
				osc.frequency.setValueAtTime(freqStart, t0);
				osc.frequency.exponentialRampToValueAtTime(
					Math.max(1, freqEnd),
					t0 + glideMs / 1000 / rate
				);
			}
			source = osc;
		} else {
			const buf = context.createBufferSource();
			buf.buffer = getNoiseBuffer(context);
			buf.loop = true;
			source = buf;
			noiseStartOffset = nextNoiseOffset(buf.buffer);
		}

		const nodes: AudioNode[] = [source];
		let node: AudioNode = source;

		if (layer.filter) {
			const filterNode = context.createBiquadFilter();
			filterNode.type = layer.filter.type;
			filterNode.frequency.value = layer.filter.frequency;
			if (layer.filter.q != null) filterNode.Q.value = layer.filter.q;
			if (layer.filter.frequencyEnd != null) {
				filterNode.frequency.setValueAtTime(layer.filter.frequency, t0);
				filterNode.frequency.exponentialRampToValueAtTime(
					Math.max(1, layer.filter.frequencyEnd),
					t0 + durationSec
				);
			}
			node.connect(filterNode);
			node = filterNode;
			nodes.push(filterNode);
		}

		const gainNode = context.createGain();
		node.connect(gainNode);
		gainNode.connect(masterNode);
		nodes.push(gainNode);

		const a = Math.max(layer.envelope.attack, SOUND_LIMITS.MIN_ATTACK_MS) / 1000 / rate;
		const d = layer.envelope.decay / 1000 / rate;
		const r = Math.max(layer.envelope.release, SOUND_LIMITS.MIN_RELEASE_MS) / 1000 / rate;
		const sustain = layer.envelope.sustain;
		const peak = Math.min(layer.gain * recipeGain * volume, SOUND_LIMITS.LAYER_PEAK_CEILING);
		const tDecayEnd = t0 + a + d;
		// Float drift can put `t0 + duration - r` a hair BEFORE `t0 + a + d` even
		// when the recipe makes them equal; a hold scheduled before the decay
		// ramp's end turns that whole ramp into a flat hold at the peak.
		const tRel = Math.max(t0 + durationSec - r, tDecayEnd);

		gainNode.gain.setValueAtTime(0, t0);
		gainNode.gain.linearRampToValueAtTime(peak, t0 + a);
		if (layer.envelope.curve === "exponential" && peak > EXP_FLOOR) {
			// Exponential ramps cannot reach 0, so they fall to a floor ~-80 dB
			// below full scale and the final step to 0 lands on silence.
			const held = Math.max(peak * sustain, EXP_FLOOR);
			if (d > 0) gainNode.gain.exponentialRampToValueAtTime(held, tDecayEnd);
			gainNode.gain.setValueAtTime(held, tRel);
			gainNode.gain.exponentialRampToValueAtTime(EXP_FLOOR, tRel + r);
			gainNode.gain.setValueAtTime(0, tRel + r);
		} else {
			gainNode.gain.linearRampToValueAtTime(peak * sustain, tDecayEnd);
			gainNode.gain.setValueAtTime(peak * sustain, tRel);
			gainNode.gain.linearRampToValueAtTime(0, tRel + r);
		}

		if (layer.kind === "noise") (source as AudioBufferSourceNode).start(t0, noiseStartOffset);
		else source.start(t0);
		source.stop(t0 + durationSec + 0.01);

		return { nodes, source };
	}

	return {
		get state(): SoundEngineState {
			return state;
		},
		get lastError(): string | null {
			return lastError;
		},
		get voiceCount(): number {
			return voiceCount;
		},
		get supported(): boolean {
			return probeSupported();
		},

		play(cue: SoundCue, options: SoundPlayOptions = {}): boolean {
			if (state === "unsupported") return false;

			const recipe = theme.cues[cue];
			if (!recipe) return false;

			const interval = minIntervals[cue] ?? SOUND_MIN_INTERVAL_MS[cue] ?? 15;
			const last = lastAt[cue] ?? Number.NEGATIVE_INFINITY;
			if (nowFn() - last < interval) return false;

			const context = ensureContext();
			if (!context) return false;

			if (context.state !== "running") {
				void kickResume(context);
				return false;
			}

			// Voices are counted per layer, so admit a cue only if ALL its layers fit.
			if (voiceCount + recipe.layers.length > SOUND_LIMITS.MAX_VOICES) return false;

			const volume = engineClamp(Number.isFinite(options.volume) ? (options.volume as number) : 1, 0, 1);
			const pitch = engineClamp(Number.isFinite(options.pitch) ? (options.pitch as number) : 0, -24, 24);
			const rate = engineClamp(
				Number.isFinite(options.playbackRate) ? (options.playbackRate as number) : 1,
				0.25,
				4
			);
			const recipeGain = recipe.gain ?? 1;

			const createdVoices: VoiceHandle[] = [];
			try {
				if (!master) throw new Error("master gain missing");
				for (const layer of recipe.layers) {
					createdVoices.push(
						renderLayer(context, master, layer, recipeGain, { volume, pitch, rate })
					);
				}
			} catch (err) {
				for (const voice of createdVoices) {
					for (const n of voice.nodes) {
						try {
							n.disconnect();
						} catch {
							// already disconnected
						}
					}
				}
				lastError = errorMessage(err);
				return false;
			}

			voiceCount += createdVoices.length;
			for (const voice of createdVoices) {
				activeVoices.add(voice);
				voice.source.onended = () => {
					activeVoices.delete(voice);
					for (const n of voice.nodes) {
						try {
							n.disconnect();
						} catch {
							// already disconnected
						}
					}
					voiceCount = Math.max(0, voiceCount - 1);
				};
			}

			lastAt[cue] = nowFn();
			return true;
		},

		async unlock(): Promise<boolean> {
			try {
				const context = ensureContext();
				if (!context) return false;
				if (context.state !== "running") {
					await kickResume(context);
				}
				return context.state === "running";
			} catch {
				return false;
			}
		},

		setMasterVolume(volume: number): void {
			const v = engineClamp(Number.isFinite(volume) ? volume : 0, 0, 1);
			masterVolume = v;
			if (master && ctx) {
				const now = ctx.currentTime;
				const target = v * SOUND_LIMITS.MASTER_CEILING;
				master.gain.cancelScheduledValues(now);
				master.gain.linearRampToValueAtTime(target, now + 0.02);
			}
		},

		setTheme(next: SoundThemeDefinition): void {
			theme = next;
		},

		dispose(): void {
			// Invalidates every async continuation captured before this point.
			disposeGeneration += 1;
			// A hard stop by design: dispose() tears the graph down synchronously
			// (the context is closed right after), so a fade scheduled here could
			// never render. Voices are ≤ 300 ms and dispose() is not a user path.
			for (const voice of [...activeVoices]) {
				try {
					const now = ctx ? ctx.currentTime : 0;
					const gainNode = voice.nodes[voice.nodes.length - 1] as GainNode;
					gainNode.gain.cancelScheduledValues(now);
					gainNode.gain.setValueAtTime(0, now);
					voice.source.stop(now);
				} catch {
					// best-effort; ignore
				}
				for (const n of voice.nodes) {
					try {
						n.disconnect();
					} catch {
						// already disconnected
					}
				}
			}
			activeVoices.clear();
			voiceCount = 0;

			if (master) {
				try {
					master.disconnect();
				} catch {
					// already disconnected
				}
				master = null;
			}
			if (limiter) {
				try {
					limiter.disconnect();
				} catch {
					// already disconnected
				}
				limiter = null;
			}
			if (ctx) {
				if (statechangeListener) {
					try {
						ctx.removeEventListener("statechange", statechangeListener);
					} catch {
						// ignore
					}
				}
				try {
					void ctx.close();
				} catch {
					// ignore
				}
				ctx = null;
			}
			statechangeListener = null;
			noiseBuffer = null;
			resumePromise = null;
			for (const key of Object.keys(lastAt)) delete lastAt[key as SoundCue];

			setState("idle", null);
		},
	};
}

/**
 * Sound controller — the module-level singleton that owns the user's sound
 * preference, persists it, and drives the engine. It is a singleton because
 * `sound.play()` must be callable from anywhere, including code that never
 * runs inside a React tree.
 *
 * Invariants:
 * - ZERO browser-global access at module evaluation. Preferences hydrate
 *   lazily on the first IMPERATIVE entry point — any controller getter or
 *   method, or `hydrateSound()` called from an effect — never on import and
 *   never from a render path.
 * - `play()` is a no-op unless in the browser AND enabled AND the engine can
 *   schedule. It never throws.
 * - `enable()` never plays a cue itself; the confirmation cue lives in
 *   SoundToggle (inside the user's click).
 * - A cue that arrives while the AudioContext is still idle or suspended is
 *   not lost: exactly ONE pending cue is kept, the context is unlocked inside
 *   the same gesture, and that cue is replayed once the context runs. Bursts
 *   are never queued.
 * - `sound` is a plain object literal so tests can `vi.spyOn(sound, "play")`.
 *
 * React binding: a module-scope store read through `useSyncExternalStore`
 * (`subscribeSound` / `getSoundSnapshot` / `getSoundServerSnapshot`), with no
 * provider and no context. The `sound` prop is an ordinary boolean on seven
 * components and must work with zero setup; the state is genuinely global (one
 * storage key, one cross-tab listener, one AudioContext); and a store
 * re-renders only the components that actually subscribed, where a provider
 * would re-render its whole subtree on every volume change.
 */


export interface SoundController {
	// --- current preferences (each read hydrates on first access) ---
	readonly enabled: boolean;
	readonly volume: number;
	readonly theme: SoundThemeName;
	/** Plain snapshot object (new object per read), safe to spread/JSON. */
	readonly preferences: SoundPreferences;
	/** Stable view over the live status; `getSoundStatus()` returns the same data as a fresh object. */
	readonly status: SoundStatus;

	// --- playback ---
	/** No-op (returns void, never throws) unless in browser AND enabled AND engine can schedule. */
	play(cue: SoundCue, options?: SoundPlayOptions): void;
	/** Creates/resumes the AudioContext inside the current gesture. Resolves engine-running. */
	unlock(): Promise<boolean>;

	// --- preferences (each persists, notifies subscribers, mirrors into the engine) ---
	/** Also calls unlock() fire-and-forget — the enabling click IS the gesture. Plays nothing. */
	enable(): void;
	disable(): void;
	/** Returns the new `enabled`. */
	toggle(): boolean;
	setEnabled(enabled: boolean): void;
	/** Clamped [0,1]; NaN ignored. */
	setVolume(volume: number): void;
	/** Unknown names ignored. */
	setTheme(theme: SoundThemeName): void;

	/** Store contract, unchanged: calls `run` immediately, then on every preference change. */
	subscribe(run: (prefs: SoundPreferences) => void): () => void;
}

/** What a `useSyncExternalStore` reader sees. Identity-cached — see `getSoundSnapshot`. */
export interface SoundSnapshot {
	readonly enabled: boolean;
	readonly volume: number;
	readonly theme: SoundThemeName;
	readonly status: SoundStatus;
}

function createInitialStatus(): SoundStatus {
	return {
		supported: false,
		enabled: false,
		volume: DEFAULT_SOUND_PREFERENCES.volume,
		theme: DEFAULT_SOUND_PREFERENCES.theme,
		engine: "idle",
		storage: "untouched",
		lastCue: null,
		lastPlayedAt: null,
		lastError: null,
	};
}

const prefs: SoundPreferences = { ...DEFAULT_SOUND_PREFERENCES };
const status: SoundStatus = createInitialStatus();
let hydrated = false;
let storageListenerAttached = false;
let engine: SoundEngine | null = null;
let pending: { cue: SoundCue; options?: SoundPlayOptions } | null = null;
let unlocking = false;
const subscribers = new Set<(prefs: SoundPreferences) => void>();
const reactListeners = new Set<() => void>();
/** Bumped by every mutation path; the snapshot cache is keyed on it. */
let version = 0;

/** Pure parser for the stored JSON. Never throws. Exported for tests. */
export function parseStoredPreferences(raw: string | null): SoundPreferences {
	if (raw == null) return { ...DEFAULT_SOUND_PREFERENCES };
	try {
		const data = JSON.parse(raw) as Partial<Record<string, unknown>> | null;
		if (!data || typeof data !== "object" || data.v !== 1) return { ...DEFAULT_SOUND_PREFERENCES };
		const volume =
			typeof data.volume === "number" && Number.isFinite(data.volume)
				? Math.min(1, Math.max(0, data.volume))
				: DEFAULT_SOUND_PREFERENCES.volume;
		const theme = (SOUND_THEME_NAMES as readonly string[]).includes(data.theme as string)
			? (data.theme as SoundThemeName)
			: DEFAULT_SOUND_PREFERENCES.theme;
		return { enabled: data.enabled === true, volume, theme };
	} catch {
		return { ...DEFAULT_SOUND_PREFERENCES };
	}
}

/**
 * Writes preferences field by field, never `prefs = …`. The Svelte reason (a
 * replacement `$state` proxy created inside a reader's own derived would be
 * untracked for that reader) is gone with the runes, but `ensureEngine`'s
 * options and `statusView` both read through this one object, so the rule is
 * kept: one object, mutated in place, and the two files stay diffable.
 */
function assignPrefs(next: SoundPreferences): void {
	prefs.enabled = next.enabled;
	prefs.volume = next.volume;
	prefs.theme = next.theme;
}

function snapshot(): SoundPreferences {
	return { enabled: prefs.enabled, volume: prefs.volume, theme: prefs.theme };
}

/**
 * Marks the state dirty and wakes every `useSyncExternalStore` reader.
 *
 * Deliberately split from `notify()`. `subscribe()`'s contract is a
 * PREFERENCES store: it must fire exactly where the Svelte controller fires it
 * and not one time more. A React reader additionally renders `status`, which
 * `persist()`, `markPlayed()` and the engine's `onStateChange` change without
 * touching preferences. So every mutation path bumps the version; only the
 * preference paths also fan out to `subscribers`.
 */
function bump(): void {
	version += 1;
	for (const listener of reactListeners) listener();
}

function notify(): void {
	bump();
	const next = snapshot();
	for (const run of subscribers) run(next);
}

/** Persists the current preferences. Every failure is swallowed into `status.storage`. */
function persist(): void {
	if (typeof window === "undefined") return;
	try {
		window.localStorage.setItem(
			SOUND_STORAGE_KEY,
			JSON.stringify({ v: 1, enabled: prefs.enabled, volume: prefs.volume, theme: prefs.theme })
		);
		status.storage = "ok";
	} catch (err) {
		status.storage = "error";
		status.lastError = err instanceof Error ? err.message : String(err);
	}
	bump();
}

/** Cross-tab sync. Never writes back to storage — that would loop the tab that wrote it. */
function handleStorage(event: StorageEvent): void {
	if (event.key !== SOUND_STORAGE_KEY && event.key !== null) return;
	const next = parseStoredPreferences(event.newValue);
	// The Svelte source wrapped the two writes below in `untrack`, because
	// Svelte rejects a `$state` write made while a derived is the active
	// reaction. React has no such rule and the wrappers are gone; nothing else
	// about this function changed.
	assignPrefs(next);
	status.storage = "ok";
	engine?.setMasterVolume(next.volume);
	engine?.setTheme(getSoundTheme(next.theme));
	notify();
}

/** Lazy hydration: reads storage once, attaches the cross-tab listener once, probes support once. */
function ensure(): void {
	if (hydrated) return;
	hydrated = true;
	if (typeof window === "undefined") return;
	try {
		assignPrefs(parseStoredPreferences(window.localStorage.getItem(SOUND_STORAGE_KEY)));
		status.storage = "ok";
	} catch {
		status.storage = "unavailable";
	}
	// Probe without constructing: a browser with no Web Audio is known
	// before the first click, so a SoundToggle can present itself honestly.
	status.supported = typeof window.AudioContext !== "undefined" || "webkitAudioContext" in window;
	if (!status.supported) status.engine = "unsupported";
	if (!storageListenerAttached) {
		storageListenerAttached = true;
		window.addEventListener("storage", handleStorage);
	}
	// React readers start at the frozen defaults — the same values the server
	// rendered — and this is the moment they learn the stored preference.
	// `subscribers` are NOT called: `subscribe()` runs `ensure()` before it
	// registers, so a store consumer never saw the pre-hydration value.
	bump();
}

/** Creates the engine on first use. Creating it allocates nothing (no AudioContext yet). */
function ensureEngine(): SoundEngine {
	if (!engine) {
		engine = createSoundEngine({
			onStateChange: (state, error) => {
				status.engine = state;
				// A transition without an error must not erase a storage message
				// the Sound Lab still wants to show; `lastError` means "last".
				if (error) status.lastError = error;
				bump();
			},
			masterVolume: prefs.volume,
			theme: getSoundTheme(prefs.theme),
		});
	}
	return engine;
}

function markPlayed(cue: SoundCue): void {
	status.lastCue = cue;
	status.lastPlayedAt = performance.now();
	bump();
}

/**
 * Stable view over the live status. A fresh spread would hand every caller a
 * new object identity on every read; with getters, `sound.status` is one
 * object for the life of the module and still reports live values.
 */
const statusView: SoundStatus = {
	get supported() {
		return status.supported;
	},
	get enabled() {
		return prefs.enabled;
	},
	get volume() {
		return prefs.volume;
	},
	get theme() {
		return prefs.theme;
	},
	get engine() {
		return status.engine;
	},
	get storage() {
		return status.storage;
	},
	get lastCue() {
		return status.lastCue;
	},
	get lastPlayedAt() {
		return status.lastPlayedAt;
	},
	get lastError() {
		return status.lastError;
	},
};

export const sound: SoundController = {
	get enabled() {
		ensure();
		return prefs.enabled;
	},
	get volume() {
		ensure();
		return prefs.volume;
	},
	get theme() {
		ensure();
		return prefs.theme;
	},
	get preferences() {
		ensure();
		return snapshot();
	},
	get status() {
		ensure();
		return statusView;
	},
	play(cue: SoundCue, options?: SoundPlayOptions): void {
		ensure();
		if (typeof window === "undefined") return;
		if (!prefs.enabled) return;
		const eng = ensureEngine();
		if (eng.play(cue, options)) {
			markPlayed(cue);
			return;
		}
		// Not scheduled. If that is because the context is still idle (first
		// cue after a cold load), suspended (browser paused it), or blocked (an
		// earlier resume() was rejected outside a gesture — this call comes from
		// one, so it can still recover), unlock inside this same gesture and
		// replay exactly this one cue once running. Any other reason
		// (unsupported, rate-limited, voice cap) stays dropped.
		if (eng.state !== "idle" && eng.state !== "suspended" && eng.state !== "blocked") return;
		pending = { cue, options };
		if (unlocking) return;
		unlocking = true;
		void eng.unlock().then((ok) => {
			unlocking = false;
			const next = pending;
			pending = null;
			if (!ok || !next || !prefs.enabled) return;
			if (eng.play(next.cue, next.options)) markPlayed(next.cue);
		});
	},
	unlock(): Promise<boolean> {
		ensure();
		if (typeof window === "undefined") return Promise.resolve(false);
		return ensureEngine().unlock();
	},
	enable(): void {
		ensure();
		prefs.enabled = true;
		persist();
		notify();
		// Fire-and-forget: the click that enables sound IS the user gesture that
		// may unlock the AudioContext. No cue plays here — see SoundToggle.
		void sound.unlock();
	},
	disable(): void {
		ensure();
		prefs.enabled = false;
		persist();
		notify();
	},
	// toggle() and setEnabled() route through enable()/disable() so all three
	// share one unlock policy — a consumer building their own control with
	// `sound.toggle()` gets the same gesture-bound AudioContext as SoundToggle.
	toggle(): boolean {
		ensure();
		if (prefs.enabled) sound.disable();
		else sound.enable();
		return prefs.enabled;
	},
	setEnabled(enabled: boolean): void {
		ensure();
		if (enabled === true) sound.enable();
		else sound.disable();
	},
	setVolume(volume: number): void {
		ensure();
		if (!Number.isFinite(volume)) return;
		prefs.volume = Math.min(1, Math.max(0, volume));
		persist();
		engine?.setMasterVolume(prefs.volume);
		notify();
	},
	setTheme(theme: SoundThemeName): void {
		ensure();
		if (!(SOUND_THEME_NAMES as readonly string[]).includes(theme)) return;
		prefs.theme = theme;
		persist();
		engine?.setTheme(getSoundTheme(theme));
		notify();
	},
	subscribe(run: (prefs: SoundPreferences) => void): () => void {
		ensure();
		subscribers.add(run);
		run(snapshot());
		return () => {
			subscribers.delete(run);
		};
	},
};

/** Non-reactive snapshot for status lines / logging. Always a fresh plain object. */
export function getSoundStatus(): SoundStatus {
	ensure();
	return {
		supported: status.supported,
		enabled: prefs.enabled,
		volume: prefs.volume,
		theme: prefs.theme,
		engine: status.engine,
		storage: status.storage,
		lastCue: status.lastCue,
		lastPlayedAt: status.lastPlayedAt,
		lastError: status.lastError,
	};
}

// ---------------------------------------------------------------------------
// The React store contract
// ---------------------------------------------------------------------------

/**
 * What the server renders and what the client's HYDRATION render returns:
 * the frozen defaults. Never calls `ensure()`, never touches localStorage, so
 * a server/client divergence is not reachable — the stored preference only
 * arrives after `hydrateSound()` runs in an effect.
 */
const SERVER_SNAPSHOT: SoundSnapshot = Object.freeze({
	enabled: DEFAULT_SOUND_PREFERENCES.enabled,
	volume: DEFAULT_SOUND_PREFERENCES.volume,
	theme: DEFAULT_SOUND_PREFERENCES.theme,
	status: Object.freeze(createInitialStatus()),
});

let snapshotCache: SoundSnapshot = SERVER_SNAPSHOT;
let snapshotVersion = version;

export function subscribeSound(listener: () => void): () => void {
	reactListeners.add(listener);
	return () => {
		reactListeners.delete(listener);
	};
}

/**
 * IDENTITY-CACHED, and mandatory: `useSyncExternalStore` calls `getSnapshot`
 * on every render and infinite-loops if the identity changes with no real
 * change. `sound.preferences` and `getSoundStatus()` still return a fresh
 * object per call by design — this cache is additive, rebuilt only when a
 * mutation path bumped the version.
 *
 * It never calls `ensure()`: a render path must not read localStorage. Before
 * hydration it returns exactly the object `getSoundServerSnapshot()` returns.
 */
export function getSoundSnapshot(): SoundSnapshot {
	if (snapshotVersion !== version) {
		snapshotVersion = version;
		snapshotCache = {
			enabled: prefs.enabled,
			volume: prefs.volume,
			theme: prefs.theme,
			status: {
				supported: status.supported,
				enabled: prefs.enabled,
				volume: prefs.volume,
				theme: prefs.theme,
				engine: status.engine,
				storage: status.storage,
				lastCue: status.lastCue,
				lastPlayedAt: status.lastPlayedAt,
				lastError: status.lastError,
			},
		};
	}
	return snapshotCache;
}

/** The frozen defaults. NEVER calls `ensure()`, never touches localStorage. */
export function getSoundServerSnapshot(): SoundSnapshot {
	return SERVER_SNAPSHOT;
}

/**
 * Idempotent. Reads localStorage, attaches the cross-tab listener, probes
 * AudioContext support without constructing one, then wakes every store
 * reader. Called from an EFFECT (`use-sound.ts`), never from a render.
 */
export function hydrateSound(): void {
	ensure();
}

/**
 * Test-only: disposes the engine, resets prefs to defaults, clears the storage
 * listener and the preference subscribers, forgets storage state. Not exported
 * from index.ts.
 *
 * `reactListeners` is deliberately NOT cleared: those subscriptions belong to
 * `useSyncExternalStore` and are released by its own cleanup. Dropping one
 * behind React's back would strand a still-mounted component with a store it
 * can never hear from again.
 */
export function resetSoundForTests(): void {
	engine?.dispose();
	engine = null;
	if (storageListenerAttached && typeof window !== "undefined") {
		window.removeEventListener("storage", handleStorage);
	}
	storageListenerAttached = false;
	subscribers.clear();
	pending = null;
	unlocking = false;
	hydrated = false;
	assignPrefs(DEFAULT_SOUND_PREFERENCES);
	Object.assign(status, createInitialStatus());
	bump();
}

/**
 * The React bindings over the sound singleton.
 *
 * Two audiences, two hooks. A component with a `sound` PROP only ever plays a
 * cue, so it uses `useSoundCue` and never subscribes. A control that RENDERS
 * the preference — SoundToggle, the docs' Sound Lab — reads the store through
 * `useSound` / `useSoundEnabled` / `useSoundStatus`, which subscribe and which
 * trigger the one lazy `localStorage` read from an effect.
 */


/** The imperative half of `useSound()`'s return value. */
export type SoundControls = Pick<
	SoundController,
	"play" | "unlock" | "enable" | "disable" | "toggle" | "setEnabled" | "setVolume" | "setTheme"
>;

/**
 * One frozen module-scope object, so the identity is stable for every consumer
 * for the life of the page. Every method delegates to `sound` at CALL time
 * rather than capturing the function — that is what keeps `vi.spyOn(sound,
 * "play")` observable through the hook, and what lets `enable()` reach the
 * live `sound.unlock()`.
 */
const CONTROLS: SoundControls = Object.freeze({
	play(cue: SoundCue, options?: SoundPlayOptions): void {
		sound.play(cue, options);
	},
	unlock(): Promise<boolean> {
		return sound.unlock();
	},
	enable(): void {
		sound.enable();
	},
	disable(): void {
		sound.disable();
	},
	toggle(): boolean {
		return sound.toggle();
	},
	setEnabled(enabled: boolean): void {
		sound.setEnabled(enabled);
	},
	setVolume(volume: number): void {
		sound.setVolume(volume);
	},
	setTheme(theme: SoundThemeName): void {
		sound.setTheme(theme);
	},
});

const getEnabled = (): boolean => getSoundSnapshot().enabled;
const getServerEnabled = (): boolean => getSoundServerSnapshot().enabled;
const getStatus = (): SoundStatus => getSoundSnapshot().status;
const getServerStatus = (): SoundStatus => getSoundServerSnapshot().status;
const getEngineState = (): SoundEngineState => getSoundSnapshot().status.engine;
const getServerEngineState = (): SoundEngineState => getSoundServerSnapshot().status.engine;

/**
 * The one place storage is read. It runs in an effect, so the server render
 * and the hydration render both see the defaults and only the commit that
 * follows can learn the stored preference.
 */
function useHydrateSound(): void {
	useEffect(() => {
		hydrateSound();
	}, []);
}

/**
 * A cue player for a component's own `sound` prop. Permanently identity-stable;
 * a no-op while `enabled` is falsy.
 *
 * DELIBERATELY DOES NOT SUBSCRIBE — a Button must not re-render because the
 * user changed the volume in a settings panel elsewhere on the page. Whether a
 * cue is audible is decided inside `sound.play()` at call time, which is also
 * where the lazy hydration happens for this path.
 */
export function useSoundCue(
	enabled: boolean | undefined
): (cue: SoundCue, options?: SoundPlayOptions) => void {
	const enabledRef = useLiveRef(enabled);

	return useCallback(
		(cue: SoundCue, options?: SoundPlayOptions) => {
			if (!enabledRef.current) return;
			sound.play(cue, options);
		},
		[enabledRef]
	);
}

/**
 * The full store plus the imperative controls. Subscribes, and runs
 * `hydrateSound()` in an effect. For controls that RENDER the preference.
 */
export function useSound(): SoundSnapshot & SoundControls {
	const snapshot = useSyncExternalStore(
		subscribeSound,
		getSoundSnapshot,
		getSoundServerSnapshot
	);
	useHydrateSound();

	// Memoised on the snapshot alone: `CONTROLS` never changes identity, so the
	// returned object changes exactly when the state a consumer renders changed.
	return useMemo(() => ({ ...snapshot, ...CONTROLS }), [snapshot]);
}

/**
 * Just the master switch. Selecting the scalar rather than the snapshot is what
 * keeps a toggle from re-rendering on every cue: `status.lastPlayedAt` moves on
 * each `play()`, and `useSyncExternalStore` bails out when the selected value
 * is `Object.is`-equal.
 */
export function useSoundEnabled(): boolean {
	const enabled = useSyncExternalStore(subscribeSound, getEnabled, getServerEnabled);
	useHydrateSound();
	return enabled;
}

/**
 * The live status object (identity-cached by the store).
 *
 * A reader of the WHOLE object wakes for every field, `lastCue` and
 * `lastPlayedAt` included — so a component using this re-renders on every cue
 * played anywhere on the page. Read a single field through a selector hook
 * (`useSoundEnabled`, `useSoundEngineState`) unless you genuinely render more
 * than one.
 */
export function useSoundStatus(): SoundStatus {
	const status = useSyncExternalStore(subscribeSound, getStatus, getServerStatus);
	useHydrateSound();
	return status;
}

/**
 * Just the engine's state. Internal to the family — SoundToggle renders this
 * one field of `status`, and `markPlayed()` rewrites the whole status object on
 * every cue, so selecting the scalar is what keeps a toggle from re-rendering
 * because a button elsewhere on the page made a sound. Same `Object.is`
 * bail-out `useSoundEnabled` relies on.
 */
export function useSoundEngineState(): SoundEngineState {
	const engineState = useSyncExternalStore(subscribeSound, getEngineState, getServerEngineState);
	useHydrateSound();
	return engineState;
}

/**
 * Shared data model for the AI component family.
 *
 * Every conversational and agent-activity component reads from these shapes, so
 * one message object can flow from a thread list into a transcript, a tool
 * timeline, or a citation card without translation at each boundary. Types only:
 * nothing here runs, imports, or touches the DOM.
 */

/** Who produced a turn in a conversation. */
export type ChatRole = "user" | "assistant" | "system";

/** Lifecycle of a token stream, from the first chunk to its terminal state. */
export type StreamStatus = "idle" | "streaming" | "done" | "error";

/** Lifecycle of anything the model kicks off and can finish, fail, or abandon. */
export type RunStatus = "pending" | "running" | "done" | "error" | "cancelled";

/** One conversation turn — consumed by message bubbles, transcripts, and branch switchers. */
export interface ChatMessageData {
	id: string;
	role: ChatRole;
	content: string;
	status?: StreamStatus;
	createdAt?: Date | number;
	branchIndex?: number;
	branchCount?: number;
}

/** A single tool invocation — consumed by tool-call cards and their input/output panels. */
export interface ToolCallData {
	id: string;
	name: string;
	status: RunStatus;
	input?: unknown;
	output?: unknown;
	error?: string;
	durationMs?: number;
}

/** A document backing an answer — consumed by source lists and inline citations. */
export interface SourceData {
	id: string;
	title: string;
	url: string;
	snippet?: string;
	domain?: string;
}

/** One hit from a web lookup — consumed by search-result surfaces. */
export interface SearchResultData {
	id: string;
	title: string;
	url: string;
	snippet?: string;
}

/** A file riding along with a turn — consumed by composer attachment chips and previews. */
export interface AttachmentData {
	id: string;
	name: string;
	size?: number;
	type?: string;
	previewUrl?: string;
	progress?: number;
	status?: "uploading" | "done" | "error";
}

/** A node in an agent's plan — consumed by plan trees and task checklists, nests via `substeps`. */
export interface PlanStepData {
	id: string;
	label: string;
	status: RunStatus;
	detail?: string;
	substeps?: PlanStepData[];
}

/** A delegated worker — consumed by subagent cards and fan-out activity views. */
export interface SubagentData {
	id: string;
	name: string;
	task: string;
	status: RunStatus;
	progress?: number;
	model?: string;
}

/** A conversation in the sidebar — consumed by thread lists and history pickers. */
export interface ThreadData {
	id: string;
	title: string;
	preview?: string;
	updatedAt: Date | number;
	unread?: boolean;
}

/** A selectable action — consumed by slash-command menus and command palettes. */
export interface CommandItemData {
	id: string;
	label: string;
	description?: string;
	hint?: string;
}

/** A model the user can switch to — consumed by model pickers in the composer. */
export interface ModelOptionData {
	id: string;
	label: string;
	badge?: string;
	description?: string;
}

/** Context-window consumption — consumed by token meters and context rings. */
export interface TokenUsageData {
	used: number;
	max: number;
	breakdown?: Array<{ label: string; tokens: number }>;
}

/** One line of agent activity — consumed by tool timelines that read as an action log. */
export interface ToolTimelineItemData {
	id: string;
	verb: string;
	target: string;
	detail?: string;
	additions?: number;
	deletions?: number;
	timestamp?: Date | number;
}

/**
 * Floating element positioning — geometry only.
 *
 * A pure geometry helper that pins a floating box (menu, popover, completion
 * list) to an anchor. The anchor can be a real element's rect or a virtual
 * rect, which is how a caret-following menu is placed.
 *
 * `attachFloat` / `useFloat` (the DOM-observing half) are a separate,
 * hook-carrying unit and are not ported here.
 */

// =============================================================================
// Types
// =============================================================================

export type FloatPlacement =
	| "top"
	| "bottom"
	| "top-start"
	| "bottom-start"
	| "top-end"
	| "bottom-end";

export interface FloatRect {
	x: number;
	y: number;
	width: number;
	height: number;
}

export interface FloatSize {
	width: number;
	height: number;
}

export interface FloatOptions {
	/** Real element, a fixed rect, or a getter returning the current rect (caret anchoring). */
	anchor: HTMLElement | FloatRect | (() => FloatRect | null);
	placement?: FloatPlacement;
	offset?: number;
	padding?: number;
	/** Force the float to the anchor's width before measuring. */
	matchWidth?: boolean;
	enabled?: boolean;
}

type Side = "top" | "bottom";
type Align = "start" | "end" | "center";

// =============================================================================
// Pure compute
// =============================================================================

function floatClamp(value: number, min: number, max: number): number {
	// When max < min (float larger than the viewport) the min bound wins, so an
	// oversized float overflows off the far edge rather than the near one.
	return Math.max(min, Math.min(value, max));
}

function splitPlacement(placement: FloatPlacement): { side: Side; align: Align } {
	const [side, align] = placement.split("-") as [Side, Exclude<Align, "center"> | undefined];
	return { side, align: align ?? "center" };
}

function joinPlacement(side: Side, align: Align): FloatPlacement {
	return (align === "center" ? side : `${side}-${align}`) as FloatPlacement;
}

/**
 * Resolve the viewport-space position of a floating box against its anchor.
 *
 * Flips to the opposite side only when the requested side cannot hold the float
 * *and* the opposite side has strictly more room. If neither side fits, the
 * larger one is kept — overflowing where the least content is hidden.
 */
export function computeFloatPosition(
	anchor: FloatRect,
	float: FloatSize,
	viewport: FloatSize,
	opts: { placement: FloatPlacement; offset: number; padding: number }
): { top: number; left: number; placement: FloatPlacement } {
	const { offset, padding } = opts;
	const { side, align } = splitPlacement(opts.placement);

	const roomBelow = viewport.height - (anchor.y + anchor.height) - offset - padding;
	const roomAbove = anchor.y - offset - padding;
	const wanted = side === "bottom" ? roomBelow : roomAbove;
	const opposite = side === "bottom" ? roomAbove : roomBelow;
	const flipped = float.height > wanted && opposite > wanted;
	const finalSide: Side = flipped ? (side === "bottom" ? "top" : "bottom") : side;

	const top =
		finalSide === "bottom" ? anchor.y + anchor.height + offset : anchor.y - float.height - offset;
	const left =
		align === "start"
			? anchor.x
			: align === "end"
				? anchor.x + anchor.width - float.width
				: anchor.x + anchor.width / 2 - float.width / 2;

	return {
		top: floatClamp(top, padding, viewport.height - float.height - padding),
		left: floatClamp(left, padding, viewport.width - float.width - padding),
		placement: joinPlacement(finalSide, align),
	};
}

/**
 * Caret arithmetic and caret geometry for the composer's trigger menus.
 *
 * Two jobs, one file, because a completion menu needs both at the same moment:
 * *what* the reader is typing after a trigger character, and *where* on screen
 * that trigger sits so the menu can be pinned to it.
 *
 * `findTokenStart` and `findTriggerToken` are pure — no DOM, no globals,
 * exhaustively testable. `measureCaretRect` has to touch the DOM, since a
 * textarea exposes no caret geometry of its own: the only way to find out where
 * character *n* landed is to lay the same text out again in an element that can
 * be measured.
 */


/** The trigger token the caret currently sits in. */
export interface TriggerToken {
	/** Index of the trigger character itself, within the value. */
	start: number;
	/** Everything typed between the trigger and the caret. Empty right after the trigger. */
	query: string;
}

/** True when `index` falls between the two halves of a surrogate pair. */
function splitsPair(value: string, index: number): boolean {
	const high = value.charCodeAt(index - 1);
	const low = value.charCodeAt(index);
	return high >= 0xd800 && high <= 0xdbff && low >= 0xdc00 && low <= 0xdfff;
}

/**
 * The caret, brought inside the value and onto a code point boundary.
 *
 * Rounding a mid-pair caret down is what keeps every index the token search
 * hands back — and therefore every slice taken from it — from cutting a
 * character in half.
 */
function tokenEnd(value: string, caret: number): number {
	const end = Math.max(0, Math.min(caret, value.length));
	return end > 0 && end < value.length && splitsPair(value, end) ? end - 1 : end;
}

/**
 * Where the trigger token under `caret` starts, or -1 when there is none.
 *
 * This is *the* definition of a trigger token, and the only one: both the menus
 * that open on a token and the `insertText` that replaces one measure it here,
 * so the span a menu matched and the span a completion overwrites can never
 * drift apart.
 *
 * The token is the whitespace-delimited run ending at the caret, and it counts
 * as a trigger only when it opens with something other than a letter or a digit.
 * That deliberately avoids a hardcoded trigger vocabulary: `/`, `@`, `#`, `:`
 * and whatever a menu invents all behave the same, while an ordinary word — or a
 * `/` sitting mid-word, as in a path fragment — does not.
 *
 * The walk counts code points rather than code units. Reading one unit would
 * mistake the leading half of an astral character for a non-alphanumeric and
 * swallow the whole word: `𝐀𝐁` is two letters, not a trigger token, and a caret
 * the platform dropped between two halves belongs to the character as a whole.
 */
export function findTokenStart(value: string, caret: number): number {
	const end = tokenEnd(value, caret);

	let start = end;
	while (start > 0) {
		const step = splitsPair(value, start - 1) ? 2 : 1;
		if (/\s/u.test(value.slice(start - step, start))) break;
		start -= step;
	}

	// The caret sits at the very start of a word boundary: there is no token.
	if (start === end) return -1;
	const first = String.fromCodePoint(value.codePointAt(start) as number);
	return /[\p{L}\p{N}]/u.test(first) ? -1 : start;
}

/**
 * The trigger token under `caret`, or `null` when there is none.
 *
 * The same run `findTokenStart` reports, narrowed to the menus that own it: the
 * run has to open with the exact `trigger` string. So `/de` and `@jo` open their
 * own menu and nobody else's; `src/lib` opens neither, because its slash is
 * mid-word, and neither does a caret sitting before the trigger it would
 * otherwise match.
 *
 * The token deliberately ends *at the caret* rather than at the end of the word:
 * completing `@jo|rdan` should search for `jo`, which is what the reader has
 * actually committed to.
 */
export function findTriggerToken(
	value: string,
	caret: number,
	trigger: string
): TriggerToken | null {
	if (trigger === "") return null;

	const end = tokenEnd(value, caret);
	const start = findTokenStart(value, end);
	if (start < 0) return null;

	const token = value.slice(start, end);
	// Also covers a trigger only half typed: `:` is not yet `::`.
	if (!token.startsWith(trigger)) return null;
	return { start, query: token.slice(trigger.length) };
}

/** Copied onto the mirror so it wraps text exactly the way the textarea does. */
const MIRRORED_STYLES = [
	"border-bottom-width",
	"border-left-width",
	"border-right-width",
	"border-top-width",
	"direction",
	"font-family",
	"font-size",
	"font-stretch",
	"font-style",
	"font-variant",
	"font-weight",
	"letter-spacing",
	"line-height",
	"padding-bottom",
	"padding-left",
	"padding-right",
	"padding-top",
	"tab-size",
	"text-align",
	"text-indent",
	"text-transform",
	"word-spacing",
] as const;

/** Used when the platform reports no usable line-height, e.g. under jsdom. */
const caretFALLBACK_LINE_HEIGHT = 20;
/** Multiplier applied to the font size when only that is measurable. */
const caretNORMAL_LINE_RATIO = 1.5;

function caretPx(input: string): number {
	const parsed = Number.parseFloat(input);
	return Number.isFinite(parsed) ? parsed : 0;
}

/**
 * Where character `index` of a textarea sits, in viewport coordinates.
 *
 * The mirror-div technique: a hidden div inherits the textarea's font, padding,
 * borders and content width, receives the text up to `index`, and then a marker
 * span holding the rest. The span's offset is the caret's offset, because the
 * two layouts are the same layout. The rest is bookkeeping — the textarea's own
 * position, its border, and how far it has been scrolled.
 *
 * Returns a zero-width rect one line tall, which is exactly what a float wants
 * as a virtual anchor. Under jsdom nothing has a layout, so everything measures
 * zero; the shape still holds and nothing throws.
 */
export function measureCaretRect(textarea: HTMLTextAreaElement, index: number): FloatRect {
	const box = textarea.getBoundingClientRect();
	const doc = textarea.ownerDocument;
	const win = doc.defaultView;
	if (!win) return { x: box.left, y: box.top, width: 0, height: box.height };

	const style = win.getComputedStyle(textarea);
	const declaredLine = Number.parseFloat(style.lineHeight);
	const fontSize = Number.parseFloat(style.fontSize);
	const line =
		Number.isFinite(declaredLine) && declaredLine > 0
			? declaredLine
			: Number.isFinite(fontSize) && fontSize > 0
				? fontSize * NORMAL_LINE_RATIO
				: caretFALLBACK_LINE_HEIGHT;

	const mirror = doc.createElement("div");
	for (const property of MIRRORED_STYLES) {
		mirror.style.setProperty(property, style.getPropertyValue(property));
	}
	// Content-box on purpose: `clientWidth` already excludes the borders and the
	// scrollbar, so subtracting the padding leaves the exact width the text wraps
	// inside — no double counting whichever box model the textarea itself uses.
	const inner = textarea.clientWidth || box.width;
	mirror.style.boxSizing = "content-box";
	mirror.style.width = `${Math.max(0, inner - caretPx(style.paddingLeft) - caretPx(style.paddingRight))}caretPx`;
	mirror.style.height = "auto";
	mirror.style.position = "absolute";
	mirror.style.top = "0";
	mirror.style.left = "-9999px";
	mirror.style.visibility = "hidden";
	mirror.style.overflow = "hidden";
	// A textarea wraps on soft breaks and breaks long words rather than scrolling
	// sideways; the mirror has to agree or the two layouts drift apart.
	mirror.style.whiteSpace = "pre-wrap";
	mirror.style.overflowWrap = "break-word";

	const value = textarea.value;
	const clamped = Math.max(0, Math.min(index, value.length));
	mirror.textContent = value.slice(0, clamped);

	const marker = doc.createElement("span");
	// The remainder, so the span occupies a real line box; a trailing caret has
	// nothing left to hold it open, hence the dot.
	marker.textContent = value.slice(clamped) || ".";
	mirror.appendChild(marker);

	doc.body.appendChild(mirror);
	let top = 0;
	let left = 0;
	try {
		top = marker.offsetTop;
		left = marker.offsetLeft;
	} finally {
		mirror.remove();
	}

	// `offsetTop` is measured from the mirror's padding edge, so it already carries
	// the padding; only the border is left to add back.
	return {
		x: box.left + caretPx(style.borderLeftWidth) + left - textarea.scrollLeft,
		y: box.top + caretPx(style.borderTopWidth) + top - textarea.scrollTop,
		width: 0,
		height: line,
	};
}

/**
 * The node, and the callback ref that publishes it. THE way a component hands an
 * element to an internals hook (convention C-1).
 *
 * Returns state, not a ref, so a hook keyed on `[node]` re-runs the moment the node
 * appears — which is the only correct behaviour for a node whose existence is
 * conditional (a presence-mounted panel, an `{#if}`-equivalent branch). The setter
 * identity is stable for the life of the component.
 */
export function useElementRef<T extends Element = HTMLElement>(): [T | null, RefCallback<T>] {
	const [node, setNode] = useState<T | null>(null);

	// Block body, never a concise arrow: React 19 reads a returned value as a
	// cleanup function (convention C-3). The `[]` deps keep the identity stable
	// for the life of the component, so React never detaches and reattaches.
	const ref = useCallback<RefCallback<T>>((next) => {
		setNode(next);
	}, []);

	return [node, ref];
}

/**
 * Non-hook form, for use inside an existing callback ref.
 *
 * Returns the cleanup a React 19 callback ref may hand back, or `undefined`.
 * React 19 runs that cleanup on detach INSTEAD of calling the ref with
 * `null`, so a composer that swallowed the return value would silently drop
 * the consumer's teardown. React 18 has no such channel and ignores whatever
 * a callback ref returns — which is why the value is passed on rather than
 * acted upon here, and why every caller must still be able to cope with a
 * plain `assignRef(ref, null)` detach.
 */
export function assignRef<T>(
	ref: Ref<T> | undefined | null,
	node: T | null
): (() => void) | undefined {
	if (typeof ref === "function") {
		const cleanup = ref(node);
		return typeof cleanup === "function" ? (cleanup as () => void) : undefined;
	}
	if (ref) (ref as { current: T | null }).current = node;
	return undefined;
}

/** Merges any number of refs into one callback ref. Skips nullish entries. */
export function useComposedRefs<T>(...refs: Array<Ref<T> | undefined | null>): RefCallback<T> {
	// The teardown owed for the CURRENT attachment: one entry per incoming
	// ref, either the cleanup that ref returned or a null-write standing in
	// for the one it did not. Held in a ref rather than a closure variable so
	// it survives the composed callback changing identity mid-life, which is
	// exactly when a detach of the old callback is followed by an attach of
	// the new one.
	const pending = useRef<Array<() => void> | null>(null);

	const detach = useCallback(() => {
		const cleanups = pending.current;
		pending.current = null;
		if (!cleanups) return;
		for (const cleanup of cleanups) cleanup();
	}, []);

	// The rest array IS the dependency list: the composed callback's identity
	// changes exactly when one of the incoming refs does, never on every render.
	// A call site always passes the same number of refs, so the list length is
	// stable — which is the one thing a dynamic dependency list must guarantee.
	// `detach` is appended and permanently identity-stable, so the length stays
	// stable too.
	return useCallback<RefCallback<T>>(
		(node) => {
			// Returns NOTHING, on purpose, on both React versions.
			//
			// React 18 treats a ref callback that returns a function as a
			// mistake and logs "Unexpected return value from a callback ref"
			// once per attach — for a package whose peer range is
			// `^18 || ^19`, that is dev-console noise on every element wired
			// through here, and a hard failure in any consumer whose CI fails
			// on console.error. React 19's cleanup channel would accept a
			// returned function and call it INSTEAD of passing `null`, but it
			// buys nothing: `detach()` at the head of this callback plus the
			// `node === null` branch below already release the previous
			// attachment on both versions, and `detach` is idempotent, so no
			// cleanup can run twice or be skipped. One code path, one
			// observable behaviour, no warning.
			detach();
			if (node === null) return;
			pending.current = refs.map((ref) => {
				const cleanup = assignRef(ref, node);
				// A ref that returned no cleanup keeps the pre-19 contract: it
				// is cleared by being called with `null`. A ref that DID return
				// one must never also be nulled — running its cleanup is the
				// whole of its teardown.
				return cleanup ?? (() => assignRef(ref, null));
			});
		},
		[...refs, detach]
	);
}

/**
 * The contract between the composer root and its parts.
 *
 * `Composer` owns the draft — the text, the attachments, the textarea element —
 * and publishes a live, read-only view of it plus the handful of commands a part
 * may issue. Every part reads it through context instead of having six values
 * and four callbacks threaded back down as props, and every part must render
 * harmlessly (inert, no-op) when the context is absent, so a part dropped
 * outside a composer degrades instead of throwing.
 *
 * The root rebuilds the object on every render, which is what makes a part that
 * reads `value.current` re-render when the draft changes. The commands are
 * identity-stable and always call the root's latest logic, so a handle captured
 * once — a menu's long-lived listener, a test's probe — never goes stale.
 *
 * `textareaRef` is typed read-only because exactly one part writes it —
 * `ComposerInput`, which registers its own element through a documented cast to
 * the writable shape the root actually publishes. Everyone else reads. It is the
 * one member of the object that is NOT rebuilt per render: the root publishes a
 * single accessor pair backed by a ref, so a write lands immediately and still
 * wakes the parts that render off it.
 */



/** What the root publishes. Parts read it; only the root writes it. */
export interface ComposerContext {
	/** The current draft text, exactly as typed — untrimmed. */
	readonly value: { readonly current: string };
	/** The attachments riding along with the draft. The consumer owns this list. */
	readonly attachments: { readonly current: AttachmentData[] };
	/** Nothing may be typed, sent, or attached. */
	readonly disabled: boolean;
	/** A response is arriving: send becomes stop. */
	readonly streaming: boolean;
	/**
	 * Whether `stop()` reaches anyone. The root always publishes a callable
	 * `stop`, so a control asking "is there a handler behind it" has to ask this
	 * instead — otherwise a stop button offers itself with nothing to stop.
	 */
	readonly stoppable: boolean;
	/** The live textarea, once `ComposerInput` has mounted one. */
	readonly textareaRef: { readonly current: HTMLTextAreaElement | null };
	/**
	 * Whether this composer plays sound cues — forwarded from the root's own
	 * `sound` prop. Parts read `composer?.sound ?? false`, so a part rendered
	 * outside a `Composer` stays silent rather than throwing.
	 */
	readonly sound?: boolean;
	/** Send the draft. No-ops while disabled, while streaming, and on an empty draft. */
	submit(): void;
	/** Interrupt the stream. No-ops unless the composer is streaming. */
	stop(): void;
	/** Replace the draft outright. */
	setValue(next: string): void;
	/**
	 * Splice `text` in at the caret. With `replaceTriggerToken`, the trigger token
	 * the caret sits in — the whitespace-delimited run before it, when that run
	 * opens with a non-alphanumeric character — is replaced instead, and the
	 * completion closes with a trailing space.
	 */
	insertText(text: string, replaceTriggerToken?: boolean): void;
	/** Hand files to the consumer. It uploads them and pushes onto `attachments`. */
	addFiles(files: File[]): void;
	/** Drop one attachment from the draft by id. */
	removeAttachment(id: string): void;
}

/**
 * The context the parts read to find their root.
 *
 * The source publishes it under a `Symbol` context key; React's own context
 * object plays that role here, so the exported name is kept and the value is a
 * `React.Context` rather than a symbol:
 *
 * ```tsx
 * const composer = useContext(COMPOSER_CONTEXT_KEY);
 * ```
 *
 * Read it as optional — a part rendered outside a `Composer` gets `undefined`
 * rather than throwing.
 */
export const COMPOSER_CONTEXT_KEY = createContext<ComposerContext | undefined>(undefined);
COMPOSER_CONTEXT_KEY.displayName = "ComposerContext";

/**
 * Props for ComposerInput
 */
interface ComposerInputOwnProps {
	/** Shown while the draft is empty. */
	placeholder?: string;
	/** Height, in lines, before anything has been typed. Also the SSR height. */
	rows?: number;
	/** Height ceiling, in lines. Past it the textarea scrolls instead of growing. */
	maxRows?: number;
	/** Take focus on mount. */
	autofocus?: boolean;
	/** Additional CSS classes */
	className?: string;
}

/**
 * Native `<textarea>` attributes and listeners are forwarded to the textarea; the managed
 * ARIA, state and structural attributes stay the component's.
 */
export interface ComposerInputProps
	extends
		Omit<ComponentPropsWithoutRef<"textarea">, keyof ComposerInputOwnProps>,
		ComposerInputOwnProps {}

/** Used when the platform reports no usable line-height, e.g. under jsdom. */
const ComposerInputFALLBACK_LINE_HEIGHT = 20;
/** Multiplier applied to the font size when only that is measurable. */
const ComposerInputNORMAL_LINE_RATIO = 1.5;

/**
 * A line count a textarea can actually be built from.
 *
 * `rows={0}` collapses the box to nothing and `maxRows={NaN}` poisons every
 * height derived from it — both arrive from a consumer computing the number
 * rather than writing it, so they fall back instead of reaching the geometry.
 */
function lines(count: number, fallback: number): number {
	const whole = Math.floor(count);
	return Number.isFinite(whole) && whole >= 1 ? whole : fallback;
}

function ComposerInputPx(input: string): number {
	const parsed = Number.parseFloat(input);
	return Number.isFinite(parsed) ? parsed : 0;
}

/**
 * The composer's textarea: auto-growing, Enter-to-send, registered into the root.
 *
 * The textarea arrives through the ref channel rather than a `ref` prop, per
 * PORTING.md — the source declares `ref = $bindable(null)`.
 */
export const ComposerInput = forwardRef<HTMLTextAreaElement, ComposerInputProps>(
	function ComposerInput(
		{
			placeholder = "Message…",
			rows = 1,
			maxRows = 8,
			autofocus = false,
			className,
			onChange,
			onKeyDown,
			...rest
		},
		forwardedRef
	) {
		// Undefined when the input is used outside a Composer: it then behaves as a
		// plain uncontrolled textarea rather than throwing, and Enter does nothing.
		const composer = useContext(COMPOSER_CONTEXT_KEY);

		// The node, not a ref: the mount registration below is keyed on it, and a
		// `[]`-deps effect reading a ref would be the bug convention C-1 exists to
		// remove.
		const [node, setNode] = useElementRef<HTMLTextAreaElement>();
		const ref = useComposedRefs(forwardedRef, setNode);

		const value = composer?.value.current ?? "";

		const minLines = lines(rows, 1);
		// A ceiling below the floor is not a ceiling: the box would be told to grow
		// and to stop growing at the same height.
		const maxLines = Math.max(lines(maxRows, 8), minLines);
		// Readonly rather than disabled: a disabled textarea drops out of the tab
		// order and stops announcing its content, and a reader mid-draft should still
		// be able to select and copy what they wrote while a response streams in.
		const locked = (composer?.disabled ?? false) || (composer?.streaming ?? false);

		// Measured once from the mounted element — line-height does not change under
		// this component's feet, and re-reading it on every keystroke would force a
		// layout for an answer we already have.
		const metricsRef = useRef<{ line: number; extra: number } | null>(null);

		function measure(el: HTMLTextAreaElement): { line: number; extra: number } {
			if (metricsRef.current) return metricsRef.current;
			const style = getComputedStyle(el);
			const declared = Number.parseFloat(style.lineHeight);
			const fontSize = Number.parseFloat(style.fontSize);
			const line =
				Number.isFinite(declared) && declared > 0
					? declared
					: Number.isFinite(fontSize) && fontSize > 0
						? fontSize * NORMAL_LINE_RATIO
						: ComposerInputFALLBACK_LINE_HEIGHT;
			const padding = ComposerInputPx(style.paddingTop) + ComposerInputPx(style.paddingBottom);
			// scrollHeight covers content and padding but never the border, which a
			// border-box height does include.
			const border =
				style.boxSizing === "border-box"
					? ComposerInputPx(style.borderTopWidth) + ComposerInputPx(style.borderBottomWidth)
					: 0;
			metricsRef.current = { line, extra: padding + border };
			return metricsRef.current;
		}

		/**
		 * Fit the box to its content, between the declared rows and the ceiling.
		 *
		 * `height: auto` first, otherwise scrollHeight reports the box we last set
		 * rather than the text inside it, and the textarea can only ever grow.
		 */
		function grow() {
			const el = node;
			if (!el) return;
			const { line, extra } = measure(el);
			el.style.height = "auto";
			const content = el.scrollHeight;
			const min = minLines * line + extra;
			const max = maxLines * line + extra;
			const height = Math.min(Math.max(content, min), max);
			el.style.height = `${height}ComposerInputPx`;
			el.style.overflowY = content > max ? "auto" : "hidden";
		}

		function handleInput(event: ChangeEvent<HTMLTextAreaElement>) {
			composer?.setValue(event.currentTarget.value);
			grow();
			onChange?.(event);
		}

		function handleKeydown(event: KeyboardEvent<HTMLTextAreaElement>) {
			handleEnterKey(event);
			onKeyDown?.(event);
		}

		function handleEnterKey(event: KeyboardEvent<HTMLTextAreaElement>) {
			if (event.key !== "Enter" || event.shiftKey) return;
			// Mid-composition Enter belongs to the IME, which is picking a candidate,
			// not to the composer.
			if (event.nativeEvent.isComposing) return;
			event.preventDefault();
			composer?.submit();
		}

		useEffect(() => {
			// Registering here rather than through a prop keeps the wiring inside the
			// pair that needs it: the root's caret arithmetic reaches the element, and
			// no consumer has to thread a ref between two components it composed.
			// The cast is the documented escape hatch from the read-only view every
			// other part sees — see the note at the top of types.ts. The slot is the
			// one member of the context the root does NOT rebuild per render, so
			// capturing it here for the life of the node is safe.
			if (!node) return;
			const slot = composer?.textareaRef as { current: HTMLTextAreaElement | null } | undefined;
			if (slot) slot.current = node;
			if (autofocus) node.focus();
			grow();
			return () => {
				// Only retract our own registration: a second input may have replaced
				// us in the slot already.
				if (slot && slot.current === node) slot.current = null;
			};
			// eslint-disable-next-line react-hooks/exhaustive-deps
		}, [node]);

		// Growth has to answer to programmatic writes too — an inserted slash command
		// or a restored draft never passes through the input handler. Reads the draft,
		// writes only the element's style, so it can never wake itself.
		//
		// The line counts are dependencies, not constants: a consumer that raises or
		// lowers `maxRows` after mount — an expand toggle, a breakpoint — must see the
		// box re-fit to the new ceiling straight away rather than at the next
		// keystroke. `grow` itself is deliberately absent: it is rebuilt every render
		// and reads nothing else reactive.
		useEffect(() => {
			grow();
			// eslint-disable-next-line react-hooks/exhaustive-deps
		}, [value, node, minLines, maxLines]);

		return (
			<textarea
				{...rest}
				ref={ref}
				className={cn(
					"ft-composer-input placeholder:text-muted-foreground w-full resize-none bg-transparent ComposerInputPx-2 py-1.5 text-sm leading-relaxed outline-none",
					className
				)}
				rows={minLines}
				placeholder={placeholder}
				// Controlled by the root's draft, and only by it. Outside a composer
				// there is no draft to control, and a permanently-empty controlled
				// value would erase every keystroke the moment React restored it —
				// where the source's one-way `value={value}` simply never fires again.
				value={composer ? value : undefined}
				readOnly={locked}
				aria-disabled={locked ? "true" : undefined}
				onChange={handleInput}
				onKeyDown={handleKeydown}
			/>
		);
	}
);

/**
 * Props for ComposerSubmit
 */
interface ComposerSubmitOwnProps {
	/** Accessible name while the composer is idle. */
	label?: string;
	/** Accessible name while a response is streaming. */
	stopLabel?: string;
	/** Replaces the built-in icon. Rendered in both the send and the stop state. */
	children?: ReactNode;
	/** Additional CSS classes */
	className?: string;
}

/**
 * Native `<button>` attributes and listeners are forwarded to the button; the managed
 * ARIA, state and structural attributes stay the component's.
 */
export interface ComposerSubmitProps
	extends
		Omit<ComponentPropsWithoutRef<"button">, keyof ComposerSubmitOwnProps>,
		ComposerSubmitOwnProps {}

/** The send button, which becomes a stop button for as long as a response is arriving. */
export function ComposerSubmit({
	label = "Send",
	stopLabel = "Stop",
	children,
	className,
	onClick,
	...rest
}: ComposerSubmitProps) {
	// Undefined when the button is used outside a Composer: it then renders as a
	// permanently disabled button rather than throwing.
	const composer = useContext(COMPOSER_CONTEXT_KEY);

	const streaming = composer?.streaming ?? false;
	const empty =
		(composer?.value.current ?? "").trim() === "" &&
		(composer?.attachments.current.length ?? 0) === 0;
	// A stop button with nothing to call is a lie, so it goes grey — which is also
	// what happens with no context at all.
	// `composer.stop` is always a function — the root publishes one whether or not
	// a consumer passed `onStop` — so the context reports separately whether there
	// is anything behind it.
	const stoppable = composer?.stoppable ?? false;
	// Outside a composer both branches land on disabled: there is nothing to stop,
	// and an absent draft is an empty one.
	const isDisabled = (composer?.disabled ?? false) || (streaming ? !stoppable : empty);

	const name = streaming ? stopLabel : label;

	return (
		<button
			{...rest}
			type={streaming ? "button" : "submit"}
			className={cn(
				"ft-composer-submit bg-foreground text-background hover:bg-foreground/90 focus-visible:ring-ring inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-40",
				className
			)}
			disabled={isDisabled}
			aria-label={name}
			title={name}
			onClick={(event: MouseEvent<HTMLButtonElement>) => {
				if (isDisabled) return;
				if (streaming) composer?.stop();
				onClick?.(event);
			}}
		>
			{children ??
				(streaming ? (
					<svg viewBox="0 0 16 16" className="size-3.5" aria-hidden="true">
						<rect x="3" y="3" width="10" height="10" rx="2" fill="currentColor" />
					</svg>
				) : (
					<svg
						viewBox="0 0 16 16"
						className="size-4"
						fill="none"
						stroke="currentColor"
						strokeWidth="1.5"
						strokeLinecap="round"
						strokeLinejoin="round"
						aria-hidden="true"
					>
						<path d="M14 2 2 6.8l4.6 2.6L9.2 14z" />
						<path d="M14 2 6.6 9.4" />
					</svg>
				))}
		</button>
	);
}

/**
 * Props for ComposerAttachment
 */
export interface ComposerAttachmentProps {
	/** The file to show: its name, and whatever the upload knows so far. */
	attachment: AttachmentData;
	/** Called with the attachment id instead of the composer's own removal. */
	onRemove?: (id: string) => void;
	/** Additional CSS classes */
	className?: string;
}

/**
 * Powers of 1024, stopping at megabytes: a chip is not where gigabytes belong,
 * and a four-digit megabyte count still reads faster than a unit nobody
 * expects next to a file name.
 */
const UNITS = ["B", "KB", "MB"] as const;

/** Bytes as a chip-sized caption. Anything unmeasurable prints nothing at all. */
function formatSize(bytes: number | undefined): string {
	if (bytes === undefined || !Number.isFinite(bytes) || bytes < 0) return "";
	let scaled = bytes;
	let unit = 0;
	while (scaled >= 1024 && unit < UNITS.length - 1) {
		scaled /= 1024;
		unit += 1;
	}
	// Bytes are whole things; the scaled units keep one decimal, and a trailing
	// `.0` is noise at this size.
	const rounded = unit === 0 ? Math.round(scaled) : Math.round(scaled * 10) / 10;
	return `${rounded} ${UNITS[unit]}`;
}

/** One file riding along with the draft: its name, its size, its upload, its cross. */
export function ComposerAttachment({ attachment, onRemove, className }: ComposerAttachmentProps) {
	// Undefined when the chip is used outside a Composer: it then relies on
	// `onRemove` alone, and goes inert without one rather than throwing.
	const composer = useContext(COMPOSER_CONTEXT_KEY);
	const playCue = useSoundCue(composer?.sound);

	const status = attachment.status;
	const uploading = status === "uploading";
	const failed = status === "error";
	// Out-of-range progress is a consumer bug, not a reason to paint a bar past
	// the end of the chip.
	const percent = Math.round(Math.min(1, Math.max(0, attachment.progress ?? 0)) * 100);
	const size = formatSize(attachment.size);
	const removeLabel = `Remove ${attachment.name}`;

	// A remove button with nothing to call is a lie, and so is a live one inside a
	// composer that has been switched off.
	const removable = onRemove !== undefined || composer !== undefined;
	const removeDisabled = !removable || (composer?.disabled ?? false);

	function remove() {
		// The native `disabled` attribute already blocks a real click, but a
		// synthetic dispatch — in a test, or from any other caller — walks
		// straight past it, so the handler guards again rather than trusting the
		// attribute alone (see Button's `handleClick`).
		if (removeDisabled) return;
		playCue("press");
		// The prop wins outright: a consumer that passes one is running its own
		// upload bookkeeping and will drop the entry itself.
		if (onRemove) {
			onRemove(attachment.id);
			return;
		}
		composer?.removeAttachment(attachment.id);
	}

	return (
		<div
			className={cn(
				"ft-composer-attachment relative flex max-w-full min-w-0 items-center gap-1.5 py-1 pr-1 pl-1.5 text-xs",
				className,
				failed && "ft-failed"
			)}
			data-status={status}
			aria-busy={uploading ? "true" : undefined}
		>
			{attachment.previewUrl ? (
				// Decorative: the file name sits right beside it and says the same thing.
				<img
					className="ft-composer-attachment-thumb size-5 shrink-0 rounded object-cover"
					src={attachment.previewUrl}
					alt=""
				/>
			) : (
				<svg
					className="size-3.5 shrink-0"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth="1.75"
					strokeLinecap="round"
					strokeLinejoin="round"
					aria-hidden="true"
				>
					<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5z" />
					<path d="M14 2v6h6" />
				</svg>
			)}

			<span className="ft-composer-attachment-name max-w-32 truncate" title={attachment.name}>
				{attachment.name}
			</span>

			{size ? (
				<span className="ft-composer-attachment-size text-foreground/70 shrink-0 tabular-nums">
					{size}
				</span>
			) : null}

			{/* The tint is the only other thing that says so, and it says it to no one. */}
			{failed ? <span className="sr-only">Upload failed</span> : null}

			<button
				type="button"
				className="ft-composer-attachment-remove hover:bg-muted focus-visible:ring-ring inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-40"
				disabled={removeDisabled}
				aria-label={removeLabel}
				title={removeLabel}
				onClick={remove}
			>
				<svg
					className="size-3"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth="2.5"
					strokeLinecap="round"
					strokeLinejoin="round"
					aria-hidden="true"
				>
					<path d="M18 6 6 18" />
					<path d="m6 6 12 12" />
				</svg>
			</button>

			{uploading ? (
				<span
					className="ft-composer-attachment-track"
					role="progressbar"
					aria-label={`Uploading ${attachment.name}`}
					aria-valuemin={0}
					aria-valuemax={100}
					aria-valuenow={percent}
				>
					<span className="ft-composer-attachment-bar" style={{ width: `${percent}%` }} />
				</span>
			) : null}
		</div>
	);
}

/**
 * Props for ComposerAttachments
 */
export interface ComposerAttachmentsProps {
	/** Replaces the default chips. The add button and its file input stay. */
	children?: ReactNode;
	/** Accessible name and tooltip for the add button. */
	addLabel?: string;
	/** `accept` for the file picker, e.g. `"image/*,.pdf"`. Omitted by default. */
	accept?: string;
	/** Whether one pick may carry several files. */
	multiple?: boolean;
	/** Additional CSS classes */
	className?: string;
}

/** The chip row and the paperclip that fills it. */
export function ComposerAttachments({
	children,
	addLabel = "Attach files",
	accept,
	multiple = true,
	className,
}: ComposerAttachmentsProps) {
	// Undefined when the row is used outside a Composer: there is then nothing to
	// list and nowhere to send a pick, so it renders nothing rather than throwing.
	const composer = useContext(COMPOSER_CONTEXT_KEY);

	// Only ever reached imperatively, from the add button's click, so a plain ref
	// is enough — no hook is keyed on the node's existence (convention C-1).
	const inputRef = useRef<HTMLInputElement | null>(null);

	const attachments = composer?.attachments.current ?? [];
	const disabled = composer?.disabled ?? false;
	// An empty row inside a composer still earns its line — that is where the
	// paperclip lives. An empty row outside one is a button that could not work.
	const empty = composer === undefined && attachments.length === 0;

	function pick() {
		// The real picker is the hidden input; the button exists to be named,
		// focusable, and styled like the rest of the composer chrome.
		inputRef.current?.click();
	}

	function handleChange(event: ChangeEvent<HTMLInputElement>) {
		const el = event.currentTarget;
		const files = Array.from(el.files ?? []);
		// Cleared before anything else: re-picking the same file fires no second
		// change event while the input still holds the first pick, and a consumer
		// that rejects an upload would be stuck with it.
		el.value = "";
		if (files.length === 0) return;
		composer?.addFiles(files);
	}

	// Two uploads of the same file can arrive carrying the same id, and a duplicate
	// key is a crash — so the second and later sightings of an id take an
	// occurrence suffix. The first sighting keeps the bare id, which is what holds
	// a chip's identity steady when a chip ahead of it is removed: keying on the
	// position would change every key after the gap and replay the enter keyframe
	// down the whole tail of the row.
	const seen = new Map<string, number>();
	const keyed = attachments.map((attachment) => {
		const occurrence = seen.get(attachment.id) ?? 0;
		seen.set(attachment.id, occurrence + 1);
		return {
			attachment,
			key: occurrence === 0 ? attachment.id : `${attachment.id}#${occurrence}`,
		};
	});

	if (empty) return null;

	return (
		<div className={cn("ft-composer-attachments flex flex-wrap items-center gap-1.5", className)}>
			{children ??
				keyed.map(({ attachment, key }) => (
					<div key={key} className="ft-composer-attachment-slot flex min-w-0">
						<ComposerAttachment attachment={attachment} />
					</div>
				))}

			<button
				type="button"
				className="ft-composer-attach text-foreground/70 hover:bg-muted hover:text-foreground focus-visible:ring-ring inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-40"
				disabled={disabled}
				aria-label={addLabel}
				title={addLabel}
				onClick={pick}
			>
				<svg
					className="size-4"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth="1.75"
					strokeLinecap="round"
					strokeLinejoin="round"
					aria-hidden="true"
				>
					<path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
				</svg>
			</button>

			{/* Out of the tab order and out of the accessibility tree: the button above
			    is the control, and two names for one picker is one too many. */}
			<input
				ref={inputRef}
				className="ft-composer-file-input"
				type="file"
				accept={accept}
				multiple={multiple}
				disabled={disabled}
				tabIndex={-1}
				aria-hidden="true"
				onChange={handleChange}
			/>
		</div>
	);
}

// Ids for components that need to wire up aria-labelledby / aria-describedby
// without colliding across instances.
//
// Two generators, and the choice between them is not a matter of taste:
//
// `useFancyId()` is THE id source a component reaches for. It wraps React's
// `useId()`, so the id is identical in the server HTML and in the hydration
// render — the counterpart of the Svelte side's `$props.id()`. Derive every
// sub-id by suffixing one seed (`${id}-description`, `${id}-error`) rather
// than calling it once per id.
//
// `uid()` is the module-scoped counter, kept for an id minted inside an event
// handler or an effect. CLIENT-ONLY, and it throws rather than letting the
// mistake through: the counter is shared by every request on a long-lived
// server while a freshly loaded client bundle always restarts at 1, so an id
// generated during SSR would never match the one the client regenerates on
// hydration.
//
// The output of `useFancyId()` is NOT transformed. React's ids contain
// delimiters (`:r0:` on 18, `«r0»` on 19) which are legal in `id`/`aria-*`
// and in `getElementById`, and illegal in an unescaped `querySelector` — so
// no id from here may ever become a CSS selector.


let n = 0;

/**
 * A unique, SSR-stable id string for the calling component instance, e.g.
 * "fui-«r0»". Stable across the server render and hydration, and stable for
 * the life of the component.
 *
 * Call it once and suffix the result for every id the component needs; a
 * second call is a second seed, not a second id off the same one.
 *
 * @param prefix - Prefix for the generated id (defaults to "fui").
 */
export function useFancyId(prefix = "fui"): string {
	const id = useId();
	return `${prefix}-${id}`;
}

/**
 * Returns a unique, stable id string, e.g. "fui-1", "fui-2", ...
 *
 * Client-only: throws when called on the server, since the id produced
 * there would not match the one the client regenerates on hydration. Call
 * this only from browser-only code paths (effects, event handlers) — use
 * `useFancyId()` for ids that must survive SSR + hydration.
 *
 * @param prefix - Prefix for the generated id (defaults to "fui").
 */
export function uid(prefix = "fui"): string {
	if (typeof window === "undefined") {
		throw new Error(
			"uid() is client-only and must not be called during SSR; use useFancyId() for SSR-stable ids."
		);
	}

	n += 1;
	return `${prefix}-${n}`;
}

/**
 * Floating element positioning — the DOM-observing half of `float.ts`.
 *
 * `attachFloat` is the framework-free core (the Svelte `float` action's exact
 * body, ported as-is: same rAF coalescing, same ResizeObserver watch on the
 * float and its anchor, same visibility hiding while a getter anchor has
 * nothing to point at). `useFloat` is a thin React binding on top, shaped
 * like `use-anchor-position.ts`: a node-first hook that mounts and destroys
 * the core in a layout effect (a post-paint position is a visible jump from
 * the origin) and returns the placement as actually resolved.
 */


const DEFAULT_PLACEMENT: FloatPlacement = "bottom-start";

// =============================================================================
// Core (verbatim body of the Svelte `float` action)
// =============================================================================

/**
 * Internal-only extension of `FloatOptions`: a hook can't observe the
 * placement `attachFloat` writes onto `node.dataset.placement` without a
 * callback, so the hook layer threads one through here. Not part of the
 * public `FloatOptions` shape — the ported action test never passes it, and
 * omitting it reproduces the exact original behaviour.
 */
interface AttachFloatOptions extends FloatOptions {
	onPlacement?: (placement: FloatPlacement) => void;
}

export interface FloatHandle {
	/** Swaps the options and re-syncs — the action's `update` under a new name. */
	update(next: AttachFloatOptions): void;
	/** Detaches every listener/observer and strips the node's own styles. */
	destroy(): void;
}

function readAnchor(anchor: FloatOptions["anchor"]): FloatRect | null {
	if (typeof anchor === "function") return anchor();
	if (typeof (anchor as HTMLElement).getBoundingClientRect === "function") {
		const { x, y, width, height } = (anchor as HTMLElement).getBoundingClientRect();
		return { x, y, width, height };
	}
	return anchor as FloatRect;
}

function anchorElement(anchor: FloatOptions["anchor"]): HTMLElement | null {
	if (typeof anchor !== "object" || anchor === null) return null;
	return typeof (anchor as HTMLElement).getBoundingClientRect === "function"
		? (anchor as HTMLElement)
		: null;
}

/**
 * Positions `node` with `position: fixed` against a live anchor, using
 * `computeFloatPosition`. Recomputes on scroll/resize (coalesced into one
 * rAF) and on a ResizeObserver watching both the float and its anchor
 * element. SSR-safe: does nothing when `window` is unavailable.
 */
export function attachFloat(node: HTMLElement, opts: AttachFloatOptions): FloatHandle {
	if (typeof window === "undefined") {
		return { update() {}, destroy() {} };
	}

	let options = opts;
	let frame: number | null = null;
	let listening = false;
	let sizes: ResizeObserver | null = null;
	let reportedPlacement: FloatPlacement | null = null;

	const position = () => {
		// Out of flow *before* the anchor is measured. A float rendered as a
		// sibling of its anchor still occupies a slot in the layout until this
		// line runs, and that slot pushes the anchor somewhere it will not be
		// once the float is fixed — so a rect read first describes a position
		// that no longer exists, and the float lands beside it for good.
		node.style.position = "fixed";
		node.style.visibility = "";

		const anchor = readAnchor(options.anchor);
		if (!anchor) {
			node.style.visibility = "hidden";
			return;
		}
		// Still ahead of the node's own measurement: a forced width changes how
		// the content wraps, and therefore the height the placement is computed
		// from.
		node.style.width = options.matchWidth ? `${anchor.width}px` : "";

		const box = node.getBoundingClientRect();
		const { top, left, placement } = computeFloatPosition(
			anchor,
			{ width: box.width, height: box.height },
			{ width: window.innerWidth, height: window.innerHeight },
			{
				placement: options.placement ?? "bottom-start",
				offset: options.offset ?? 6,
				padding: options.padding ?? 8,
			}
		);
		node.style.top = `${top}px`;
		node.style.left = `${left}px`;
		node.dataset.placement = placement;

		if (placement !== reportedPlacement) {
			reportedPlacement = placement;
			options.onPlacement?.(placement);
		}
	};

	const schedule = () => {
		if (frame !== null) return;
		frame = requestAnimationFrame(() => {
			frame = null;
			position();
		});
	};

	/*
	 * Scroll and resize only cover the viewport moving under the pair. A menu
	 * whose results arrive asynchronously, a font swap, or an anchor that grows
	 * changes the geometry with no global event to hear, leaving the float
	 * stale against its anchor or overflowing the edge it was flipped away
	 * from. Re-observed on every sync because `update` may hand over another
	 * anchor.
	 */
	const observeSizes = () => {
		if (typeof ResizeObserver === "undefined") return;
		sizes ??= new ResizeObserver(schedule);
		sizes.disconnect();
		sizes.observe(node);
		const anchor = anchorElement(options.anchor);
		if (anchor) sizes.observe(anchor);
	};

	const listen = (on: boolean) => {
		if (on === listening) return;
		listening = on;
		if (on) {
			window.addEventListener("scroll", schedule, { capture: true, passive: true });
			window.addEventListener("resize", schedule, { passive: true });
		} else {
			window.removeEventListener("scroll", schedule, { capture: true });
			window.removeEventListener("resize", schedule);
			sizes?.disconnect();
			sizes = null;
		}
	};

	const reset = () => {
		if (frame !== null) cancelAnimationFrame(frame);
		frame = null;
		node.style.position = "";
		node.style.top = "";
		node.style.left = "";
		node.style.width = "";
		node.style.visibility = "";
		delete node.dataset.placement;
	};

	const sync = () => {
		if (options.enabled === false) {
			listen(false);
			reset();
			return;
		}
		listen(true);
		observeSizes();
		position();
	};

	sync();

	return {
		update(next: AttachFloatOptions) {
			options = next;
			sync();
		},
		destroy() {
			listen(false);
			sizes?.disconnect();
			sizes = null;
			// `reset()` rather than an inline frame cancel: it cancels the same
			// pending frame AND strips `position`/`top`/`left`/`width`/
			// `visibility` and `data-placement`, which is what this handle's
			// own documentation promises and what the `enabled: false` path
			// already does through `sync()`. A destroy that only unhooks
			// leaves a node the caller keeps mounted fixed at its last
			// coordinates, sized to an anchor it no longer tracks.
			//
			// DIVERGENCE from the Svelte action, deliberate: there, destroy
			// coincides with the node's removal, so the leftovers are
			// unobservable.
			reset();
		},
	};
}

// =============================================================================
// Hook
// =============================================================================

export interface UseFloatResult {
	/** The placement as actually resolved — flipped when the requested side ran out of room. */
	readonly placement: FloatPlacement;
}

/**
 * Positions `node` with `position: fixed` against `options.anchor`. Mirrors
 * `useAnchorPosition`'s shape: one layout effect keyed `[node]` mounts and
 * destroys the core, a second re-syncs whenever an option that affects
 * geometry changes, and the resolved placement is returned rather than
 * discarded — the same collapse `useAnchorPosition`'s `onPlacement` return
 * value buys its own callers.
 */
export function useFloat(node: HTMLElement | null, options: FloatOptions): UseFloatResult {
	const handleRef = useRef<FloatHandle | null>(null);
	const [placement, setPlacement] = useState<FloatPlacement>(options.placement ?? DEFAULT_PLACEMENT);
	const onPlacement = useEventCallback((next: FloatPlacement) => setPlacement(next));

	// Mount/destroy the core once per node. The update effect below runs on
	// the same commit and re-syncs against the current options immediately,
	// so this only ever positions with a momentarily stale option set when
	// both effects fire together at mount — exactly the anchor-position
	// pattern this hook mirrors.
	useIsomorphicLayoutEffect(() => {
		if (!node) return;
		const handle = attachFloat(node, { ...options, onPlacement });
		handleRef.current = handle;
		return () => {
			handle.destroy();
			handleRef.current = null;
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [node]);

	useIsomorphicLayoutEffect(() => {
		handleRef.current?.update({ ...options, onPlacement });
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [
		node,
		options.anchor,
		options.placement,
		options.offset,
		options.padding,
		options.matchWidth,
		options.enabled,
		onPlacement,
	]);

	return { placement };
}

// Re-exported so a consumer of the hook module never needs a second import
// from "./float.js" for the option/placement types it already has to name.

/**
 * Props for ComposerCommandMenu
 */
export interface ComposerCommandMenuProps {
	/** The character that opens the menu — `/` for commands, `@` for mentions. */
	trigger: string;
	/** Everything the menu can offer, before filtering. */
	items: CommandItemData[];
	/**
	 * Handles a picked item. Defaults to completing the trigger token with the
	 * item's label. `query` is what had been typed after the trigger.
	 */
	onSelect?: (
		item: CommandItemData,
		ctx: { insertText: (text: string, replaceTriggerToken?: boolean) => void; query: string }
	) => void;
	/** Decides which items survive the query. Defaults to a case-insensitive label/description match. */
	filter?: (item: CommandItemData, query: string) => boolean;
	/** Shown in place of the rows when nothing matches. */
	empty?: ReactNode;
	/** How many matches the menu shows at once. */
	maxItems?: number;
	/** What this menu offers: its accessible name, and the noun it is counted in. */
	label?: string;
	/** Additional CSS classes */
	className?: string;
}

/** Anchors the float before the caret has ever been measured. */
const ORIGIN: FloatRect = { x: 0, y: 0, width: 0, height: 0 };

function defaultFilter(item: CommandItemData, text: string): boolean {
	if (text === "") return true;
	const needle = text.toLowerCase();
	return (
		item.label.toLowerCase().includes(needle) ||
		(item.description?.toLowerCase().includes(needle) ?? false)
	);
}

/**
 * Take the key away from everything else.
 *
 * `preventDefault` alone is not enough: the input's Enter-to-send handler never
 * asks whether the event was already handled, and it is registered further up
 * the tree, so the event has to stop travelling.
 */
function consume(event: KeyboardEvent) {
	event.preventDefault();
	event.stopPropagation();
}

/**
 * A completion list that opens on a trigger token in the composer's draft.
 *
 * The menu element arrives through the ref channel rather than a `ref` prop,
 * per PORTING.md — the source declares `ref = $bindable(null)`. It is null
 * whenever the menu is closed, because it is not rendered then.
 */
export const ComposerCommandMenu = forwardRef<HTMLDivElement, ComposerCommandMenuProps>(
	function ComposerCommandMenu(
		{ trigger, items, onSelect, filter, empty, maxItems = 8, label = "Commands", className },
		forwardedRef
	) {
		// Undefined outside a Composer: the menu then has no textarea to watch and
		// renders nothing at all, rather than throwing on a missing provider.
		const composer = useContext(COMPOSER_CONTEXT_KEY);
		const playCue = useSoundCue(composer?.sound);

		const uid = useFancyId();
		const listId = `${uid}-list`;

		const textarea = composer?.textareaRef.current ?? null;
		// A composer that is off or streaming takes no dictation: completing into it
		// would write through a textarea the reader cannot type in.
		const inert = (composer?.disabled ?? false) || (composer?.streaming ?? false);

		const [open, setOpen] = useState(false);
		const [query, setQuery] = useState("");
		/** Where the open token starts, or -1. This is what "the same token" means. */
		const [tokenStart, setTokenStart] = useState(-1);
		/** The token Escape dismissed, so it does not spring back on the next keystroke. */
		const [dismissedStart, setDismissedStart] = useState(-1);
		const [activeIndex, setActiveIndex] = useState(0);

		// The node, not a ref: the float below is keyed on it, and the menu only
		// exists while it is open — exactly the conditional node a `[]`-deps effect
		// reading a ref would miss (convention C-1). Composed above the early
		// return, never inside the JSX after it (convention C-2).
		const [menuEl, menuRef] = useElementRef<HTMLDivElement>();
		const ref = useComposedRefs(forwardedRef, menuRef);

		const matches = items.filter((item) => (filter ?? defaultFilter)(item, query));
		const visible = matches.slice(0, Math.max(0, maxItems));
		// The stored index is a wish; this is what it can actually be once the query
		// has shortened the list under it.
		const active = visible.length === 0 ? -1 : Math.min(activeIndex, visible.length - 1);

		// A getter, not a rect measured once when the token opened: the float
		// re-reads its anchor on every scroll and resize, and a frozen rect would
		// send it repositioning against where the caret used to be.
		const anchor = useMemo(() => {
			const el = textarea;
			const start = tokenStart;
			return (): FloatRect => (el && start >= 0 ? measureCaretRect(el, start) : ORIGIN);
		}, [textarea, tokenStart]);
		useFloat(menuEl, { anchor, placement: "top-start", offset: 6 });

		/**
		 * The menu never takes focus — the reader is typing, and a completion list
		 * that steals the caret would break the very sentence it is completing. That
		 * rules out the usual combobox wiring, which needs `role`, `aria-expanded`,
		 * `aria-controls` and `aria-activedescendant` on the input itself, and this
		 * component is in no position to put them there: the textarea belongs to
		 * `ComposerInput`, and reaching across to rewrite another component's
		 * attributes from a sibling is exactly the kind of spooky action a compound
		 * component should not do (it would also fight that component's own renders).
		 *
		 * So the announcement is made out loud instead, through a live region that is
		 * always in the DOM — a region inserted at the same moment as its text usually
		 * goes unread. The tradeoff is real: a screen-reader user hears how many
		 * matches there are and that the arrows do something, but cannot hear each row
		 * as it becomes active. Pointer and sighted-keyboard users lose nothing.
		 *
		 * The rows still carry stable ids, so a consumer who owns their own input part
		 * — and may therefore write to it — can read the menu through `ref`, point
		 * `aria-activedescendant` at the selected row, and have the full pattern.
		 */
		const announcement = (() => {
			if (!open) return "";
			const noun = label.toLowerCase();
			const word = visible.length === 1 && noun.endsWith("s") ? noun.slice(0, -1) : noun;
			return `${visible.length} ${word} available, use the arrow keys`;
		})();

		const close = useEventCallback(() => {
			setOpen(false);
			setTokenStart(-1);
		});

		/**
		 * Re-read the draft and decide whether the menu belongs on screen.
		 *
		 * Called from the textarea's own events rather than from an effect: the caret
		 * is not reactive state, so nothing would wake an effect when it moves.
		 */
		const sync = useEventCallback(() => {
			const el = textarea;
			if (!el || inert) {
				close();
				return;
			}
			const end = el.selectionEnd ?? el.value.length;
			// Mid-selection there is no caret to complete at, only a range.
			if ((el.selectionStart ?? end) !== end) {
				close();
				return;
			}

			const token = findTriggerToken(el.value, end, trigger);
			if (!token) {
				// Outside any token, a dismissal has nothing left to apply to: coming
				// back to the same spot should open the menu again.
				setDismissedStart(-1);
				close();
				return;
			}
			if (token.start === dismissedStart) {
				setOpen(false);
				return;
			}
			// A different token, or a different query within it, starts the list again
			// from the top — the row that was active may not even be in it any more.
			if (token.start !== tokenStart || token.query !== query) setActiveIndex(0);
			// Anchored to the trigger character, not to the caret: the menu then holds
			// still while the query is typed instead of crawling along with it. The
			// anchor getter above reads this position live.
			setTokenStart(token.start);
			setQuery(token.query);
			setOpen(true);
		});

		const move = useEventCallback((delta: number) => {
			const count = visible.length;
			if (count === 0) return;
			const from = active < 0 ? 0 : active;
			setActiveIndex((from + delta + count) % count);
		});

		const select = useEventCallback((item: CommandItemData | undefined) => {
			if (!item) return;
			// The menu's own open/close stay silent — it opens from keystrokes and
			// closes on blur/Escape, not a dismissal the reader triggered — so a pick
			// is the only cue this component ever plays.
			playCue("select");
			const insertText = (text: string, replaceTriggerToken?: boolean) =>
				composer?.insertText(text, replaceTriggerToken);
			if (onSelect) onSelect(item, { insertText, query });
			// The trailing space is part of the completion: it closes the token, which
			// is also what stops the menu from immediately reopening on it.
			else insertText(`${item.label} `, true);
			setDismissedStart(-1);
			close();
		});

		const handleKeydown = useEventCallback((event: KeyboardEvent) => {
			if (!open) return;
			// Mid-composition these keys belong to the IME, which is picking a candidate
			// of its own.
			if (event.isComposing) return;

			if (event.key === "Escape") {
				// Dismissed for this token only. Typing on in it keeps the menu away;
				// starting another one brings it back.
				setDismissedStart(tokenStart);
				close();
				consume(event);
				return;
			}
			if (event.key === "ArrowDown") {
				move(1);
				consume(event);
				return;
			}
			if (event.key === "ArrowUp") {
				move(-1);
				consume(event);
				return;
			}
			if (event.key === "Enter" || event.key === "Tab") {
				// Nothing to complete: Enter goes back to meaning send.
				if (active < 0) return;
				select(visible[active]);
				consume(event);
			}
		});

		const handleBlur = useEventCallback(() => {
			close();
		});

		// Wired here rather than with `on*` props because the element belongs to
		// another component: this part only ever gets handed the node through the
		// context, and it must let go of it just as cleanly. Every handler is
		// identity-stable, so the list of deps is the node and nothing else — one
		// registration per element, whatever the menu's own state does.
		useEffect(() => {
			const el = textarea;
			if (!el) {
				setOpen(false);
				return;
			}
			const doc = el.ownerDocument;
			const handleSelectionChange = () => {
				// `selectionchange` only fires on the document, for every selection on the
				// page: the guard is what makes it mean "the caret moved in *our* input",
				// and it is the only way to notice arrow keys and clicks that move the
				// caret without changing a character.
				if (doc.activeElement === el) sync();
			};

			el.addEventListener("input", sync);
			el.addEventListener("keydown", handleKeydown);
			el.addEventListener("blur", handleBlur);
			doc.addEventListener("selectionchange", handleSelectionChange);
			return () => {
				el.removeEventListener("input", sync);
				el.removeEventListener("keydown", handleKeydown);
				el.removeEventListener("blur", handleBlur);
				doc.removeEventListener("selectionchange", handleSelectionChange);
			};
		}, [textarea, sync, handleKeydown, handleBlur]);

		// Reads the switches, writes only the menu: a composer that goes dark or
		// starts streaming mid-query takes the open menu down with it.
		useEffect(() => {
			if (inert) close();
		}, [inert, close]);

		// The draft can also change under the menu without a keystroke — a submit
		// clearing it, a consumer restoring one — and neither fires `input`. Reading
		// the draft here is what wakes the token search on those writes; `open` is
		// read off a live ref rather than a dependency, so the effect answers to the
		// draft alone and never to the state `sync` itself sets.
		const openLive = useLiveRef(open);
		const draft = composer?.value.current;
		useEffect(() => {
			void draft;
			if (openLive.current) sync();
		}, [draft, openLive, sync]);

		if (!textarea) return null;

		return (
			<>
				{/*
					Only in the DOM while it is open: a closed completion list is not a
					hidden one, it does not exist, and neither its rows nor its live
					geometry should cost anything while the reader is just typing.
				*/}
				{open ? (
					<div
						ref={ref}
						id={listId}
						role="listbox"
						aria-label={label}
						className={cn("ft-composer-command-menu flex flex-col text-sm", className)}
					>
						{visible.length > 0 ? (
							/* Suffixed with the index: two items may arrive carrying the same id. */
							visible.map((item, index) => (
								<button
									key={`${item.id}#${index}`}
									type="button"
									role="option"
									id={`${listId}-${index}`}
									tabIndex={-1}
									aria-selected={index === active}
									className={cn(
										"ft-composer-command flex w-full items-baseline gap-2 rounded-md px-2 py-1.5 text-left",
										index === active && "ft-active"
									)}
									onMouseDown={(event) => event.preventDefault()}
									onClick={() => select(item)}
								>
									<span className="ft-composer-command-label min-w-0 truncate font-medium">
										{item.label}
									</span>
									{item.description ? (
										/*
											`text-foreground/70` rather than `text-muted-foreground`: this
											text sits on the menu's own opaque surface, and on the tinted
											active row above it, where the muted token drops under 4.5:1.
											See the note on `.ft-active` for the arithmetic.
										*/
										<span className="text-foreground/70 min-w-0 flex-1 truncate text-xs">
											{item.description}
										</span>
									) : null}
									{item.hint ? (
										<span className="text-foreground/70 ml-auto flex-none font-mono text-xs">
											{item.hint}
										</span>
									) : null}
								</button>
							))
						) : empty ? (
							empty
						) : (
							<p className="text-foreground/70 px-2 py-1.5 text-xs italic">No matches.</p>
						)}
					</div>
				) : null}

				{/* Mounted whether or not the menu is: see the note on `announcement`. */}
				<div className="sr-only" role="status" aria-live="polite">
					{announcement}
				</div>
			</>
		);
	}
);

/**
 * Props for ComposerModelPicker
 */
interface ComposerModelPickerOwnProps {
	/** The models on offer. An empty list leaves the picker inert. */
	models: ModelOptionData[];
	/**
	 * The selected model's id. Controlled when passed — report the pick back
	 * through `onValueChange`; leave it out and the picker keeps its own copy.
	 * Falls back to the first model.
	 */
	value?: string;
	/** Called with every pick the picker makes, changed or not — the write-back channel. */
	onValueChange?: (id: string) => void;
	/** Called with the id of a newly picked model. Silent when the pick changes nothing. */
	onChange?: (id: string) => void;
	/** Accessible name for the control and its menu. */
	label?: string;
	/** Additional CSS classes */
	className?: string;
}

/**
 * Native `<button>` attributes and listeners are forwarded to the trigger button; the managed
 * ARIA, state and structural attributes stay the component's.
 */
export interface ComposerModelPickerProps
	extends
		Omit<ComponentPropsWithoutRef<"button">, keyof ComposerModelPickerOwnProps>,
		ComposerModelPickerOwnProps {}

/**
 * The model switcher that lives on the composer's bottom rail.
 *
 * Focus lives on the listbox while the menu is open — the element carrying
 * `aria-activedescendant` has to be the one holding focus — and returns to the
 * trigger when the menu closes on Escape or on a pick. The menu is only in the
 * DOM while it is open, and the one document listener it needs is added on open
 * and taken back on close.
 */
export function ComposerModelPicker({
	models,
	value: valueProp,
	onValueChange,
	onChange,
	label = "Model",
	className,
	onClick,
	onKeyDown,
	...rest
}: ComposerModelPickerProps) {
	// Undefined when the picker is used outside a Composer: it then behaves as a
	// standalone select rather than throwing, and nothing switches it off.
	const composer = useContext(COMPOSER_CONTEXT_KEY);
	const playCue = useSoundCue(composer?.sound);

	const uid = useFancyId();
	const menuId = `${uid}-menu`;
	// Ids are built from the position, not from the model's own id: two entries
	// arriving with the same id — a duplicated tier, a badly deduplicated list —
	// would otherwise both answer to the same `aria-activedescendant`.
	const optionId = (index: number) => `${uid}-option-${index}`;

	// The source's `value` is `$bindable()`: a consumer can bind it, or leave it
	// alone and let the picker keep writing its own copy. React has no such
	// channel, so the prop is controlled when it is passed and the local copy
	// takes over when it is not. Either way `onValueChange` fires with the pick.
	const [uncontrolledValue, setUncontrolledValue] = useState<string | undefined>(undefined);
	const value = valueProp !== undefined ? valueProp : uncontrolledValue;

	const [open, setOpen] = useState(false);
	const [activeIndex, setActiveIndex] = useState(0);
	const [triggerEl, triggerRef] = useElementRef<HTMLButtonElement>();
	const [menuEl, menuRef] = useElementRef<HTMLDivElement>();

	// Read by the long-lived closures below — the document listener that must be
	// registered exactly once per open, and the anchor getter the float re-reads
	// on every scroll tick — so neither is rebuilt when an element arrives.
	const triggerLive = useLiveRef(triggerEl);
	const menuLive = useLiveRef(menuEl);

	// An unset `value` means "whichever model comes first", so the picker can be
	// dropped in without the consumer having to seed the binding.
	const selectedId = value ?? models[0]?.id;
	// Deliberately not falling back to the first model: a `value` naming something
	// that is not on offer shows the bare label instead of quietly claiming a
	// model the consumer never selected.
	const selected = models.find((model) => model.id === selectedId);
	const activeId = models[activeIndex] ? optionId(activeIndex) : undefined;
	// Nothing to choose from is as inert as a composer that is switched off.
	const isDisabled = (composer?.disabled ?? false) || models.length === 0;

	function applyValue(next: string) {
		if (valueProp === undefined) setUncontrolledValue(next);
		onValueChange?.(next);
	}

	const openMenu = useEventCallback(() => {
		if (isDisabled || open) return;
		// The menu opens on the model in force, so Enter without touching an arrow
		// is a no-op rather than a silent switch to whatever sits at the top.
		const current = models.findIndex((model) => model.id === selectedId);
		setActiveIndex(current >= 0 ? current : 0);
		setOpen(true);
		playCue("open");
	});

	// `reason` distinguishes a commit-flavoured close (a model was just picked)
	// from a plain dismiss (Escape, Tab, an outside press, or the trigger
	// toggling the menu shut). Only a dismiss plays `close` — a commit already
	// played `select` inside `select()` below, and the contract is one cue per
	// interaction, never both.
	const closeMenu = useEventCallback(
		(returnFocus: boolean, reason: "commit" | "dismiss" = "dismiss") => {
			if (!open) return;
			setOpen(false);
			if (reason === "dismiss") playCue("close");
			// Focus was moved into the listbox on open; leaving it there would drop the
			// keyboard user at the top of the document when the listbox disappears.
			if (returnFocus) triggerLive.current?.focus();
		}
	);

	const move = useEventCallback((delta: number) => {
		if (models.length === 0) return;
		// Wraps: the list is short, and a menu that dead-ends at its last entry
		// makes the reader reverse direction to reach the option one step past it.
		setActiveIndex((index) => (index + delta + models.length) % models.length);
	});

	const select = useEventCallback((index: number) => {
		const model = models[index];
		if (!model || isDisabled) return;
		const changed = model.id !== selectedId;
		applyValue(model.id);
		// Re-picking the model already in force plays no `select` — same as
		// `onChange` below — and the menu closes as a dismissal instead, with
		// `close`, rather than in silence (RadioGroup/Select parity).
		if (changed) playCue("select");
		closeMenu(true, changed ? "commit" : "dismiss");
		// `onChange` reports a change, not an interaction: re-picking the model
		// already in force has nothing to announce.
		if (changed) onChange?.(model.id);
	});

	function handleTriggerClick(event: ReactMouseEvent<HTMLButtonElement>) {
		if (isDisabled) return;
		if (open) closeMenu(true);
		else openMenu();
		onClick?.(event);
	}

	function handleTriggerKeydown(event: KeyboardEvent<HTMLButtonElement>) {
		if (isDisabled) return;
		handleTriggerKey(event);
		onKeyDown?.(event);
	}

	function handleTriggerKey(event: KeyboardEvent<HTMLButtonElement>) {
		if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
		// Both arrows open. The menu sits above the composer, which is where "up"
		// expects to find it, and "down" is the habit every native select taught.
		event.preventDefault();
		openMenu();
	}

	function handleMenuKeydown(event: KeyboardEvent<HTMLDivElement>) {
		switch (event.key) {
			case "ArrowDown":
				event.preventDefault();
				move(1);
				break;
			case "ArrowUp":
				event.preventDefault();
				move(-1);
				break;
			case "Enter":
			case " ":
				// preventDefault also stops the browser turning the key into a click on
				// the option button that is about to be removed.
				event.preventDefault();
				select(activeIndex);
				break;
			case "Escape":
				event.preventDefault();
				closeMenu(true);
				break;
			case "Tab":
				// Focus is leaving of its own accord: the menu steps aside and puts
				// focus back on the trigger, so the browser's own Tab — left to run —
				// continues from the picker rather than from the top of the document.
				closeMenu(true);
				break;
		}
	}

	useEffect(() => {
		if (!open) return;
		// mousedown rather than click: the menu has to be gone before the press
		// lands, or a press that starts outside and finishes on the trigger closes
		// and reopens in one gesture.
		const onPointerDown = (event: MouseEvent) => {
			const target = event.target as Node | null;
			if (target && (menuLive.current?.contains(target) || triggerLive.current?.contains(target)))
				return;
			// No focus return: the press is already moving focus somewhere else.
			closeMenu(false);
		};
		// Capture, so a surface that swallows mousedown on the way up cannot pin the
		// menu open. Registered only while open, and retracted the moment it closes.
		document.addEventListener("mousedown", onPointerDown, true);
		return () => document.removeEventListener("mousedown", onPointerDown, true);
	}, [open, closeMenu, menuLive, triggerLive]);

	// A layout effect, so the first painted frame of the opened menu already has
	// focus inside the listbox rather than still on the trigger (contract §4).
	useIsomorphicLayoutEffect(() => {
		if (!open) return;
		// Focus moves into the listbox instead of staying on the trigger: the
		// element pointing at the active option with `aria-activedescendant` must be
		// the element that actually holds focus.
		menuEl?.focus();
	}, [open, menuEl]);

	// Reads the switch, writes only the menu: a composer that goes dark mid-pick
	// takes its menu down with it.
	useEffect(() => {
		if (isDisabled) setOpen(false);
	}, [isDisabled]);

	// The anchor is read through a getter so the float re-measures the trigger on
	// each scroll and resize tick instead of holding a rect that went stale the
	// moment the page moved. Identity-stable, so the float is never re-synced for
	// the getter alone.
	const anchor = useCallback(
		(): FloatRect | null => triggerLive.current?.getBoundingClientRect() ?? null,
		[triggerLive]
	);
	// In the DOM only while it is on screen, so the hook is handed `null` — and
	// does nothing at all — for as long as the menu is closed.
	useFloat(menuEl, { anchor, placement: "top-start", offset: 6 });

	return (
		<>
			<button
				{...rest}
				ref={triggerRef}
				type="button"
				className={cn(
					"ft-composer-model text-foreground/70 hover:bg-muted hover:text-foreground inline-flex max-w-full cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 font-mono text-xs transition-colors focus-visible:outline-none disabled:pointer-events-none disabled:opacity-40",
					className
				)}
				disabled={isDisabled}
				data-open={open ? "" : undefined}
				aria-haspopup="listbox"
				aria-expanded={open}
				aria-controls={open ? menuId : undefined}
				aria-label={selected ? `${label}: ${selected.label}` : label}
				onClick={handleTriggerClick}
				onKeyDown={handleTriggerKeydown}
			>
				<span className="truncate">{selected?.label ?? label}</span>
				{selected?.badge ? (
					<span className="ft-composer-model-badge shrink-0 rounded px-1 py-px text-[0.625rem] tracking-wide">
						{selected.badge}
					</span>
				) : null}
				<svg
					className="ft-composer-model-chevron size-3 shrink-0"
					viewBox="0 0 16 16"
					fill="none"
					stroke="currentColor"
					strokeWidth="1.5"
					strokeLinecap="round"
					strokeLinejoin="round"
					aria-hidden="true"
				>
					<path d="m4 6 4 4 4-4" />
				</svg>
			</button>

			{/*
				In the DOM only while it is on screen. A permanently mounted menu is a
				list of every model on offer that every reader of the page has to step
				past to reach the composer, once per composer.
			*/}
			{open ? (
				<div
					ref={menuRef}
					id={menuId}
					role="listbox"
					tabIndex={-1}
					aria-label={label}
					aria-activedescendant={activeId}
					className="ft-composer-model-menu z-50 max-h-64 min-w-52 overflow-y-auto rounded-lg border p-1 shadow-lg outline-none"
					onKeyDown={handleMenuKeydown}
				>
					{models.map((model, index) => (
						/*
							A button carrying `role="option"`: the row has to be clickable and
							it has to be an option, and starting from a button is what keeps
							the press, the pointer cursor and the disabled semantics native.
							`tabindex="-1"` keeps it out of the tab order, where the listbox
							does the walking.
						*/
						<button
							key={`${model.id}#${index}`}
							type="button"
							role="option"
							tabIndex={-1}
							id={optionId(index)}
							aria-selected={model.id === selectedId}
							data-active={index === activeIndex ? "" : undefined}
							className="ft-composer-model-option flex w-full cursor-pointer flex-col items-start gap-0.5 rounded-md px-2 py-1.5 text-left"
							onClick={() => select(index)}
							onMouseEnter={() => setActiveIndex(index)}
						>
							<span className="flex w-full items-center gap-1.5">
								<span className="truncate text-xs font-medium">{model.label}</span>
								{model.badge ? (
									<span className="ft-composer-model-badge shrink-0 rounded px-1 py-px text-[0.625rem] tracking-wide">
										{model.badge}
									</span>
								) : null}
								{model.id === selectedId ? (
									<svg
										className="ml-auto size-3 shrink-0"
										viewBox="0 0 16 16"
										fill="none"
										stroke="currentColor"
										strokeWidth="2"
										strokeLinecap="round"
										strokeLinejoin="round"
										aria-hidden="true"
									>
										<path d="m3 8.5 3.5 3.5L13 5" />
									</svg>
								) : null}
							</span>
							{model.description ? (
								<span className="ft-composer-model-description text-[0.6875rem] leading-snug">
									{model.description}
								</span>
							) : null}
						</button>
					))}
				</div>
			) : null}
		</>
	);
}

/**
 * Props for ComposerToolbar
 */
export interface ComposerToolbarProps {
	/** The controls on the rail, laid out left to right in source order. */
	children?: ReactNode;
	/** Additional CSS classes */
	className?: string;
}

/**
 * The bottom rail of a composer: one row, one gap, no opinions about what sits
 * on it. A model picker, an attach button and a send button are all just
 * children here, laid out left to right in source order.
 *
 * The trailing spacer convention
 * ------------------------------
 * The rail lays everything out from the left. Anything that belongs on the
 * right — the send button, a token meter — is pushed there by a spacer the
 * integrator writes into `children`, rather than by a second slot this
 * component would have to invent:
 *
 * ```tsx
 * <ComposerToolbar>
 *   <ComposerModelPicker models={models} />
 *   <div className="flex-1" />
 *   <ComposerSubmit />
 * </ComposerToolbar>
 * ```
 *
 * One flexible box, any number of groups, and the split stays visible in the
 * consumer's markup instead of being buried in ours.
 *
 * Deliberately not `role="toolbar"`: that role promises arrow-key roving focus
 * between its controls, and a row that announces itself as a toolbar without
 * implementing that is worse for a keyboard user than a plain row of tab stops.
 */
export function ComposerToolbar({ children, className }: ComposerToolbarProps) {
	return (
		<div className={cn("ft-composer-toolbar flex items-center gap-1", className)}>{children}</div>
	);
}

/**
 * Props for Composer
 */
export interface ComposerProps {
	/**
	 * The draft text. Controlled when passed — report every write through
	 * `onValueChange`; leave it out and the composer keeps its own copy.
	 * Cleared by a successful submit.
	 */
	value?: string;
	/** Called with the draft on every write the composer makes: typing, an insertion, a clear. */
	onValueChange?: (value: string) => void;
	/**
	 * Files riding along with the draft. Controlled when passed — the consumer
	 * owns uploading them and reports removals back through
	 * `onAttachmentsChange`.
	 */
	attachments?: AttachmentData[];
	/** Called with the remaining attachments whenever the composer drops one. */
	onAttachmentsChange?: (attachments: AttachmentData[]) => void;
	/** Blocks typing, sending, and attaching. */
	disabled?: boolean;
	/** A response is arriving: the send button becomes a stop button. */
	streaming?: boolean;
	/** Placeholder for the default input. Ignored once `children` replaces the composition. */
	placeholder?: string;
	/** Called with the trimmed draft and a snapshot of the attachments. */
	onSubmit?: (payload: { text: string; attachments: AttachmentData[] }) => void;
	/** Called when the stop button is pressed while streaming. */
	onStop?: () => void;
	/** Called with the files handed to `addFiles`. Upload them, then push onto `attachments`. */
	onAttach?: (files: File[]) => void;
	/** Replaces the default input-and-send-row composition entirely. */
	children?: ReactNode;
	/** An overlay covering the composer — a voice panel, a drop target, a confirmation. */
	accessory?: ReactNode;
	/** Additional CSS classes */
	className?: string;
	/**
	 * Plays the matching interface cue through the sound controller. Off by
	 * default; only audible once the user has enabled sound.
	 */
	sound?: boolean;
}

/** Shared empty list, so the uncontrolled seed is one allocation for the module. */
const NO_ATTACHMENTS: AttachmentData[] = [];

/**
 * The root of the composer compound: it owns the draft and publishes it.
 *
 * The form element arrives through the ref channel rather than a `ref` prop,
 * per PORTING.md — the source declares `ref = $bindable(null)`.
 */
export const Composer = forwardRef<HTMLFormElement, ComposerProps>(function Composer(
	{
		value: valueProp,
		onValueChange,
		attachments: attachmentsProp,
		onAttachmentsChange,
		disabled = false,
		streaming = false,
		placeholder,
		onSubmit,
		onStop,
		onAttach,
		children,
		accessory,
		className,
		sound = false,
	},
	forwardedRef
) {
	// The source's `value` is `$bindable("")` and `attachments` is
	// `$bindable([])`: a consumer can bind either, or leave it alone and let the
	// component keep writing its own copy. React has no such channel, so each
	// prop is controlled when it is passed and the local copy takes over when it
	// is not. Either way the `on*Change` callback fires with the same payload.
	const playCue = useSoundCue(sound);

	const [uncontrolledValue, setUncontrolledValue] = useState("");
	const value = valueProp !== undefined ? valueProp : uncontrolledValue;

	const [uncontrolledAttachments, setUncontrolledAttachments] =
		useState<AttachmentData[]>(NO_ATTACHMENTS);
	const attachments = attachmentsProp !== undefined ? attachmentsProp : uncontrolledAttachments;

	// Written by ComposerInput through the context, read by insertText's caret
	// arithmetic. A composer with no input part keeps it null and falls back to
	// appending at the end of the draft.
	//
	// The ref holds the element so a write lands the instant it is made — the
	// context object every part reads is rebuilt per render, but this accessor
	// pair is not, so a part that stored it (or a test that captured it) keeps
	// reaching the live element. The state beside it exists only to re-render
	// the parts that render off the element's arrival: the completion menus,
	// which are nothing at all until an input has registered one.
	const textareaElRef = useRef<HTMLTextAreaElement | null>(null);
	const [, setRegisteredTextarea] = useState<HTMLTextAreaElement | null>(null);
	const textareaRef = useConstant(() => ({
		get current(): HTMLTextAreaElement | null {
			return textareaElRef.current;
		},
		set current(next: HTMLTextAreaElement | null) {
			textareaElRef.current = next;
			setRegisteredTextarea(next);
		},
	}));

	// Where insertText wants the caret once its write has reached the DOM, and
	// the render that guarantees the effect below gets a chance to put it there
	// even when the consumer ignores `onValueChange`. The counterpart of the
	// source's `void tick().then(...)`.
	const pendingCaretRef = useRef<{ el: HTMLTextAreaElement; caret: number } | null>(null);
	const [, setCaretNonce] = useState(0);

	function applyValue(next: string) {
		if (valueProp === undefined) setUncontrolledValue(next);
		onValueChange?.(next);
	}

	function applyAttachments(next: AttachmentData[]) {
		if (attachmentsProp === undefined) setUncontrolledAttachments(next);
		onAttachmentsChange?.(next);
	}

	// Every command is identity-stable and always runs the latest render's
	// logic: a part holds one of these across its whole life (a menu's document
	// listener, an input's mount registration) and must never call a closure
	// over a draft that has moved on.
	const submit = useEventCallback(() => {
		// A composer that is off or already busy sends nothing, whatever the draft
		// says — the send button is disabled in both states, but Enter and a
		// programmatic `submit()` reach here too.
		if (disabled || streaming) return;
		const text = value.trim();
		if (text === "" && attachments.length === 0) return;
		// With nobody listening there is nowhere for the draft to go, and clearing
		// it would throw away text the reader has no way of getting back.
		if (!onSubmit) return;
		playCue("press");
		// A copy, so a consumer stashing the payload does not end up holding the
		// live list it is about to mutate.
		onSubmit({ text, attachments: [...attachments] });
		// The text is ours to clear; the attachments belong to the consumer, who
		// alone knows whether an upload is still in flight.
		applyValue("");
	});

	const stop = useEventCallback(() => {
		if (!streaming) return;
		// No handler, no interruption — the cue must not announce a stop that
		// cannot happen (ComposerSubmit disables itself in that state too).
		if (onStop) playCue("press");
		onStop?.();
	});

	const setValue = useEventCallback((next: string) => {
		applyValue(next);
	});

	const insertText = useEventCallback((text: string, replaceTriggerToken = false) => {
		// A composer that is off or already busy takes no dictation either — the
		// textarea is readonly in both states, and a menu writing through the
		// context would be the one way around that.
		if (disabled || streaming) return;
		const current = value;
		const el = textareaElRef.current;
		const rawEnd = el?.selectionEnd;
		const end = typeof rawEnd === "number" ? rawEnd : current.length;
		const rawStart = el?.selectionStart;
		const selectionStart = typeof rawStart === "number" ? Math.min(rawStart, end) : end;

		// The menus' own definition of a token, not a second one that could drift
		// from it: what a menu matched is exactly what a completion overwrites.
		const trigger = replaceTriggerToken ? findTokenStart(current, end) : -1;
		const start = trigger >= 0 ? trigger : selectionStart;
		const trailing = current.slice(end);

		// Completing a token leaves the caret ready for the next word; a plain
		// insert splices exactly what it was handed, and nothing more.
		const needsSpace = trigger >= 0 && !/\s$/.test(text) && !/^\s/.test(trailing);
		const insertion = needsSpace ? `${text} ` : text;
		const caret = start + insertion.length;

		applyValue(`${current.slice(0, start)}${insertion}${trailing}`);

		if (!el) return;
		// The caret can only be placed once the value has reached the DOM, so it
		// waits for the commit. Focus comes back with it: the insertion was almost
		// certainly triggered from a menu that stole it.
		pendingCaretRef.current = { el, caret };
		setCaretNonce((nonce) => nonce + 1);
	});

	const addFiles = useEventCallback((files: File[]) => {
		if (disabled || files.length === 0) return;
		onAttach?.(files);
	});

	const removeAttachment = useEventCallback((id: string) => {
		applyAttachments(attachments.filter((attachment) => attachment.id !== id));
	});

	// No dependency list: the caret restore has to run on the commit that carried
	// the insertion, whichever render that turns out to be. It disarms itself.
	// A layout effect, so the first painted frame after an insertion already has
	// the caret where the source's `tick()` puts it (contract §4).
	useIsomorphicLayoutEffect(() => {
		const pending = pendingCaretRef.current;
		if (!pending) return;
		pendingCaretRef.current = null;
		if (!pending.el.isConnected) return;
		pending.el.focus();
		pending.el.setSelectionRange(pending.caret, pending.caret);
	});

	// Rebuilt every render on purpose: the rebuild is what re-renders the parts
	// reading the draft off it. Never memoise it.
	const context: ComposerContext = {
		value: { current: value },
		attachments: { current: attachments },
		disabled,
		streaming,
		stoppable: typeof onStop === "function",
		sound,
		// Declared read-only on ComposerContext so no other part writes it; the
		// setter exists for ComposerInput alone, which registers its element here
		// on mount. See the note at the top of types.ts.
		textareaRef,
		submit,
		stop,
		setValue,
		insertText,
		addFiles,
		removeAttachment,
	};

	function handleSubmit(event: FormEvent<HTMLFormElement>) {
		// Nothing here navigates: the draft leaves through onSubmit.
		event.preventDefault();
		submit();
	}

	return (
		<COMPOSER_CONTEXT_KEY.Provider value={context}>
			<form
				ref={forwardedRef}
				className={cn(
					"ft-composer relative flex w-full flex-col border p-2",
					className,
					disabled && "ft-composer-disabled"
				)}
				data-streaming={streaming ? "" : undefined}
				onSubmit={handleSubmit}
			>
				{children ?? (
					<>
						<ComposerInput placeholder={placeholder} />
						<div className="mt-2 flex items-center gap-2">
							<div className="flex-1" />
							<ComposerSubmit />
						</div>
					</>
				)}

				{accessory ? (
					<div className="ft-composer-accessory absolute inset-0 z-10">{accessory}</div>
				) : null}
			</form>
		</COMPOSER_CONTEXT_KEY.Provider>
	);
});

// ---- upstream stylesheet (composer-input.css, composer.css, composer-attachment.css, composer-attachments.css, composer-command-menu.css, composer-model-picker.css), mounted once per document ----
const FANCY_UI_STYLES = `/* composer-input.css */
.ft-composer-input {
	/* Kept out of the auto-grow arithmetic: scrollbar-gutter would change the
	   content box mid-measurement. */
	scrollbar-width: thin;
	color: var(--ft-composer-input-color, inherit);
}

/* composer.css */
/*
 * The surface is a form, not a card: it reads as one input the whole row of
 * controls lives inside, which is why the focus ring belongs to the container
 * rather than to the textarea buried in it.
 */
.ft-composer {
	border-radius: var(--ft-composer-radius, 0.75rem);
	border-color: var(--ft-composer-border, color-mix(in oklab, currentColor 14%, transparent));
	background: var(--ft-composer-bg, color-mix(in oklab, currentColor 4%, transparent));
}

.ft-composer:focus-within {
	border-color: var(--ft-composer-border-focus, color-mix(in oklab, currentColor 32%, transparent));
	box-shadow: 0 0 0 1px var(--ft-composer-ring, color-mix(in oklab, currentColor 22%, transparent));
}

.ft-composer-disabled {
	opacity: var(--ft-composer-disabled-opacity, 0.6);
}

@media (prefers-reduced-motion: no-preference) {
	.ft-composer {
		transition:
			border-color 150ms ease,
			box-shadow 150ms ease;
	}
}

/* composer-attachment.css */
.ft-composer-attachment {
	border-radius: var(--ft-composer-attachment-radius, 0.5rem);
	border: 1px solid
		var(--ft-composer-attachment-border, color-mix(in oklab, currentColor 14%, transparent));
	background: var(--ft-composer-attachment-bg, color-mix(in oklab, currentColor 5%, transparent));
}

/*
 * The failed chip is read at the point of use through two hooks: the
 * component's own \`--ft-composer-attachment-error\`, then the \`--ft-status-*\`
 * vocabulary the whole AI family shares, then the literal. Setting either
 * anywhere up the tree retints it without a specificity fight, and the shared
 * one recolours every failure in the family at once.
 */
.ft-composer-attachment.ft-failed {
	--ft-attachment-failed: var(
		--ft-composer-attachment-error,
		var(--ft-status-error, light-dark(oklch(0.5 0.19 25), oklch(0.7 0.18 25)))
	);
	border-color: color-mix(in oklab, var(--ft-attachment-failed) 45%, transparent);
	background: color-mix(in oklab, var(--ft-attachment-failed) 10%, transparent);
	color: var(--ft-attachment-failed);
}

/* Pinned to the chip's own bottom edge: the upload belongs to this file, and
   the row it sits in must not grow a line while the bar is up. */
.ft-composer-attachment-track {
	position: absolute;
	right: 0.25rem;
	bottom: 0.1875rem;
	left: 0.25rem;
	display: block;
	height: var(--ft-composer-attachment-track-height, 2px);
	overflow: hidden;
	border-radius: 9999px;
	background: var(--ft-composer-attachment-track, color-mix(in oklab, currentColor 15%, transparent));
}

.ft-composer-attachment-bar {
	display: block;
	height: 100%;
	border-radius: inherit;
	background: var(
		--ft-composer-attachment-progress,
		var(--ft-status-running, light-dark(oklch(0.5 0.18 265), oklch(0.72 0.15 265)))
	);
}

/*
 * The only thing that moves is the bar catching up to its width. With this
 * rule gone it simply lands there, which is the same information without the
 * travel — nothing here needs a reduced-motion counterpart.
 */
@media (prefers-reduced-motion: no-preference) {
	.ft-composer-attachment-bar {
		transition: width var(--ft-composer-attachment-fill-duration, 220ms)
			cubic-bezier(0.4, 0, 0.2, 1);
	}
}

/* composer-attachments.css */
/* Visually hidden rather than \`display: none\`: a clipped input still opens its
   picker on every engine, and still belongs to the form it sits in. */
.ft-composer-file-input {
	position: absolute;
	width: 1px;
	height: 1px;
	padding: 0;
	margin: -1px;
	overflow: hidden;
	clip-path: inset(50%);
	white-space: nowrap;
	border: 0;
}

/*
 * The entrance belongs to the row, not to the chip: a chip appears because
 * this list grew one. With the rule gone a new chip is simply there, which is
 * the same information without the travel.
 */
@media (prefers-reduced-motion: no-preference) {
	.ft-composer-attachment-slot {
		animation: ft-composer-attachment-enter var(--ft-composer-attachment-enter-duration, 180ms)
			cubic-bezier(0.16, 1, 0.3, 1) both;
	}

	@keyframes ft-composer-attachment-enter {
		from {
			opacity: 0;
			transform: translateY(4px) scale(0.96);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
}

/* composer-command-menu.css */
.ft-composer-command-menu {
	z-index: var(--ft-composer-menu-z, 50);
	min-width: var(--ft-composer-menu-min-width, 14rem);
	max-width: min(var(--ft-composer-menu-max-width, 24rem), calc(100vw - 1rem));
	max-height: var(--ft-composer-menu-max-height, 15rem);
	overflow-y: auto;
	gap: 0.0625rem;
	border-radius: var(--ft-composer-menu-radius, 0.625rem);
	border: 1px solid
		var(--ft-composer-menu-border, color-mix(in oklab, currentColor 14%, transparent));
	/* Opaque on purpose: the menu covers the draft it is completing, and a
	   translucent one would leave the reader deciphering two texts at once. */
	background: var(--ft-composer-menu-bg, light-dark(oklch(1 0 0), oklch(0.21 0.01 264)));
	box-shadow: var(--ft-composer-menu-shadow, 0 10px 30px -12px rgb(0 0 0 / 0.45));
	padding: 0.25rem;
	scrollbar-width: thin;
}

/*
 * The active row is the one Enter would take, and it is set by the arrow keys
 * rather than by the pointer — so it is painted, not left to \`:hover\`. Hover
 * gets the same tint at half strength so the pointer still has a target.
 */
.ft-composer-command {
	color: var(--ft-composer-menu-color, inherit);
}

.ft-composer-command:hover {
	background: var(--ft-composer-menu-hover, color-mix(in oklab, currentColor 6%, transparent));
}

/*
 * Eleven percent of the row's own colour is the strongest tint the secondary
 * text can still be read on. The description and the hint are \`foreground/70\`,
 * which lands at #5F5F5F over the tinted row on a light menu (4.5:1 needs
 * #767676 or darker there) and at #C2C2C2 on a dark one — 5.2:1 and 5.8:1,
 * both clear of the 4.5:1 a 12px caption owes. Pushing the tint further, or
 * putting the muted token back on these two spans, drops the description under
 * the threshold on exactly the row the reader is about to take.
 */
.ft-composer-command.ft-active {
	background: var(--ft-composer-menu-active, color-mix(in oklab, currentColor 11%, transparent));
}

@media (prefers-reduced-motion: no-preference) {
	.ft-composer-command {
		transition: background-color 120ms ease;
	}
}

/* composer-model-picker.css */
/*
 * The floating surface reads its colours at the point of use with a fallback
 * rather than declaring them on a root, so a value set anywhere up the tree —
 * a wrapper's \`style\`, a theme class, \`:root\` — wins without having to
 * out-specify these rules.
 */
/*
 * The rail's controls sit on the composer's own tinted surface, not on the
 * page, so the ring has to be read against that surface rather than against
 * white. Fifty-five percent of the row's colour lands at #828282 on the light
 * composer (3.5:1) and #9E9E9E on the dark one (5.1:1); a 1px ring in the
 * theme's \`--ring\` token measured 2.4:1 there, under the 3:1 a control's focus
 * indicator owes. Two pixels rather than one for the same reason a thin ring
 * disappears against a tint: the ring is the only thing saying where focus is.
 */
.ft-composer-model:focus-visible {
	box-shadow: 0 0 0 2px
		var(--ft-composer-control-ring, color-mix(in oklab, currentColor 55%, transparent));
}

.ft-composer-model-menu {
	max-width: min(20rem, calc(100vw - 1rem));
	background: var(--ft-composer-menu-bg, var(--color-popover, canvas));
	border-color: var(--ft-composer-menu-border, var(--color-border, currentColor));
	color: var(--ft-composer-menu-fg, var(--color-popover-foreground, inherit));
}

/*
 * One highlight for both roads into a row — the arrow keys and the pointer —
 * so the option Enter is about to take is the option under the cursor.
 */
.ft-composer-model-option[data-active] {
	background: var(
		--ft-composer-option-active-bg,
		color-mix(in oklab, currentColor 10%, transparent)
	);
}

.ft-composer-model-description {
	color: var(--ft-composer-menu-muted, color-mix(in oklab, currentColor 60%, transparent));
}

/* Mixed from currentColor, so retinting the picker retints its pills with it. */
.ft-composer-model-badge {
	background: var(--ft-composer-badge-bg, color-mix(in oklab, currentColor 14%, transparent));
	text-transform: uppercase;
}

.ft-composer-model[data-open] .ft-composer-model-chevron {
	transform: rotate(180deg);
}

/*
 * Both movements live entirely inside \`no-preference\`, so reduced motion is
 * not a second variant to keep in sync: the chevron flips and the menu appears,
 * already placed.
 */
@media (prefers-reduced-motion: no-preference) {
	.ft-composer-model-chevron {
		transition: transform 150ms ease;
	}

	.ft-composer-model-menu {
		animation: ft-composer-menu-in 120ms cubic-bezier(0.4, 0, 0.2, 1);
	}
}

@keyframes ft-composer-menu-in {
	from {
		opacity: 0;
		transform: translateY(4px);
	}
	to {
		opacity: 1;
		transform: none;
	}
}`;

if (typeof document !== "undefined" && !document.getElementById("ft-composer-styles")) {
	const style = document.createElement("style");
	style.id = "ft-composer-styles";
	style.textContent = FANCY_UI_STYLES;
	document.head.appendChild(style);
}

export default Composer
