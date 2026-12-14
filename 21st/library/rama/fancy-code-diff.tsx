"use client"

// CodeDiff — fancy-ui (https://github.com/RamaHerbin/fancy-ui, react 0.8.0). MIT License, Copyright (c) 2025 RamaHerbin.
import { useEffect, useLayoutEffect, useRef, useSyncExternalStore, useInsertionEffect, useCallback, type RefCallback, useId, useMemo, forwardRef, useState, type ReactNode } from "react"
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
 * Keeps the `inert` ATTRIBUTE on an element in sync with a boolean, imperatively.
 *
 * Not a JSX prop, because there is no spelling of one that works across this
 * package's peer range: `inert={true}` is dropped with a warning by React 18
 * (which knows no such attribute and refuses to guess), and `inert=""` is
 * rejected by React 19 (which knows it as a boolean). The attribute itself is
 * what `:not([inert])` selectors and assistive technology key on, so it is
 * written straight to the node instead — one mechanism, identical output on 18
 * and 19.
 *
 * The returned callback ref is identity-stable, so React never detaches and
 * reattaches it; it applies the current value the instant a node arrives (which
 * is what covers a node that REMOUNTS while the flag is unchanged), and the
 * layout effect applies every later change to the node already held. Layout, not
 * passive: inertness that lands a frame late is a frame in which a collapsed
 * region is still clickable and still reachable by Tab.
 *
 * Compose it with `useComposedRefs` when the element already has a ref.
 *
 * SSR: an element is never inert in the server HTML — an attribute this hook
 * writes at commit cannot exist before hydration. Divergence from the Svelte
 * source, which SSRs `inert` inline; observable only in the pre-hydration frame.
 */
