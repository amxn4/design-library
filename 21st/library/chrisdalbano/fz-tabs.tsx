"use client";
import * as React from "react";

/**
 * Ported from Chrisdalbano/forza-ui (packages/vue/src/components/FzTabs.vue +
 * packages/vue/src/composables/useActiveIndicator.ts), MIT licensed.
 * Original: Vue SFC with defineModel, a ResizeObserver-driven indicator
 * composable, and a <Transition name="fz-slide-{direction}" mode="out-in">
 * for directional panel swaps. Translated faithfully to React: defineModel ->
 * value/onChange, the composable -> useActiveIndicator hook, the Transition ->
 * an equivalent class-toggling timer sequence using the SAME CSS classes and
 * durations defined in the original tokens.css (see global.css). The default
 * scoped slot (bound to the active tab value) became a render-prop `children`.
 */

export interface FzTabsOption {
  value: string;
  label: string;
}

export interface FzTabsProps {
  /** Accessible label for the tablist (role="tablist" aria-label). */
  label: string;
  /** Tab options, in order. */
  options: readonly FzTabsOption[];
  /** Currently active tab value (mirrors the original's v-model). */
  value: string;
  /** Called with the new value when the active tab changes. */
  onChange: (value: string) => void;
  /** Renders the active panel content for the given value (default slot). */
  children?: (value: string) => React.ReactNode;
  className?: string;
}

function useActiveIndicator(value: string) {
  const trackRef = React.useRef<HTMLDivElement | null>(null);
  const [indicator, setIndicator] = React.useState<React.CSSProperties>({
    transform: "translateX(0px) scaleX(0)",
  });

  const measure = React.useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const selected = track.querySelector<HTMLElement>(
      '[aria-selected="true"], [aria-pressed="true"]',
    );
    if (selected) {
      setIndicator({
        transform: `translateX(${selected.offsetLeft}px) scaleX(${selected.offsetWidth})`,
      });
    }
  }, []);

  React.useEffect(() => {
    const id = requestAnimationFrame(measure);
    return () => cancelAnimationFrame(id);
  }, [value, measure]);

  React.useEffect(() => {
    measure();
    const track = trackRef.current;
    let observer: ResizeObserver | undefined;
    if (track && typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(measure);
      observer.observe(track);
    }
    let alive = true;
    if (typeof document !== "undefined" && (document as any).fonts?.ready) {
      (document as any).fonts.ready.then(() => {
        if (alive) measure();
      });
    }
    return () => {
      alive = false;
      observer?.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { trackRef, indicator };
}

/** Mirrors Vue's <Transition name={`fz-slide-${direction}`} mode="out-in">. */
function usePanelTransition(value: string, direction: "next" | "prev") {
  const [panel, setPanel] = React.useState<{ key: string; cls: string }>({
    key: value,
    cls: "",
  });
  const timers = React.useRef<number[]>([]);
  const rafs = React.useRef<number[]>([]);
  const clearAll = React.useCallback(() => {
    timers.current.forEach((t) => window.clearTimeout(t));
    rafs.current.forEach((r) => cancelAnimationFrame(r));
    timers.current = [];
    rafs.current = [];
  }, []);

  React.useEffect(() => {
    setPanel((prev) => {
      if (prev.key === value) return prev;
      clearAll();
      const dir = direction;
      const leaveKey = prev.key;
      // Step 1: leave-active only (registers the transition before the target state).
      const leaveActive = `fz-slide-${dir}-leave-active`;
      rafs.current.push(
        requestAnimationFrame(() => {
          // Step 2 (next frame): add leave-to, triggering the leave transition.
          setPanel({
            key: leaveKey,
            cls: `${leaveActive} fz-slide-${dir}-leave-to`,
          });
          timers.current.push(
            window.setTimeout(() => {
              // Step 3 (after exit duration): mount the new panel in its "from" state.
              const enterActive = `fz-slide-${dir}-enter-active`;
              setPanel({
                key: value,
                cls: `${enterActive} fz-slide-${dir}-enter-from`,
              });
              rafs.current.push(
                requestAnimationFrame(() => {
                  // Step 4 (next frame): drop the "from" class, triggering the enter transition.
                  setPanel({ key: value, cls: enterActive });
                  timers.current.push(
                    window.setTimeout(() => {
                      // Step 5: transition complete, back to resting state.
                      setPanel({ key: value, cls: "" });
                    }, 320),
                  );
                }),
              );
            }, 120),
          );
        }),
      );
      return { key: leaveKey, cls: leaveActive };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  React.useEffect(() => clearAll, [clearAll]);

  return panel;
}

export default function FzTabs(props: FzTabsProps) {
  const { label, options, value, onChange, children, className } = props;
  const id = React.useId();
  const { trackRef, indicator } = useActiveIndicator(value);

  const indexOf = React.useCallback(
    (v: string) => options.findIndex((option) => option.value === v),
    [options],
  );
  const prevValueRef = React.useRef(value);
  const directionRef = React.useRef<"next" | "prev">("next");
  if (prevValueRef.current !== value) {
    directionRef.current =
      indexOf(value) < indexOf(prevValueRef.current) ? "prev" : "next";
    prevValueRef.current = value;
  }

  const panel = usePanelTransition(value, directionRef.current);

  function navigate(e: React.KeyboardEvent<HTMLButtonElement>, index: number) {
    let target = index;
    if (e.key === "ArrowRight") target = (index + 1) % options.length;
    else if (e.key === "ArrowLeft")
      target = (index - 1 + options.length) % options.length;
    else if (e.key === "Home") target = 0;
    else if (e.key === "End") target = options.length - 1;
    else return;
    e.preventDefault();
    onChange(options[target].value);
    const parent = e.currentTarget.parentElement;
    const nextButton = parent?.querySelectorAll("button")[target] as
      HTMLElement | undefined;
    nextButton?.focus();
  }

  return (
    <div className={className ? `fz-tabs ${className}` : "fz-tabs"}>
      <div ref={trackRef} role="tablist" aria-label={label} className="tablist">
        <span className="tab-indicator" style={indicator} aria-hidden="true" />
        {options.map((option, i) => (
          <button
            key={option.value}
            id={`${id}-${option.value}`}
            type="button"
            role="tab"
            aria-selected={value === option.value}
            aria-controls={`${id}-panel`}
            tabIndex={value === option.value ? 0 : -1}
            onClick={() => onChange(option.value)}
            onKeyDown={(e) => navigate(e, i)}
          >
            {option.label}
          </button>
        ))}
      </div>
      <div
        id={`${id}-panel`}
        role="tabpanel"
        aria-labelledby={`${id}-${value}`}
        tabIndex={0}
      >
        <div key={panel.key} className={panel.cls || undefined}>
          {children ? children(panel.key) : null}
        </div>
      </div>
    </div>
  );
}
