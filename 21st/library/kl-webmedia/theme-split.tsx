// WunderUI Motion (MIT) — https://wunderui.com/motion/card/theme-split
// The same content twice in one grid cell: the left copy forced light, the
// right one dark, cut at a draggable divider with clip-path. One number,
// --wm-pos, moves the cut and the handle together. Needs the .wm-theme-split
// rules and the .light / .dark token classes (index.css).
import type {
  CSSProperties,
  KeyboardEvent,
  PointerEvent,
  ReactNode,
} from "react";

function cx(...parts: Array<string | false | undefined>) {
  return parts.filter(Boolean).join(" ");
}

function setCut(host: HTMLElement, pos: number) {
  const value = Math.min(100, Math.max(0, pos));
  host.style.setProperty("--wm-pos", String(value));
  host
    .querySelector("[data-wm-handle]")
    ?.setAttribute("aria-valuenow", String(Math.round(value)));
}
function dragCut(event: PointerEvent<HTMLElement>) {
  const host = event.currentTarget;
  if (event.type === "pointerdown") {
    if (event.button !== 0) return;
    host.removeAttribute("data-wm");
    host.setPointerCapture(event.pointerId);
    host.setAttribute("data-wm-dragging", "");
  } else if (!host.hasAttribute("data-wm-dragging")) return;
  const box = host.getBoundingClientRect();
  setCut(host, ((event.clientX - box.left) / box.width) * 100);
}
function dropCut(event: PointerEvent<HTMLElement>) {
  event.currentTarget.removeAttribute("data-wm-dragging");
}
const KEYS: Record<string, number> = {
  ArrowLeft: -5,
  ArrowDown: -5,
  ArrowRight: 5,
  ArrowUp: 5,
  PageDown: -25,
  PageUp: 25,
  Home: -100,
  End: 100,
};
function stepCut(event: KeyboardEvent<HTMLElement>) {
  const step = KEYS[event.key];
  if (step === undefined) return;
  event.preventDefault();
  const host = event.currentTarget.closest<HTMLElement>("[data-wm-cut]")!;
  host.removeAttribute("data-wm");
  setCut(
    host,
    Number(event.currentTarget.getAttribute("aria-valuenow")) + step,
  );
}

type ThemeSplitProps = {
  /** Rendered twice: once in the light theme, once in the dark theme. */
  children: ReactNode;
  /** Starting position of the divider, 0–100. */
  initial?: number;
  /** Corner radius of the divider rail, to match the content. */
  radius?: string;
  /** Sweep the divider on its own until the user takes over. */
  autoplay?: boolean;
  className?: string;
};

export function ThemeSplit({
  children,
  initial = 50,
  radius = "var(--radius-xl)",
  autoplay = false,
  className,
}: ThemeSplitProps) {
  return (
    <div
      data-wm-cut
      data-wm={autoplay ? "loop" : undefined}
      onPointerDown={dragCut}
      onPointerMove={dragCut}
      onPointerUp={dropCut}
      onPointerCancel={dropCut}
      className={cx("wm wm-theme-split w-90 max-w-full select-none", className)}
      style={
        { "--wm-pos": String(initial), "--wm-radius": radius } as CSSProperties
      }
    >
      <div data-wm-side="light" className="light text-foreground">
        {children}
      </div>
      <div
        data-wm-side="dark"
        className="dark text-foreground"
        aria-hidden
        inert
      >
        {children}
      </div>
      <span data-wm-rail aria-hidden>
        <i className="bg-primary" />
      </span>
      <span
        data-wm-handle
        role="slider"
        tabIndex={0}
        aria-label="Light / dark split"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={initial}
        onKeyDown={stepCut}
        className="group/handle -ml-5 grid w-10 cursor-ew-resize place-items-center outline-none"
      >
        <b className="relative flex size-9 items-center justify-center rounded-full border border-border bg-card text-text-secondary shadow-md group-focus-visible/handle:ring-2 group-focus-visible/handle:ring-ring">
          <svg
            viewBox="0 0 24 24"
            className="size-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <path d="m9 7-5 5 5 5M15 7l5 5-5 5" />
          </svg>
        </b>
      </span>
    </div>
  );
}
