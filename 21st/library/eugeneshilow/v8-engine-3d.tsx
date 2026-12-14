'use client'

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

/**
 * V8 Engine — Interactive 3D
 *
 * A fully procedural V8 in three.js that you can take apart: pistons and rods, a cross-plane
 * crankshaft, camshafts and valves on their real timing. Four views (assembled, cutaway,
 * exploded, single cylinder), five cameras, an rpm slider, a live firing order and live
 * cylinder-pressure and valve-timing charts. No models, no textures: everything is built in code.
 *
 * Usage
 *   <V8Engine3D height={640} />                                   // full overlay, default copy
 *   <V8Engine3D height="100svh" title="V8" subtitle="Eight cylinders. One rhythm." rpm={2400} />
 *   <V8Engine3D height={520} showPanels={false} autoRotate />     // clean hero: only the engine
 *
 * - Layout follows the component box, not the window (container queries on the root), so the
 *   same component works in a card, a hero or full screen. Below 760 px the overlay becomes a
 *   phone stack; on short boxes the telemetry card folds into a button.
 * - Theme: the overlay uses shadcn / Tailwind v4 tokens (--color-background, --color-foreground,
 *   --color-card, --color-muted, --color-muted-foreground, --color-border) with dark fallbacks, so
 *   light and dark (.dark) both work. The WebGL scene repaints its background, fog and floor from
 *   the same tokens whenever the theme changes.
 * - Accessibility: every control is a labelled button; toggles carry aria-pressed and sit in
 *   labelled groups; visible focus rings. Keyboard, while the pointer or focus is on the
 *   component: Space pauses, → steps to the next firing, R resets.
 * - Dependencies: react, three. window.__V8 exposes read-only diagnostics for automated checks.
 *
 * Built by OpenAI Codex (GPT-6 Astra) from a written prompt; ported to React by Claude.
 * Idea: a viral post by Dilum Sanjaya (@DilumSanjaya); an independent build.
 * Live demo: https://v8-engine-3d.vercel.app · Next.js template:
 * https://github.com/eugeneshilow/agentic-3d-templates · Made with AI agents · https://vibecoding.tech
 */

export type V8Mode = 'assembled' | 'cutaway' | 'exploded' | 'single'
export type V8Camera = 'general' | 'front' | 'side' | 'top' | 'cylinder'
export type V8TimeScale = 0.01 | 0.05 | 0.2 | 1

/** One figure under the title, e.g. `{ value: '5.0', unit: 'L', label: 'Displacement' }`. */
export type V8Spec = { value: string; unit?: string; label: string }

/** The caption shown for a mode in the lower-left corner. */
export type V8ModeNote = { index: string; title: string; text: string }

export type V8Engine3DProps = {
  /** Height of the component box: a number in px or any CSS length. Default `640`. */
  height?: number | string
  /** Extra class names for the root element. */
  className?: string
  /** Wordmark in the top-left corner. Default `"Mechanics"`. */
  brand?: string
  /** Caption next to the wordmark, hidden on narrow boxes. Default `"Interactive atlas"`. */
  brandCaption?: string
  /** Small uppercase line above the title. Default `"Anatomy of power"`. */
  eyebrow?: string
  /** Big title; its last character takes the accent color. Default `"V8"`. */
  title?: string
  /** One or two short lines under the title; `\n` breaks the line. */
  subtitle?: string
  /** Up to three figures under the title. Pass `[]` to hide them. */
  specs?: V8Spec[]
  /** Labels of the four mode buttons. */
  modeLabels?: Partial< Record< V8Mode, string>>
  /** Caption per mode: index, title and one line of text. */
  modeNotes?: Partial< Record< V8Mode, V8ModeNote>>
  /** Labels of the five camera buttons. */
  cameraLabels?: Partial< Record< V8Camera, string>>
  /** Mode on mount. Default `"cutaway"`. */
  initialMode?: V8Mode
  /** Engine speed on mount, 700–6000 rpm. Default `1200`. */
  rpm?: number
  /** Playback speed relative to real time. Default `0.05` (20× slower, so the valves are readable). */
  timeScale?: V8TimeScale
  /** Start the auto tour: the camera orbits and the view changes every 9 s. Default `false`. */
  autoRotate?: boolean
  /** Show the overlay (title, controls, charts). `false` leaves only the engine. Default `true`. */
  showPanels?: boolean
  /** Show the telemetry card with the pressure and valve-timing charts. Default `true`. */
  showTelemetry?: boolean
  /** Accent color of the overlay: active states, slider, the title's last character. Default `"#fa634b"`. */
  accentColor?: string
  /** Credit in the footer; `null` hides it. */
  credit?: ReactNode
  /** Called when the view mode changes (buttons, auto tour or the R key). */
  onModeChange?: (mode: V8Mode) => void
}

const MODES: V8Mode[] = ['assembled', 'cutaway', 'exploded', 'single']
const CAMERAS: V8Camera[] = ['general', 'front', 'side', 'top', 'cylinder']
const TIME_SCALES: V8TimeScale[] = [0.01, 0.05, 0.2, 1]

const DEFAULT_MODE_LABELS: Record< V8Mode, string> = {
  assembled: 'Assembled',
  cutaway: 'Cutaway',
  exploded: 'Exploded view',
  single: 'Single cylinder',
}

const DEFAULT_CAMERA_LABELS: Record< V8Camera, string> = {
  general: 'Overview',
  front: 'Front',
  side: 'Side',
  top: 'Top',
  cylinder: 'Cylinder',
}

const DEFAULT_MODE_NOTES: Record< V8Mode, V8ModeNote> = {
  assembled: {
    index: '01 / Structure',
    title: 'Built to work as one.',
    text: 'The block, the timing drive and eight cylinders in working position.',
  },
  cutaway: {
    index: '02 / Inside',
    title: 'Everything hidden under the metal.',
    text: 'A lengthwise cut through the block reveals the engine kinematics.',
  },
  exploded: {
    index: '03 / Parts',
    title: 'Every part matters.',
    text: 'Study how the engine is built in an exploded view.',
  },
  single: {
    index: '04 / Working cycle',
    title: 'Four strokes. Continuous power.',
    text: 'The color shows the current stroke of the selected cylinder.',
  },
}

const DEFAULT_SPECS: V8Spec[] = [
  { value: '90°', label: 'Bank angle' },
  { value: '5.0', unit: 'L', label: 'Displacement' },
  { value: '16', label: 'Valves' },
]

const DEFAULT_CREDIT = (
  <a className="credit" href="https://vibecoding.tech" target="_blank" rel="noopener">
    made with AI agents · vibecoding.tech
  </a>
)

const MODE_ICONS: Record< V8Mode, ReactNode> = {
  assembled: <path d="m8 1 6 3.5v7L8 15l-6-3.5v-7Z M2 4.5 8 8l6-3.5M8 8v7" />,
  cutaway: <path d="m8 1 6 3.5v7L8 15l-6-3.5v-7ZM8 1v14M2 4.5 8 8" />,
  exploded: <path d="m8 1 6 3-6 3-6-3Zm-6 7 6 3 6-3M2 12l6 3 6-3" />,
  single: (
    <>
      <ellipse cx="8" cy="3" rx="4" ry="2" />
      <path d="M4 3v8c0 3 8 3 8 0V3M8 13v3" />
    </>
  ),
}

const PHASES = [
  { name: 'Intake', color: 'var(--v8-intake)' },
  { name: 'Compression', color: 'var(--v8-compression)' },
  { name: 'Power', color: 'var(--v8-power)' },
  { name: 'Exhaust', color: 'var(--v8-exhaust)' },
]

// Per-element color for the stroke strip and chart legend (read by CSS as var(--c)).
const phaseVar = (color: string) => ({ '--c': color }) as CSSProperties

const cx = (...names: Array< string | false | undefined>) => names.filter(Boolean).join(' ')