export function useInertAttribute<T extends Element = HTMLElement>(inert: boolean): RefCallback<T> {
	const nodeRef = useRef<T | null>(null);
	const inertRef = useLiveRef(inert);

	// Block body, never a concise arrow: React 19 reads a returned value as a
	// cleanup function (convention C-3), and `toggleAttribute` returns a boolean.
	const ref = useCallback<RefCallback<T>>(
		(node) => {
			nodeRef.current = node;
			if (node) node.toggleAttribute("inert", inertRef.current);
		},
		[inertRef]
	);

	useIsomorphicLayoutEffect(() => {
		nodeRef.current?.toggleAttribute("inert", inert);
	}, [inert]);

	return ref;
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
 * Unified diff parser.
 *
 * Total and side-effect free: every input yields a value and nothing throws.
 * Malformed, truncated or headerless patches degrade to a best-effort reading,
 * so a patch that is still streaming in can be re-parsed on every chunk.
 */

export type DiffLineType = "add" | "del" | "context" | "meta";

/**
 * One line of a hunk. `text` drops the leading `+`/`-`/space marker; `meta`
 * lines (`\ No newline at end of file`) keep their raw text. A line number is
 * null on the side where the line does not exist.
 */
export interface DiffLine {
	type: DiffLineType;
	text: string;
	oldLine: number | null;
	newLine: number | null;
}

export interface DiffHunk {
	header: string;
	oldStart: number;
	oldCount: number;
	newStart: number;
	newCount: number;
	lines: DiffLine[];
}

export interface DiffFile {
	oldPath: string | null;
	newPath: string | null;
	hunks: DiffHunk[];
	additions: number;
	deletions: number;
	isNew: boolean;
	isDeleted: boolean;
	isRename: boolean;
}

const HUNK_HEADER = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@(.*)$/;
const FILE_HEADER = /^(?:---|\+\+\+) /;

const GIT_HEADER = "diff --git ";

interface State {
	files: DiffFile[];
	file: DiffFile | null;
	hunk: DiffHunk | null;
	oldLine: number;
	newLine: number;
	remainingOld: number;
	remainingNew: number;
}

function isBodyLine(line: string): boolean {
	const marker = line.charAt(0);
	return marker === "+" || marker === "-" || marker === " ";
}

/** Drops trailing timestamp metadata, surrounding quotes and the `a/` `b/` prefixes. */
function cleanPath(raw: string, stripAffix: boolean): string | null {
	let path = raw.replace(/\s+$/, "");
	const tab = path.indexOf("\t");
	if (tab !== -1) path = path.slice(0, tab).replace(/\s+$/, "");
	if (path.length > 1 && path.startsWith('"') && path.endsWith('"')) path = path.slice(1, -1);
	if (path === "/dev/null" || path === "") return null;
	if (stripAffix && (path.startsWith("a/") || path.startsWith("b/"))) path = path.slice(2);
	return path === "" ? null : path;
}

function gitHeaderPaths(line: string): [string | null, string | null] {
	const rest = line.slice(GIT_HEADER.length);
	// Greedy on purpose: a path may itself contain " b/".
	const paired = /^a\/(.*) b\/(.*)$/.exec(rest);
	// Both groups exist whenever the pattern matched at all.
	if (paired) return [cleanPath(paired[1]!, false), cleanPath(paired[2]!, false)];
	const parts = rest.split(" ");
	if (parts.length < 2) return [null, null];
	// `parts[0]` exists: the length check on the line above passed.
	return [cleanPath(parts[0]!, true), cleanPath(parts.slice(1).join(" "), true)];
}

function openFile(state: State): DiffFile {
	const file: DiffFile = {
		oldPath: null,
		newPath: null,
		hunks: [],
		additions: 0,
		deletions: 0,
		isNew: false,
		isDeleted: false,
		isRename: false,
	};
	state.files.push(file);
	state.file = file;
	state.hunk = null;
	return file;
}

function currentFile(state: State): DiffFile {
	return state.file ?? openFile(state);
}

function openHunk(state: State, hunk: DiffHunk): void {
	currentFile(state).hunks.push(hunk);
	state.hunk = hunk;
	state.oldLine = hunk.oldStart;
	state.newLine = hunk.newStart;
	state.remainingOld = hunk.oldCount;
	state.remainingNew = hunk.newCount;
}

function appendBody(state: State, raw: string): void {
	const hunk = state.hunk;
	const file = state.file;
	if (!hunk || !file) return;
	const marker = raw.charAt(0);
	const known = marker === "+" || marker === "-" || marker === " ";
	const text = known ? raw.slice(1) : raw;

	if (marker === "+") {
		hunk.lines.push({ type: "add", text, oldLine: null, newLine: state.newLine++ });
		file.additions++;
		if (state.remainingNew > 0) state.remainingNew--;
		return;
	}
	if (marker === "-") {
		hunk.lines.push({ type: "del", text, oldLine: state.oldLine++, newLine: null });
		file.deletions++;
		if (state.remainingOld > 0) state.remainingOld--;
		return;
	}
	// Space, empty, or anything unrecognised inside a hunk: treated as context.
	hunk.lines.push({ type: "context", text, oldLine: state.oldLine++, newLine: state.newLine++ });
	if (state.remainingOld > 0) state.remainingOld--;
	if (state.remainingNew > 0) state.remainingNew--;
}

export function parseUnifiedDiff(src: string): DiffFile[] {
	if (typeof src !== "string" || src.trim() === "") return [];

	const state: State = {
		files: [],
		file: null,
		hunk: null,
		oldLine: 0,
		newLine: 0,
		remainingOld: 0,
		remainingNew: 0,
	};

	const lines = src.split(/\r?\n/);
	if (lines.length > 0 && lines[lines.length - 1] === "") lines.pop();

	for (const raw of lines) {
		if (state.hunk) {
			if (raw.startsWith("\\")) {
				state.hunk.lines.push({ type: "meta", text: raw, oldLine: null, newLine: null });
				continue;
			}
			// `---`/`+++` are ambiguous with content, so only unmistakable
			// boundaries end a hunk early; otherwise the declared counts do. Once
			// the counts are spent they stop being ambiguous: concatenated `diff -u`
			// output has no `diff --git` separator, and its next file announces
			// itself with exactly those two headers.
			const budget = state.remainingOld > 0 || state.remainingNew > 0;
			const boundary =
				raw.startsWith(GIT_HEADER) || HUNK_HEADER.test(raw) || (!budget && FILE_HEADER.test(raw));
			if (!boundary && (budget || isBodyLine(raw))) {
				appendBody(state, raw);
				continue;
			}
			state.hunk = null;
		}

		const header = HUNK_HEADER.exec(raw);
		if (header) {
			openHunk(state, {
				header: raw,
				oldStart: Number(header[1]),
				oldCount: header[2] === undefined ? 1 : Number(header[2]),
				newStart: Number(header[3]),
				newCount: header[4] === undefined ? 1 : Number(header[4]),
				lines: [],
			});
			continue;
		}
		if (raw.startsWith("@@")) continue;

		if (raw.startsWith(GIT_HEADER)) {
			const file = openFile(state);
			[file.oldPath, file.newPath] = gitHeaderPaths(raw);
			continue;
		}
		if (raw.startsWith("--- ")) {
			// A bare `---` with no `diff --git` above it starts the next file.
			const file = !state.file || state.file.hunks.length > 0 ? openFile(state) : state.file;
			file.oldPath = cleanPath(raw.slice(4), true);
			if (file.oldPath === null) file.isNew = true;
			continue;
		}
		if (raw.startsWith("+++ ")) {
			const file = currentFile(state);
			file.newPath = cleanPath(raw.slice(4), true);
			if (file.newPath === null) file.isDeleted = true;
			continue;
		}
		if (raw.startsWith("rename from ")) {
			const file = currentFile(state);
			file.isRename = true;
			file.oldPath = cleanPath(raw.slice("rename from ".length), false);
			continue;
		}
		if (raw.startsWith("rename to ")) {
			const file = currentFile(state);
			file.isRename = true;
			file.newPath = cleanPath(raw.slice("rename to ".length), false);
			continue;
		}
		// A binary add or delete carries no `--- /dev/null` / `+++ /dev/null` to
		// clear the path the git header already copied onto both sides, so the mode
		// marker has to do it: `{ isNew: true, oldPath: "new.bin" }` is nonsense.
		if (raw.startsWith("new file mode")) {
			const file = currentFile(state);
			file.isNew = true;
			file.oldPath = null;
			continue;
		}
		if (raw.startsWith("deleted file mode")) {
			const file = currentFile(state);
			file.isDeleted = true;
			file.newPath = null;
			continue;
		}
		if (isBodyLine(raw)) {
			openHunk(state, {
				header: "",
				oldStart: 1,
				oldCount: 0,
				newStart: 1,
				newCount: 0,
				lines: [],
			});
			appendBody(state, raw);
			continue;
		}
		// Index lines, binary notices and prose between files are ignored.
	}

	return state.files.filter(
		(file) =>
			file.hunks.length > 0 ||
			file.oldPath !== null ||
			file.newPath !== null ||
			file.isNew ||
			file.isDeleted ||
			file.isRename
	);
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
 * Props for CodeDiff
 */
export interface CodeDiffProps {
	/**
	 * Raw unified diff text — whatever `git diff` printed. Parsed on every
	 * change, so a patch that is still arriving can be handed over as it grows.
	 */
	diff: string;
	/** Header label when the patch names no file, or names exactly one. */
	filename?: string;
	/** Whether to show the old/new line-number gutters. */
	lineNumbers?: boolean;
	/**
	 * Whether the bodies are folded away. A master switch: it seeds every file,
	 * and flipping it re-folds or re-opens the whole patch. The React
	 * counterpart of the Svelte source's bindable prop — pair it with
	 * `onCollapsedChange` to observe the aggregate the way `bind:collapsed`
	 * would report it.
	 */
	collapsed?: boolean;
	/**
	 * Reports the whole-patch fold state after a header click: true only once
	 * nothing is left open.
	 */
	onCollapsedChange?: (collapsed: boolean) => void;
	/** Lines shown before the rest hide behind a "show more" button. 0 shows all. */
	maxLines?: number;
	/** Whether long lines wrap instead of scrolling sideways. */
	wrap?: boolean;
	/** Additional CSS classes */
	className?: string;
	/**
	 * Plays the matching interface cue through the sound controller. Off by
	 * default; only audible once the user has enabled sound.
	 */
	sound?: boolean;
}

type Row = { kind: "sep"; text: string } | { kind: "line"; line: DiffLine };

interface FileView {
	file: DiffFile;
	name: string;
	rows: Row[];
	/** Lines the clamp is currently withholding; 0 when everything is on screen. */
	hidden: number;
}

/** Glyphs, not markers: they are never copied, so they can be the prettier pair. */
const GLYPH = { add: "+", del: "−", context: " ", meta: " " } as const;

export const CodeDiff = forwardRef<HTMLDivElement, CodeDiffProps>(function CodeDiff(
	{
		diff,
		filename,
		lineNumbers = true,
		collapsed = false,
		onCollapsedChange,
		maxLines = 0,
		wrap = false,
		className,
		sound = false,
	},
	ref
) {
	const uid = useFancyId();
	const playCue = useSoundCue(sound);

	const files = useMemo(() => parseUnifiedDiff(diff), [diff]);

	// Per-file fold and clamp state, keyed by file name rather than position: a
	// patch that arrives with a different set of files must not hand file 0's
	// folded state to whatever now happens to sit first. `collapsed` is the
	// master switch: it seeds every file and wipes the overrides whenever the
	// consumer flips it, so driving the prop still folds the whole patch while
	// a click still folds one file.
	const [folded, setFolded] = useState<Record<string, boolean>>({});
	const [unclamped, setUnclamped] = useState<Record<string, boolean>>({});

	// The live fold seed — the counterpart of the Svelte source's local
	// `collapsed`, which a header click writes back to. The prop re-seeds it
	// whenever the consumer changes it; a click updates it directly.
	const [collapsedValue, setCollapsedValue] = useState(collapsed);
	const [lastProp, setLastProp] = useState(collapsed);

	// Resynced during render, not from an effect: what the switch decides is
	// visible on the very first painted frame, so the seed and the override
	// wipe have to land in the same commit the flip produced — the Svelte
	// source reads `collapsed` straight out of `isFolded` and defers only the
	// wipe to a pre-paint `$effect`. React restarts the render before
	// committing, so the pass below never reaches the screen.
	if (lastProp !== collapsed) {
		setLastProp(collapsed);
		// Only a flip that actually moves the seed wipes the per-file
		// overrides: a value the consumer merely echoed back from
		// `onCollapsedChange` is the state this component already produced,
		// and folding one file of a two-file patch must not unfold the other.
		if (collapsedValue !== collapsed) {
			setCollapsedValue(collapsed);
			setFolded({});
		}
	}

	function nameOf(file: DiffFile, count: number): string {
		if (filename !== undefined && count <= 1) return filename;
		if (
			file.isRename &&
			file.oldPath !== null &&
			file.newPath !== null &&
			file.oldPath !== file.newPath
		) {
			return `${file.oldPath} → ${file.newPath}`;
		}
		return file.newPath ?? file.oldPath ?? "";
	}

	// Names alone would let a reused path carry state across two unrelated
	// patches, so the whole list is watched: when it changes, both records start
	// empty and every file is back under `collapsed`.
	// A name on its own cannot tell two patches apart when both touch the same
	// path, so a replacement would inherit the fold and clamp state of the patch
	// before it. The first hunk's declared start pins that down, and it is fixed
	// the moment that header parses — a patch still streaming in only ever gains
	// lines and later hunks, so growth in place still reads as the same file.
	//
	// Memoised for the reason the Svelte source keeps this in `$derived`: a
	// parent that re-renders per streamed token would otherwise walk the whole
	// file list again for a patch that did not move.
	const signature = useMemo(
		() =>
			files
				.map((file) => {
					const anchor = file.hunks[0];
					return `${nameOf(file, files.length)}:${anchor?.oldStart ?? ""}:${anchor?.newStart ?? ""}`;
				})
				.join("\n"),
		// `nameOf` is re-created every render but reads nothing beyond `filename`,
		// so the two inputs below are the whole dependency set.
		[files, filename]
	);
	// Seeded with the first render's value on purpose: this is the "what did we
	// render last" marker, and it is the comparison below — not the seeding —
	// that is meant to notice a change.
	const [lastSignature, setLastSignature] = useState(signature);

	// Same render-phase resync as the master switch above, and for the same
	// reason: a replacement patch must not paint one frame with the previous
	// patch's fold and clamp overrides on top of the new content.
	if (lastSignature !== signature) {
		setLastSignature(signature);
		setFolded({});
		setUnclamped({});
	}

	function isFolded(name: string): boolean {
		return folded[name] ?? collapsedValue;
	}

	const views: FileView[] = useMemo(
		() =>
			files.map((file) => {
				const name = nameOf(file, files.length);
				const rows: Row[] = [];
				let total = 0;
				for (const hunk of file.hunks) {
					if (hunk.header !== "") rows.push({ kind: "sep", text: hunk.header });
					for (const line of hunk.lines) {
						rows.push({ kind: "line", line });
						total++;
					}
				}

				if (maxLines <= 0 || unclamped[name] || total <= maxLines) {
					return { file, name, rows, hidden: 0 };
				}

				// Cut on a line, never on a hunk header, so the clamp never leaves a
				// dangling `@@` with nothing under it.
				const shown: Row[] = [];
				let seen = 0;
				for (const row of rows) {
					shown.push(row);
					if (row.kind !== "line") continue;
					seen++;
					if (seen === maxLines) break;
				}
				return { file, name, rows: shown, hidden: total - maxLines };
			}),
		// Same as above: `filename` stands in for `nameOf`.
		[files, filename, maxLines, unclamped]
	);

	function toggle(name: string) {
		// Captured before the write, so the cue that plays matches the state this
		// click is actually producing — the resyncs above that also wipe `folded`
		// (a collapsed-prop flip, a patch-signature change) never run through this
		// function, so they can never trigger it either.
		const next = !isFolded(name);
		const nextFolded = { ...folded, [name]: next };
		setFolded(nextFolded);
		playCue(next ? "close" : "open");
		// `collapsed` reports the whole patch, so it is true only once nothing is left open.
		const all = views.every((view) => nextFolded[view.name] ?? collapsedValue);
		setCollapsedValue(all);
		onCollapsedChange?.(all);
	}

	return (
		<div
			ref={ref}
			role="group"
			aria-label="Code diff"
			className={cn(
				"fancy-code-diff",
				"border-border bg-card/50 w-full overflow-hidden rounded-lg border font-mono text-xs",
				className
			)}
		>
			{views.map((view, index) => {
				const open = !isFolded(view.name);
				const headerId = `${uid}-${index}-header`;
				const bodyId = `${uid}-${index}-body`;
				return (
					<div key={index} className="border-border border-t first:border-t-0">
						<button
							type="button"
							id={headerId}
							className="text-muted-foreground hover:text-foreground flex w-full items-center gap-2 px-3 py-2 text-left transition-colors"
							aria-expanded={open}
							aria-controls={bodyId}
							onClick={() => toggle(view.name)}
						>
							<svg
								className={cn("ft-chevron size-3.5 shrink-0", open && "ft-open")}
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								strokeWidth="2.5"
								strokeLinecap="round"
								strokeLinejoin="round"
								aria-hidden="true"
							>
								<path d="m9 6 6 6-6 6" />
							</svg>
							{view.name ? (
								<span className="text-foreground min-w-0 truncate">{view.name}</span>
							) : null}
							{view.file.isNew ? (
								<span className="ft-badge">new file</span>
							) : view.file.isDeleted ? (
								<span className="ft-badge">deleted</span>
							) : null}
							<span className="ml-auto flex shrink-0 items-center gap-2 tabular-nums">
								{view.file.additions > 0 ? (
									<span className="ft-stat-add">+{view.file.additions}</span>
								) : null}
								{view.file.deletions > 0 ? (
									<span className="ft-stat-del">−{view.file.deletions}</span>
								) : null}
							</span>
						</button>

						<div className={cn("ft-body", open && "ft-open")}>
							<div className="overflow-hidden">
								<DiffBody id={bodyId} labelledBy={headerId} open={open}>
									<div className={cn("ft-scroll", wrap && "ft-wrap")}>
										{view.rows.map((row, rowIndex) =>
											row.kind === "sep" ? (
												<div key={rowIndex} className="ft-sep">
													{row.text}
												</div>
											) : (
												<div
													key={rowIndex}
													className={cn(
														"ft-row",
														row.line.type === "add" && "ft-add",
														row.line.type === "del" && "ft-del",
														row.line.type === "context" && "ft-context",
														row.line.type === "meta" && "ft-meta"
													)}
													data-kind={row.line.type}
												>
													{lineNumbers ? (
														<>
															<span className="ft-num" aria-hidden="true">
																{row.line.oldLine ?? ""}
															</span>
															<span className="ft-num" aria-hidden="true">
																{row.line.newLine ?? ""}
															</span>
														</>
													) : null}
													<span className="ft-glyph" aria-hidden="true">
														{GLYPH[row.line.type]}
													</span>
													{/* The glyph stays out of the reading flow — it is
													    punctuation, and it must not be copied — so the
													    verdict a sighted reader takes from the tint and
													    the +/− is spoken here instead. Unselectable for
													    the same copy hygiene the gutters follow. */}
													{row.line.type === "add" || row.line.type === "del" ? (
														<span className="sr-only select-none">
															{row.line.type === "add" ? "Added line" : "Removed line"}
														</span>
													) : null}
													<span className="ft-code">{row.line.text}</span>
												</div>
											)
										)}
									</div>

									{view.hidden > 0 ? (
										<button
											type="button"
											className="text-muted-foreground hover:text-foreground hover:bg-muted/40 border-border w-full border-t px-3 py-1.5 text-left transition-colors"
											onClick={() => {
												playCue("open");
												setUnclamped((current) => ({ ...current, [view.name]: true }));
											}}
										>
											Show {view.hidden} more {view.hidden === 1 ? "line" : "lines"}
										</button>
									) : null}
								</DiffBody>
							</div>
						</div>
					</div>
				);
			})}
		</div>
	);
});

/**
 * One file's body region, extracted for the single reason that its inertness is
 * a hook: `inert` cannot be written as a JSX prop across this package's peer
 * range (React 18 drops `inert={true}`, React 19 rejects `inert=""`), so it goes
 * to the node imperatively — and a hook cannot be called inside the `views.map`
 * above. The markup is unchanged.
 */
function DiffBody({
	id,
	labelledBy,
	open,
	children,
}: {
	id: string;
	labelledBy: string;
	open: boolean;
	children: ReactNode;
}) {
	const inertRef = useInertAttribute<HTMLDivElement>(!open);
	return (
		<div ref={inertRef} id={id} role="group" aria-labelledby={labelledBy}>
			{children}
		</div>
	);
}

// ---- upstream stylesheet (code-diff.css), mounted once per document ----
const FANCY_UI_STYLES = `/* code-diff.css */
/*
 * \`.fancy-code-diff\` is a PORT-ADDED anchor (PORTING.md, styling rule 2). The
 * source's <style> block was compiler-scoped and had no root class; plain CSS
 * is global, so every rule here stays anchored under the root to keep names
 * like \`.ft-row\` from leaking into every consumer's page. The anchor is the
 * first token of the root \`cn()\` call.
 */

/*
 * 0fr → 1fr on a one-row grid transitions "auto" height without measuring
 * anything; the inner wrapper does the clipping.
 */
.fancy-code-diff .ft-body {
	display: grid;
	grid-template-rows: 0fr;
}

.fancy-code-diff .ft-body.ft-open {
	grid-template-rows: 1fr;
}

.fancy-code-diff .ft-chevron.ft-open {
	transform: rotate(90deg);
}

.fancy-code-diff .ft-scroll {
	overflow-x: auto;
	overflow-y: hidden;
	padding-block: 0.25rem;
}

.fancy-code-diff .ft-scroll.ft-wrap {
	overflow-x: hidden;
}

/*
 * \`max-content\` with a 100% floor keeps a row's tint running the full scroll
 * width instead of stopping where the shortest line ends.
 */
.fancy-code-diff .ft-row,
.fancy-code-diff .ft-sep {
	width: max-content;
	min-width: 100%;
}

.fancy-code-diff .ft-wrap .ft-row,
.fancy-code-diff .ft-wrap .ft-sep {
	width: auto;
}

.fancy-code-diff .ft-row {
	display: flex;
	align-items: flex-start;
	line-height: 1.6;
}

.fancy-code-diff .ft-sep {
	padding: 0.375rem 0.75rem;
	white-space: pre;
	opacity: 0.55;
}

/*
 * Tint and glyph both carry the verdict, so the rows stay readable when the
 * hues do not land — colour is never the only signal. Both tints are mixed
 * from the \`--ft-status-*\` vocabulary this component family shares, so a
 * theme that recolours success and failure once recolours the diff too.
 */
.fancy-code-diff .ft-add {
	background-color: var(
		--ft-diff-add-bg,
		color-mix(
			in oklab,
			var(--ft-status-done, light-dark(oklch(0.5 0.14 145), oklch(0.72 0.15 145))) 12%,
			transparent
		)
	);
}

.fancy-code-diff .ft-del {
	background-color: var(
		--ft-diff-del-bg,
		color-mix(
			in oklab,
			var(--ft-status-error, light-dark(oklch(0.5 0.19 25), oklch(0.7 0.18 25))) 12%,
			transparent
		)
	);
}

.fancy-code-diff .ft-context {
	background-color: transparent;
}

.fancy-code-diff .ft-meta {
	font-style: italic;
	opacity: 0.6;
}

.fancy-code-diff .ft-stat-add {
	color: var(
		--ft-diff-add-fg,
		var(--ft-status-done, light-dark(oklch(0.5 0.14 145), oklch(0.72 0.15 145)))
	);
}

.fancy-code-diff .ft-stat-del {
	color: var(
		--ft-diff-del-fg,
		var(--ft-status-error, light-dark(oklch(0.5 0.19 25), oklch(0.7 0.18 25)))
	);
}

.fancy-code-diff .ft-badge {
	flex: none;
	border-radius: 0.25rem;
	padding: 0.0625rem 0.375rem;
	font-size: 0.6875rem;
	background-color: var(--ft-diff-badge-bg, color-mix(in oklab, currentColor 12%, transparent));
}

/* Gutters, glyphs and hunk headers are chrome: skipping them keeps a copied
   selection compilable — no line numbers, no markers, no dangling \`@@\`. */
.fancy-code-diff .ft-num,
.fancy-code-diff .ft-glyph,
.fancy-code-diff .ft-sep {
	user-select: none;
	-webkit-user-select: none;
}

.fancy-code-diff .ft-num,
.fancy-code-diff .ft-glyph {
	flex: none;
}

.fancy-code-diff .ft-num {
	min-width: 4ch;
	padding-inline: 0.5rem 0;
	text-align: right;
	opacity: 0.45;
	font-variant-numeric: tabular-nums;
}

.fancy-code-diff .ft-glyph {
	width: 2.5ch;
	text-align: center;
	opacity: 0.7;
}

.fancy-code-diff .ft-code {
	flex: 1 1 auto;
	min-width: 0;
	white-space: pre;
	padding-inline-end: 0.75rem;
}

.fancy-code-diff .ft-wrap .ft-code {
	white-space: pre-wrap;
	overflow-wrap: anywhere;
}

/* Everything that moves lives behind the query; reduced motion gets the same
   states with nothing to shorten. */
@media (prefers-reduced-motion: no-preference) {
	.fancy-code-diff .ft-body {
		transition: grid-template-rows 260ms cubic-bezier(0.4, 0, 0.2, 1);
	}

	.fancy-code-diff .ft-chevron {
		transition: transform 220ms cubic-bezier(0.4, 0, 0.2, 1);
	}
}`;

if (typeof document !== "undefined" && !document.getElementById("ft-code-diff-styles")) {
	const style = document.createElement("style");
	style.id = "ft-code-diff-styles";
	style.textContent = FANCY_UI_STYLES;
	document.head.appendChild(style);
}

export default CodeDiff
