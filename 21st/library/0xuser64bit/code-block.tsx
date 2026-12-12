import "./base.css";
import "./source/ui/Mark.css";
import "./source/feedback/CopyButton.css";
import "./source/content/Typography.css";

export { CodeBlock } from "./source/content/Typography";
import type { CSSProperties } from "react";
export function ArrowIcon({
  direction = "right",
  className = "",
  style,
}: {
  direction?: "up" | "down" | "left" | "right" | "diagonal";
  className?: string;
  style?: CSSProperties;
}) {
  const angle = { up: -90, down: 90, left: 180, right: 0, diagonal: -45 }[
    direction
  ];
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
      className={className}
      style={{
        display: "block",
        flexShrink: 0,
        transform: `rotate(${angle}deg)`,
        ...style,
      }}
    >
      <path d="M2 8h11M8 3l5 5-5 5" />
    </svg>
  );
}
export function GripIcon() {
  return (
    <svg
      width="16"
      height="20"
      viewBox="0 0 16 20"
      aria-hidden="true"
      fill="currentColor"
      style={{ display: "block" }}
    >
      {[4, 10, 16].flatMap((y) =>
        [5, 11].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1" />),
      )}
    </svg>
  );
}
export function CompareIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      style={{ display: "block" }}
    >
      <path d="M2 8h12M5 4L1 8l4 4M11 4l4 4-4 4" />
    </svg>
  );
}
import type { CSSProperties } from "react";

export type MarkTone = "accent" | "paper" | "muted" | "line";

export function Mark({
  size = 6,
  tone = "accent",
  className = "",
  style,
}: {
  size?: number;
  tone?: MarkTone;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <span
      aria-hidden
      className={`mizu-mark mizu-mark--${tone} ${className}`}
      style={{ width: size, height: size, ...style }}
    />
  );
}
"use client";

import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
} from "react";
import { Mark } from "../ui/Mark";

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        return document.execCommand("copy");
      } finally {
        ta.remove();
      }
    } catch {
      return false;
    }
  }
}

