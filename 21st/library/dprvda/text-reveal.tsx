"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type Ref,
} from "react";
import { useComposedRef } from "../../hooks/use-composed-ref";
import { useMotionTokens } from "../../hooks/use-motion-tokens";
import { useReducedMotionSafe } from "../../hooks/use-reduced-motion-safe";
import { cn } from "../../lib/utils";
import styles from "./text-reveal.module.css";

export interface TextRevealClassNames {
  /** Classes for the root part; no override by default. */
  root?: string;
  /** Classes for the word part; no override by default. */
  word?: string;
}

export interface TextRevealProps {
  /** Text rendered by the component. Required. */
  text: string;
  /** HTML element used for the text or container. Defaults to "h2". */
  as?: "h1" | "h2" | "h3" | "p";
  /** ms before the first word. Default 0. */
  delay?: number;
  /** Classes on the documented visual root; no override by default. */
  className?: string;
  /** DOM id on the animated text root; omitted by default. */
  id?: string;
  /** Classes for the named visual parts; no part overrides by default. */
  classNames?: TextRevealClassNames;
  /** Inline styles on the documented visual root; no inline overrides by default. */
  style?: CSSProperties;
  /** Receives the documented root element; no ref by default. */
  ref?: Ref<HTMLElement>;
}

const never = () => () => {};
// isomorphic: the server never runs layout effects, and the browser runs this one before the first paint
const useBeforePaint = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** A headline whose words rise into place once, the first time it scrolls into view. Restrained by design: a short
 *  stagger, no repeat. When the text later changes (a figure updates), only the words that changed rise again, so the
 *  eye goes to what is new. Reduced motion shows it at once. Rendered on the server, the words are in the page's HTML
 *  and show before any script: a headline already in view when the page comes alive stays as it is (rising then would
 *  hide what was read), one further down waits out of sight and rises when it is reached. */
export function TextReveal({
  text,
  as: Tag = "h2",
  delay = 0,
  className,
  classNames,
  style,
  ref,
  id,
}: TextRevealProps) {
  const host = useRef<HTMLHeadingElement>(null);
  const attach = useComposedRef(host, ref);
  const tokens = useMotionTokens(host);
  const managedReduced = useReducedMotionSafe();
  const reduced = tokens.reduced || managedReduced;
  // false while the server renders and while the browser takes over server HTML, true on a render made in the browser
  const browser = useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
  const [served] = useState(!browser);
  // held: the words wait, hidden, for the headline to come into view. A headline made in the browser is held from its
  // first render (nothing has been painted yet); server HTML is shown until the browser has looked where it stands.
  const [held, setHeld] = useState(!served);
  const [seen, setSeen] = useState(false);
  const [completed, setCompleted] = useState(false);
  useBeforePaint(() => {
    if (!served || reduced) return;
    const el = host.current;
    const box = el?.getBoundingClientRect();
    if (box && (box.top >= window.innerHeight || box.bottom <= 0)) setHeld(true);
    else setCompleted(true);
  }, []); // once, as the page comes alive
  useEffect(() => {
    if (reduced) {
      setSeen(true);
      setCompleted(true);
      return;
    }
    const el = host.current;
    if (!el || !held) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduced, held]);
  const words = text.split(" ");
  // after the first reveal, a changed text replays only the words that differ from what stood in their place
  const [shown, setShown] = useState(text);
  const [changed, setChanged] = useState<Set<number> | null>(null);
  if (text !== shown) {
    const old = shown.split(" ");
    setShown(text);
    setChanged(new Set(words.flatMap((w, i) => (old[i] === w ? [] : [i]))));
  }
  const first = changed ? Math.min(...changed) : 0;
  return (
    <Tag
      ref={attach}
      id={id}
      data-slot="text-reveal"
      className={cn(styles.root, classNames?.root, className)}
      style={style}
    >
      {words.map((w, i) => (
        <span
          key={`${i}-${w}`}
          data-slot="text-reveal-word"
          className={cn(
            "inline-block whitespace-pre",
            reduced
              ? "opacity-100"
              : completed
                ? changed?.has(i) && "animate-enter-rise"
                : seen
                  ? "animate-enter-rise"
                  : held && "opacity-0 motion-reduce:opacity-100",
            classNames?.word,
          )}
          style={{
            animationDelay: completed
              ? `calc(${i - first} * var(--pui-stagger-word))`
              : `calc(${delay}ms * var(--pui-motion-scale, 1) * var(--pui-motion-look, 1) + ${i} * var(--pui-stagger-word))`,
            animationDuration: "var(--pui-duration-considered)",
          }}
          onAnimationEnd={i === words.length - 1 ? () => setCompleted(true) : undefined}
        >
          {w}
          {i < words.length - 1 ? " " : ""}
        </span>
      ))}
    </Tag>
  );
}

export default TextReveal;
