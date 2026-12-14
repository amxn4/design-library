"use client"

// InteractiveHoverButton — fancy-ui (https://github.com/RamaHerbin/fancy-ui, react 0.8.0). MIT License, Copyright (c) 2025 RamaHerbin.
import { useInsertionEffect, useRef, useCallback, useEffect, useMemo, useSyncExternalStore, useState, type RefCallback, type Ref, forwardRef, type ButtonHTMLAttributes, type MouseEvent, type ReactNode } from "react"
import { cn } from "@/lib/utils"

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

function clamp(value: number, min: number, max: number): number {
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
	let masterVolume = clamp(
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

			const volume = clamp(Number.isFinite(options.volume) ? (options.volume as number) : 1, 0, 1);
			const pitch = clamp(Number.isFinite(options.pitch) ? (options.pitch as number) : 0, -24, 24);
			const rate = clamp(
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
			const v = clamp(Number.isFinite(volume) ? volume : 0, 0, 1);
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
 * Declarative event → cue mapping for any element.
 *
 * Semantics:
 * - SSR (`typeof document === "undefined"`) → an inert handle, nothing bound.
 * - Listeners are bound `{ passive: true }`; this module never calls
 *   `preventDefault`/`stopPropagation` — it only listens.
 * - Defaults to `{ click: "press" }`. Hover is opt-in (`on: { pointerenter:
 *   "hover" }`) — a hover cue is a deliberate choice for dense pointer UI, not
 *   something every button should inherit. `on` REPLACES the defaults.
 * - Universal guard: `opts.disabled` or the node matching
 *   `:disabled,[aria-disabled="true"],[data-disabled="true"]` → silent.
 * - Hover guard (pointerenter/mouseenter only), all of which must pass:
 *   · `event.isTrusted` unless `allowUntrusted`;
 *   · `pointerType` is "mouse" or "pen" — a touch tap fires pointerenter and
 *     then click, and one tap must be one cue; "" is a synthesized pointer; a
 *     compatibility mouseenter from a tap carries `sourceCapabilities.firesTouchEvents`;
 *   · a pointer actually moved within the last HOVER_RECENCY_MS — content
 *     scrolling under a stationary pointer also fires pointerenter, and that
 *     is not a hover;
 *   · `relatedTarget` is not inside the node (re-entry from a descendant).
 * - Resolver errors are swallowed — a broken resolver silences that event,
 *   it never throws into the DOM dispatch.
 * - `update()` unbinds every listener and rebinds from the new options.
 *   `destroy()` unbinds every listener.
 */


/** Return a cue to play, or null/undefined to stay silent for this event. */
export type SoundCueResolver = (event: Event) => SoundCue | null | undefined;
export type SoundCueSpec = SoundCue | SoundCueResolver;

export interface SoundFeedbackOptions {
	/**
	 * DOM event name → cue. When omitted the default is `{ click: "press" }`.
	 * When given it REPLACES the defaults — add `pointerenter: "hover"` to opt
	 * into hover feedback.
	 */
	on?: Record<string, SoundCueSpec>;
	/** Skips every cue while true. */
	disabled?: boolean;
	/** Forwarded to `sound.play` for every cue. */
	volume?: number;
	pitch?: number;
	/** Let `isTrusted === false` hover events through (tests, programmatic pointer events). Default false. */
	allowUntrusted?: boolean;
}

/** The handle `attachSoundFeedback` returns — the action's `{ update, destroy }`. */
export interface SoundFeedbackHandle {
	update(next?: SoundFeedbackOptions): void;
	destroy(): void;
}

export const DEFAULT_SOUND_FEEDBACK_ON: Readonly<Record<string, SoundCue>> = Object.freeze({
	click: "press",
});

const HOVER_EVENTS = new Set(["pointerenter", "mouseenter"]);
const HOVER_POINTER_TYPES = new Set(["mouse", "pen"]);
/** A hover needs a pointer that moved this recently; scroll-under enters have no movement. */
const HOVER_RECENCY_MS = 150;

// One document-level pointermove listener shared by every instance that maps a
// hover event, attached with the first and removed with the last.
let lastPointerMoveAt = -Infinity;
let hoverInstances = 0;
function onDocumentPointerMove(): void {
	lastPointerMoveAt = performance.now();
}
function retainHoverTracking(): void {
	if (hoverInstances++ === 0) {
		document.addEventListener("pointermove", onDocumentPointerMove, {
			capture: true,
			passive: true,
		});
	}
}
function releaseHoverTracking(): void {
	if (--hoverInstances === 0) {
		document.removeEventListener("pointermove", onDocumentPointerMove, { capture: true });
		lastPointerMoveAt = -Infinity;
	}
}

/** Test-only: drops the shared pointer-tracking state between tests. Not exported from index.ts. */
export function resetSoundFeedbackForTests(): void {
	if (hoverInstances > 0 && typeof document !== "undefined") {
		document.removeEventListener("pointermove", onDocumentPointerMove, { capture: true });
	}
	hoverInstances = 0;
	lastPointerMoveAt = -Infinity;
}

/** Test-only leak counter for the shared document-level `pointermove` listener. */
export function __soundFeedbackHoverInstances(): number {
	return hoverInstances;
}

/**
 * The framework-free core: binds the mapped listeners to `node` and hands back
 * the action's own `{ update, destroy }`.
 */
export function attachSoundFeedback(
	node: HTMLElement,
	initialOptions?: SoundFeedbackOptions
): SoundFeedbackHandle {
	if (typeof document === "undefined") {
		// The Svelte action returns a bare `{}` off-browser; the typed handle
		// makes that two no-ops instead. Nothing is bound either way.
		return { update() {}, destroy() {} };
	}

	let options = initialOptions ?? {};
	let bound: Array<{ event: string; listener: EventListener }> = [];
	let tracksHover = false;

	function isDisabled(): boolean {
		if (options.disabled) return true;
		return node.matches(':disabled,[aria-disabled="true"],[data-disabled="true"]');
	}

	function isSuppressedHover(event: Event): boolean {
		if (event.isTrusted === false && !options.allowUntrusted) return true;
		const pointerType = (event as PointerEvent).pointerType;
		// pointerenter always carries a pointerType; anything but mouse/pen is a
		// tap or a synthesized pointer. A bare mouseenter has none — then the only
		// tell for a tap is sourceCapabilities.firesTouchEvents.
		if (pointerType !== undefined && !HOVER_POINTER_TYPES.has(pointerType)) return true;
		const capabilities = (
			event as UIEvent & { sourceCapabilities?: { firesTouchEvents?: boolean } }
		).sourceCapabilities;
		if (capabilities?.firesTouchEvents) return true;
		if (performance.now() - lastPointerMoveAt > HOVER_RECENCY_MS) return true;
		const relatedTarget = (event as MouseEvent).relatedTarget;
		if (relatedTarget instanceof Node && node.contains(relatedTarget)) return true;
		return false;
	}

	function makeListener(eventName: string, spec: SoundCueSpec): EventListener {
		return (event: Event) => {
			if (isDisabled()) return;
			if (HOVER_EVENTS.has(eventName) && isSuppressedHover(event)) return;

			let cue: SoundCue | null | undefined;
			try {
				cue = typeof spec === "function" ? spec(event) : spec;
			} catch {
				return;
			}
			if (cue == null) return;
			sound.play(cue, { volume: options.volume, pitch: options.pitch });
		};
	}

	function bind(): void {
		const on = options.on ?? DEFAULT_SOUND_FEEDBACK_ON;
		bound = Object.entries(on).map(([event, spec]) => {
			const listener = makeListener(event, spec);
			node.addEventListener(event, listener, { passive: true });
			return { event, listener };
		});
		tracksHover = bound.some(({ event }) => HOVER_EVENTS.has(event));
		if (tracksHover) retainHoverTracking();
	}

	function unbind(): void {
		for (const { event, listener } of bound) {
			node.removeEventListener(event, listener);
		}
		bound = [];
		if (tracksHover) {
			tracksHover = false;
			releaseHoverTracking();
		}
	}

	bind();

	return {
		update(next?: SoundFeedbackOptions) {
			options = next ?? {};
			unbind();
			bind();
		},
		destroy() {
			unbind();
		},
	};
}

const EMPTY_OPTIONS: SoundFeedbackOptions = {};
/** Not a character any DOM event name contains, so the joined key is unambiguous. */
const EVENT_KEY_SEPARATOR = "\u0000";

/** Duck-typed so it is also correct off-browser, where `Element` may not exist. */
function isElement(value: unknown): value is HTMLElement {
	return typeof (value as Node | null)?.nodeType === "number";
}

/**
 * The hook binding, in two shapes.
 *
 * `useSoundFeedback(options?)` returns a callback ref to put straight on the
 * element — the common case, and the idiomatic React answer to `use:soundFeedback`:
 *
 *     const soundRef = useSoundFeedback({ on: { click: "press" } });
 *     return <button ref={soundRef} />;
 *
 * `useSoundFeedback(node, options?)` takes a node you already hold (convention
 * C-1, paired with `useElementRef`); `null` binds nothing. Use it when the same
 * element is already published for another hook, so it is not published twice.
 *
 * The two are the same binding — the first just owns the node state for you.
 */
export function useSoundFeedback(node: HTMLElement | null, options?: SoundFeedbackOptions): void;
export function useSoundFeedback(
	options?: SoundFeedbackOptions
): (node: HTMLElement | null) => void;
export function useSoundFeedback(
	nodeOrOptions?: HTMLElement | null | SoundFeedbackOptions,
	maybeOptions?: SoundFeedbackOptions
): ((node: HTMLElement | null) => void) | void {
	// `null` is only ever a node — the options form is called with an object or
	// with nothing at all, so the two are never ambiguous at a real call site.
	const isNodeForm = nodeOrOptions === null || isElement(nodeOrOptions);

	// Both hooks run on every call, in a fixed order: a single call site never
	// switches shape, but the rules of hooks are about the call, not the site.
	const [ownNode, ownRef] = useElementRef<HTMLElement>();

	const node = isNodeForm ? (nodeOrOptions as HTMLElement | null) : ownNode;
	const options = isNodeForm ? maybeOptions : (nodeOrOptions as SoundFeedbackOptions | undefined);

	useSoundFeedbackBinding(node, options);

	return isNodeForm ? undefined : ownRef;
}

/**
 * The binding itself.
 *
 * D-8: the Svelte `update()` unbinds and rebinds every listener whenever any
 * option changes. In React `on` is typically an inline object literal, so that
 * would rebind on every render. The bind effect is keyed on the sorted, joined
 * event-NAME list, and the cue specs, `disabled`, `volume`, `pitch` and
 * `allowUntrusted` are all resolved through a live ref at dispatch time.
 * Listeners rebind only when the set of event names actually changes.
 * Observably identical, strictly less work.
 */
function useSoundFeedbackBinding(node: HTMLElement | null, options?: SoundFeedbackOptions): void {
	const optionsRef = useLiveRef(options ?? EMPTY_OPTIONS);
	const eventKey = Object.keys(options?.on ?? DEFAULT_SOUND_FEEDBACK_ON)
		.sort()
		.join(EVENT_KEY_SEPARATOR);

	useEffect(() => {
		if (!node) return;

		const names = eventKey === "" ? [] : eventKey.split(EVENT_KEY_SEPARATOR);
		const on: Record<string, SoundCueSpec> = {};
		for (const name of names) {
			// A delegating resolver, so a changed cue for an unchanged event name
			// needs no rebind. The core's own try/catch still swallows a user
			// resolver that throws, because it calls this one from inside it.
			on[name] = (event: Event) => {
				const spec = (optionsRef.current.on ?? DEFAULT_SOUND_FEEDBACK_ON)[name];
				return typeof spec === "function" ? spec(event) : spec;
			};
		}

		// Getters, not a spread: the core reads these at dispatch time, so every
		// option but the event-name set stays live without rebinding.
		const live: SoundFeedbackOptions = {
			on,
			get disabled() {
				return optionsRef.current.disabled;
			},
			get volume() {
				return optionsRef.current.volume;
			},
			get pitch() {
				return optionsRef.current.pitch;
			},
			get allowUntrusted() {
				return optionsRef.current.allowUntrusted;
			},
		};

		const handle = attachSoundFeedback(node, live);
		return () => {
			handle.destroy();
		};
	}, [node, eventKey, optionsRef]);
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

type BaseProps = {
	/** Button label text */
	text?: string;
	/** Custom CSS class */
	className?: string;
	/** Button content (overrides text prop) */
	children?: ReactNode;
	/**
	 * Plays the `hover` cue on mouse/pen pointer enter and the `press` cue on
	 * click. Off by default; only audible once the user has enabled sound.
	 */
	sound?: boolean;
};

export interface InteractiveHoverButtonProps
	extends BaseProps, Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof BaseProps> {}

/*
 * Hover (or keyboard focus): the dot's circle opens until it fills the
 * button, the resting label rolls up and out, and the hover label rolls up
 * into place with its arrow a beat behind. Colours: `--ihb-fill` (the dot
 * and the fill) and `--ihb-fill-foreground` (the hover label), both
 * overridable from `className`. Under reduced motion the hover state arrives
 * instead of travelling.
 */
export const InteractiveHoverButton = forwardRef<HTMLButtonElement, InteractiveHoverButtonProps>(
	({ text = "Button", className, children, onClick, sound = false, ...restProps }, ref) => {
		const label = children ?? text;
		const playCue = useSoundCue(sound);

		// Hover cue for mouse/pen pointers only. `on: {}` binds nothing when sound is
		// off (and never the default click → press, which `handleClick` already plays).
		const soundRef = useSoundFeedback({
			on: sound ? { pointerenter: "hover" } : {},
			disabled: restProps.disabled,
		});
		const composedRef = useComposedRefs(ref, soundRef);

		function handleClick(event: MouseEvent<HTMLButtonElement>) {
			if (sound && !restProps.disabled) playCue("press");
			onClick?.(event);
		}

		return (
			<button
				ref={composedRef}
				className={cn(
					"ihb group bg-background relative isolate w-auto cursor-pointer overflow-hidden rounded-full border px-6 py-2.5 text-center font-semibold",
					className
				)}
				onClick={handleClick}
				{...restProps}
			>
				{/* The dot and the fill are one layer: a clipped circle that opens. */}
				<span className="ihb-fill" aria-hidden="true"></span>

				<span className="ihb-rest">
					<span className="ihb-dot-space" aria-hidden="true"></span>
					<span className="ihb-label">{label}</span>
				</span>

				<span aria-hidden="true" className="ihb-hover">
					<span className="ihb-hover-label">{label}</span>
					<svg
						className="ihb-arrow"
						xmlns="http://www.w3.org/2000/svg"
						width="18"
						height="18"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						strokeWidth="2"
						strokeLinecap="round"
						strokeLinejoin="round"
					>
						<path d="M5 12h14" />
						<path d="m12 5 7 7-7 7" />
					</svg>
				</span>
			</button>
		);
	}
);

InteractiveHoverButton.displayName = "InteractiveHoverButton";

// ---- upstream stylesheet (interactive-hover-button.css), mounted once per document ----
const FANCY_UI_STYLES = `/* interactive-hover-button.css */
.ihb {
	/* Private copies: read the public variables (set from \`className\`, which a
	   rule here would otherwise outrank), else the theme. */
	--_ihb-fill: var(--ihb-fill, var(--primary, var(--color-primary, currentColor)));
	--_ihb-fill-foreground: var(
		--ihb-fill-foreground,
		var(--primary-foreground, var(--color-primary-foreground, #fff))
	);
	/* where the dot sits, vertically centred */
	--ihb-dot-x: 1.75rem;
	--ihb-ease: cubic-bezier(0.22, 1, 0.36, 1);
}

.ihb-fill {
	position: absolute;
	inset: 0;
	z-index: -1;
	background: var(--_ihb-fill);
	clip-path: circle(4px at var(--ihb-dot-x) 50%);
}

.ihb-rest,
.ihb-hover {
	display: flex;
	align-items: center;
	justify-content: center;
	gap: 0.5rem;
}

.ihb-dot-space {
	width: 8px;
	flex: none;
}

.ihb-hover {
	position: absolute;
	inset: 0;
	color: var(--_ihb-fill-foreground);
	opacity: 0;
	transform: translateY(70%);
}

.ihb-arrow {
	flex: none;
	opacity: 0;
	transform: translateX(-6px);
}

/* ---- hover / keyboard focus ---------------------------------------------- */

.ihb:hover .ihb-fill,
.ihb:focus-visible .ihb-fill {
	clip-path: circle(150% at var(--ihb-dot-x) 50%);
}

.ihb:hover .ihb-rest,
.ihb:focus-visible .ihb-rest {
	opacity: 0;
	transform: translateY(-70%);
	filter: blur(4px);
}

.ihb:hover .ihb-hover,
.ihb:focus-visible .ihb-hover {
	opacity: 1;
	transform: none;
}

.ihb:hover .ihb-arrow,
.ihb:focus-visible .ihb-arrow {
	opacity: 1;
	transform: none;
}

.ihb:focus-visible {
	outline: 2px solid var(--_ihb-fill);
	outline-offset: 2px;
}

.ihb:disabled {
	cursor: not-allowed;
	opacity: 0.5;
}

.ihb:disabled .ihb-fill {
	clip-path: circle(4px at var(--ihb-dot-x) 50%);
}

.ihb:disabled .ihb-rest {
	opacity: 1;
	transform: none;
	filter: none;
}

.ihb:disabled .ihb-hover {
	opacity: 0;
}

/* ---- motion: only when the visitor has not asked for less ----------------- */

@media (prefers-reduced-motion: no-preference) {
	.ihb {
		transition: transform 0.2s var(--ihb-ease);
	}

	.ihb:active {
		transform: scale(0.97);
	}

	.ihb-fill {
		transition: clip-path 0.6s var(--ihb-ease);
	}

	.ihb-rest {
		transition:
			opacity 0.3s var(--ihb-ease),
			transform 0.5s var(--ihb-ease),
			filter 0.5s var(--ihb-ease);
	}

	.ihb-hover {
		transition:
			opacity 0.3s var(--ihb-ease),
			transform 0.5s var(--ihb-ease);
	}

	.ihb-arrow {
		transition:
			opacity 0.3s var(--ihb-ease),
			transform 0.5s var(--ihb-ease);
	}

	/* On the way in, stagger: label a beat after the fill, arrow after it. */
	.ihb:hover .ihb-hover,
	.ihb:focus-visible .ihb-hover {
		transition-delay: 60ms;
	}

	.ihb:hover .ihb-arrow,
	.ihb:focus-visible .ihb-arrow {
		transition-delay: 160ms;
	}
}`;

if (typeof document !== "undefined" && !document.getElementById("ft-interactive-hover-button-styles")) {
	const style = document.createElement("style");
	style.id = "ft-interactive-hover-button-styles";
	style.textContent = FANCY_UI_STYLES;
	document.head.appendChild(style);
}

export default InteractiveHoverButton
