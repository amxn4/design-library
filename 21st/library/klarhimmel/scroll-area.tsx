import { forwardRef, useCallback, useEffect, useRef, useState, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '../lib/utils';

export interface ScrollAreaProps extends Omit<HTMLAttributes<HTMLDivElement>, 'aria-label'> {
  /** Required: names the region, which is a tab stop so a keyboard can scroll it. */
  'aria-label': string;
  /** Which way it scrolls. Default vertical. Give the height or width with a class (max-h-64). */
  orientation?: 'vertical' | 'horizontal' | 'both';
  children: ReactNode;
}

type Edge = { start: boolean; end: boolean };

/**
 * Content that scrolls inside a fixed box. It is a named region and a tab stop (arrow keys, Page Up and Page Down, Space and Home
 * and End scroll it natively), the scrollbar is drawn thin but always as wide as it needs to be to grab, and a soft edge shows where
 * there is more to see. Use it for a list in a card, a code block or a table that must not push the page.
 */
export const ScrollArea = forwardRef<HTMLDivElement, ScrollAreaProps>(function ScrollArea({ orientation = 'vertical', className, children, onScroll, ...rest }, ref) {
  const inner = useRef<HTMLDivElement | null>(null);
  const [edge, setEdge] = useState<Edge>({ start: false, end: false });
  const horizontal = orientation === 'horizontal';
  const measure = useCallback(() => {
    const el = inner.current;
    if (!el) return;
    const [pos, size, view] = horizontal ? [el.scrollLeft, el.scrollWidth, el.clientWidth] : [el.scrollTop, el.scrollHeight, el.clientHeight];
    setEdge({ start: pos > 1, end: size - view - pos > 1 });
  }, [horizontal]);
  useEffect(() => {
    measure();
    const el = inner.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure]);
  return (
    <div className="relative min-w-0">
      <div
        ref={(el) => {
          inner.current = el;
          if (typeof ref === 'function') ref(el);
          else if (ref) ref.current = el;
        }}
        role="region"
        tabIndex={0}
        onScroll={(e) => {
          measure();
          onScroll?.(e);
        }}
        className={cn(
          'rounded-kh focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--kh-focus)',
          '[scrollbar-color:var(--kh-line-strong)_transparent] [scrollbar-width:thin] [&::-webkit-scrollbar]:size-2.5 [&::-webkit-scrollbar-thumb]:rounded-kh-pill [&::-webkit-scrollbar-thumb]:bg-kh-line-strong [&::-webkit-scrollbar-track]:bg-transparent',
          orientation === 'vertical' && 'overflow-y-auto overflow-x-hidden',
          horizontal && 'overflow-x-auto overflow-y-hidden',
          orientation === 'both' && 'overflow-auto',
          className,
        )}
        {...rest}
      >
        {children}
      </div>
      {orientation !== 'both' && (
        <>
          <span aria-hidden data-edge="start" hidden={!edge.start} className={cn('pointer-events-none absolute from-kh-surface to-transparent', horizontal ? 'inset-y-0 left-0 w-6 bg-linear-to-r' : 'inset-x-0 top-0 h-6 bg-linear-to-b')} />
          <span aria-hidden data-edge="end" hidden={!edge.end} className={cn('pointer-events-none absolute from-kh-surface to-transparent', horizontal ? 'inset-y-0 right-0 w-6 bg-linear-to-l' : 'inset-x-0 bottom-0 h-6 bg-linear-to-t')} />
        </>
      )}
    </div>
  );
});