export const CopyButton = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement> & { text: string; feedback?: string }
>(function CopyButton(
  {
    text,
    feedback = "Copied",
    className = "",
    children,
    onClick,
    style,
    ...props
  },
  ref,
) {
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const onCopy = async () => {
    const ok = await copyText(text);
    window.clearTimeout(timer.current);
    setCopied(ok);
    setFailed(!ok);
    if (ok) timer.current = window.setTimeout(() => setCopied(false), 1400);
  };

  return (
    <button
      ref={ref}
      type="button"
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) void onCopy();
      }}
      aria-label={children ? undefined : "Copy"}
      className={`mizu-copy-button ${className}`}
      data-copied={copied || undefined}
      style={style}
      {...props}
    >
      {copied ? (
        <svg width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden>
          <path
            d="M2 6.5L4.8 9L10 3.5"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        </svg>
      ) : (
        <Mark size={5} tone="line" />
      )}
      <span aria-live="polite">
        {copied ? feedback : failed ? "Copy failed. Try again." : children}
      </span>
    </button>
  );
});
import { ArrowIcon } from "../ui/icons";
import type { HTMLAttributes, ReactNode } from "react";
import { CopyButton } from "../feedback/CopyButton";
export function Kbd({
  children,
  className = "",
  ...props
}: HTMLAttributes<HTMLElement>) {
  return (
    <kbd {...props} className={`mizu-kbd ${className}`}>
      {children}
    </kbd>
  );
}
export function CodeBlock({
  code,
  language = "text",
  filename,
  label,
  className = "",
}: {
  code: string;
  language?: string;
  filename?: string;
  label?: string;
  className?: string;
}) {
  return (
    <figure className={`mizu-code-block ${className}`}>
      <figcaption>
        <span>{filename ?? language}</span>
        <CopyButton text={code} aria-label="Copy code">
          Copy
        </CopyButton>
      </figcaption>
      <pre
        tabIndex={0}
        role="region"
        aria-label={label ?? filename ?? `${language} code`}
      >
        <code>{code}</code>
      </pre>
    </figure>
  );
}
export function Quote({
  children,
  author,
  cite,
  className = "",
}: {
  children: ReactNode;
  author?: string;
  cite?: string;
  className?: string;
}) {
  return (
    <figure className={`mizu-quote ${className}`}>
      <blockquote cite={cite}>{children}</blockquote>
      {author && (
        <figcaption>{cite ? <a href={cite}>{author}</a> : author}</figcaption>
      )}
    </figure>
  );
}
export function Prose({
  children,
  className = "",
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div {...props} className={`mizu-prose ${className}`}>
      {children}
    </div>
  );
}
export function LinkCard({
  href,
  title,
  description,
  eyebrow,
  className = "",
  ...props
}: Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "title"> & {
  title: string;
  description?: string;
  eyebrow?: string;
}) {
  return (
    <a {...props} href={href} className={`mizu-link-card ${className}`}>
      {eyebrow && <small>{eyebrow}</small>}
      <strong>
        {title}
        <ArrowIcon direction="diagonal" />
      </strong>
      {description && <p>{description}</p>}
    </a>
  );
}
export function FileCard({
  href,
  name,
  size,
  type = "File",
  download = true,
  className = "",
}: {
  href: string;
  name: string;
  size?: number;
  type?: string;
  download?: boolean;
  className?: string;
}) {
  const bytes =
    size === undefined
      ? undefined
      : Math.max(0, Number.isFinite(size) ? size : 0);
  const formatted =
    bytes === undefined
      ? ""
      : bytes < 1024
        ? `${bytes} B`
        : bytes < 1048576
          ? `${(bytes / 1024).toFixed(1)} KiB`
          : `${(bytes / 1048576).toFixed(1)} MiB`;
  return (
    <a
      className={`mizu-file-card ${className}`}
      href={href}
      download={download ? name : undefined}
    >
      <ArrowIcon direction="down" className="mizu-file-icon" />
      <span>
        <strong>{name}</strong>
        <small>
          {type}
          {formatted && ` · ${formatted}`}
        </small>
      </span>
      <span className="mizu-sr-only">{download ? "Download" : "Open"}</span>
    </a>
  );
}
@layer theme {
  :root,
  [data-theme="dark"] {
    --mizu-color-scheme: dark;
    --mizu-ink: #0f0e0c;
    --mizu-ink-2: #16130f;
    --mizu-ink-3: #201b15;
    --mizu-paper: #f4f0e8;
    --mizu-muted: #a8a193;
    --mizu-faint: #958d7e;
    --mizu-accent: #ff4d1c;
    --mizu-accent-fill: #d23e0e;
    --mizu-line: #29241d;
    --mizu-line-bright: rgba(244, 240, 232, 0.22);
    --mizu-success: #70bc96;
    --mizu-warning: #dbb66a;
    --mizu-danger: #ef9b8e;
  }

  :root {
    --mizu-ease-expo: cubic-bezier(0.16, 1, 0.3, 1);
    --mizu-ease-wipe: cubic-bezier(0.76, 0, 0.24, 1);
    --mizu-ease-spring: cubic-bezier(0.22, 1, 0.36, 1);

    --mizu-duration-fast: 180ms;
    --mizu-duration-med: 420ms;
    --mizu-duration-slow: 900ms;

    --mizu-space-1: 4px;
    --mizu-space-2: 8px;
    --mizu-space-3: 12px;
    --mizu-space-4: 16px;
    --mizu-space-5: 24px;
    --mizu-space-6: 32px;
    --mizu-space-7: 48px;
    --mizu-space-8: 64px;
    --mizu-space-9: 96px;

    --mizu-radius: 2px;
    --mizu-control-height: 44px;
    --mizu-z-base: 0;
    --mizu-z-raised: 10;
    --mizu-z-overlay: 60;
    --mizu-z-wipe: 90;
    --mizu-z-cursor: 96;
  }

  [data-theme="light"] {
    --mizu-color-scheme: light;
    --mizu-ink: #f4f0e8;
    --mizu-ink-2: #e9e3d5;
    --mizu-ink-3: #dcd4c1;
    --mizu-paper: #16130f;
    --mizu-muted: #585348;
    --mizu-faint: #605a50;
    --mizu-accent: #a72c0a;
    --mizu-accent-fill: #a72c0a;
    --mizu-line: #d9d2c2;
    --mizu-line-bright: rgba(22, 19, 15, 0.22);
    --mizu-success: #206442;
    --mizu-warning: #775100;
    --mizu-danger: #a12716;
  }

  :root,
  body {
    --mizu-font-display:
      var(--font-archivo, "Archivo Variable"), ui-sans-serif, system-ui,
      sans-serif;
    --mizu-font-serif:
      var(--font-instrument-serif, "Instrument Serif"), Georgia, serif;
    --mizu-font-mono:
      var(--font-jetbrains-mono, "JetBrains Mono"), ui-monospace, "SF Mono",
      monospace;
  }
}

.mizu-root {
  color-scheme: var(--mizu-color-scheme);
  background: var(--mizu-ink);
  color: var(--mizu-paper);
  font-family: var(--mizu-font-display);
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}

.mizu-root ::selection {
  background: var(--mizu-accent);
  color: var(--mizu-ink);
}

:where(.mizu-root, [class*="mizu-"]) :focus-visible,
[class*="mizu-"]:focus-visible {
  outline: 2px solid var(--mizu-accent);
  outline-offset: 3px;
  border-radius: var(--mizu-radius);
}

