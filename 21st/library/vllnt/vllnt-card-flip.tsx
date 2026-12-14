"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

// ---- inlined from reg/card-flip/vllnt-focus-ring.ts ----
/**
 * The keyboard focus ring every interactive element shows (DESIGN.md, Focus
 * rings visible; SPATIAL.md §4.2): the `--ring` colour, 2 px wide, 2 px from
 * the element, drawn on keyboard focus and not on a click. The offset gap
 * takes the page background, so it does not show as a white halo in dark mode.
 *
 * The ring draws 4 px outside the element, so an ancestor that clips its
 * overflow needs at least 4 px of room around the element.
 */
export const FOCUS_RING =
  "ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

/** Keep the indicator visible when a scrolling container clips its bounds. */
export const FOCUS_RING_INSET = `focus-visible:ring-inset ${FOCUS_RING}`;

/** Props for {@link CardFlip}. */
export type CardFlipProps = React.ComponentPropsWithoutRef<"div"> & {
  /** Content shown on the back face. */
  back: React.ReactNode;
  /** Whether hovering flips the card. Click toggles when disabled. Defaults to `true`. */
  flipOnHover?: boolean;
  /** Content shown on the front face. */
  front: React.ReactNode;
};

function Inner({
  back,
  flipOnHover,
  flipped,
  front,
}: {
  back: React.ReactNode;
  flipOnHover: boolean;
  flipped: boolean;
  front: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "relative h-full min-h-40 transition-transform duration-500 [transform-style:preserve-3d] motion-reduce:transition-none",
        flipOnHover && "group-hover:[transform:rotateY(180deg)]",
        !flipOnHover && flipped && "[transform:rotateY(180deg)]",
      )}
    >
      <div className="absolute inset-0 [backface-visibility:hidden]">
        {front}
      </div>
      <div className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)]">
        {back}
      </div>
    </div>
  );
}

/**
 * Card that flips in 3D between a front and a back face on hover or click.
 *
 * Respects `prefers-reduced-motion`: the flip happens without a transition.
 *
 * @example
 * ```tsx
 * <CardFlip front={<p>Front</p>} back={<p>Back</p>} />
 * ```
 */
export const CardFlip = /* @__PURE__ */ named(
  "CardFlip",
  ({
    back,
    className,
    flipOnHover = true,
    front,
    ref,
    ...props
  }: CardFlipProps & { ref?: React.Ref<HTMLDivElement> }) => {
    const [flipped, setFlipped] = React.useState(false);
    const base = cn(
      "relative min-h-40 [perspective:1000px]",
      flipOnHover && "group",
      className,
    );

    if (flipOnHover) {
      return (
        <div className={base} ref={ref} {...props}>
          <Inner
            back={back}
            flipOnHover={true}
            flipped={flipped}
            front={front}
          />
        </div>
      );
    }

    return (
      <div
        className={cn(base, FOCUS_RING)}
        onClick={() => {
          setFlipped((current) => !current);
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            setFlipped((current) => !current);
          }
        }}
        ref={ref}
        // react-doctor-disable-next-line react-doctor/prefer-tag-over-role -- the faces are block-level and may hold interactive content, which a native <button> cannot contain; the div props and ref are public API
        role="button"
        tabIndex={0}
        {...props}
      >
        <Inner
          back={back}
          flipOnHover={false}
          flipped={flipped}
          front={front}
        />
      </div>
    );
  },
);

function named<TComponent extends object>(
  displayName: string,
  component: TComponent,
): TComponent & { displayName: string };
function named<TComponent extends object, TStatics extends object>(
  displayName: string,
  component: TComponent,
  statics: () => TStatics,
): TComponent & TStatics & { displayName: string };
function named(
  displayName: string,
  component: object,
  statics?: () => object,
): object {
  return Object.assign(component, statics?.(), { displayName });
}

export default CardFlip