export default function V8Engine3D({
  height = 640,
  className,
  brand = 'Mechanics',
  brandCaption = 'Interactive atlas',
  eyebrow = 'Anatomy of power',
  title = 'V8',
  subtitle = 'Eight cylinders. One rhythm.\nEngineering in every motion.',
  specs = DEFAULT_SPECS,
  modeLabels,
  modeNotes,
  cameraLabels,
  initialMode = 'cutaway',
  rpm = 1200,
  timeScale = 0.05,
  autoRotate = false,
  showPanels = true,
  showTelemetry = true,
  accentColor = '#fa634b',
  credit = DEFAULT_CREDIT,
  onModeChange,
}: V8Engine3DProps) {
  const rootRef = useRef< HTMLDivElement>(null)
  // The latest callback, so a new function identity does not rebuild the scene.
  const onModeChangeRef = useRef(onModeChange)
  useEffect(() => {
    onModeChangeRef.current = onModeChange
  }, [onModeChange])

  const modeText = { ...DEFAULT_MODE_LABELS, ...modeLabels }
  const cameraText = { ...DEFAULT_CAMERA_LABELS, ...cameraLabels }
  const notes = { ...DEFAULT_MODE_NOTES, ...modeNotes }
  const startRpm = Math.min(6000, Math.max(700, Math.round(rpm / 50) * 50))
  const startScale = TIME_SCALES.includes(timeScale) ? timeScale : 0.05
  // The scene takes its start values once; a change of any of them rebuilds it.
  const notesKey = JSON.stringify(notes)
  const [subtitleHead, ...subtitleRest] = subtitle.split('\n')
  const titleHead = title.slice(0, -1)
  const titleTail = title.slice(-1)
  const note = notes[initialMode]

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    return initEngineScene(root, {
      mode: initialMode,
      rpm: startRpm,
      timeScale: startScale,
      autoRotate,
      bare: !showPanels,
      notes: JSON.parse(notesKey) as Record< V8Mode, V8ModeNote>,
      onModeChange: (mode) => onModeChangeRef.current?.(mode),
    })
  }, [initialMode, startRpm, startScale, autoRotate, showPanels, notesKey])

  return (
    <div
      ref={rootRef}
      className={cx(
        'v8-engine-3d',
        !showPanels && 'v8-bare',
        !showTelemetry && 'v8-no-telemetry',
        className
      )}
      style={{ height, '--v8-accent': accentColor } as CSSProperties}
    >
      <style dangerouslySetInnerHTML={{ __html: STYLES }} />
      <div
        id="viewport"
        role="img"
        aria-label={`Interactive 3D model of a ${title} engine. Drag to rotate, scroll or pinch to zoom.`}
      />
      <div className="vignette" />
      <div id="labels" aria-hidden="true">
        <svg id="leader-lines" />
      </div>
      <div className="ui" hidden={!showPanels}>
        <header className="topbar">
          <div className="brand">
            <svg className="brand-symbol" viewBox="0 0 30 30" fill="none" aria-hidden="true">
              <path d="M2 6 10 23h5L7 6H2Zm13 0 8 17 7-17h-5l-2 7-3-7h-5Z" fill="currentColor" />
            </svg>
            {brand}
            {brandCaption && (
              <>
                <span className="brand-divider" />
                <span className="brand-sub">{brandCaption}</span>
              </>
            )}
          </div>
          <div className="top-actions">
            <span className="live">
              <i />
              Live model
            </span>
            <button
              type="button"
              className="auto-button"
              id="auto"
              aria-pressed="false"
              title="Cycles through the views and orbits the camera"
            >
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d="m8 5 7 5-7 5Z" />
                <path d="M3 5v10" />
              </svg>
              Auto tour
            </button>
            <button
              type="button"
              className="icon-button fullscreen-button"
              id="fullscreen"
              aria-label="Full screen"
              title="Full screen"
            >
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d="M7 3H3v4m10-4h4v4M3 13v4h4m10-4v4h-4" />
              </svg>
            </button>
            <button
              type="button"
              className="icon-button"
              id="help"
              aria-label="About the model and controls"
              title="About the model and controls"
            >
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <circle cx="10" cy="10" r="7" />
                <path d="M8 7.5c0-2 4-2 4 .3 0 1.5-2 1.2-2 3M10 14h.01" />
              </svg>
            </button>
          </div>
        </header>
        <section className="hero" aria-label="Model">
          {eyebrow && <div className="eyebrow">{eyebrow}</div>}
          <h1>
            {titleHead}
            <span>{titleTail}</span>
          </h1>
          {subtitle && (
            <p>
              {subtitleHead}
              {subtitleRest.length > 0 && (
                <>
                  <br />
                  <span>{subtitleRest.join(' ')}</span>
                </>
              )}
            </p>
          )}
          {specs.length > 0 && (
            <dl className="specs">
              {specs.slice(0, 3).map((spec) => (
                <div key={spec.label}>
                  <dt>{spec.label}</dt>
                  <dd>
                    {spec.value}
                    {spec.unit && <span> {spec.unit}</span>}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </section>
        <div className="mode-nav panel" role="group" aria-label="Display mode">
          {MODES.map((mode) => (
            <button
              key={mode}
              type="button"
              data-mode={mode}
              className={mode === initialMode ? 'active' : undefined}
              aria-pressed={mode === initialMode}
            >
              <svg viewBox="0 0 16 16" aria-hidden="true">
                {MODE_ICONS[mode]}
              </svg>
              {modeText[mode]}
            </button>
          ))}
        </div>
        <details className="telemetry panel" id="telemetry" open>
          <summary>
            <span>
              Telemetry <span className="summary-slash">/</span>{' '}
              <span id="mobile-phase">Cyl. 01</span>
            </span>
          </summary>
          <div className="telemetry-content">
            <div className="phase-overview">
              <div className="panel-heading">
                <span className="eyebrow">Working cycle</span>
                <span className="micro-badge" id="cylinder-badge">
                  CYL. 01
                </span>
              </div>
              <div className="phase-title">
                <i className="phase-dot" id="phase-dot" />
                <span id="phase-name">Power</span>
              </div>
              <p className="phase-description" id="phase-description">
                Combustion energy turns into crankshaft rotation.
              </p>
              <div className="cycle-strip" role="group" aria-label="Stop the engine on a stroke">
                {PHASES.map((phase, i) => (
                  <button
                    key={phase.name}
                    type="button"
                    data-phase={i}
                    style={phaseVar(phase.color)}
                    className={i === 2 ? 'active' : undefined}
                    aria-label={`Stop on the ${phase.name.toLowerCase()} stroke`}
                    title={phase.name}
                  />
                ))}
              </div>
            </div>
            <div className="chart-block">
              <div className="chart-title">
                <span>Cylinder pressure</span>
                <b id="pressure-value">— bar</b>
              </div>
              <canvas
                className="chart"
                id="pressure-chart"
                role="img"
                aria-label="Modeled pressure across the working cycle, from 0 to 720 degrees"
              />
              <div className="axis" aria-hidden="true">
                <span>0°</span>
                <span>180°</span>
                <span>360°</span>
                <span>540°</span>
                <span>720°</span>
              </div>
            </div>
            <div className="chart-block">
              <div className="chart-title">
                <span>Valve timing</span>
                <b id="angle-value">360°</b>
              </div>
              <canvas
                className="chart"
                id="valve-chart"
                role="img"
                aria-label="Intake and exhaust valve lift across the working cycle"
              />
              <div className="chart-legend">
                <span>
                  <i style={phaseVar('var(--v8-intake)')} />
                  Intake
                </span>
                <span>
                  <i style={phaseVar('var(--v8-power)')} />
                  Exhaust
                </span>
              </div>
            </div>
            <div className="telemetry-footer">
              <span>
                CYCLE <b>720°</b>
              </span>
              <span>
                TIMING <b>2 : 1</b>
              </span>
              <span>PRESSURE MODEL</span>
            </div>
          </div>
        </details>
        <div className="view-note" aria-live="polite">
          <div className="eyebrow" id="mode-index">
            {note.index}
          </div>
          <strong id="mode-title">{note.title}</strong>
          <span id="mode-description">{note.text}</span>
        </div>
        <div className="orbit-hint" aria-hidden="true">
          <svg viewBox="0 0 20 20">
            <rect x="6" y="2" width="8" height="13" rx="4" />
            <path d="M10 3v4M3 10l-2 2 2 2m14-4 2 2-2 2M7 18h6" />
          </svg>
          <span>Rotate · Zoom · Explore</span>
        </div>
        <div className="camera-row panel" role="group" aria-label="Camera view">
          <span className="camera-icon" aria-hidden="true">
            <svg width="15" height="15" viewBox="0 0 20 20">
              <path d="M3 5h4l1-2h4l1 2h4v11H3Z" />
              <circle cx="10" cy="10" r="3" />
            </svg>
          </span>
          {CAMERAS.map((camera) => (
            <button
              key={camera}
              type="button"
              data-camera={camera}
              className={camera === 'general' ? 'active' : undefined}
              aria-pressed={camera === 'general'}
            >
              {cameraText[camera]}
            </button>
          ))}
        </div>
        <div className="orientation" aria-hidden="true">
          <svg viewBox="0 0 50 50">
            <path d="m24 29 17 8M24 29V9M24 29 7 39" />
            <circle cx="24" cy="29" r="2" />
            <text x="42" y="43" className="axis-x">
              X
            </text>
            <text x="22" y="7" className="axis-y">
              Y
            </text>
            <text x="0" y="45" className="axis-z">
              Z
            </text>
          </svg>
        </div>
        <section className="dashboard panel" aria-label="Engine controls">
          <div className="rpm-control">
            <div>
              <div className="rpm-label">Engine speed</div>
              <div className="rpm-number">
                <span id="rpm-value">{startRpm.toLocaleString('en-US')}</span>
                <small>rpm</small>
              </div>
            </div>
            <div className="slider-wrap">
              <input
                id="rpm"
                type="range"
                min="700"
                max="6000"
                step="50"
                defaultValue={startRpm}
                aria-label="Engine speed"
                aria-valuetext={`${startRpm} revolutions per minute`}
              />
              <div className="rpm-scale" aria-hidden="true">
                <span>700</span>
                <span>3,000</span>
                <span>6,000</span>
              </div>
            </div>
          </div>
          <div className="firing">
            <div className="firing-title">
              <span className="eyebrow">Firing order</span>
              <small>STEP 90°</small>
            </div>
            <div
              className="firing-order"
              id="firing-order"
              role="group"
              aria-label="Firing order: pick a cylinder to follow"
            />
          </div>
          <div className="playback">
            <button type="button" className="play-button" id="play" aria-label="Pause the engine">
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M5 3v10M11 3v10" strokeWidth="2.5" />
              </svg>
            </button>
            <button
              type="button"
              className="time-button"
              id="time-scale"
              title="Change the time scale"
              aria-label="Change the time scale"
            >
              <span className="time-prefix">Time </span>
              <span id="time-value">×{startScale}</span>
              <small id="time-caption">
                {startScale === 1 ? 'Real time' : `Slowed down ${Math.round(1 / startScale)}×`}
              </small>
            </button>
            <button
              type="button"
              className="step-button"
              id="step"
              aria-label="Next firing, then pause"
              title="Next firing"
            >
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="m3 3 7 5-7 5Zm10 0v10" />
              </svg>
            </button>
          </div>
        </section>
        <footer className="footer">
          <span>
            {title} · procedural model
            {credit ? <> · {credit}</> : null}
          </span>
          <span>
            <span className="shortcuts">
              <kbd>Space</kbd>pause <kbd>R</kbd>reset
            </span>
            <span id="fps">WebGL</span>
          </span>
        </footer>
      </div>
      <div className="notice" id="notice" role="status" aria-live="polite" />
      <div className="loading" id="loading" role="status" aria-live="polite">
        <div className="loading-mark" aria-hidden="true">
          {titleHead}
          <span>{titleTail}</span>
        </div>
        <div className="loading-line" id="loading-line" />
        <div id="loading-text">Assembling the engine</div>
        <button type="button" className="retry-button" id="retry">
          Retry
        </button>
      </div>
      <dialog id="help-dialog" aria-labelledby="v8-help-title">
        <button type="button" className="close" id="close-help" aria-label="Close">
          ×
        </button>
        <div className="eyebrow">
          {brand} / {title}
        </div>
        <h2 id="v8-help-title">Explore it from the inside.</h2>
        <p>
          A procedural teaching model of a V8: a 90° bank angle, a cross-plane crankshaft, one
          camshaft per bank and two valves per cylinder.
        </p>
        <div className="help-row">
          <span>Rotate</span>Mouse / one finger
        </div>
        <div className="help-row">
          <span>Zoom</span>Wheel / two fingers
        </div>
        <div className="help-row">
          <span>Pause / next firing</span>Space / →
        </div>
        <div className="help-row">
          <span>Reset camera and speed</span>R
        </div>
        <p>
          Click a cylinder number to follow its cycle. The colored bars under the stroke name stop
          the engine on that stroke. The time switch cycles through ×0.01, ×0.05, ×0.2 and ×1.
          Pressure is an illustrative model, not test data.
        </p>
        <p className="help-small">
          Geometry and lighting are generated in code with{' '}
          <a href="https://threejs.org/" target="_blank" rel="noopener noreferrer">
            three.js
          </a>
          . No models, no textures.
        </p>
      </dialog>
    </div>
  )
}

// ---------------------------------------------------------------------------
// The scene
// ---------------------------------------------------------------------------

// The whole engine: geometry, materials, kinematics, charts and the overlay wiring. The parts,
// numbers and timing are the single-file original's (index.html built by Codex), ported line by
// line; what this file adds is the box-based layout, the theme bridge and the start options.
// Every DOM lookup is scoped to the component root, and initEngineScene() returns a dispose
// function that removes every listener and frees every GPU resource.

type Mode = V8Mode
type CameraName = V8Camera

type EngineOptions = {
  mode: V8Mode
  rpm: number
  timeScale: V8TimeScale
  autoRotate: boolean
  /** Only the engine: no overlay, so the camera does not leave room for panels. */
  bare: boolean
  notes: Record< V8Mode, V8ModeNote>
  onModeChange: (mode: V8Mode) => void
}
type Vec2 = [number, number]
type Vec3 = [number, number, number]

declare global {
  interface Window {
    // Read-only diagnostics for automated browser checks (see README).
    __V8?: Record< string, unknown>
  }
}

function initEngineScene(root: HTMLElement, options: EngineOptions): () => void {
  const cleanups: Array<() => void> = []
  // The component sizes the scene to its own box; the template filled the window.
  const frameWidth = () => root.clientWidth
  const frameHeight = () => root.clientHeight
  // Every listener goes through here, so dispose() can take it off again.
  const listen = (target: EventTarget, type: string, handler: (event: never) => void) => {
    const fn = handler as unknown as EventListener
    target.addEventListener(type, fn)
    cleanups.push(() => target.removeEventListener(type, fn))
  }
  function $< T extends HTMLElement = HTMLElement>(id: string): T {
    const el = root.querySelector< T>(`#${id}`)
    if (!el) throw new Error(`Scene markup is missing #${id}`)
    return el
  }
  // Layout tiers follow the component box (container queries in STYLES), not the window:
  // `compact` is the phone-like stack, `folded` turns the telemetry card into a button.
  const compact = () => frameWidth() <= 760
  const folded = () => frameWidth() <= 760 || frameHeight() <= 700
  const telemetry = $< HTMLDetailsElement>('telemetry')
  const helpDialog = $< HTMLDialogElement>('help-dialog')
  let telemetryFolded = folded()
  telemetry.open = !telemetryFolded
  listen($('help'), 'click', () => helpDialog.showModal())
  listen($('close-help'), 'click', () => helpDialog.close())
  listen(helpDialog, 'click', (e: MouseEvent) => {
    if (e.target === helpDialog) {
      const r = helpDialog.getBoundingClientRect()
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        helpDialog.close()
    }
  })
  listen($('retry'), 'click', () => location.reload())
  function fail(message: string) {
    $('loading').classList.remove('hidden')
    $('loading-text').textContent = message
    $('loading-line').style.display = 'none'
    $('retry').style.display = 'block'
  }
  let toastTimer: ReturnType< typeof setTimeout> | undefined
  function toast(message: string) {
    $('notice').textContent = message
    $('notice').classList.add('show')
    clearTimeout(toastTimer)
    toastTimer = setTimeout(() => $('notice').classList.remove('show'), 2600)
  }
  cleanups.push(() => clearTimeout(toastTimer))
  try {
    const TAU = Math.PI * 2,
      DEG = Math.PI / 180,
      Y = new THREE.Vector3(0, 1, 0)
    const order = [1, 8, 4, 3, 6, 5, 7, 2],
      pinOffsets = [45, 135, -45, 225]
    const R = 0.62,
      L = 1.85,
      spacing = 1.39
    const state = {
      angle: 28,
      rpm: options.rpm,
      playing: true,
      timeScale: options.timeScale as number,
      mode: options.mode,
      selected: 1,
      auto: false,
      autoElapsed: 0,
      explode: 0,
      camera: 'general' as CameraName,
    }
    const phaseNames = ['Intake', 'Compression', 'Power', 'Exhaust']
    const phaseColors = ['#75b6df', '#e1bd67', '#fa634b', '#9aa5af']
    const phaseDescriptions = [
      'The air-fuel mixture flows in\nthrough the open intake valve.',
      'The piston compresses the mixture.\nBoth valves are closed.',
      'Combustion energy turns\ninto crankshaft rotation.',
      'The piston pushes the gases out\nthrough the exhaust valve.',
    ]
    const mod = (x: number, n: number) => ((x % n) + n) % n
    function cycleFor(id: number, angle = state.angle) {
      return mod(angle - order.indexOf(id) * 90 + 360, 720)
    }
    function valveLift(cycle: number, exhaust = false) {
      const start = exhaust ? 526 : 710,
        duration = exhaust ? 208 : 208
      const t = mod(cycle - start, 720) / duration
      return t < 1 ? Math.pow(Math.sin(Math.PI * t), 2) * 0.215 : 0
    }
    function pistonTravel(relativeAngle: number) {
      const a = relativeAngle * DEG
      return R * Math.cos(a) + Math.sqrt(L * L - R * R * Math.sin(a) ** 2)
    }
    function pressure(cycle: number) {
      const volume = 1 + (9.5 * (L + R - pistonTravel(cycle))) / (2 * R)
      if (cycle < 180) return 0.92
      if (cycle < 360) return Math.pow(10.5 / volume, 1.28) * 0.92
      if (cycle < 540)
        return (42 + 10 * Math.exp(-(((cycle - 373) / 14) ** 2))) / Math.pow(volume, 1.16)
      return 1.08 + 1.5 * Math.exp(-(cycle - 540) / 14)
    }
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    })
    renderer.setPixelRatio(Math.min(devicePixelRatio, compact() ? 1.5 : 1.75))
    renderer.setSize(frameWidth(), frameHeight())
    renderer.setClearColor(0x111316)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.18
    renderer.shadowMap.enabled = true
    // three r180+ folds PCFSoftShadowMap into PCFShadowMap (and warns); ask for it directly.
    renderer.shadowMap.type = THREE.PCFShadowMap
    renderer.localClippingEnabled = true
    $('viewport').appendChild(renderer.domElement)
    const scene = new THREE.Scene()
    scene.fog = new THREE.FogExp2(0x111316, 0.028)
    const camera = new THREE.PerspectiveCamera(36, frameWidth() / frameHeight(), 0.1, 100)
    camera.position.set(10, 7.3, 11.8)
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.075
    controls.target.set(0, 1.25, 0)
    controls.enablePan = true
    controls.minDistance = 4
    controls.maxDistance = 27
    controls.maxPolarAngle = Math.PI * 0.82
    const envScene = new RoomEnvironment()
    const pmrem = new THREE.PMREMGenerator(renderer)
    const envTarget = pmrem.fromScene(envScene, 0.04)
    scene.environment = envTarget.texture
    envScene.dispose()
    pmrem.dispose()
    const hemi = new THREE.HemisphereLight(0xc7d8eb, 0x34302a, 1.9)
    scene.add(hemi)
    const key = new THREE.DirectionalLight(0xffebd5, 4.1)
    key.position.set(4, 9, 5)
    key.castShadow = true
    key.shadow.mapSize.set(1024, 1024)
    Object.assign(key.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 0.5, far: 25 })
    key.shadow.bias = -0.0007
    key.shadow.normalBias = 0.045
    key.shadow.radius = 3
    scene.add(key)
    const rim = new THREE.DirectionalLight(0xaec9e2, 3.4)
    rim.position.set(-5, 5, -5)
    scene.add(rim)
    const frontLight = new THREE.DirectionalLight(0xf0c19b, 1.5)
    frontLight.position.set(1, 3, 8)
    scene.add(frontLight)
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(200, 200),
      new THREE.MeshStandardMaterial({ color: 0x15171a, roughness: 0.9, metalness: 0.12 })
    )
    const groundMat = ground.material
    ground.rotation.x = -Math.PI / 2
    ground.position.y = -1.18
    ground.receiveShadow = true
    scene.add(ground)
    // A generated radial contact shadow keeps the engine grounded without postprocessing.
    const shadowCanvas = document.createElement('canvas')
    shadowCanvas.width = shadowCanvas.height = 128
    const sc = shadowCanvas.getContext('2d')!

    const sg = sc.createRadialGradient(64, 64, 10, 64, 64, 64)
    sg.addColorStop(0, 'rgba(0,0,0,.7)')
    sg.addColorStop(0.5, 'rgba(0,0,0,.36)')
    sg.addColorStop(1, 'rgba(0,0,0,0)')
    sc.fillStyle = sg
    sc.fillRect(0, 0, 128, 128)
    const contact = new THREE.Mesh(
      new THREE.PlaneGeometry(11, 10),
      new THREE.MeshBasicMaterial({
        map: new THREE.CanvasTexture(shadowCanvas),
        transparent: true,
        depthWrite: false,
        opacity: 0.8,
      })
    )
    contact.rotation.x = -Math.PI / 2
    contact.position.y = -1.17
    scene.add(contact)

    // Theme bridge. The overlay reads the shadcn / Tailwind tokens in CSS; WebGL cannot, so the
    // scene resolves the root's computed colors (any syntax, oklch included) through a 1×1
    // canvas and repaints the clear color, fog, floor, lights and exposure from them. It runs
    // again whenever the page flips `.dark`, `data-theme` or inline styles on <html>/<body>, or
    // the OS color scheme changes. The charts and callouts read the same palette.
    const palette = { grid: '', muted: '', fg: '', dark: true }
    const probe = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!
    function toRGB(color: string) {
      probe.clearRect(0, 0, 1, 1)
      probe.fillStyle = '#000'
      probe.fillStyle = color
      probe.fillRect(0, 0, 1, 1)
      const [r, g, b] = probe.getImageData(0, 0, 1, 1).data
      return { r, g, b, css: `rgb(${r}, ${g}, ${b})` }
    }
    // Resolves a CSS custom property to a concrete color through a hidden swatch.
    const swatch = document.createElement('span')
    swatch.style.display = 'none'
    $('labels').appendChild(swatch)
    cleanups.push(() => swatch.remove())
    const resolve = (name: string) => {
      swatch.style.color = `var(${name})`
      return getComputedStyle(swatch).color
    }
    // Fog thins with camera distance (set by cameraPreset) and in the light theme.
    let fogReach = 1
    const updateFog = () => {
      ;(scene.fog as THREE.FogExp2).density = 0.028 * fogReach * (palette.dark ? 1 : 0.6)
    }
    function applyTheme() {
      const bg = toRGB(getComputedStyle(root).backgroundColor)
      const dark = (0.2126 * bg.r + 0.7152 * bg.g + 0.0722 * bg.b) / 255 < 0.5
      palette.dark = dark
      palette.fg = resolve('--v8-fg')
      palette.muted = resolve('--v8-muted')
      palette.grid = resolve('--v8-grid')
      root.dataset.v8Theme = dark ? 'dark' : 'light'
      const background = new THREE.Color().setStyle(bg.css)
      renderer.setClearColor(background)
      ;(scene.fog as THREE.FogExp2).color.copy(background)
      // A floor a shade off the page color keeps the contact shadow readable in both themes.
      groundMat.color
        .copy(background)
        .lerp(new THREE.Color(dark ? 0xffffff : 0x000000), dark ? 0.02 : 0.06)
      hemi.intensity = dark ? 1.9 : 2.4
      hemi.groundColor.set(dark ? 0x34302a : 0x8a8580)
      renderer.toneMappingExposure = dark ? 1.18 : 0.96
      contact.material.opacity = dark ? 0.8 : 0.5
      updateFog()
    }
    let themeFrame = 0
    const scheduleTheme = () => {
      cancelAnimationFrame(themeFrame)
      themeFrame = requestAnimationFrame(applyTheme)
    }
    const themeObserver = new MutationObserver(scheduleTheme)
    for (const el of [document.documentElement, document.body])
      themeObserver.observe(el, { attributes: true, attributeFilter: ['class', 'style', 'data-theme'] })
    const schemeQuery = matchMedia('(prefers-color-scheme: dark)')
    listen(schemeQuery, 'change', scheduleTheme)
    cleanups.push(() => {
      themeObserver.disconnect()
      cancelAnimationFrame(themeFrame)
    })
    const engine = new THREE.Group()
    scene.add(engine)
    const clip = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0.015)
    const mat = (color: number, metalness = 0.85, roughness = 0.28) =>
      new THREE.MeshStandardMaterial({ color, metalness, roughness, envMapIntensity: 1.25 })
    const materials = {
      block: mat(0x343b40, 0.83, 0.32),
      edge: mat(0x697278, 0.9, 0.27),
      silver: mat(0xc5cbd0, 0.92, 0.23),
      steel: mat(0x69727b, 0.95, 0.23),
      dark: mat(0x22272d, 0.8, 0.35),
      brass: mat(0xc6a16c, 0.82, 0.28),
      copper: mat(0x9e6146, 0.8, 0.3),
      red: mat(0x8d3023, 0.7, 0.32),
      ceramic: mat(0xe8e6db, 0.12, 0.23),
      rubber: mat(0x242729, 0.1, 0.8),
      cut: mat(0xc08c55, 0.75, 0.34),
    }
    const blockMat = materials.block.clone()
    blockMat.side = THREE.DoubleSide
    blockMat.clipShadows = true
    const blockEdge = materials.edge.clone()
    blockEdge.side = THREE.DoubleSide
    blockEdge.clipShadows = true
    const glass = new THREE.MeshPhysicalMaterial({
      color: 0xc0dded,
      metalness: 0.05,
      roughness: 0.13,
      transparent: true,
      opacity: 0.12,
      side: THREE.DoubleSide,
      depthWrite: false,
      envMapIntensity: 0.7,
    })
    type Material = THREE.Material
    const geometryCache = new Map< string, THREE.BufferGeometry>()
    function geo(key: string, fn: () => THREE.BufferGeometry) {
      if (!geometryCache.has(key)) geometryCache.set(key, fn())
      return geometryCache.get(key)!
    }
    function mesh< M extends Material>(
      parent: THREE.Object3D,
      g: THREE.BufferGeometry,
      m: M,
      x = 0,
      y = 0,
      z = 0
    ) {
      const a = new THREE.Mesh< THREE.BufferGeometry, M>(g, m)
      a.position.set(x, y, z)
      a.castShadow = !m.transparent
      a.receiveShadow = !m.transparent
      parent.add(a)
      return a
    }
    function box< M extends Material>(
      parent: THREE.Object3D,
      w: number,
      h: number,
      d: number,
      m: M,
      x = 0,
      y = 0,
      z = 0
    ) {
      return mesh(
        parent,
        geo(`b${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d)),
        m,
        x,
        y,
        z
      )
    }
    function cyl< M extends Material>(
      parent: THREE.Object3D,
      r: number,
      h: number,
      m: M,
      x = 0,
      y = 0,
      z = 0,
      segments = 32
    ) {
      return mesh(
        parent,
        geo(`c${r},${h},${segments}`, () => new THREE.CylinderGeometry(r, r, h, segments)),
        m,
        x,
        y,
        z
      )
    }
    function torus(parent: THREE.Object3D, r: number, t: number, m: Material, x = 0, y = 0, z = 0) {
      const a = mesh(
        parent,
        geo(`t${r},${t}`, () => new THREE.TorusGeometry(r, t, 6, 40)),
        m,
        x,
        y,
        z
      )
      a.rotation.x = Math.PI / 2
      return a
    }
    function shaft(
      parent: THREE.Object3D,
      r: number,
      len: number,
      m: Material,
      x = 0,
      y = 0,
      z = 0
    ) {
      const a = cyl(parent, r, len, m, x, y, z)
      a.rotation.x = Math.PI / 2
      return a
    }
    function bolt(parent: THREE.Object3D, x: number, y: number, z: number, scale = 1) {
      const a = cyl(parent, 0.066 * scale, 0.055 * scale, materials.silver, x, y, z, 6)
      return a
    }
    // Merge only local static parts: animation groups and per-cylinder materials stay independent.
    function mergeStatic(group: THREE.Object3D) {
      const byMat = new Map<
        string,
        { material: Material; geometries: THREE.BufferGeometry[]; shadow: boolean }
      >()
      group.updateMatrixWorld(true)
      for (const object of [...group.children]) {
        const child = object as THREE.Mesh< THREE.BufferGeometry, Material>
        if (child.isMesh && !child.userData.keep) {
          child.updateMatrix()
          const g = (
            child.geometry.index ? child.geometry.toNonIndexed() : child.geometry.clone()
          ).applyMatrix4(child.matrix)
          const key = child.material.uuid
          if (!byMat.has(key))
            byMat.set(key, { material: child.material, geometries: [], shadow: child.castShadow })
          byMat.get(key)!.geometries.push(g)
          group.remove(child)
        }
      }
      for (const item of byMat.values()) {
        const g = mergeGeometries(item.geometries)
        item.geometries.forEach((a) => a.dispose())
        if (!g) throw new Error('Could not merge the engine geometry')
        const a = mesh(group, g, item.material)
        a.castShadow = item.shadow
      }
    }
    const housing = new THREE.Group()
    engine.add(housing)
    box(housing, 2.04, 0.36, 6.25, blockMat, 0, -0.8, 0)
    box(housing, 1.65, 0.15, 5.9, blockMat, 0, -1.035, 0)
    for (const s of [-1, 1]) {
      box(housing, 0.15, 0.58, 6.25, blockMat, s * 0.95, -0.33, 0)
      for (let j = 0; j < 6; j++)
        box(housing, 0.07, 0.04, 6.15, blockEdge, s * 1.035, -0.6 + j * 0.105, 0)
      for (let j = 0; j < 9; j++)
        bolt(housing, s * 0.83, -0.59, -2.82 + j * 0.7).material = blockEdge
    }
    for (let j = 0; j < 5; j++) {
      const z = (j - 2) * spacing
      box(housing, 1.86, 0.23, 0.23, blockMat, 0, -0.07, z)
      shaft(housing, 0.32, 0.27, materials.brass, 0, 0, z)
    }
    mergeStatic(housing)
    const crank = new THREE.Group()
    engine.add(crank)
    shaft(crank, 0.18, 7.3, materials.steel)
    const pins: Array<{ x: number; y: number; z: number }> = []
    for (let i = 0; i < 4; i++) {
      const z = (1.5 - i) * spacing,
        a = pinOffsets[i] * DEG,
        px = R * Math.sin(a),
        py = R * Math.cos(a)
      pins.push({ x: px, y: py, z })
      shaft(crank, 0.2, 0.62, materials.silver, px, py, z)
      for (const side of [-1, 1]) {
        const web = new THREE.Group()
        web.position.set(0, 0, z + side * 0.41)
        web.rotation.z = -a
        crank.add(web)
        box(web, 0.45, 0.66, 0.18, materials.steel, 0, 0.27, 0)
        shaft(web, 0.28, 0.18, materials.steel, 0, R, 0)
        const shape = new THREE.Shape()
        shape.moveTo(-0.31, 0.12)
        shape.lineTo(0.31, 0.12)
        shape.absarc(0, -0.12, 0.7, 0.2, -Math.PI - 0.2, true)
        shape.closePath()
        const counterGeo = new THREE.ExtrudeGeometry(shape, {
          depth: 0.2,
          bevelEnabled: true,
          bevelSegments: 1,
          steps: 1,
          bevelSize: 0.035,
          bevelThickness: 0.03,
          curveSegments: 14,
        })
        mesh(web, counterGeo, materials.steel, 0, 0, -0.1)
        mergeStatic(web)
      }
    }
    for (let i = 0; i < 5; i++) shaft(crank, 0.24, 0.37, materials.silver, 0, 0, (i - 2) * spacing)
    mergeStatic(crank)
    const flywheel = new THREE.Group()
    flywheel.position.z = -3.64
    crank.add(flywheel)
    shaft(flywheel, 0.93, 0.19, materials.steel)
    shaft(flywheel, 0.7, 0.23, materials.dark)
    shaft(flywheel, 0.3, 0.27, materials.silver)
    for (let j = 0; j < 64; j++) {
      const a = (j / 64) * TAU
      const tooth = box(
        flywheel,
        0.065,
        0.095,
        0.21,
        materials.silver,
        0.97 * Math.cos(a),
        0.97 * Math.sin(a),
        0
      )
      tooth.rotation.z = a - Math.PI / 2
    }
    for (let j = 0; j < 8; j++) {
      const a = (j / 8) * TAU
      shaft(flywheel, 0.047, 0.29, materials.brass, 0.46 * Math.cos(a), 0.46 * Math.sin(a), 0)
    }
    mergeStatic(flywheel)
    function deckGeometry() {
      const s = new THREE.Shape()
      s.moveTo(-0.76, -3)
      s.lineTo(0.76, -3)
      s.lineTo(0.76, 3)
      s.lineTo(-0.76, 3)
      s.closePath()
      for (let i = 0; i < 4; i++) {
        const hole = new THREE.Path()
        hole.absarc(0, (i - 1.5) * spacing, 0.572, 0, TAU, true)
        s.holes.push(hole)
      }
      const g = new THREE.ExtrudeGeometry(s, {
        depth: 0.12,
        bevelEnabled: true,
        bevelThickness: 0.018,
        bevelSize: 0.018,
        bevelSegments: 1,
        curveSegments: 32,
      })
      g.rotateX(Math.PI / 2)
      return g
    }
    type Bank = {
      group: THREE.Group
      block: THREE.Group
      camHolder: THREE.Group
      beta: number
      sign: number
    }
    type Cam = { shaft: THREE.Group; gear: THREE.Group; holder: THREE.Group }
    type Valve = { group: THREE.Group; spring: THREE.Mesh; exhaust: boolean }
    type GlowMesh = THREE.Mesh< THREE.BufferGeometry, THREE.MeshBasicMaterial>
    type Cylinder = {
      id: number
      bank: number
      beta: number
      sign: number
      z: number
      group: THREE.Group
      piston: THREE.Group
      rod: THREE.Group
      sleeve: THREE.Group
      head: THREE.Group
      valves: Valve[]
      gas: GlowMesh
      flash: GlowMesh
      badge: THREE.Sprite
      fireAngle: number
    }
    type Belt = { path: THREE.CatmullRomCurve3; teeth: THREE.InstancedMesh }
    const deckGeo = deckGeometry(),
      banks: Bank[] = [],
      cylinders: Cylinder[] = [],
      cams: Cam[] = [],
      belts: Belt[] = [],
      timing = new THREE.Group()
    engine.add(timing)
    const springPoints: THREE.Vector3[] = []
    for (let i = 0; i <= 112; i++) {
      const t = i / 112,
        a = t * TAU * 7
      springPoints.push(new THREE.Vector3(Math.cos(a) * 0.108, t, Math.sin(a) * 0.108))
    }
    const springGeo = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(springPoints),
      112,
      0.018,
      5,
      false
    )
    const camShape = new THREE.Shape()
    for (let j = 0; j <= 48; j++) {
      const a = (j / 48) * TAU
      const r = 0.17 + 0.2 * Math.pow(Math.max(0, Math.cos(a)), 3)
      const x = Math.sin(a) * r,
        y = Math.cos(a) * r
      if (j === 0) camShape.moveTo(x, y)
      else camShape.lineTo(x, y)
    }
    const camGeo = new THREE.ExtrudeGeometry(camShape, {
      depth: 0.135,
      bevelEnabled: true,
      bevelSegments: 1,
      steps: 1,
      bevelSize: 0.012,
      bevelThickness: 0.015,
      curveSegments: 32,
    })
    camGeo.translate(0, 0, -0.0675)
    function numberSprite(num: number) {
      const c = document.createElement('canvas')
      c.width = c.height = 96
      const ctx = c.getContext('2d')!
      ctx.fillStyle = '#1e2429'
      ctx.beginPath()
      ctx.arc(48, 48, 35, 0, TAU)
      ctx.fill()
      ctx.strokeStyle = '#aa9b88'
      ctx.lineWidth = 2
      ctx.stroke()
      ctx.fillStyle = '#e9dfd1'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.font = '34px monospace'
      ctx.fillText(String(num), 48, 49)
      const sprite = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: new THREE.CanvasTexture(c),
          depthTest: true,
          transparent: true,
        })
      )
      sprite.scale.set(0.29, 0.29, 0.29)
      return sprite
    }
    function gear(parent: THREE.Object3D, r: number, z: number, material: Material, teeth: number) {
      const g = new THREE.Group()
      g.position.z = z
      parent.add(g)
      shaft(g, r, 0.11, material)
      shaft(g, r * 0.78, 0.135, materials.dark)
      shaft(g, r * 0.31, 0.18, materials.brass)
      for (let i = 0; i < teeth; i++) {
        const a = (i / teeth) * TAU
        const m = box(
          g,
          0.067,
          0.078,
          0.12,
          material,
          (r + 0.026) * Math.cos(a),
          (r + 0.026) * Math.sin(a),
          0
        )
        m.rotation.z = a - Math.PI / 2
      }
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * TAU
        const m = box(
          g,
          0.08,
          r * 0.8,
          0.15,
          material,
          r * 0.44 * Math.sin(a),
          r * 0.44 * Math.cos(a),
          0
        )
        m.rotation.z = -a
      }
      mergeStatic(g)
      return g
    }
    for (let bankIndex = 0; bankIndex < 2; bankIndex++) {
      const beta = (bankIndex === 0 ? 45 : -45) * DEG,
        sign = bankIndex === 0 ? 1 : -1
      const bank = new THREE.Group()
      bank.rotation.z = -beta
      engine.add(bank)
      const block = new THREE.Group()
      bank.add(block)
      mesh(block, deckGeo, blockEdge, 0, 2.8, 0)
      mesh(block, deckGeo, blockMat, 0, 1.01, 0)
      for (const side of [-1, 1]) {
        box(block, 0.12, 1.76, 6, blockMat, side * 0.72, 1.85, 0)
        for (let f = 0; f < 7; f++)
          box(block, 0.075, 0.045, 5.92, blockMat, side * 0.8, 1.15 + f * 0.23, 0)
        for (let i = 0; i < 5; i++) {
          box(block, 0.19, 1.9, 0.1, blockMat, side * 0.76, 1.83, (i - 2) * spacing)
          bolt(block, side * 0.65, 2.86, (i - 2) * spacing).material = blockEdge
        }
        box(block, 0.15, 0.13, 6.1, blockEdge, side * 0.7, 2.83, 0)
      }
      for (const end of [-1, 1]) box(block, 1.52, 1.7, 0.14, blockMat, 0, 1.84, end * 2.97)
      mergeStatic(block)
      const camHolder = new THREE.Group()
      bank.add(camHolder)
      const cam = new THREE.Group()
      cam.position.y = 3.76
      camHolder.add(cam)
      shaft(cam, 0.116, 6.35, materials.steel)
      for (let j = 0; j < 5; j++) {
        shaft(cam, 0.155, 0.14, materials.brass, 0, 0, (j - 2) * spacing)
        box(camHolder, 0.41, 0.2, 0.17, materials.edge, 0, 3.72, (j - 2) * spacing)
        box(camHolder, 0.12, 0.39, 0.14, materials.dark, -0.18, 3.5, (j - 2) * spacing)
        box(camHolder, 0.12, 0.39, 0.14, materials.dark, 0.18, 3.5, (j - 2) * spacing)
      }
      const camGear = gear(camHolder, 0.47, 3.34, materials.steel, 40)
      camGear.position.y = 3.76
      banks.push({ group: bank, block, camHolder, beta, sign })
      cams.push({ shaft: cam, gear: camGear, holder: camHolder })
      for (let i = 0; i < 4; i++) {
        const id = i * 2 + (bankIndex === 0 ? 1 : 2),
          z = (1.5 - i) * spacing + sign * 0.14
        const cylinder = new THREE.Group()
        cylinder.position.z = z
        bank.add(cylinder)
        const sleeve = new THREE.Group()
        cylinder.add(sleeve)
        mesh(
          sleeve,
          geo('glass', () => new THREE.CylinderGeometry(0.566, 0.566, 1.84, 48, 1, true)),
          glass,
          0,
          1.94,
          0
        )
        for (const y of [1.02, 2.83]) {
          torus(sleeve, 0.558, 0.035, materials.silver, 0, y, 0)
          torus(sleeve, 0.573, 0.021, materials.brass, 0, y + 0.06, 0)
        }
        const piston = new THREE.Group()
        cylinder.add(piston)
        cyl(piston, 0.526, 0.48, materials.silver)
        cyl(piston, 0.5, 0.065, materials.edge, 0, -0.268, 0)
        cyl(piston, 0.517, 0.035, materials.silver, 0, 0.258, 0)
        for (const y of [0.16, 0.215, -0.17]) torus(piston, 0.528, 0.012, materials.dark, 0, y, 0)
        for (const x of [-0.24, 0.24]) {
          cyl(piston, 0.132, 0.008, materials.steel, x, 0.28, 0)
          torus(piston, 0.132, 0.008, materials.silver, x, 0.286, 0)
        }
        shaft(piston, 0.09, 1.13, materials.brass, 0, -0.05, 0)
        mergeStatic(piston)
        const rod = new THREE.Group()
        cylinder.add(rod)
        box(rod, 0.21, L, 0.14, materials.silver, 0, L / 2, 0)
        box(rod, 0.065, L - 0.26, 0.17, materials.steel, 0, L / 2, 0)
        shaft(rod, 0.254, 0.23, materials.brass)
        shaft(rod, 0.182, 0.25, materials.steel)
        shaft(rod, 0.148, 0.17, materials.brass, 0, L, 0)
        for (const s of [-1, 1]) box(rod, 0.066, 0.22, 0.21, materials.silver, s * 0.19, 0, 0)
        mergeStatic(rod)
        const head = new THREE.Group()
        cylinder.add(head)
        torus(head, 0.565, 0.066, materials.edge, 0, 2.99, 0)
        // Two valves along the shaft; a single overhead cam operates both followers.
        const valves: Valve[] = []
        for (let v = 0; v < 2; v++) {
          const vz = v === 0 ? 0.255 : -0.255
          const valve = new THREE.Group()
          valve.position.set(0, 2.91, vz)
          head.add(valve)
          cyl(valve, 0.19, 0.055, v === 0 ? materials.silver : materials.copper)
          cyl(valve, 0.042, 0.69, materials.silver, 0, 0.355, 0)
          cyl(valve, 0.13, 0.047, materials.brass, 0, 0.62, 0)
          cyl(valve, 0.15, 0.075, materials.steel, 0, 0.69, 0)
          mergeStatic(valve)
          const spring = mesh(head, springGeo, materials.steel, 0, 3.1, vz)
          spring.scale.y = 0.38
          spring.userData.keep = true
          cyl(head, 0.143, 0.035, materials.brass, 0, 3.1, vz)
          cyl(head, 0.076, 0.15, materials.brass, 0, 3.015, vz)
          const fireAngle = order.indexOf(id) * 90
          const peakCycle = v === 0 ? 94 : 630
          // Cam nose points at the follower at the exact maximum valve lift.
          const peakTheta = fireAngle - 360 + peakCycle
          const lobe = mesh(cam, camGeo, materials.steel, 0, 0, z + vz)
          lobe.rotation.z = Math.PI + (peakTheta * DEG) / 2
          valves.push({ group: valve, spring, exhaust: v === 1 })
        }
        const plug = new THREE.Group()
        plug.position.set(0.31, 3.0, 0)
        plug.rotation.z = -0.15
        head.add(plug)
        cyl(plug, 0.068, 0.28, materials.silver)
        cyl(plug, 0.104, 0.1, materials.brass, 0, 0.14, 0, 6)
        cyl(plug, 0.06, 0.27, materials.ceramic, 0, 0.31, 0)
        for (let t = 0; t < 4; t++)
          torus(plug, 0.06, 0.009, materials.ceramic, 0, 0.22 + t * 0.046, 0)
        cyl(plug, 0.036, 0.11, materials.dark, 0, 0.5, 0)
        box(plug, 0.018, 0.1, 0.022, materials.silver, 0, -0.18, 0)
        mergeStatic(plug)
        const badge = numberSprite(id)
        badge.position.set(sign * 0.67, 3.03, 0)
        head.add(badge)
        const gasMaterial = new THREE.MeshBasicMaterial({
          color: phaseColors[2],
          transparent: true,
          opacity: 0.13,
          depthWrite: false,
          side: THREE.DoubleSide,
        })
        const gas = mesh(
          cylinder,
          geo('gas', () => new THREE.CylinderGeometry(0.502, 0.502, 1, 32, 1)),
          gasMaterial,
          0,
          2.7,
          0
        )
        gas.castShadow = false
        gas.renderOrder = 1
        const flash = mesh(
          cylinder,
          geo('flash', () => new THREE.SphereGeometry(0.15, 12, 8)),
          new THREE.MeshBasicMaterial({
            color: 0xffdeb1,
            transparent: true,
            opacity: 0,
            depthWrite: false,
          }),
          0.24,
          2.87,
          0
        )
        flash.scale.set(1, 0.4, 1)
        flash.castShadow = false
        flash.renderOrder = 2
        mergeStatic(head)
        mergeStatic(sleeve)
        cylinders.push({
          id,
          bank: bankIndex,
          beta,
          sign,
          z,
          group: cylinder,
          piston,
          rod,
          sleeve,
          head,
          valves,
          gas,
          flash,
          badge,
          fireAngle: order.indexOf(id) * 90,
        })
      }
      mergeStatic(cam)
      mergeStatic(camHolder)
    }
    // Synchronous 2:1 timing drive: two belts, 20-tooth crank and 40-tooth cam pulleys.
    const crankGear = gear(timing, 0.235, 3.36, materials.brass, 20)
    for (let bi = 0; bi < 2; bi++) {
      const b = banks[bi],
        top = new THREE.Vector2(Math.sin(b.beta) * 3.76, Math.cos(b.beta) * 3.76),
        bottom = new THREE.Vector2(0, 0),
        r1 = 0.27,
        r2 = 0.505,
        dist = top.length(),
        axis = Math.atan2(top.y, top.x),
        delta = Math.acos((r1 - r2) / dist)
      const pts: THREE.Vector3[] = []

      // External common tangents joined by pulley arcs, sampled as a closed path.
      const a1 = axis + delta,
        a2 = axis - delta
      for (let j = 0; j <= 30; j++) {
        const a = a1 + ((a2 + TAU - a1) * j) / 30
        pts.push(
          new THREE.Vector3(
            bottom.x + r1 * Math.cos(a),
            bottom.y + r1 * Math.sin(a),
            3.37 + bi * 0.025
          )
        )
      }
      pts.push(
        new THREE.Vector3(top.x + r2 * Math.cos(a2), top.y + r2 * Math.sin(a2), 3.37 + bi * 0.025)
      )
      for (let j = 1; j <= 45; j++) {
        const a = a2 + ((a1 - a2) * j) / 45
        pts.push(
          new THREE.Vector3(top.x + r2 * Math.cos(a), top.y + r2 * Math.sin(a), 3.37 + bi * 0.025)
        )
      }
      const path = new THREE.CatmullRomCurve3(pts, true, 'centripetal', 0.1)
      mesh(timing, new THREE.TubeGeometry(path, 150, 0.031, 5, true), materials.rubber)
      const toothGeometry = new THREE.BoxGeometry(0.071, 0.043, 0.09)
      const teeth = new THREE.InstancedMesh(toothGeometry, materials.steel, 72)
      teeth.castShadow = false
      teeth.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
      timing.add(teeth)
      belts.push({ path, teeth })
    }
    // Motor mounts and the engraved front plate.
    const trim = new THREE.Group()
    engine.add(trim)
    for (const s of [-1, 1]) {
      box(trim, 0.55, 0.19, 0.54, materials.dark, s * 1.13, -0.78, 1.85)
      box(trim, 0.55, 0.19, 0.54, materials.dark, s * 1.13, -0.78, -1.85)
      for (const z of [-1.85, 1.85]) bolt(trim, s * 1.19, -0.65, z, 1.25)
    }
    mergeStatic(trim)
    const labels: Array<{
      el: HTMLDivElement
      line: SVGPolylineElement
      dot: SVGCircleElement
      object: THREE.Object3D
      local: THREE.Vector3
      offset: Vec2
      smallOffset: Vec2
    }> = []
    cleanups.push(() => {
      for (const l of labels) {
        l.el.remove()
        l.line.remove()
        l.dot.remove()
      }
    })
    function addLabel(
      title: string,
      sub: string,
      object: THREE.Object3D,
      local: Vec3,
      offset: Vec2,
      smallOffset: Vec2
    ) {
      const el = document.createElement('div')
      el.className = 'part-label'
      el.innerHTML = `${title}<small>${sub}</small>`
      $('labels').appendChild(el)
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'polyline')
      line.setAttribute('class', 'leader')
      $('leader-lines').appendChild(line)
      const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
      dot.setAttribute('r', '2')
      dot.setAttribute('class', 'leader-dot')
      $('leader-lines').appendChild(dot)
      labels.push({
        el,
        line,
        dot,
        object,
        local: new THREE.Vector3(...local),
        offset,
        smallOffset,
      })
    }
    const c1 = cylinders.find((c) => c.id === 1)!
    addLabel('Camshaft', '½ CRANKSHAFT SPEED', cams[0].holder, [0, 3.76, 1.7], [90, -65], [24, -46])
    addLabel('Piston and rod', 'ALUMINUM / STEEL', c1.piston, [0.45, 0, 0], [90, 15], [30, 30])
    addLabel('Crankshaft', 'CROSS-PLANE · 90°', crank, [0, 0, 1.4], [-190, 68], [-125, 42])
    addLabel(
      'Cylinder block',
      'V-TYPE · 90°',
      banks[1].block,
      [-0.75, 1.8, -1.5],
      [-155, -50],
      [-118, -45]
    )
    addLabel('Flywheel', 'ROTATIONAL INERTIA', flywheel, [0.6, 0, 0], [-145, 45], [-120, 10])
    const tempV = new THREE.Vector3(),
      tempV2 = new THREE.Vector3(),
      dummy = new THREE.Object3D()
    let cameraTween: {
      from: THREE.Vector3
      to: THREE.Vector3
      targetFrom: THREE.Vector3
      targetTo: THREE.Vector3
      t: number
    } | null = null
    function stopAuto() {
      if (state.auto) {
        state.auto = false
        $('auto').classList.remove('active')
        $('auto').setAttribute('aria-pressed', 'false')
      }
    }
    function cameraPreset(name: CameraName, instant = false) {
      state.camera = name
      root.querySelectorAll< HTMLElement>('[data-camera]').forEach((b) => {
        const active = b.dataset.camera === name
        b.classList.toggle('active', active)
        b.setAttribute('aria-pressed', String(active))
      })
      const target = new THREE.Vector3(0, 1.3, 0)
      let p: THREE.Vector3
      const spread = state.mode === 'exploded' ? 1.28 : 1
      const presets: Record< string, Vec3> = {
        general: [10.5, 7.1, 11.5],
        front: [0.01, 3.1, 17],
        side: [17, 4.4, 0.01],
        top: [0.01, 18, 0.001],
      }
      if (name === 'cylinder' || state.mode === 'single') {
        const c = cylinders.find((c) => c.id === state.selected)!
        target.set(Math.sin(c.beta) * 2.12, Math.cos(c.beta) * 2.12, c.z)
        const closeViews: Record< string, Vec3> = {
          front: [0.01, 0.8, 7],
          side: [c.sign * 7, 1, 0.01],
          top: [0.001, 7, 0.001],
        }
        p = target.clone().add(new THREE.Vector3(...(closeViews[name] || [c.sign * 4.1, 2.4, 5.2])))
      } else {
        p = new THREE.Vector3(...(presets[name] || presets.general))
        p.sub(target).multiplyScalar(spread).add(target)
      }
      if (compact()) {
        const fit =
          name === 'cylinder' || state.mode === 'single'
            ? Math.max(1.5, (1.65 * 844) / frameHeight())
            : // The phone framing of the original (distance ~27), pulled back on narrower boxes.
              (frameWidth() > frameHeight() ? 1.4 : 1.63) * Math.max(1, 380 / frameWidth())
        p.sub(target).multiplyScalar(fit).add(target)
      } else
        p.sub(target)
          .multiplyScalar(
            options.bare
              ? Math.max(1, 560 / frameHeight(), 900 / frameWidth())
              : Math.max(1, 900 / frameHeight(), 1200 / frameWidth())
          )
          .add(target)
      // Narrow boxes put the camera further out than the template's zoom limit allowed; thin
      // the fog with distance so a far camera does not dim the engine.
      const distance = p.distanceTo(target)
      controls.maxDistance = Math.max(27, distance * 1.3)
      fogReach = Math.min(1, 20 / distance)
      updateFog()
      if (instant) {
        camera.position.copy(p)
        controls.target.copy(target)
        controls.update()
        cameraTween = null
      } else {
        cameraTween = {
          from: camera.position.clone(),
          to: p,
          targetFrom: controls.target.clone(),
          targetTo: target,
          t: 0,
        }
      }
    }
    const modeCopy = options.notes
    let reportedMode = options.mode
    function setMode(mode: Mode, automated = false) {
      if (!automated) stopAuto()
      state.mode = mode
      root.querySelectorAll< HTMLElement>('[data-mode]').forEach((b) => {
        const active = b.dataset.mode === mode
        b.classList.toggle('active', active)
        b.setAttribute('aria-pressed', String(active))
      })
      const clipped = mode === 'cutaway'
      for (const m of [blockMat, blockEdge]) {
        m.clippingPlanes = clipped ? [clip] : []
        m.needsUpdate = true
      }
      const single = mode === 'single'
      housing.visible = !single
      trim.visible = !single
      timing.visible = !single
      crank.visible = !single
      banks.forEach((b) => {
        b.block.visible = !single
      })
      cylinders.forEach((c) => (c.group.visible = !single || c.id === state.selected))
      cams.forEach((c) => {
        c.holder.visible = !single
      })
      const note = modeCopy[mode]
      $('mode-index').textContent = note.index
      $('mode-title').textContent = note.title
      $('mode-description').textContent = note.text
      cameraPreset(single ? 'cylinder' : 'general')
      if (mode !== reportedMode) {
        reportedMode = mode
        options.onModeChange(mode)
      }
    }
    function setSelected(id: number, notify = true) {
      state.selected = id
      $('cylinder-badge').textContent = `CYL. ${String(id).padStart(2, '0')}`
      root.querySelectorAll< HTMLElement>('[data-cylinder]').forEach((b) => {
        b.classList.toggle('selected', Number(b.dataset.cylinder) === id)
        b.setAttribute('aria-pressed', String(Number(b.dataset.cylinder) === id))
      })
      if (state.mode === 'single') {
        cylinders.forEach((c) => (c.group.visible = c.id === id))
        cameraPreset('cylinder')
      } else if (state.camera === 'cylinder') cameraPreset('cylinder')
      if (notify) toast(`Telemetry: cylinder ${id}`)
    }
    const firingOrder = $('firing-order')
    for (const id of order) {
      const b = document.createElement('button')
      b.textContent = String(id)
      b.dataset.cylinder = String(id)
      b.title = `Watch cylinder ${id}`
      b.setAttribute('aria-label', `Select cylinder ${id}`)
      listen(b, 'click', () => {
        stopAuto()
        setSelected(id)
      })
      firingOrder.appendChild(b)
    }
    cleanups.push(() => firingOrder.replaceChildren())
    function setPlaying(on: boolean) {
      state.playing = on
      $('play').setAttribute('aria-label', on ? 'Pause the engine' : 'Start the engine')
      $('play').innerHTML = on
        ? '<svg viewBox="0 0 16 16"><path d="M5 3v10M11 3v10" stroke-width="2.5"/></svg>'
        : '<svg viewBox="0 0 16 16"><path d="m5 3 8 5-8 5Z" fill="currentColor" stroke="none"/></svg>'
    }
    const rpmInput = $< HTMLInputElement>('rpm')
    function setRPM(value: number | string) {
      state.rpm = Number(value)
      rpmInput.value = String(state.rpm)
      $('rpm-value').textContent = state.rpm.toLocaleString('en-US')
      rpmInput.setAttribute('aria-valuetext', `${state.rpm} revolutions per minute`)
      const pct = ((state.rpm - 700) / 5300) * 100
      rpmInput.style.background = `linear-gradient(to right,var(--v8-accent) ${pct}%,var(--v8-track) ${pct}%)`
    }
    function setTimeScale(value: number) {
      state.timeScale = value
      $('time-value').textContent = '×' + String(value)
      $('time-caption').textContent =
        value === 1 ? 'Real time' : `Slowed down ${Math.round(1 / value)}×`
    }
    listen(rpmInput, 'input', () => setRPM(rpmInput.value))
    listen($('play'), 'click', () => setPlaying(!state.playing))
    listen($('step'), 'click', () => {
      stopAuto()
      setPlaying(false)
      state.angle = mod((Math.floor(state.angle / 90) + 1) * 90, 720)
    })
    listen($('time-scale'), 'click', () => {
      const speeds = [0.01, 0.05, 0.2, 1]
      setTimeScale(speeds[(speeds.indexOf(state.timeScale) + 1) % speeds.length])
      toast(
        state.timeScale === 1 ? 'Real rotation speed' : 'Time scale ' + $('time-value').textContent
      )
    })
    root
      .querySelectorAll< HTMLElement>('[data-mode]')
      .forEach((b) => listen(b, 'click', () => setMode(b.dataset.mode as Mode)))
    root.querySelectorAll< HTMLElement>('[data-camera]').forEach((b) =>
      listen(b, 'click', () => {
        stopAuto()
        cameraPreset(b.dataset.camera as CameraName)
      })
    )
    root.querySelectorAll< HTMLElement>('[data-phase]').forEach((b) =>
      listen(b, 'click', () => {
        stopAuto()
        setPlaying(false)
        state.angle = mod(
          order.indexOf(state.selected) * 90 - 360 + Number(b.dataset.phase) * 180 + 75,
          720
        )
        toast('Paused: ' + phaseNames[Number(b.dataset.phase)])
      })
    )
    function setAuto(on: boolean, quiet = false) {
      state.auto = on
      state.autoElapsed = 0
      $('auto').classList.toggle('active', state.auto)
      $('auto').setAttribute('aria-pressed', String(state.auto))
      if (state.auto) {
        setPlaying(true)
        if (!quiet) toast('Auto tour: a new view every 9 seconds')
      }
    }
    listen($('auto'), 'click', () => setAuto(!state.auto))
    listen($('fullscreen'), 'click', async () => {
      try {
        if (!document.fullscreenElement) await root.requestFullscreen()
        else await document.exitFullscreen()
      } catch {
        toast('Full screen is not available in this window')
      }
    })
    controls.addEventListener('start', () => {
      cameraTween = null
      stopAuto()
      root.querySelectorAll< HTMLElement>('[data-camera]').forEach((b) => {
        b.classList.remove('active')
        b.setAttribute('aria-pressed', 'false')
      })
    })
    listen(window, 'keydown', (e: KeyboardEvent) => {
      // A component shares the page: keys drive the engine only while the pointer or focus is on it.
      if (!root.matches(':hover') && !root.contains(document.activeElement)) return
      if (
        helpDialog.open ||
        ['INPUT', 'BUTTON', 'TEXTAREA', 'SELECT', 'SUMMARY'].includes(
          document.activeElement?.tagName ?? ''
        ) ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey
      )
        return
      if (e.code === 'Space') {
        e.preventDefault()
        setPlaying(!state.playing)
      }
      if (e.code === 'ArrowRight') {
        e.preventDefault()
        $('step').click()
      }
      if (e.code === 'KeyR') {
        stopAuto()
        setRPM(options.rpm)
        setTimeScale(options.timeScale)
        setSelected(1, false)
        setMode(options.mode)
        setPlaying(true)
        toast('Default view restored')
      }
    })
    listen(renderer.domElement, 'webglcontextlost', (e: Event) => {
      e.preventDefault()
      fail('The WebGL context was lost. Reload the model.')
    })
    type Chart = { el: HTMLCanvasElement; ctx: CanvasRenderingContext2D; w: number; h: number }
    const chartContexts: Chart[] = [
      $< HTMLCanvasElement>('pressure-chart'),
      $< HTMLCanvasElement>('valve-chart'),
    ].map((el) => ({ el, ctx: el.getContext('2d')!, w: 0, h: 0 }))
    function drawChart(item: Chart, cycle: number, type: number) {
      const rect = item.el.getBoundingClientRect()
      if (rect.width < 1 || rect.height < 1) return
      const dpr = Math.min(devicePixelRatio, 2),
        w = rect.width,
        h = rect.height
      if (item.w !== w || item.h !== h) {
        item.el.width = Math.round(w * dpr)
        item.el.height = Math.round(h * dpr)
        item.w = w
        item.h = h
      }
      const ctx = item.ctx
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)
      ctx.strokeStyle = palette.grid
      ctx.lineWidth = 1
      for (let i = 0; i <= 4; i++) {
        const x = (i / 4) * w
        ctx.beginPath()
        ctx.moveTo(x, 0)
        ctx.lineTo(x, h)
        ctx.stroke()
      }
      for (let i = 1; i <= 3; i++) {
        ctx.beginPath()
        ctx.moveTo(0, (i * h) / 3)
        ctx.lineTo(w, (i * h) / 3)
        ctx.stroke()
      }
      const curve = (fn: (angle: number) => number, color: string, fill = false) => {
        ctx.beginPath()
        for (let i = 0; i <= 180; i++) {
          const x = (i / 180) * w,
            y = h - 4 - fn(i * 4) * (h - 9)
          if (i === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        if (fill) {
          ctx.lineTo(w, h)
          ctx.lineTo(0, h)
          ctx.closePath()
          const grad = ctx.createLinearGradient(0, 0, 0, h)
          grad.addColorStop(0, color + '55')
          grad.addColorStop(1, color + '00')
          ctx.fillStyle = grad
          ctx.fill()
        } else {
          ctx.strokeStyle = color
          ctx.lineWidth = 1.5
          ctx.stroke()
        }
      }
      if (type === 0) {
        curve((a) => pressure(a) / 49, '#fa8767', true)
        curve((a) => pressure(a) / 49, '#fa8767')
      } else {
        curve((a) => valveLift(a) / 0.235, '#75b6df')
        curve((a) => valveLift(a, true) / 0.235, '#fa8767')
      }
      const x = (cycle / 720) * w
      ctx.strokeStyle = palette.muted
      ctx.setLineDash([2, 3])
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, h)
      ctx.stroke()
      ctx.setLineDash([])
      const y =
        h -
        4 -
        (type === 0
          ? pressure(cycle) / 49
          : Math.max(valveLift(cycle), valveLift(cycle, true)) / 0.235) *
          (h - 9)
      ctx.fillStyle = palette.fg
      ctx.beginPath()
      ctx.arc(x, y, 2.5, 0, TAU)
      ctx.fill()
    }
    let previousPhase = -1,
      lastFiring = -1
    function updateTelemetry() {
      const cycle = cycleFor(state.selected),
        phase = Math.floor(cycle / 180)
      if (phase !== previousPhase) {
        previousPhase = phase
        $('phase-name').textContent = phaseNames[phase]
        $('phase-dot').style.background = phaseColors[phase]
        $('phase-dot').style.boxShadow = `0 0 12px ${phaseColors[phase]}44`
        $('phase-description').textContent = phaseDescriptions[phase]
        root
          .querySelectorAll< HTMLElement>('[data-phase]')
          .forEach((b) => b.classList.toggle('active', Number(b.dataset.phase) === phase))
      }
      $('pressure-value').textContent = pressure(cycle).toFixed(1) + ' bar'
      $('angle-value').textContent = Math.floor(cycle) + '°'
      $('mobile-phase').textContent =
        `Cyl. ${String(state.selected).padStart(2, '0')} · ${phaseNames[phase]}`
      drawChart(chartContexts[0], cycle, 0)
      drawChart(chartContexts[1], cycle, 1)
      const firing = Math.floor(mod(state.angle, 720) / 90)
      if (firing !== lastFiring) {
        lastFiring = firing
        root
          .querySelectorAll< HTMLElement>('[data-cylinder]')
          .forEach((b) =>
            b.classList.toggle('active', Number(b.dataset.cylinder) === order[firing])
          )
      }
    }
    function updateMechanics() {
      const theta = state.angle * DEG,
        e = state.explode
      crank.rotation.z = -theta
      crank.position.y = -e * 0.65
      flywheel.position.z = -3.64 - e * 1.2
      timing.position.z = e * 0.9
      housing.position.y = -e * 0.9
      trim.position.y = -e * 0.9
      banks.forEach((b) => {
        b.group.position.x = b.sign * e * 0.85
        b.group.position.y = e * 0.28
        b.block.position.x = b.sign * e * 0.78
      })
      cams.forEach((c) => {
        c.shaft.rotation.z = -theta / 2
        c.gear.rotation.z = -theta / 2
        c.holder.position.y = e * 0.85
      })
      crankGear.rotation.z = -theta
      for (const c of cylinders) {
        const a = theta + pinOffsets[(c.id - 1) >> 1] * DEG,
          px = R * Math.sin(a),
          py = R * Math.cos(a),
          sin = Math.sin(c.beta),
          cos = Math.cos(c.beta)
        // Transform the shared crank pin into the bank's local coordinates.
        const pinX = px * cos - py * sin,
          pinY = px * sin + py * cos
        const height = pinY + Math.sqrt(L * L - pinX * pinX)
        c.piston.position.y = height + e * 0.2
        c.rod.position.set(pinX, pinY + e * 0.2, 0)
        c.rod.rotation.z = Math.atan2(pinX, height - pinY)
        c.sleeve.position.y = e * 0.52
        c.head.position.y = e * 0.65
        const cycle = cycleFor(c.id),
          phase = Math.floor(cycle / 180)
        c.valves.forEach((v) => {
          const lift = valveLift(cycle, v.exhaust)
          v.group.position.y = 2.91 - lift
          v.spring.scale.y = 0.38 - lift
        })
        const chamberHeight = Math.max(0.06, 2.91 - (height + 0.28))
        c.gas.position.y = height + 0.28 + chamberHeight / 2 + e * 0.2
        c.gas.scale.y = chamberHeight
        c.gas.material.color.set(phaseColors[phase])
        c.gas.material.opacity = (state.mode === 'single' ? 0.28 : 0.13) * (phase === 2 ? 1.3 : 1)
        c.gas.visible = state.mode !== 'assembled'
        const sinceFire = mod(state.angle - c.fireAngle, 720),
          flash = sinceFire < 23 ? Math.pow(1 - sinceFire / 23, 2) : 0
        c.flash.material.opacity = flash * 0.95
        c.flash.scale.setScalar(0.5 + flash * 1.8)
        c.flash.position.y = 2.85 + e * 0.65
        c.badge.material.opacity = c.id === state.selected ? 1 : 0.75
      }
      for (let b = 0; b < belts.length; b++) {
        const { path, teeth } = belts[b]
        for (let i = 0; i < teeth.count; i++) {
          const t = mod(i / teeth.count + (theta * 0.27) / path.getLength(), 1)
          path.getPointAt(t, tempV)
          path.getTangentAt(t, tempV2)
          dummy.position.copy(tempV)
          dummy.rotation.set(0, 0, Math.atan2(tempV2.y, tempV2.x))
          dummy.updateMatrix()
          teeth.setMatrixAt(i, dummy.matrix)
        }
        teeth.instanceMatrix.needsUpdate = true
      }
    }
    function updateLabels() {
      const visible = state.mode === 'exploded' && state.explode > 0.5
      const mobile = compact()
      for (let i = 0; i < labels.length; i++) {
        const l = labels[i]
        if (!visible || (mobile && i > 2)) {
          l.el.style.display = 'none'
          l.line.style.display = 'none'
          l.dot.style.display = 'none'
          continue
        }
        l.object.getWorldPosition(tempV)
        tempV.copy(l.local)
        l.object.localToWorld(tempV)
        tempV.project(camera)
        if (tempV.z > 1 || tempV.z < -1) {
          l.el.style.display = 'none'
          l.line.style.display = 'none'
          l.dot.style.display = 'none'
          continue
        }
        const x = (tempV.x * 0.5 + 0.5) * frameWidth(),
          y = (-tempV.y * 0.5 + 0.5) * frameHeight()
        const offset = mobile ? l.smallOffset : l.offset
        l.el.style.display = 'block'
        const w = l.el.offsetWidth,
          h = l.el.offsetHeight
        const lx = Math.max(12, Math.min(frameWidth() - w - 12, x + offset[0])),
          ly = Math.max(
            mobile ? 238 : 155,
            Math.min(frameHeight() - (mobile ? 307 : 250), y + offset[1])
          )
        l.el.style.transform = `translate(${lx}px,${ly}px)`
        l.line.style.display = ''
        l.dot.style.display = ''
        const endX = offset[0] > 0 ? lx : lx + w
        l.line.setAttribute(
          'points',
          `${x},${y} ${(x + endX) / 2},${ly + h / 2} ${endX},${ly + h / 2}`
        )
        l.dot.setAttribute('cx', String(x))
        l.dot.setAttribute('cy', String(y))
      }
    }
    function resize() {
      if (!frameWidth() || !frameHeight()) return
      camera.aspect = frameWidth() / frameHeight()
      // The frustum shifts to leave room for the overlay: up for the control dashboard, and a
      // little right on medium boxes where the title block takes the left edge.
      const shiftX = options.bare || compact() || frameWidth() >= 1100 ? 0 : -frameWidth() * 0.07
      camera.setViewOffset(
        frameWidth(),
        frameHeight(),
        shiftX,
        options.bare ? 0 : compact() ? 30 : frameHeight() * 0.1,
        frameWidth(),
        frameHeight()
      )
      camera.updateProjectionMatrix()
      renderer.setSize(frameWidth(), frameHeight())
      if (folded() !== telemetryFolded) {
        telemetryFolded = folded()
        telemetry.open = !telemetryFolded
      }
      cameraPreset(state.camera, true)
    }
    listen(window, 'resize', resize)
    const resizeObserver = new ResizeObserver(() => resize())
    resizeObserver.observe(root)
    cleanups.push(() => resizeObserver.disconnect())
    listen(telemetry, 'toggle', () => updateTelemetry())
    applyTheme()
    setRPM(options.rpm)
    setTimeScale(options.timeScale)
    setSelected(1, false)
    setMode(options.mode)
    resize()
    if (options.autoRotate) setAuto(true, true)
    updateMechanics()
    updateTelemetry()
    renderer.compile(scene, camera)
    renderer.render(scene, camera)
    $('loading').classList.add('hidden')
    // Test diagnostics contain measurements only and do not change the simulation.
    window.__V8 = {
      state,
      renderer,
      scene,
      camera,
      cylinders,
      banks,
      cams,
      pins,
      cycleFor,
      pistonTravel,
      valveLift,
      pressure,
      setMode,
      cameraPreset,
      setSelected,
      updateMechanics,
      ready: true,
    }
    cleanups.push(() => {
      delete window.__V8
    })
    let last = performance.now(),
      uiAccumulator = 0,
      fpsTime = 0,
      frameCount = 0,
      qualityTimer = 0,
      autoIndex = 0
    const autoModes: Mode[] = ['cutaway', 'exploded', 'single', 'assembled']
    let rafId = 0
    function frame(now: number) {
      rafId = requestAnimationFrame(frame)
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      if (document.hidden) return
      if (state.playing) state.angle = mod(state.angle + dt * state.rpm * 6 * state.timeScale, 720)
      const desired = state.mode === 'exploded' ? 1 : 0
      state.explode += (desired - state.explode) * (1 - Math.exp(-dt * 4.5))
      if (Math.abs(desired - state.explode) < 0.001) state.explode = desired
      if (cameraTween) {
        const t = cameraTween
        t.t = Math.min(1, t.t + dt / 0.95)
        const k = t.t * t.t * (3 - 2 * t.t)
        camera.position.lerpVectors(t.from, t.to, k)
        controls.target.lerpVectors(t.targetFrom, t.targetTo, k)
        if (t.t >= 1) cameraTween = null
      }
      if (state.auto) {
        state.autoElapsed += dt
        if (state.autoElapsed >= 9) {
          state.autoElapsed = 0
          autoIndex = (autoIndex + 1) % autoModes.length
          setMode(autoModes[autoIndex], true)
        }
        if (!cameraTween) {
          tempV
            .copy(camera.position)
            .sub(controls.target)
            .applyAxisAngle(Y, dt * 0.12)
          camera.position.copy(controls.target).add(tempV)
        }
      }
      updateMechanics()
      controls.update()
      renderer.render(scene, camera)
      uiAccumulator += dt
      if (uiAccumulator > 1 / 30) {
        updateTelemetry()
        updateLabels()
        uiAccumulator = 0
      }
      fpsTime += dt
      frameCount++
      qualityTimer += dt
      if (fpsTime >= 1) {
        const fps = Math.round(frameCount / fpsTime)
        $('fps').textContent = `${fps} FPS · WEBGL`
        if (qualityTimer > 4 && fps < 43 && renderer.getPixelRatio() > 1) {
          renderer.setPixelRatio(Math.max(1, renderer.getPixelRatio() - 0.25))
          qualityTimer = 0
        }
        fpsTime = 0
        frameCount = 0
      }
    }
    listen(document, 'visibilitychange', () => {
      last = performance.now()
    })
    rafId = requestAnimationFrame(frame)
    cleanups.push(() => {
      cancelAnimationFrame(rafId)
      controls.dispose()
      // Free every GPU resource the scene created, then the context itself.
      const textures = new Set< THREE.Texture>()
      scene.traverse((object) => {
        const mesh = object as THREE.Mesh
        if (mesh.geometry) mesh.geometry.dispose()
        const list = mesh.material
          ? Array.isArray(mesh.material)
            ? mesh.material
            : [mesh.material]
          : []
        for (const material of list) {
          for (const value of Object.values(material))
            if (value instanceof THREE.Texture) textures.add(value)
          material.dispose()
        }
      })
      textures.forEach((t) => t.dispose())
      envTarget.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      renderer.domElement.remove()
    })
  } catch (error) {
    console.error('V8: failed to start', error)
    fail('Could not start WebGL. Turn on hardware acceleration and update your browser.')
  }
  return () => {
    for (const dispose of cleanups.reverse()) dispose()
    cleanups.length = 0
  }
}

// ---------------------------------------------------------------------------
// Styles: scoped to .v8-engine-3d; layout tiers are container queries on the root.
// ---------------------------------------------------------------------------

const STYLES = String.raw`
/* Tokens. Colors come from the host's shadcn / Tailwind v4 theme (--color-*), so light and
   dark follow the page; the fallbacks are the original dark palette. --v8-accent is set
   inline from the accentColor prop. Everything else is derived with color-mix. */
.v8-engine-3d {
  --v8-bg: var(--color-background, #101113);
  --v8-fg: var(--color-foreground, #eeeae4);
  --v8-muted: var(--color-muted-foreground, #85898e);
  --v8-card: var(--color-card, #17191c);
  --v8-chip: var(--color-muted, #33363b);
  --v8-line: var(--color-border, rgba(255, 255, 255, 0.1));
  --v8-accent: #fa634b;
  --v8-soft: color-mix(in oklab, var(--v8-fg) 72%, var(--v8-bg));
  --v8-faint: color-mix(in oklab, var(--v8-muted) 72%, var(--v8-bg));
  --v8-panel: color-mix(in oklab, var(--v8-card) 80%, transparent);
  --v8-panel-solid: color-mix(in oklab, var(--v8-card) 96%, transparent);
  --v8-hover: color-mix(in oklab, var(--v8-fg) 6%, transparent);
  --v8-track: color-mix(in oklab, var(--v8-fg) 16%, transparent);
  --v8-grid: color-mix(in oklab, var(--v8-fg) 7%, transparent);
  --v8-accent-soft: color-mix(in oklab, var(--v8-accent) 13%, transparent);
  --v8-accent-line: color-mix(in oklab, var(--v8-accent) 36%, transparent);
  --v8-shadow: rgba(0, 0, 0, 0.22);
  --v8-edge: rgba(5, 6, 8, 0.55);
  --v8-intake: #75b6df;
  --v8-compression: #e1bd67;
  --v8-power: #fa634b;
  --v8-exhaust: #9aa5af;
  --v8-sans: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial,
    sans-serif;
  --v8-mono: ui-monospace, 'SFMono-Regular', Menlo, Consolas, 'Liberation Mono', monospace;
  position: relative;
  width: 100%;
  overflow: hidden;
    /* The box is the layout context: container queries below, and the containing block of the
    fixed-position overlay layers (layout containment). */
  container: v8e / size;
  contain: layout;
  isolation: isolate;
  background: var(--v8-bg);
  color: var(--v8-fg);
  font-family: var(--v8-sans);
  font-size: 13px;
  line-height: 1.4;
  -webkit-font-smoothing: antialiased;
  text-align: left;
}
.v8-engine-3d[data-v8-theme='light'] {
  --v8-panel: color-mix(in oklab, var(--v8-card) 76%, transparent);
  --v8-chip: color-mix(in oklab, var(--v8-fg) 8%, var(--v8-card));
  --v8-shadow: rgba(15, 18, 22, 0.1);
  --v8-edge: rgba(40, 44, 52, 0.14);
  --v8-intake: #3d8fc2;
  --v8-compression: #c79a2e;
  --v8-exhaust: #7d8892;
}
.v8-engine-3d *,
.v8-engine-3d *::before,
.v8-engine-3d *::after {
  box-sizing: border-box;
}
.v8-engine-3d button,
.v8-engine-3d input {
  font: inherit;
  color: inherit;
}
.v8-engine-3d button {
  margin: 0;
  border: 0;
  background: none;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}
.v8-engine-3d button:hover {
  color: var(--v8-fg);
}
.v8-engine-3d button:disabled {
  opacity: 0.4;
  cursor: wait;
}
.v8-engine-3d button:focus-visible,
.v8-engine-3d input:focus-visible,
.v8-engine-3d summary:focus-visible,
.v8-engine-3d a:focus-visible {
  outline: 2px solid var(--v8-accent);
  outline-offset: 3px;
  border-radius: 6px;
}
.v8-engine-3d svg {
  display: block;
}
.v8-engine-3d button svg,
.v8-engine-3d .camera-icon svg,
.v8-engine-3d .orbit-hint svg {
  width: 18px;
  height: 18px;
  stroke: currentColor;
  fill: none;
  stroke-width: 1.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.v8-engine-3d h1,
.v8-engine-3d h2,
.v8-engine-3d p,
.v8-engine-3d dl,
.v8-engine-3d dd {
  margin: 0;
}
.v8-engine-3d #viewport {
  position: absolute;
  inset: 0;
  touch-action: none;
}
.v8-engine-3d #viewport canvas {
  display: block;
  width: 100%;
  height: 100%;
}
.v8-engine-3d .vignette {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: radial-gradient(
    ellipse at 46% 43%,
    transparent 34%,
  color-mix(in oklab, var(--v8-edge) 25%, transparent) 66%,
  var(--v8-edge) 100%
    );
}
.v8-engine-3d .ui {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.v8-engine-3d .ui > * {
  pointer-events: auto;
}
.v8-engine-3d .ui[hidden],
.v8-engine-3d.v8-bare #labels,
.v8-engine-3d.v8-bare .notice,
.v8-engine-3d.v8-no-telemetry .telemetry {
  display: none;
}
.v8-engine-3d .eyebrow {
  font: 10px var(--v8-mono);
  letter-spacing: 1.8px;
  text-transform: uppercase;
  color: var(--v8-muted);
}
.v8-engine-3d .panel {
  background: var(--v8-panel);
  border: 1px solid var(--v8-line);
  border-radius: 12px;
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  box-shadow: 0 8px 30px var(--v8-shadow);
}
/* Top bar */
.v8-engine-3d .topbar {
  position: absolute;
  top: 27px;
  left: 34px;
  right: 34px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.v8-engine-3d .brand {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 13px;
  letter-spacing: 3px;
  font-weight: 700;
  text-transform: uppercase;
  white-space: nowrap;
}
.v8-engine-3d .brand-symbol {
  width: 28px;
  height: 28px;
  color: var(--v8-accent);
}
.v8-engine-3d .brand-divider {
  height: 20px;
  width: 1px;
  background: var(--v8-line);
  margin: 0 9px;
}
.v8-engine-3d .brand-sub {
  font: 10px var(--v8-mono);
  font-weight: 400;
  letter-spacing: 1.5px;
  color: var(--v8-muted);
}
.v8-engine-3d .top-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}
.v8-engine-3d .live {
  display: flex;
  gap: 7px;
  align-items: center;
  font: 10px var(--v8-mono);
  text-transform: uppercase;
  color: var(--v8-soft);
  margin-right: 8px;
  white-space: nowrap;
}
.v8-engine-3d .live i {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #7fae5f;
  box-shadow: 0 0 10px #7fae5f66;
}
.v8-engine-3d .icon-button {
  width: 34px;
  height: 34px;
  border: 1px solid var(--v8-line);
  border-radius: 8px;
  display: grid;
  place-items: center;
  background: var(--v8-panel);
}
.v8-engine-3d .icon-button svg {
  width: 17px;
  height: 17px;
}
.v8-engine-3d .auto-button {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 9px 14px;
  font-size: 11px;
  border: 1px solid var(--v8-line);
  border-radius: 8px;
  background: var(--v8-panel);
  white-space: nowrap;
}
.v8-engine-3d .auto-button.active {
  color: var(--v8-accent);
  background: var(--v8-accent-soft);
  border-color: var(--v8-accent-line);
}
.v8-engine-3d .auto-button svg {
  width: 15px;
  height: 15px;
}
/* Title block */
.v8-engine-3d .hero {
  position: absolute;
  left: 35px;
  top: 113px;
  max-width: 300px;
  pointer-events: none;
}
.v8-engine-3d .hero .eyebrow {
  color: var(--v8-soft);
  letter-spacing: 3px;
}
.v8-engine-3d .hero h1 {
  font-size: 112px;
  font-weight: 500;
  line-height: 0.95;
  letter-spacing: -0.08em;
  margin: 14px 0 16px;
  white-space: nowrap;
}
.v8-engine-3d .hero h1 span {
  color: var(--v8-accent);
}
.v8-engine-3d .hero p {
  font-size: 12px;
  color: var(--v8-soft);
  line-height: 1.75;
}
.v8-engine-3d .specs {
  display: flex;
  gap: 24px;
  margin-top: 23px;
}
.v8-engine-3d .specs > div {
  display: flex;
  flex-direction: column-reverse;
}
.v8-engine-3d .specs dd {
  font: 17px var(--v8-mono);
  white-space: nowrap;
}
.v8-engine-3d .specs dd span {
  font-size: 10px;
  color: var(--v8-muted);
}
.v8-engine-3d .specs dt {
  font-size: 9px;
  color: var(--v8-muted);
  margin-top: 6px;
  letter-spacing: 0.6px;
  text-transform: uppercase;
  white-space: nowrap;
}
/* Mode switch */
.v8-engine-3d .mode-nav {
  position: absolute;
  top: 92px;
  left: 50%;
  transform: translateX(-50%);
  padding: 5px;
  display: flex;
  gap: 3px;
  white-space: nowrap;
  border-radius: 10px;
}
.v8-engine-3d .mode-nav button {
  font-size: 11px;
  padding: 10px 14px;
  border-radius: 6px;
  color: var(--v8-muted);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition:
    background 0.2s,
    color 0.2s;
}
.v8-engine-3d .mode-nav button:hover {
  background: var(--v8-hover);
}
.v8-engine-3d .mode-nav button svg {
  width: 14px;
  height: 14px;
}
.v8-engine-3d .mode-nav button.active {
  color: var(--v8-fg);
  background: var(--v8-chip);
  box-shadow: 0 2px 5px var(--v8-shadow);
}
.v8-engine-3d .mode-nav button.active::before {
  content: '';
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: var(--v8-accent);
}
.v8-engine-3d .mode-nav button.active svg {
  display: none;
}
/* Telemetry card */
.v8-engine-3d .telemetry {
  position: absolute;
  right: 30px;
  top: 175px;
  width: 244px;
  padding: 19px;
}
.v8-engine-3d .telemetry summary {
  display: none;
}
.v8-engine-3d .panel-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.v8-engine-3d .panel-heading .eyebrow {
  font-size: 9px;
  letter-spacing: 1.5px;
}
.v8-engine-3d .micro-badge {
  font: 9px var(--v8-mono);
  border: 1px solid var(--v8-line);
  border-radius: 4px;
  padding: 4px 6px;
  color: var(--v8-soft);
}
.v8-engine-3d .phase-title {
  display: flex;
  align-items: center;
  gap: 9px;
  margin-top: 17px;
  font-size: 18px;
}
.v8-engine-3d .phase-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--v8-power);
}
.v8-engine-3d .phase-description {
  font-size: 10px;
  line-height: 1.6;
  color: var(--v8-muted);
  min-height: 32px;
  margin: 8px 0 13px;
}
.v8-engine-3d .cycle-strip {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 4px;
}
.v8-engine-3d .cycle-strip button {
  height: 12px;
  padding: 0;
  border-radius: 3px;
  background: linear-gradient(var(--c), var(--c)) center / 100% 3px no-repeat;
  opacity: 0.3;
  transition: opacity 0.15s;
}
.v8-engine-3d .cycle-strip button:hover {
  opacity: 0.6;
}
.v8-engine-3d .cycle-strip button.active {
  opacity: 1;
}
.v8-engine-3d .chart-block {
  margin-top: 16px;
  padding-top: 15px;
  border-top: 1px solid var(--v8-line);
}
.v8-engine-3d .chart-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 10px;
  color: var(--v8-soft);
}
.v8-engine-3d .chart-title b {
  font: 10px var(--v8-mono);
  color: var(--v8-fg);
}
.v8-engine-3d .chart {
  width: 100%;
  height: 64px;
  display: block;
  margin-top: 12px;
}
.v8-engine-3d .axis {
  display: flex;
  justify-content: space-between;
  color: var(--v8-faint);
  font: 8px var(--v8-mono);
  padding: 4px 0 0;
}
.v8-engine-3d .chart-legend {
  display: flex;
  gap: 13px;
  font-size: 9px;
  color: var(--v8-muted);
  margin-top: 9px;
}
.v8-engine-3d .chart-legend span {
  display: flex;
  align-items: center;
  gap: 5px;
}
.v8-engine-3d .chart-legend i {
  width: 10px;
  height: 2px;
  background: var(--c);
}
.v8-engine-3d .telemetry-footer {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  margin-top: 16px;
  padding-top: 12px;
  border-top: 1px solid var(--v8-line);
  font: 8px var(--v8-mono);
  color: var(--v8-muted);
}
.v8-engine-3d .telemetry-footer span {
  white-space: nowrap;
}
.v8-engine-3d .telemetry-footer b {
  font-weight: 400;
  color: var(--v8-soft);
}
/* Lower-left caption, hints, camera row */
.v8-engine-3d .view-note {
  position: absolute;
  left: 35px;
  bottom: 214px;
  max-width: 260px;
  pointer-events: none;
}
.v8-engine-3d .view-note .eyebrow {
  font-size: 8px;
  margin-bottom: 9px;
  color: var(--v8-accent);
}
.v8-engine-3d .view-note strong {
  font-weight: 400;
  font-size: 12px;
  display: block;
  letter-spacing: 0.2px;
}
.v8-engine-3d .view-note span {
  display: block;
  color: var(--v8-muted);
  font-size: 10px;
  line-height: 1.6;
  margin-top: 5px;
  max-width: 230px;
}
.v8-engine-3d .camera-row {
  position: absolute;
  left: 50%;
  bottom: 171px;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 5px 7px;
  white-space: nowrap;
  border-radius: 10px;
}
.v8-engine-3d .camera-row .camera-icon {
  color: var(--v8-muted);
  padding: 0 8px;
}
.v8-engine-3d .camera-row .camera-icon svg {
  width: 15px;
  height: 15px;
  stroke-width: 1.2;
}
.v8-engine-3d .camera-row button {
  padding: 8px 12px;
  color: var(--v8-muted);
  font-size: 10px;
  border-radius: 6px;
  transition:
    background 0.2s,
    color 0.2s;
}
.v8-engine-3d .camera-row button:hover {
  background: var(--v8-hover);
}
.v8-engine-3d .camera-row button.active {
  color: var(--v8-fg);
  background: var(--v8-chip);
}
.v8-engine-3d .orbit-hint {
  position: absolute;
  bottom: 226px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 9px;
  letter-spacing: 0.3px;
  color: var(--v8-muted);
  pointer-events: none;
  white-space: nowrap;
}
.v8-engine-3d .orbit-hint svg {
  width: 15px;
  height: 15px;
  stroke-width: 1;
}
.v8-engine-3d .orientation {
  position: absolute;
  right: 42px;
  bottom: 186px;
  width: 47px;
  height: 46px;
  opacity: 0.8;
}
.v8-engine-3d .orientation svg {
  width: 100%;
  height: 100%;
}
.v8-engine-3d .orientation path {
  fill: none;
  stroke: var(--v8-muted);
}
.v8-engine-3d .orientation circle {
  fill: var(--v8-soft);
}
.v8-engine-3d .orientation text {
  font: 8px var(--v8-mono);
}
.v8-engine-3d .orientation .axis-x {
  fill: #c0705e;
}
.v8-engine-3d .orientation .axis-y {
  fill: #7f9a6a;
}
.v8-engine-3d .orientation .axis-z {
  fill: #6f93b0;
}
/* Bottom dashboard */
.v8-engine-3d .dashboard {
  position: absolute;
  bottom: 30px;
  left: 30px;
  right: 30px;
  min-height: 116px;
  display: grid;
  grid-template-columns: minmax(300px, 1fr) minmax(270px, 1.1fr) minmax(190px, 0.65fr);
  align-items: center;
  padding: 20px 24px;
  gap: 25px;
}
.v8-engine-3d .rpm-control {
  display: grid;
  grid-template-columns: 122px 1fr;
  gap: 20px;
  align-items: center;
}
.v8-engine-3d .rpm-number {
  font: 34px var(--v8-mono);
  letter-spacing: -2px;
  line-height: 1;
  white-space: nowrap;
}
.v8-engine-3d .rpm-number small {
  font: 9px var(--v8-mono);
  letter-spacing: 0;
  color: var(--v8-muted);
  display: block;
  margin-top: 8px;
}
.v8-engine-3d .rpm-label {
  font: 8px var(--v8-mono);
  letter-spacing: 1.2px;
  text-transform: uppercase;
  margin-bottom: 10px;
  color: var(--v8-muted);
}
.v8-engine-3d .slider-wrap {
  padding-top: 10px;
}
.v8-engine-3d input[type='range'] {
  width: 100%;
  margin: 0;
  appearance: none;
  -webkit-appearance: none;
  height: 3px;
  border-radius: 2px;
  background: linear-gradient(to right, var(--v8-accent) 9.43%, var(--v8-track) 9.43%);
  cursor: pointer;
  vertical-align: middle;
}
.v8-engine-3d input[type='range']::-webkit-slider-thumb {
  appearance: none;
  -webkit-appearance: none;
  width: 14px;
  height: 14px;
  background: var(--v8-bg);
  border: 3px solid var(--v8-accent);
  border-radius: 50%;
  box-shadow: 0 0 0 4px var(--v8-accent-soft);
}
.v8-engine-3d input[type='range']::-moz-range-thumb {
  width: 8px;
  height: 8px;
  background: var(--v8-bg);
  border: 3px solid var(--v8-accent);
  border-radius: 50%;
}
.v8-engine-3d .rpm-scale {
  display: flex;
  justify-content: space-between;
  font: 8px var(--v8-mono);
  color: var(--v8-faint);
  margin-top: 12px;
}
.v8-engine-3d .firing {
  border-left: 1px solid var(--v8-line);
  padding-left: 25px;
}
.v8-engine-3d .firing-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 13px;
}
.v8-engine-3d .firing-title .eyebrow {
  font-size: 8px;
  letter-spacing: 1.2px;
}
.v8-engine-3d .firing-title small {
  font: 8px var(--v8-mono);
  color: var(--v8-faint);
}
.v8-engine-3d .firing-order {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 5px;
}
.v8-engine-3d .firing-order button {
  font: 13px var(--v8-mono);
  color: var(--v8-muted);
  min-width: 22px;
  width: 31px;
  height: 29px;
  border-radius: 6px;
  border: 1px solid var(--v8-line);
  position: relative;
  transition:
    color 0.08s,
    background 0.08s;
}
.v8-engine-3d .firing-order button:hover {
  background: var(--v8-hover);
}
.v8-engine-3d .firing-order button.active {
  color: var(--v8-accent);
  background: var(--v8-accent-soft);
  border-color: var(--v8-accent-line);
}
.v8-engine-3d .firing-order button.selected::after {
  position: absolute;
  content: '';
  width: 3px;
  height: 3px;
  bottom: -7px;
  left: calc(50% - 1.5px);
  background: var(--v8-soft);
  border-radius: 50%;
}
.v8-engine-3d .playback {
  border-left: 1px solid var(--v8-line);
  padding-left: 25px;
  display: flex;
  align-items: center;
  gap: 15px;
}
.v8-engine-3d .play-button {
  display: grid;
  place-items: center;
  flex: 0 0 42px;
  width: 42px;
  height: 42px;
  border: 1px solid var(--v8-line) !important;
  border-radius: 50% !important;
  background: var(--v8-hover) !important;
}
.v8-engine-3d .play-button:hover {
  border-color: var(--v8-accent) !important;
  color: var(--v8-accent);
}
.v8-engine-3d .play-button svg {
  width: 14px;
  height: 14px;
}
.v8-engine-3d .time-button {
  text-align: left;
  white-space: nowrap;
  font: 12px var(--v8-mono);
  color: var(--v8-fg);
  padding: 4px 0;
}
.v8-engine-3d .time-button small {
  display: block;
  font: 9px var(--v8-sans);
  color: var(--v8-muted);
  margin-top: 6px;
}
.v8-engine-3d .step-button {
  color: var(--v8-muted);
  padding: 8px;
  margin-left: auto;
}
.v8-engine-3d .step-button svg {
  width: 16px;
  height: 16px;
}
.v8-engine-3d .footer {
  position: absolute;
  bottom: 10px;
  left: 34px;
  right: 34px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  font: 8px var(--v8-mono);
  text-transform: uppercase;
  color: var(--v8-faint);
  letter-spacing: 0.7px;
  pointer-events: none;
  white-space: nowrap;
}
.v8-engine-3d .footer > span {
  display: flex;
  gap: 14px;
  align-items: center;
}
.v8-engine-3d .footer > span:first-child {
  gap: 0;
  white-space: pre;
}
.v8-engine-3d .footer kbd {
  font: 8px var(--v8-mono);
  border: 1px solid var(--v8-line);
  border-radius: 3px;
  padding: 1px 4px;
  margin-right: 4px;
}
.v8-engine-3d .footer .credit {
  pointer-events: auto;
  color: var(--v8-muted);
  text-decoration: none;
  text-transform: none;
}
.v8-engine-3d .footer .credit:hover {
  color: var(--v8-fg);
}
/* Exploded-view callouts (the scene positions them) */
.v8-engine-3d #labels {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.v8-engine-3d #leader-lines {
  position: absolute;
  width: 100%;
  height: 100%;
  overflow: visible;
}
.v8-engine-3d #leader-lines .leader {
  fill: none;
  stroke: color-mix(in oklab, var(--v8-muted) 60%, transparent);
  stroke-width: 1;
}
.v8-engine-3d #leader-lines .leader-dot {
  fill: var(--v8-accent);
}
.v8-engine-3d .part-label {
  position: absolute;
  left: 0;
  top: 0;
  display: none;
  background: var(--v8-panel-solid);
  padding: 9px 12px;
  border: 1px solid var(--v8-line);
  border-radius: 6px;
  white-space: nowrap;
  font-size: 10px;
  box-shadow: 0 4px 25px var(--v8-shadow);
}
.v8-engine-3d .part-label::before {
  content: '';
  display: inline-block;
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: var(--v8-accent);
  margin-right: 8px;
  vertical-align: middle;
}
.v8-engine-3d .part-label small {
  display: block;
  font: 8px var(--v8-mono);
  color: var(--v8-muted);
  margin: 5px 0 0 12px;
}
/* Loader, toast, help dialog */
.v8-engine-3d .loading {
  position: absolute;
  inset: 0;
  background: var(--v8-bg);
  z-index: 20;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  transition: opacity 0.5s;
}
.v8-engine-3d .loading.hidden {
  opacity: 0;
  pointer-events: none;
}
.v8-engine-3d .loading-mark {
  font-size: 76px;
  letter-spacing: -0.08em;
  margin-bottom: 25px;
}
.v8-engine-3d .loading-mark span {
  color: var(--v8-accent);
}
.v8-engine-3d .loading-line {
  width: 150px;
  height: 2px;
  background: var(--v8-track);
  overflow: hidden;
}
.v8-engine-3d .loading-line::after {
  content: '';
  display: block;
  width: 60px;
  height: 100%;
  background: var(--v8-accent);
  animation: v8e-load 1.2s infinite ease-in-out;
}
@keyframes v8e-load {
  from {
    transform: translateX(-60px);
  }
  to {
    transform: translateX(150px);
  }
}
.v8-engine-3d #loading-text {
  font: 10px var(--v8-mono);
  text-transform: uppercase;
  color: var(--v8-muted);
  letter-spacing: 1px;
  margin-top: 18px;
  max-width: 320px;
  text-align: center;
  line-height: 1.8;
}
.v8-engine-3d .retry-button {
  border: 1px solid var(--v8-line);
  border-radius: 6px;
  padding: 10px 20px;
  margin-top: 20px;
  display: none;
}
.v8-engine-3d .notice {
  position: absolute;
  top: 155px;
  left: 50%;
  transform: translateX(-50%) translateY(-8px);
  padding: 10px 17px;
  border: 1px solid var(--v8-line);
  border-radius: 8px;
  background: var(--v8-panel-solid);
  color: var(--v8-fg);
  font-size: 11px;
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  transition: 0.2s;
  z-index: 8;
  box-shadow: 0 8px 30px var(--v8-shadow);
}
.v8-engine-3d .notice.show {
  opacity: 1;
  transform: translateX(-50%);
}
.v8-engine-3d dialog {
  color: var(--v8-fg);
  background: var(--v8-panel-solid);
  border: 1px solid var(--v8-line);
  border-radius: 14px;
  max-width: 430px;
  width: calc(100% - 35px);
  max-height: calc(100% - 35px);
  overflow: auto;
  padding: 28px;
  box-shadow: 0 20px 100px var(--v8-shadow);
  font-family: var(--v8-sans);
}
.v8-engine-3d dialog::backdrop {
  background: rgba(7, 9, 12, 0.5);
  backdrop-filter: blur(6px);
}
.v8-engine-3d dialog .eyebrow {
  margin-bottom: 12px;
}
.v8-engine-3d dialog h2 {
  font-size: 22px;
  font-weight: 400;
  margin: 0 0 16px;
}
.v8-engine-3d dialog p {
  color: var(--v8-soft);
  line-height: 1.8;
  font-size: 12px;
  margin: 14px 0;
}
.v8-engine-3d dialog .help-small {
  font-size: 10px;
  margin-bottom: 0;
}
.v8-engine-3d dialog .close {
  position: absolute;
  top: 16px;
  right: 16px;
  width: 32px;
  height: 32px;
  font-size: 22px;
  line-height: 1;
  color: var(--v8-muted);
}
.v8-engine-3d dialog .help-row {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  padding: 10px 0;
  border-bottom: 1px solid var(--v8-line);
  font-size: 11px;
}
.v8-engine-3d dialog .help-row span {
  color: var(--v8-muted);
}
.v8-engine-3d dialog a {
  color: var(--v8-fg);
}
/* ---- Layout tiers: all by the component box (container v8e), never the window ---- */
/* Medium box: narrower columns, mode switch moves right. */
@container v8e (max-width: 1100px) {
  .v8-engine-3d .brand-sub,
  .v8-engine-3d .brand-divider,
  .v8-engine-3d .orientation {
    display: none;
  }
  .v8-engine-3d .mode-nav {
    left: auto;
    right: 30px;
    transform: none;
  }
  .v8-engine-3d .hero h1 {
    font-size: 90px;
  }
  .v8-engine-3d .hero {
    top: 140px;
  }
  .v8-engine-3d .telemetry {
    width: 214px;
    top: 162px;
    padding: 15px;
  }
  .v8-engine-3d .dashboard {
    grid-template-columns: minmax(250px, 1fr) minmax(220px, 1fr) 150px;
    padding: 16px 18px;
    gap: 16px;
  }
  .v8-engine-3d .rpm-control {
    grid-template-columns: 100px 1fr;
    gap: 12px;
  }
  .v8-engine-3d .rpm-number {
    font-size: 30px;
  }
  .v8-engine-3d .firing,
  .v8-engine-3d .playback {
    padding-left: 16px;
  }
  .v8-engine-3d .playback {
    gap: 10px;
  }
  .v8-engine-3d .time-button {
    font-size: 10px;
  }
  .v8-engine-3d .step-button {
    display: none;
  }
  .v8-engine-3d .firing-order {
    gap: 3px;
  }
  .v8-engine-3d .firing-order button {
    width: 24px;
  }
  .v8-engine-3d .hero p {
    font-size: 11px;
  }
  .v8-engine-3d .specs {
    gap: 18px;
  }
}
/* Telemetry folds into a button on narrow or short boxes (the scene closes it there). */
@container v8e (max-width: 760px) or (max-height: 800px) {
  .v8-engine-3d .telemetry {
    padding: 0;
    border-radius: 10px;
  }
  .v8-engine-3d .telemetry summary {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    list-style: none;
    padding: 10px 13px;
    cursor: pointer;
    font-size: 10px;
    color: var(--v8-soft);
    white-space: nowrap;
  }
  .v8-engine-3d .telemetry summary::-webkit-details-marker {
    display: none;
  }
  .v8-engine-3d .telemetry summary::after {
    content: '+';
    font: 15px var(--v8-mono);
    color: var(--v8-muted);
  }
  .v8-engine-3d .telemetry[open] summary::after {
    content: '−';
  }
  .v8-engine-3d .summary-slash {
    color: var(--v8-faint);
  }
  .v8-engine-3d .telemetry:not([open]) .telemetry-content {
    display: none;
  }
  .v8-engine-3d .telemetry-content {
    padding: 2px 14px 14px;
  }
  .v8-engine-3d .panel-heading,
  .v8-engine-3d .telemetry-footer {
    display: none;
  }
  .v8-engine-3d .phase-title {
    margin-top: 2px;
    font-size: 15px;
  }
  .v8-engine-3d .phase-description {
    min-height: 0;
    margin: 5px 0 10px;
    font-size: 9px;
  }
  .v8-engine-3d .chart-block {
    margin-top: 12px;
    padding-top: 10px;
  }
  .v8-engine-3d .chart {
    height: 44px;
    margin-top: 8px;
  }
}
/* Wide but short box (a card or a hero band): tighter title, lower controls. */
@container v8e (min-width: 761px) and (max-height: 800px) {
  .v8-engine-3d .hero {
    top: 96px;
  }
  .v8-engine-3d .hero h1 {
    font-size: 76px;
    margin: 10px 0 10px;
  }
  .v8-engine-3d .specs {
    margin-top: 16px;
  }
  .v8-engine-3d .telemetry {
    top: 142px;
    width: 214px;
  }
  .v8-engine-3d .view-note {
    bottom: 196px;
  }
  .v8-engine-3d .dashboard {
    bottom: 26px;
    min-height: 98px;
    padding: 14px 20px;
  }
  .v8-engine-3d .camera-row {
    bottom: 138px;
  }
  .v8-engine-3d .orbit-hint {
    bottom: 186px;
  }
  .v8-engine-3d .notice {
    top: 140px;
  }
}
@container v8e (min-width: 761px) and (max-height: 700px) {
  .v8-engine-3d .hero p,
  .v8-engine-3d .view-note span {
    display: none;
  }
  .v8-engine-3d .view-note {
    bottom: 188px;
  }
  .v8-engine-3d .orbit-hint {
    display: none;
  }
}
@container v8e (min-width: 761px) and (max-height: 560px) {
  .v8-engine-3d .topbar {
    top: 18px;
  }
  .v8-engine-3d .mode-nav {
    top: 66px;
  }
  .v8-engine-3d .hero {
    top: 64px;
  }
  .v8-engine-3d .hero h1 {
    font-size: 58px;
    margin: 8px 0 0;
  }
  .v8-engine-3d .specs,
  .v8-engine-3d .view-note,
  .v8-engine-3d .live {
    display: none;
  }
  .v8-engine-3d .telemetry {
    top: 116px;
  }
  .v8-engine-3d .dashboard {
    bottom: 16px;
    min-height: 0;
    padding: 12px 18px;
    grid-template-columns: minmax(250px, 1fr) 150px;
  }
  .v8-engine-3d .firing {
    display: none;
  }
  .v8-engine-3d .rpm-label {
    display: none;
  }
  .v8-engine-3d .camera-row {
    bottom: 104px;
  }
  .v8-engine-3d .footer {
    display: none;
  }
}
/* Narrow box: the phone stack (title, modes, engine, cameras, telemetry, controls). */
@container v8e (max-width: 760px) {
  .v8-engine-3d .topbar {
    left: 18px;
    right: 18px;
    top: 18px;
  }
  .v8-engine-3d .brand {
    font-size: 11px;
    letter-spacing: 2px;
    gap: 8px;
  }
  .v8-engine-3d .brand-symbol {
    width: 23px;
    height: 23px;
  }
  .v8-engine-3d .live,
  .v8-engine-3d .fullscreen-button {
    display: none;
  }
  .v8-engine-3d .top-actions {
    gap: 7px;
  }
  .v8-engine-3d .auto-button {
    padding: 8px 10px;
    font-size: 10px;
  }
  .v8-engine-3d .auto-button svg {
    width: 13px;
  }
  .v8-engine-3d .icon-button {
    width: 30px;
    height: 30px;
  }
  .v8-engine-3d .hero {
    top: 70px;
    left: 19px;
    right: 19px;
    max-width: none;
  }
  .v8-engine-3d .hero .eyebrow {
    font-size: 8px;
    letter-spacing: 2px;
  }
  .v8-engine-3d .hero h1 {
    font-size: 60px;
    margin: 8px 0 8px;
  }
  .v8-engine-3d .hero p {
    font-size: 10px;
    line-height: 1.6;
    max-width: 55%;
  }
  .v8-engine-3d .hero p br,
  .v8-engine-3d .hero p span {
    display: none;
  }
  .v8-engine-3d .specs {
    position: absolute;
    right: 0;
    top: 24px;
    margin: 0;
    gap: 16px;
  }
  .v8-engine-3d .specs dd {
    font-size: 15px;
  }
  .v8-engine-3d .specs dt {
    font-size: 8px;
  }
  .v8-engine-3d .mode-nav {
    top: 186px;
    left: 18px;
    right: 18px;
    transform: none;
    display: grid;
    grid-template-columns: 0.95fr 0.9fr 1.28fr 1.3fr;
    padding: 4px;
    gap: 2px;
  }
  .v8-engine-3d .mode-nav button {
    padding: 10px 3px;
    font-size: 9px;
    gap: 5px;
  }
  .v8-engine-3d .mode-nav button svg {
    width: 12px;
    height: 12px;
  }
  .v8-engine-3d .mode-nav button.active::before {
    width: 3px;
    height: 3px;
  }
  .v8-engine-3d .telemetry {
    top: auto;
    bottom: 208px;
    right: 18px;
    left: 18px;
    width: auto;
  }
  .v8-engine-3d .telemetry-content {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0 18px;
  }
  .v8-engine-3d .phase-overview {
    grid-column: 1 / -1;
  }
  .v8-engine-3d .view-note {
    left: 20px;
    bottom: 290px;
  }
  .v8-engine-3d .view-note .eyebrow {
    font-size: 7px;
    margin-bottom: 6px;
  }
  .v8-engine-3d .view-note strong {
    font-size: 10px;
  }
  .v8-engine-3d .view-note span {
    display: none;
  }
  .v8-engine-3d .camera-row {
    bottom: 252px;
    left: 18px;
    right: 18px;
    transform: none;
    justify-content: space-between;
    padding: 4px;
  }
  .v8-engine-3d .camera-row .camera-icon {
    padding: 0 6px;
  }
  .v8-engine-3d .camera-row button {
    padding: 7px 8px;
    font-size: 9px;
  }
  .v8-engine-3d .orbit-hint {
    bottom: 300px;
    font-size: 8px;
    left: auto;
    right: 20px;
    transform: none;
  }
  .v8-engine-3d .orbit-hint span {
    display: none;
  }
  .v8-engine-3d .dashboard {
    bottom: 22px;
    left: 18px;
    right: 18px;
    min-height: 0;
    padding: 14px 15px 16px;
    grid-template-columns: 1fr 96px;
    gap: 12px 15px;
    border-radius: 10px;
  }
  .v8-engine-3d .rpm-control {
    grid-template-columns: 90px 1fr;
    gap: 10px;
  }
  .v8-engine-3d .rpm-number {
    font-size: 28px;
  }
  .v8-engine-3d .rpm-number small {
    font-size: 8px;
    margin-top: 5px;
  }
  .v8-engine-3d .rpm-label {
    display: none;
  }
  .v8-engine-3d .slider-wrap {
    padding-top: 5px;
  }
  .v8-engine-3d .rpm-scale {
    font-size: 7px;
    margin-top: 10px;
  }
  .v8-engine-3d .playback {
    grid-column: 2;
    grid-row: 1;
    padding-left: 12px;
    gap: 10px;
  }
  .v8-engine-3d .play-button {
    width: 32px;
    height: 32px;
    flex-basis: 32px;
  }
  .v8-engine-3d .play-button svg {
    width: 11px;
  }
  .v8-engine-3d .time-button {
    font-size: 9px;
  }
  .v8-engine-3d .time-button small {
    font-size: 8px;
    line-height: 1.4;
    white-space: normal;
    max-width: 42px;
  }
  .v8-engine-3d .time-button .time-prefix {
    display: none;
  }
  .v8-engine-3d .firing {
    grid-column: 1 / -1;
    grid-row: 2;
    border-left: 0;
    border-top: 1px solid var(--v8-line);
    padding: 11px 0 0;
  }
  .v8-engine-3d .firing-title {
    margin-bottom: 8px;
  }
  .v8-engine-3d .firing-title .eyebrow,
  .v8-engine-3d .firing-title small {
    font-size: 7px;
  }
  .v8-engine-3d .firing-order button {
    width: 31px;
    height: 24px;
    font-size: 12px;
  }
  .v8-engine-3d .footer {
    left: 20px;
    right: 20px;
    bottom: 6px;
    font-size: 7px;
  }
  .v8-engine-3d .footer .shortcuts {
    display: none;
  }
  .v8-engine-3d .notice {
    top: 236px;
    font-size: 10px;
    max-width: 90%;
  }
  .v8-engine-3d .part-label {
    font-size: 9px;
    padding: 7px 9px;
  }
  .v8-engine-3d .part-label small {
    font-size: 7px;
  }
}
/* Narrow but not phone-narrow: the mode and camera rows keep their natural width. */
@container v8e (min-width: 561px) and (max-width: 760px) {
  .v8-engine-3d .mode-nav,
  .v8-engine-3d .camera-row {
    left: 50%;
    right: auto;
    transform: translateX(-50%);
    display: flex;
    justify-content: center;
  }
  .v8-engine-3d .mode-nav button {
    padding: 10px 12px;
  }
  .v8-engine-3d .camera-row button {
    padding: 7px 11px;
  }
}
@container v8e (max-width: 480px) {
  .v8-engine-3d .footer > span:last-child {
    display: none;
  }
}
@container v8e (max-width: 390px) {
  .v8-engine-3d .topbar {
    left: 14px;
    right: 14px;
  }
  .v8-engine-3d .brand {
    font-size: 10px;
  }
  .v8-engine-3d .top-actions {
    gap: 5px;
  }
  .v8-engine-3d .hero {
    left: 15px;
    right: 15px;
  }
  .v8-engine-3d .specs {
    gap: 11px;
  }
  .v8-engine-3d .mode-nav,
  .v8-engine-3d .dashboard,
  .v8-engine-3d .telemetry,
  .v8-engine-3d .camera-row {
    left: 12px;
    right: 12px;
  }
  .v8-engine-3d .mode-nav button {
    font-size: 8px;
  }
  .v8-engine-3d .mode-nav button svg {
    display: none;
  }
  .v8-engine-3d .dashboard {
    padding: 13px 12px;
  }
  .v8-engine-3d .rpm-control {
    grid-template-columns: 80px 1fr;
  }
  .v8-engine-3d .rpm-number {
    font-size: 25px;
  }
  .v8-engine-3d .view-note {
    left: 15px;
  }
}
/* Narrow and short: drop the captions, keep modes, cameras and controls. */
@container v8e (max-width: 760px) and (max-height: 740px) {
  .v8-engine-3d .hero {
    top: 62px;
  }
  .v8-engine-3d .hero h1 {
    font-size: 50px;
    margin: 6px 0 4px;
  }
  .v8-engine-3d .hero p,
  .v8-engine-3d .view-note,
  .v8-engine-3d .orbit-hint,
  .v8-engine-3d .telemetry-footer {
    display: none;
  }
  .v8-engine-3d .specs {
    top: 20px;
  }
  .v8-engine-3d .mode-nav {
    top: 144px;
  }
  .v8-engine-3d .camera-row {
    bottom: 240px;
  }
  .v8-engine-3d .telemetry {
    bottom: 198px;
  }
  .v8-engine-3d .notice {
    top: 196px;
  }
}
/* Narrow and very short (a phone in landscape, a small card): one control row. */
@container v8e (max-width: 760px) and (max-height: 600px) {
  .v8-engine-3d .topbar {
    top: 12px;
  }
  .v8-engine-3d .hero {
    top: 12px;
    left: auto;
    right: auto;
    display: none;
  }
  .v8-engine-3d .mode-nav {
    top: 56px;
  }
  .v8-engine-3d .telemetry {
    top: 104px;
    bottom: auto;
    left: auto;
    right: 18px;
    width: 220px;
  }
  .v8-engine-3d .telemetry-content {
    display: block;
  }
  .v8-engine-3d .dashboard {
    bottom: 12px;
    padding: 10px 14px;
  }
  .v8-engine-3d .firing {
    display: none;
  }
  .v8-engine-3d .camera-row {
    bottom: 80px;
  }
  .v8-engine-3d .footer {
    display: none;
  }
}
@media (prefers-reduced-motion: reduce) {
  .v8-engine-3d .loading-line::after {
    animation: none;
  }
  .v8-engine-3d .notice,
  .v8-engine-3d .mode-nav button,
  .v8-engine-3d .camera-row button {
    transition: none;
  }
}
`