.mizu-font-wide {
  font-stretch: 118%;
}

.mizu-font-narrow {
  font-stretch: 88%;
}

.mizu-text-outline {
  color: transparent;
  -webkit-text-stroke: 1px var(--mizu-line-bright);
}

.mizu-text-outline-accent {
  color: transparent;
  -webkit-text-stroke: 1px var(--mizu-accent);
}

.mizu-sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.mizu-field-hint {
  margin: 0;
  font-size: 12px;
  color: var(--mizu-muted);
  line-height: 1.6;
}

@media (prefers-reduced-motion: reduce) {
  .mizu-root *,
  .mizu-root *::before,
  .mizu-root *::after,
  [class*="mizu-"] {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}

:where([class*="mizu-"]) {
  box-sizing: border-box;
}

:where([class*="mizu-"]) :where(button, input, textarea, select) {
  margin: 0;
  font: inherit;
}

:where([class*="mizu-"]) :where(button, input, textarea, select):disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

:where([class*="mizu-"]) :where(input, textarea) {
  caret-color: var(--mizu-accent);
}

.mizu-root select option {
  box-sizing: border-box;
  background: var(--mizu-ink-2);
  color: var(--mizu-paper);
}

@supports (appearance: base-select) {
  .mizu-root select:not([multiple]):not([size]),
  .mizu-root select:not([multiple]):not([size])::picker(select) {
    box-sizing: border-box;
    appearance: base-select;
  }
  .mizu-root select:not([multiple]):not([size])::picker(select) {
    min-width: anchor-size(width);
    max-height: min(320px, 50dvh);
    overflow: auto;
    padding: 4px;
    border: 1px solid var(--mizu-line-bright);
    border-radius: var(--mizu-radius);
    background: var(--mizu-ink-2);
    color: var(--mizu-paper);
    box-shadow: 0 16px 40px rgb(0 0 0 / 24%);
  }
  .mizu-root select:not([multiple]):not([size]) option {
    min-height: 44px;
    padding: 10px 12px;
    border-radius: var(--mizu-radius);
    background: transparent;
    color: var(--mizu-paper);
    font: inherit;
  }
  .mizu-root select:not([multiple]):not([size]) option:checked,
  .mizu-root select:not([multiple]):not([size]) option:is(:hover, :focus) {
    background: var(--mizu-ink-3);
  }
  .mizu-root select:not([multiple]):not([size])::picker-icon,
  .mizu-root select:not([multiple]):not([size]) option::checkmark {
    color: var(--mizu-accent);
  }
}

[data-tone="success"] {
  --mizu-status-color: var(--mizu-success);
}

[data-tone="warning"] {
  --mizu-status-color: var(--mizu-warning);
}

[data-tone="error"] {
  --mizu-status-color: var(--mizu-danger);
}

[data-motion="reduced"] *,
[data-motion="reduced"] *::before,
[data-motion="reduced"] *::after {
  animation: none !important;
  transition-duration: 0s !important;
  scroll-behavior: auto !important;
}

[data-tone="accent"] {
  --mizu-tone: var(--mizu-accent);
}

[data-tone="paper"] {
  --mizu-tone: var(--mizu-paper);
}

[data-tone="muted"],
[data-tone="neutral"] {
  --mizu-tone: var(--mizu-muted);
}

[data-tone="success"] {
  --mizu-tone: var(--mizu-success);
}

[data-tone="warning"] {
  --mizu-tone: var(--mizu-warning);
}

[data-tone="danger"] {
  --mizu-tone: var(--mizu-danger);
}


.mizu-mark {
  display: inline-block;
  flex-shrink: 0;
  background: var(--mizu-accent);
  transform: rotate(45deg);
}
.mizu-mark--paper {
  background: var(--mizu-paper);
}
.mizu-mark--muted {
  background: var(--mizu-muted);
}
.mizu-mark--line {
  background: var(--mizu-line-bright);
}

.mizu-copy-button {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 0;
  border: 0;
  background: transparent;
  font-family: var(--mizu-font-mono);
  font-size: 11px;
  letter-spacing: 0.12em;
  color: var(--mizu-muted);
  cursor: pointer;
  transition: color 250ms ease;
}
.mizu-copy-button::before {
  content: "";
  position: absolute;
  inset: -8px -6px;
}
.mizu-copy-button[data-copied] {
  color: var(--mizu-accent);
}


.mizu-kbd {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 24px;
  padding: 3px 7px;
  border: 1px solid var(--mizu-line-bright);
  border-bottom-width: 2px;
  font: 11px var(--mizu-font-mono);
  color: var(--mizu-muted);
  background: var(--mizu-ink-2);
}
.mizu-code-block {
  margin: 0;
  border: 1px solid var(--mizu-line);
  min-width: 0;
}
.mizu-code-block figcaption {
  padding: 8px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  border-bottom: 1px solid var(--mizu-line);
  color: var(--mizu-muted);
  font: 11px var(--mizu-font-mono);
}
.mizu-code-block figcaption button {
  min-height: 44px;
}
.mizu-code-block pre {
  margin: 0;
  padding: 20px;
  overflow: auto;
  font: 12px/1.8 var(--mizu-font-mono);
  color: var(--mizu-paper);
  background: var(--mizu-ink-2);
}
.mizu-code-block code {
  font: inherit;
}
.mizu-quote {
  margin: 0;
  padding: 8px 0 8px 28px;
  border-left: 1px solid var(--mizu-accent);
}
.mizu-quote blockquote {
  margin: 0;
  font: 32px/1.35 var(--mizu-font-serif);
  color: var(--mizu-paper);
}
.mizu-quote figcaption {
  margin-top: 20px;
  font: 11px var(--mizu-font-mono);
  color: var(--mizu-muted);
}
.mizu-quote a {
  color: inherit;
  text-underline-offset: 5px;
}
.mizu-prose {
  max-width: 65ch;
  color: var(--mizu-muted);
  font-size: 16px;
  line-height: 1.8;
  overflow-wrap: anywhere;
}
.mizu-prose :is(h1, h2, h3, h4) {
  font-weight: inherit;
  color: var(--mizu-paper);
  line-height: 1.2;
  letter-spacing: -0.025em;
  margin: 1.8em 0 0.65em;
}
.mizu-prose h1 {
  font-size: clamp(32px, 5vw, 48px);
}
.mizu-prose h2 {
  font-size: 28px;
}
.mizu-prose h3 {
  font-size: 21px;
}
.mizu-prose > :first-child {
  margin-top: 0;
}
.mizu-prose > :last-child {
  margin-bottom: 0;
}
.mizu-prose :is(p, ul, ol, blockquote) {
  margin: 1em 0;
}
.mizu-prose :is(ul, ol) {
  padding-left: 1.4em;
}
.mizu-prose ul {
  list-style: disc;
}
.mizu-prose ol {
  list-style: decimal;
}
.mizu-prose li {
  padding-left: 6px;
}
.mizu-prose li::marker {
  color: var(--mizu-faint);
}
.mizu-prose li + li {
  margin-top: 0.3em;
}
.mizu-prose a {
  color: var(--mizu-paper);
  text-decoration: underline;
  text-decoration-color: var(--mizu-accent);
  text-underline-offset: 4px;
}
.mizu-prose code {
  padding: 3px 5px;
  background: var(--mizu-ink-3);
  color: var(--mizu-paper);
  font: 0.85em var(--mizu-font-mono);
}
.mizu-prose hr {
  border: 0;
  border-top: 1px solid var(--mizu-line);
  margin: 2em 0;
}
.mizu-link-card {
  display: block;
  padding: 24px 0;
  border-block: 1px solid var(--mizu-line);
  color: var(--mizu-paper);
  text-decoration: none;
  transition: border-color var(--mizu-duration-fast);
}
.mizu-link-card:hover {
  border-color: var(--mizu-accent);
}
.mizu-link-card small {
  display: block;
  margin-bottom: 12px;
  color: var(--mizu-faint);
  font: 10px var(--mizu-font-mono);
  letter-spacing: 0.1em;
}
.mizu-link-card strong {
  display: flex;
  justify-content: space-between;
  gap: 24px;
  font-size: 23px;
  font-weight: 600;
  letter-spacing: -0.02em;
}
.mizu-link-card strong span {
  color: var(--mizu-accent);
}
.mizu-link-card p {
  margin: 10px 0 0;
  max-width: 50ch;
  color: var(--mizu-muted);
  font-size: 14px;
  line-height: 1.6;
}
.mizu-file-card {
  display: flex;
  gap: 16px;
  align-items: center;
  padding: 16px;
  border: 1px solid var(--mizu-line);
  color: var(--mizu-paper);
  text-decoration: none;
  min-width: 0;
}
.mizu-file-card:hover {
  background: var(--mizu-ink-2);
}
.mizu-file-card strong {
  display: block;
  font-size: 14px;
  font-weight: 500;
  overflow-wrap: anywhere;
}
.mizu-file-card small {
  display: block;
  margin-top: 6px;
  color: var(--mizu-muted);
  font: 11px var(--mizu-font-mono);
}
.mizu-file-icon {
  color: var(--mizu-accent);
  width: 32px;
  height: 32px;
  flex-shrink: 0;
}
