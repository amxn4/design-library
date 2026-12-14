"use client";

import { useEffect, useRef, useState, type ChangeEvent, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";

export type CompareSliderProps = {
    /** Shown on the left (or top). Should fill its box, e.g. an img with h-full w-full object-cover. */
    before: ReactNode;
    /** Shown on the right (or bottom). Sits in the flow, so it sets the slider's size. */
    after: ReactNode;
    beforeLabel?: string;
    afterLabel?: string;
    /** Where the divider starts, 0–100. Ignored when `position` is set. */
    defaultPosition?: number;
    /** Controlled divider position, 0–100. Pair with `onChange`. */
    position?: number;
    onChange?: (position: number) => void;
    orientation?: "horizontal" | "vertical";
    className?: string;
};

// The divider stops short of each edge so a sliver of both sides always shows and it never looks like a plain image.
const MIN = 3;
const MAX = 97;
const clamp = (n: number) => Math.min(MAX, Math.max(MIN, n));

// A label fades out once the divider comes within this many pixels of the edge it sits on.
const LABEL_ROOM = { horizontal: 112, vertical: 64 };

// A touch that moves less than this is a tap, not a drag.
const TAP_SLOP = 6;

const Label = ({ children, className, visible }: { children: ReactNode; className: string; visible: boolean }) => (
    <span
        aria-hidden="true"
        className={`pointer-events-none absolute z-10 rounded-full border border-border bg-background/85 px-2.5 py-1 text-xs font-medium text-foreground shadow-sm transition-opacity duration-150 motion-reduce:transition-none ${
            visible ? "opacity-100" : "opacity-0"
        } ${className}`}
    >
        {children}
    </span>
);

export default function CompareSlider({
    before,
    after,
    beforeLabel = "Before",
    afterLabel = "After",
    defaultPosition = 50,
    position,
    onChange,
    orientation = "horizontal",
    className = "",
}: CompareSliderProps) {
    const root = useRef<HTMLDivElement>(null);
    const input = useRef<HTMLInputElement>(null);
    const touch = useRef<{ x: number; y: number; moved: boolean } | null>(null);
    const [inner, setInner] = useState(clamp(defaultPosition));
    const [dragging, setDragging] = useState(false);
    // True for a click, tap or big key step, so the divider glides there; a drag tracks the pointer with no lag.
    const [gliding, setGliding] = useState(false);
    const [size, setSize] = useState(0);
    const vertical = orientation === "vertical";
    const pos = position === undefined ? inner : clamp(position);

    useEffect(() => {
        const ro = new ResizeObserver(([entry]) =>
            setSize(vertical ? entry.contentRect.height : entry.contentRect.width),
        );
        ro.observe(root.current!);
        return () => ro.disconnect();
    }, [vertical]);

    const setPos = (n: number) => {
        const next = clamp(n);
        if (position === undefined) setInner(next);
        onChange?.(next);
    };

    const pointTo = (e: PointerEvent) => {
        const r = root.current!.getBoundingClientRect();
        return vertical ? ((e.clientY - r.top) / r.height) * 100 : ((e.clientX - r.left) / r.width) * 100;
    };

    // Mouse and pen jump on press. Touch waits: a tap glides on release, a drag tracks, and a page scroll
    // (the browser takes it over and fires pointercancel) leaves the divider where it was.
    const onPointerDown = (e: PointerEvent) => {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        if (e.pointerType === "touch") {
            touch.current = { x: e.clientX, y: e.clientY, moved: false };
            return;
        }
        input.current?.focus({ preventScroll: true });
        setDragging(true);
        setGliding(true);
        setPos(pointTo(e));
    };

    const onPointerMove = (e: PointerEvent) => {
        if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
        const t = touch.current;
        if (e.pointerType === "touch" && !t) return;
        if (t && !t.moved) {
            const dx = Math.abs(e.clientX - t.x);
            const dy = Math.abs(e.clientY - t.y);
            if (Math.hypot(dx, dy) < TAP_SLOP) return;
            // Mostly across the slider's axis means the finger is scrolling the page: let this touch go.
            if (vertical ? dx > dy : dy > dx) {
                touch.current = null;
                return;
            }
            t.moved = true;
            setDragging(true);
        }
        setGliding(false);
        setPos(pointTo(e));
    };

    const onPointerUp = (e: PointerEvent) => {
        if (touch.current && !touch.current.moved) {
            setGliding(true);
            setPos(pointTo(e));
        }
        touch.current = null;
        setDragging(false);
    };

    const onPointerCancel = () => {
        touch.current = null;
        setDragging(false);
        setGliding(false);
    };

    // A native range input carries the semantics, so keyboard, screen readers and VoiceOver/TalkBack swipes all work.
    // Vertical is stored inverted, so ArrowUp (which raises a range's value) moves the divider up.
    const toValue = (p: number) => Math.round(vertical ? 100 - p : p);
    const fromValue = (v: number) => (vertical ? 100 - v : v);

    const onInput = (e: ChangeEvent<HTMLInputElement>) => {
        setGliding(false);
        setPos(fromValue(Number(e.target.value)));
    };

    // Native ranges step by 1; Shift+arrow and PageUp/PageDown step by 10.
    const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
        const big = e.key === "PageUp" || e.key === "PageDown" || (e.shiftKey && e.key.startsWith("Arrow"));
        if (!big) return;
        e.preventDefault();
        const up = e.key === "PageUp" || e.key === "ArrowUp" || e.key === "ArrowRight";
        setGliding(true);
        setPos(fromValue(toValue(pos) + (up ? 10 : -10)));
    };

    const room = vertical ? LABEL_ROOM.vertical : LABEL_ROOM.horizontal;
    const px = (pos / 100) * size;
    const glide = gliding ? "transition-[clip-path,left,top] duration-150 ease-out motion-reduce:transition-none" : "";
    // The knob keeps an 8px gap from the frame edge; the line stays 1px inside so it never disappears.
    const knobAt = `clamp(30px, ${pos}%, calc(100% - 30px))`;
    const lineAt = `clamp(1px, ${pos}%, calc(100% - 1px))`;
    const knobStyle = vertical ? { top: knobAt, left: "50%" } : { left: knobAt, top: "50%" };
    const rounded = Math.round(pos);

    return (
        <div
            ref={root}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerCancel}
            onDragStart={(e) => e.preventDefault()}
            onContextMenu={(e) => touch.current && e.preventDefault()}
            className={`group relative isolate select-none overflow-hidden rounded-xl border border-border bg-muted [-webkit-tap-highlight-color:transparent] [-webkit-touch-callout:none] ${
                vertical ? "touch-pan-x" : "touch-pan-y"
            } ${dragging ? "cursor-grabbing" : vertical ? "cursor-row-resize" : "cursor-col-resize"} ${className}`}
        >
            <div className="h-full w-full">{after}</div>

            <div
                className={`absolute inset-0 ${glide}`}
                style={{ clipPath: vertical ? `inset(0 0 ${100 - pos}% 0)` : `inset(0 ${100 - pos}% 0 0)` }}
            >
                {before}
            </div>

            <Label className={vertical ? "left-3 top-3" : "bottom-3 left-3"} visible={size === 0 || px > room}>
                {beforeLabel}
            </Label>
            <Label className={vertical ? "bottom-3 left-3" : "bottom-3 right-3"} visible={size === 0 || size - px > room}>
                {afterLabel}
            </Label>

            {/* White line with a dark hairline either side, so it reads on light and dark images alike. */}
            <div
                aria-hidden="true"
                className={`pointer-events-none absolute bg-white shadow-[0_0_0_1px_rgba(0,0,0,.25)] ${glide} ${
                    vertical ? "inset-x-0 h-0.5 -translate-y-1/2" : "inset-y-0 w-0.5 -translate-x-1/2"
                }`}
                style={vertical ? { top: lineAt } : { left: lineAt }}
            />

            {/* Invisible but real: it sits over the knob, so a screen reader's focus box lands where the knob is. */}
            <input
                ref={input}
                type="range"
                min={MIN}
                max={MAX}
                step={1}
                value={toValue(pos)}
                onChange={onInput}
                onKeyDown={onKeyDown}
                aria-label={`${beforeLabel} and ${afterLabel} comparison`}
                aria-orientation={vertical ? "vertical" : "horizontal"}
                aria-valuetext={`${rounded}% ${beforeLabel}, ${100 - rounded}% ${afterLabel}`}
                className={`peer pointer-events-none absolute z-30 m-0 size-11 -translate-x-1/2 -translate-y-1/2 appearance-none opacity-0 ${glide}`}
                style={knobStyle}
            />

            {/* Grows when a mouse enters the frame (hover-capable devices only, so it never sticks after a tap). */}
            <div
                aria-hidden="true"
                className={`pointer-events-none absolute z-20 grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-background text-foreground shadow-lg ring-1 ring-black/20 duration-150 ease-out peer-focus-visible:ring-4 peer-focus-visible:ring-ring motion-reduce:transition-none ${
                    gliding ? "transition-[transform,translate,scale,left,top]" : "transition-[transform,translate,scale]"
                } ${dragging ? "scale-95" : "[@media(hover:hover)]:group-hover:scale-110"}`}
                style={knobStyle}
            >
                <svg
                    className={`size-5 ${vertical ? "rotate-90" : ""}`}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2.25}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    <path d="M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4" />
                </svg>
            </div>
        </div>
    );
}
