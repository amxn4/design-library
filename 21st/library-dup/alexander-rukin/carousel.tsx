/**
 * Icon - the kit's single outline-icon family.
 *
 * One component, one visual language: every glyph is drawn on a 24x24 grid,
 * stroked with currentColor, round line caps/joins, ~1.8 stroke - matching the
 * iconography of the kit. Pick a glyph by `name`; `size` (px), `color` and
 * `strokeWidth` are the only knobs. Colour defaults to currentColor so an icon
 * inherits the text colour of whatever it sits in (buttons, links, tone chips).
 *
 * a11y: decorative by default (aria-hidden). Pass `title` to make it a labelled
 * standalone image (role="img" + <title>).
 *
 * Presentation attributes (stroke / fill / linecap / linejoin) are set on the
 * <svg> and inherit down, so each glyph only carries geometry. The few filled
 * glyphs (the "…" dots) override fill locally.
 */
import type { CSSProperties, ReactNode } from "react";

export type IconName =
  | "check"
  | "check-circle"
  | "x"
  | "close"
  | "plus"
  | "minus"
  | "chevron-up"
  | "chevron-down"
  | "chevron-left"
  | "chevron-right"
  | "arrow-left"
  | "arrow-right"
  | "arrow-up"
  | "arrow-down"
  | "search"
  | "bell"
  | "info"
  | "alert-triangle"
  | "x-circle"
  | "trash"
  | "edit"
  | "pencil"
  | "menu"
  | "more-horizontal"
  | "more-vertical"
  | "calendar"
  | "clock"
  | "user"
  | "settings"
  | "filter"
  | "star"
  | "heart"
  | "eye"
  | "eye-off"
  | "download"
  | "upload"
  | "external-link"
  | "copy"
  | "home"
  | "folder"
  | "image"
  | "sun"
  | "moon"
  | "grid"
  | "sparkles"
  | "target"
  | "mail"
  | "lock"
  | "unlock"
  | "globe"
  | "refresh"
  | "log-out"
  | "log-in"
  | "link"
  | "zap"
  | "dumbbell"
  | "pull-bar"
  | "legs"
  | "list"
  | "tag"
  | "bookmark"
  | "share"
  | "play"
  | "pause"
  | "help-circle"
  | "message-circle"
  | "thumbs-up"
  | "send"
  | "save"
  | "chevrons-left"
  | "chevrons-right";

export type IconProps = {
  name: IconName;
  /** Box size in px (width = height). Default 20. */
  size?: number;
  /** Stroke colour. Default currentColor (inherits text colour). */
  color?: string;
  /** Stroke width in the 24-grid. Default 1.8. */
  strokeWidth?: number;
  /** When set, the icon is a labelled image (role=img + <title>) instead of decorative. */
  title?: string;
  style?: CSSProperties;
};

/** A dot glyph shares fill styling; kept DRY between the "…" icons. */
const dot = (cx: number, cy: number) => (
  <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={1.6} fill="currentColor" stroke="none" />
);

