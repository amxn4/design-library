import type { HTMLAttributes, ReactNode } from "react";
import { useRef, useState } from "react";
import { IoChevronBack, IoChevronForward } from "react-icons/io5";
import { cx } from "./pagination-utils/cx";
import { usePressFeedback } from "./pagination-utils/usePressFeedback";
import { useSlidingThumb } from "./pagination-utils/useSlidingThumb";
import { useContainerWidth } from "./pagination-utils/useContainerWidth";
import { rowWidth } from "./pagination-utils/rowWidth";
import { useIsomorphicLayoutEffect } from "./pagination-utils/useIsomorphicLayoutEffect";
import type { MaySize } from "./pagination-utils/types";

const PRESS_SCALE = 1.14;

export type PaginationSize = Exclude<MaySize, "xs">;

type Slot = number | "gap-start" | "gap-end";

export interface PaginationProps extends Omit<
  HTMLAttributes<HTMLElement>,
  "onChange"
> {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  siblingCount?: number;
  size?: PaginationSize;
  compact?: boolean;
  "aria-label"?: string;
}

const range = (start: number, end: number): number[] =>
  Array.from({ length: Math.max(0, end - start + 1) }, (_, i) => start + i);

function slotsFor(
  page: number,
  pageCount: number,
  siblingCount: number,
): Slot[] {
  const windowSize = siblingCount * 2 + 5;
  if (pageCount <= windowSize) return range(1, pageCount);

  const span = windowSize - 3;
  let start = page - siblingCount - 1;
  let end = page + siblingCount + 1;
  if (start < 2) {
    start = 2;
    end = start + span;
  } else if (end > pageCount - 1) {
    end = pageCount - 1;
    start = end - span;
  }

  const middle: Slot[] = range(start, end);
  if (start > 2) middle[0] = "gap-start";
  if (end < pageCount - 1) middle[middle.length - 1] = "gap-end";

  return [1, ...middle, pageCount];
}

interface KeyProps {
  children: ReactNode;
  label: string;
  current?: boolean;
  disabled?: boolean;
  onClick: () => void;
  className?: string;
  keyRef?: (node: HTMLButtonElement | null) => void;
}

function PagerKey({
  children,
  label,
  current = false,
  disabled = false,
  onClick,
  className,
  keyRef,
}: KeyProps) {
  const { pressProps } = usePressFeedback(disabled);

  return (
    <button
      {...pressProps}
      ref={keyRef}
      type="button"
      aria-label={label}
      aria-current={current ? "page" : undefined}
      disabled={disabled}
      onClick={onClick}
      className={cx(
        "may-pagination__key",
        "may-pressable",
        "may-hoverable",
        className,
      )}
    >
      <span className="may-pagination__digit">{children}</span>
    </button>
  );
}

export function Pagination({
  page,
  pageCount,
  onPageChange,
  siblingCount = 1,
  size = "md",
  compact,
  className,
  "aria-label": ariaLabel = "Pagination",
  ...rest
}: PaginationProps) {
  const rootRef = useRef<HTMLElement>(null);
  const width = useContainerWidth(rootRef);
  const [needed, setNeeded] = useState<number | null>(null);

  const total = Math.max(1, Math.floor(pageCount));
  const current = Math.min(Math.max(1, Math.floor(page)), total);

  const go = (next: number) => {
    const clamped = Math.min(Math.max(1, next), total);
    if (clamped !== current) onPageChange(clamped);
  };

  const isCompact =
    compact ?? (width !== null && needed !== null && width < needed);

  const slots = isCompact ? [] : slotsFor(current, total, siblingCount);

  useIsomorphicLayoutEffect(() => {
    if (isCompact) return;
    const list = rootRef.current?.querySelector("ul");
    if (!list || list.children.length === 0) return;
    const measured = rowWidth(list);
    setNeeded((previous) => (previous === measured ? previous : measured));
  });

  const { trackRef, thumbRef, registerItem, onPointerDown } = useSlidingThumb<
    HTMLUListElement,
    HTMLButtonElement
  >({
    itemCount: slots.length,
    selectedIndex: slots.findIndex((slot) => slot === current),
    roundEnds: true,
    pressScale: PRESS_SCALE,
    enabled: !isCompact,
  });

  const previous = (
    <li className="may-pagination__item">
      <PagerKey
        label="Previous page"
        disabled={current <= 1}
        onClick={() => go(current - 1)}
        className="may-pagination__arrow"
      >
        <IoChevronBack aria-hidden focusable="false" />
      </PagerKey>
    </li>
  );

  return (
    <nav
      {...rest}
      ref={rootRef}
      aria-label={ariaLabel}
      data-slot="pagination"
      data-size={size}
      data-compact={isCompact ? "true" : undefined}
      className={cx("may-pagination", className)}
    >
      <ul
        ref={trackRef}
        className="may-pagination__list"
        onPointerDown={onPointerDown}
      >
        {!isCompact && (
          <span ref={thumbRef} className="may-pagination__thumb" aria-hidden />
        )}
        {previous}

        {isCompact ? (
          <li className="may-pagination__item">
            <span className="may-pagination__status" aria-live="polite">
              Page {current} of {total}
            </span>
          </li>
        ) : (
          slots.map((slot, index) =>
            typeof slot === "number" ? (
              <li key={slot} className="may-pagination__item">
                <PagerKey
                  keyRef={registerItem(index)}
                  label={
                    slot === current
                      ? `Page ${slot}, current page`
                      : `Go to page ${slot}`
                  }
                  current={slot === current}
                  onClick={() => go(slot)}
                  className="may-pagination__page"
                >
                  {slot}
                </PagerKey>
              </li>
            ) : (
              <li key={slot} className="may-pagination__item">
                <span className="may-pagination__gap" aria-hidden>
                  &#8230;
                </span>
              </li>
            ),
          )
        )}

        <li className="may-pagination__item">
          <PagerKey
            label="Next page"
            disabled={current >= total}
            onClick={() => go(current + 1)}
            className="may-pagination__arrow"
          >
            <IoChevronForward aria-hidden focusable="false" />
          </PagerKey>
        </li>
      </ul>
    </nav>
  );
}

export default Pagination;
