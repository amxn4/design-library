import { forwardRef, useCallback, useEffect, useRef, type InputHTMLAttributes } from 'react';
import { cn } from '../lib/utils';

export interface SliderProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'children'> {
  /** Required unless a <label htmlFor> names it. */
  'aria-label'?: string;
  min?: number;
  max?: number;
  step?: number;
}

/**
 * A single-value slider on the native range input: the browser supplies the arrow, Home, End and Page keys and the
 * slider role. The filled part of the track follows the value through a CSS variable set after render, so the
 * server-rendered HTML carries no inline style.
 */
export const Slider = forwardRef<HTMLInputElement, SliderProps>(function Slider({ className, min = 0, max = 100, step = 1, onInput, onChange, ...rest }, ref) {
  const own = useRef<HTMLInputElement | null>(null);
  const paint = useCallback(() => {
    const el = own.current;
    if (!el) return;
    const lo = Number(el.min || 0);
    const hi = Number(el.max || 100);
    const share = hi > lo ? ((Number(el.value) - lo) / (hi - lo)) * 100 : 0;
    el.style.setProperty('--kh-slider-fill', `${share}%`);
  }, []);
  useEffect(paint, [paint, rest.value, min, max]);
  return (
    <input
      ref={(el) => {
        own.current = el;
        if (typeof ref === 'function') ref(el);
        else if (ref) ref.current = el;
      }}
      type="range"
      min={min}
      max={max}
      step={step}
      onInput={(e) => { paint(); onInput?.(e); }}
      onChange={(e) => { paint(); onChange?.(e); }}
      className={cn(
        'h-11 w-full min-w-0 cursor-pointer appearance-none bg-transparent disabled:cursor-not-allowed disabled:opacity-50',
        'focus-visible:outline-none',
        '[&::-webkit-slider-runnable-track]:h-1.5 [&::-webkit-slider-runnable-track]:rounded-kh-pill [&::-webkit-slider-runnable-track]:bg-[linear-gradient(to_right,var(--kh-accent)_var(--kh-slider-fill,0%),var(--kh-surface-3)_var(--kh-slider-fill,0%))]',
        '[&::-moz-range-track]:h-1.5 [&::-moz-range-track]:rounded-kh-pill [&::-moz-range-track]:bg-[linear-gradient(to_right,var(--kh-accent)_var(--kh-slider-fill,0%),var(--kh-surface-3)_var(--kh-slider-fill,0%))]',
        '[&::-webkit-slider-thumb]:-mt-[7px] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:size-5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-kh-surface [&::-webkit-slider-thumb]:bg-kh-ink [&::-webkit-slider-thumb]:shadow-kh-2',
        '[&::-moz-range-thumb]:size-5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-kh-surface [&::-moz-range-thumb]:bg-kh-ink [&::-moz-range-thumb]:shadow-kh-2',
        '[&:focus-visible::-webkit-slider-thumb]:outline-2 [&:focus-visible::-webkit-slider-thumb]:outline-offset-2 [&:focus-visible::-webkit-slider-thumb]:outline-(--kh-focus)',
        '[&:focus-visible::-moz-range-thumb]:outline-2 [&:focus-visible::-moz-range-thumb]:outline-offset-2 [&:focus-visible::-moz-range-thumb]:outline-(--kh-focus)',
        className,
      )}
      {...rest}
    />
  );
});