const PATHS: Record<IconName, ReactNode> = {
  check: <path d="M5 12.5 L10 17.5 L19 6.5" />,
  "check-circle": (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M8 12.2 L11 15 L16 8.6" />
    </>
  ),
  x: <path d="M6 6 L18 18 M18 6 L6 18" />,
  close: <path d="M6 6 L18 18 M18 6 L6 18" />,
  plus: <path d="M12 5 V19 M5 12 H19" />,
  minus: <path d="M5 12 H19" />,
  "chevron-up": <path d="M6 15 L12 9 L18 15" />,
  "chevron-down": <path d="M6 9 L12 15 L18 9" />,
  "chevron-left": <path d="M15 6 L9 12 L15 18" />,
  "chevron-right": <path d="M9 6 L15 12 L9 18" />,
  "arrow-left": <path d="M19 12 H5 M11 6 L5 12 L11 18" />,
  "arrow-right": <path d="M5 12 H19 M13 6 L19 12 L13 18" />,
  "arrow-up": <path d="M12 19 V5 M6 11 L12 5 L18 11" />,
  "arrow-down": <path d="M12 5 V19 M6 13 L12 19 L18 13" />,
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20 L16.2 16.2" />
    </>
  ),
  bell: (
    <>
      <path d="M6 16.5 C7.2 15.3 7.5 13.4 7.5 11 C7.5 8.2 9.3 6 12 6 C14.7 6 16.5 8.2 16.5 11 C16.5 13.4 16.8 15.3 18 16.5 Z" />
      <path d="M10 19.5 A2 2 0 0 0 14 19.5" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11 V16.5" />
      <path d="M12 7.8 V8.2" />
    </>
  ),
  "alert-triangle": (
    <>
      <path d="M12 4 L21 19.5 H3 Z" />
      <path d="M12 10 V14" />
      <path d="M12 16.6 V17" />
    </>
  ),
  "x-circle": (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9 9 L15 15 M15 9 L9 15" />
    </>
  ),
  trash: (
    <>
      <path d="M4.5 7 H19.5" />
      <path d="M9 7 V5.6 A1.2 1.2 0 0 1 10.2 4.4 H13.8 A1.2 1.2 0 0 1 15 5.6 V7" />
      <path d="M6.6 7 L7.4 19 A1.4 1.4 0 0 0 8.8 20.3 H15.2 A1.4 1.4 0 0 0 16.6 19 L17.4 7" />
      <path d="M10 10.5 V16.5 M14 10.5 V16.5" />
    </>
  ),
  edit: (
    <>
      <path d="M14.6 5.4 L18.6 9.4 L9 19 H5 V15 Z" />
      <path d="M13 7 L17 11" />
    </>
  ),
  pencil: (
    <>
      <path d="M14.6 5.4 L18.6 9.4 L9 19 H5 V15 Z" />
      <path d="M13 7 L17 11" />
    </>
  ),
  menu: <path d="M4 7 H20 M4 12 H20 M4 17 H20" />,
  "more-horizontal": (
    <>
      {dot(5, 12)}
      {dot(12, 12)}
      {dot(19, 12)}
    </>
  ),
  "more-vertical": (
    <>
      {dot(12, 5)}
      {dot(12, 12)}
      {dot(12, 19)}
    </>
  ),
  calendar: (
    <>
      <rect x="4" y="6" width="16" height="15" rx="2" />
      <path d="M4 10 H20 M8.5 4 V7.5 M15.5 4 V7.5" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5 V12 L15 14" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8.5" r="3.6" />
      <path d="M5.5 19.5 C5.5 15.8 8.2 14 12 14 C15.8 14 18.5 15.8 18.5 19.5" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </>
  ),
  filter: <path d="M4 5 H20 L14 12.5 V18.5 L10 20.5 V12.5 Z" />,
  star: <path d="M12 3.5 L14.6 9.2 L20.8 9.9 L16.2 14.1 L17.5 20.3 L12 17.1 L6.5 20.3 L7.8 14.1 L3.2 9.9 L9.4 9.2 Z" />,
  heart: (
    <path d="M12 20 C12 20 3.5 14.4 3.5 8.8 C3.5 6.1 5.6 4 8.2 4 C9.9 4 11.3 4.9 12 6.2 C12.7 4.9 14.1 4 15.8 4 C18.4 4 20.5 6.1 20.5 8.8 C20.5 14.4 12 20 12 20 Z" />
  ),
  eye: (
    <>
      <path d="M2.5 12 S6.5 4.5 12 4.5 S21.5 12 21.5 12 S17.5 19.5 12 19.5 S2.5 12 2.5 12 Z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  "eye-off": (
    <>
      <path d="M17.9 17.9 A10 10 0 0 1 12 20 C5.5 20 1.5 12 1.5 12 A18.4 18.4 0 0 1 6.6 6.1 M9.9 4.25 A9.1 9.1 0 0 1 12 4 C18.5 4 22.5 12 22.5 12 A18.5 18.5 0 0 1 20.3 15.2 M14.1 14.1 A3 3 0 1 1 9.9 9.9" />
      <path d="M2 2 L22 22" />
    </>
  ),
  download: (
    <>
      <path d="M20 15 V19 A1.5 1.5 0 0 1 18.5 20.5 H5.5 A1.5 1.5 0 0 1 4 19 V15" />
      <path d="M7.5 10.5 L12 15 L16.5 10.5" />
      <path d="M12 15 V3.5" />
    </>
  ),
  upload: (
    <>
      <path d="M20 15 V19 A1.5 1.5 0 0 1 18.5 20.5 H5.5 A1.5 1.5 0 0 1 4 19 V15" />
      <path d="M16.5 8 L12 3.5 L7.5 8" />
      <path d="M12 3.5 V15" />
    </>
  ),
  "external-link": (
    <>
      <path d="M18 13 V19 A1.5 1.5 0 0 1 16.5 20.5 H5 A1.5 1.5 0 0 1 3.5 19 V7.5 A1.5 1.5 0 0 1 5 6 H11" />
      <path d="M15 3.5 H20.5 V9" />
      <path d="M10 14 L20.5 3.5" />
    </>
  ),
  copy: (
    <>
      <rect x="9" y="9" width="12" height="12" rx="2" />
      <path d="M5 15 H4 A1.5 1.5 0 0 1 2.5 13.5 V4 A1.5 1.5 0 0 1 4 2.5 H13.5 A1.5 1.5 0 0 1 15 4 V5" />
    </>
  ),
  home: (
    <>
      <path d="M3 9.5 L12 3 L21 9.5 V19.5 A1.5 1.5 0 0 1 19.5 21 H4.5 A1.5 1.5 0 0 1 3 19.5 Z" />
      <path d="M9 21 V13 H15 V21" />
    </>
  ),
  folder: (
    <path d="M21 19.5 A1.5 1.5 0 0 1 19.5 21 H4.5 A1.5 1.5 0 0 1 3 19.5 V5.5 A1.5 1.5 0 0 1 4.5 4 H9 L11.2 7 H19.5 A1.5 1.5 0 0 1 21 8.5 Z" />
  ),
  image: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2.5" />
      <circle cx="8.5" cy="9" r="1.6" />
      <path d="M21 15 L16 10 L5.5 20.5" />
    </>
  ),
  // theme toggle - the sun and moon glyphs.
  sun: (
    <>
      <circle cx="12" cy="12" r="4.5" />
      <path d="M12 2 V4 M12 20 V22 M2 12 H4 M20 12 H22 M4.9 4.9 L6.3 6.3 M17.7 17.7 L19.1 19.1 M19.1 4.9 L17.7 6.3 M6.3 17.7 L4.9 19.1" />
    </>
  ),
  moon: <path d="M21 12.8 A9 9 0 1 1 11.2 3 A7 7 0 0 0 21 12.8 Z" />,
  grid: (
    <>
      <rect x="4.5" y="4.5" width="6" height="6" rx="1.5" />
      <rect x="13.5" y="4.5" width="6" height="6" rx="1.5" />
      <rect x="4.5" y="13.5" width="6" height="6" rx="1.5" />
      <rect x="13.5" y="13.5" width="6" height="6" rx="1.5" />
    </>
  ),
  sparkles: (
    <>
      <path d="M12 3.5 L13.5 9 L19 10.5 L13.5 12 L12 17.5 L10.5 12 L5 10.5 L10.5 9 Z" />
      <path d="M18.5 15 L19.2 17.3 L21.5 18 L19.2 18.7 L18.5 21 L17.8 18.7 L15.5 18 L17.8 17.3 Z" />
    </>
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="4.5" />
      <circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="5.5" width="18" height="13" rx="2" />
      <path d="M4 7 L12 12.8 L20 7" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="10.5" width="14" height="9.5" rx="2" />
      <path d="M8 10.5 V7.5 A4 4 0 0 1 16 7.5 V10.5" />
    </>
  ),
  unlock: (
    <>
      <rect x="5" y="10.5" width="14" height="9.5" rx="2" />
      <path d="M8 10.5 V7.5 A4 4 0 0 1 15.5 5.6" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12 H21" />
      <path d="M12 3 C14.6 5.6 15.6 9 15.6 12 C15.6 15 14.6 18.4 12 21 C9.4 18.4 8.4 15 8.4 12 C8.4 9 9.4 5.6 12 3 Z" />
    </>
  ),
  refresh: (
    <>
      <path d="M20.5 11 A8.5 8.5 0 1 0 19 15.6" />
      <path d="M20.5 5.5 V11 H15" />
    </>
  ),
  "log-out": (
    <>
      <path d="M14 8 V6 A1.5 1.5 0 0 0 12.5 4.5 H6 A1.5 1.5 0 0 0 4.5 6 V18 A1.5 1.5 0 0 0 6 19.5 H12.5 A1.5 1.5 0 0 0 14 18 V16" />
      <path d="M10 12 H21 M17.5 8.5 L21 12 L17.5 15.5" />
    </>
  ),
  "log-in": (
    <>
      <path d="M10 8 V6 A1.5 1.5 0 0 1 11.5 4.5 H18 A1.5 1.5 0 0 1 19.5 6 V18 A1.5 1.5 0 0 1 18 19.5 H11.5 A1.5 1.5 0 0 1 10 18 V16" />
      <path d="M3 12 H14 M10.5 8.5 L14 12 L10.5 15.5" />
    </>
  ),
  link: (
    <>
      <path d="M9.5 14.5 L14.5 9.5" />
      <path d="M10.5 6.6 L12 5.1 A3.6 3.6 0 0 1 18.9 12 L17.4 13.5" />
      <path d="M13.5 17.4 L12 18.9 A3.6 3.6 0 0 1 5.1 12 L6.6 10.5" />
    </>
  ),
  zap: <path d="M13 3 L5 13 H11 L10 21 L19 10 H12 Z" />,
  // Workout glyphs: the training app used to tell workout types apart by COLOUR
  // from its own palette. The palette is gone, the distinction is still needed, so
  // the icons live in the kit rather than in one app - a shared set is where they
  // belong.
  // Dumbbell: the plates are rectangles, not pairs of strokes. As strokes the glyph
  // collapsed into a hairline at 16px and the workout type was unreadable.
  dumbbell: (
    <>
      <path d="M2.5 10 V14" />
      <rect x="4.5" y="6.5" width="3.5" height="11" rx="1.2" />
      <rect x="16" y="6.5" width="3.5" height="11" rx="1.2" />
      <path d="M21.5 10 V14" />
      <path d="M8 12 H16" />
    </>
  ),
  "pull-bar": (
    <>
      <path d="M2.5 5 H21.5" />
      <path d="M7.5 5 V9.5" />
      <path d="M16.5 5 V9.5" />
      <circle cx="12" cy="12" r="2.5" />
      <path d="M12 14.5 V18.5" />
      <path d="M8.5 21 L12 18.5 L15.5 21" />
    </>
  ),
  legs: (
    <>
      <path d="M8.5 3 V9.5 L6.5 15.5 V20" />
      <path d="M15.5 3 V9.5 L17.5 15.5 V20" />
      <path d="M8.5 3 H15.5" />
      <path d="M4 20 H8.5" />
      <path d="M15.5 20 H20" />
    </>
  ),
  list: (
    <>
      <path d="M8 6 H20 M8 12 H20 M8 18 H20" />
      {dot(4.3, 6)}
      {dot(4.3, 12)}
      {dot(4.3, 18)}
    </>
  ),
  tag: (
    <>
      <path d="M3.5 11 V4.5 A1 1 0 0 1 4.5 3.5 H11 L20.5 13 A1.4 1.4 0 0 1 20.5 15 L15 20.5 A1.4 1.4 0 0 1 13 20.5 Z" />
      {dot(7.6, 7.6)}
    </>
  ),
  bookmark: <path d="M6 4 H18 A0.5 0.5 0 0 1 18.5 4.5 V20 L12 15.5 L5.5 20 V4.5 A0.5 0.5 0 0 1 6 4 Z" />,
  share: (
    <>
      <circle cx="18" cy="5.5" r="2.5" />
      <circle cx="6" cy="12" r="2.5" />
      <circle cx="18" cy="18.5" r="2.5" />
      <path d="M8.2 10.8 L15.8 6.7 M8.2 13.2 L15.8 17.3" />
    </>
  ),
  play: <path d="M7 5 L19 12 L7 19 Z" />,
  pause: <path d="M9 5 V19 M15 5 V19" />,
  "help-circle": (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.3 9.3 A2.8 2.8 0 0 1 14.7 10.3 C14.7 12.3 12 12.5 12 14.3" />
      <path d="M12 17.2 V17.5" />
    </>
  ),
  "message-circle": (
    <path d="M4 11.5 C4 7 7.6 4 12 4 C16.4 4 20 7 20 11.5 C20 16 16.4 19 12 19 C10.8 19 9.7 18.8 8.7 18.4 L4.5 19.5 L5.6 15.8 C4.6 14.5 4 13.1 4 11.5 Z" />
  ),
  "thumbs-up": (
    <>
      <path d="M7 11 V20 H5 A1 1 0 0 1 4 19 V12 A1 1 0 0 1 5 11 Z" />
      <path d="M7 11 L11 3.5 A2 2 0 0 1 13.5 5 V9 H19 A1.5 1.5 0 0 1 20.5 10.8 L18.9 18 A1.5 1.5 0 0 1 17.4 19.2 H7" />
    </>
  ),
  send: <path d="M21 3 L10.5 13.5 M21 3 L14.5 21 L10.5 13.5 L3 9.5 Z" />,
  save: (
    <>
      <path d="M5 4 H16 L20 8 V19 A1 1 0 0 1 19 20 H5 A1 1 0 0 1 4 19 V5 A1 1 0 0 1 5 4 Z" />
      <path d="M8 4 V9 H15 V4" />
      <rect x="8" y="13" width="8" height="7" />
    </>
  ),
  "chevrons-left": <path d="M13 6 L7 12 L13 18 M18 6 L12 12 L18 18" />,
  "chevrons-right": <path d="M11 6 L17 12 L11 18 M6 6 L12 12 L6 18" />,
};

export function Icon({ name, size = 20, color = "currentColor", strokeWidth = 1.8, title, style }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      style={{ flexShrink: 0, display: "block", ...style }}
    >
      {title && <title>{title}</title>}
      {PATHS[name]}
    </svg>
  );
}
