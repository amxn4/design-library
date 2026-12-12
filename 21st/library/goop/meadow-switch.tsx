'use client';

import { cva, type VariantProps } from 'class-variance-authority';
import { type ComponentProps, type Ref, type RefCallback, useCallback, useEffect, useRef, useState } from 'react';
import { TOUCH_HIT } from '@/lib/goop/meadow/touch-kit';
import { cn } from '@/lib/goop/meadow/utils';

export const switchVariants = cva(
  [
    'flex m-0 shrink-0 relative appearance-none rounded-full bg-accent-strong checked:bg-success-fill',
    'dark:bg-secondary dark:checked:bg-success-fill',
    'after:absolute after:rounded-full after:bg-primary-foreground after:shadow-xs',
    'after:transition-[translate,width,scale] after:duration-base after:ease-standard motion-reduce:after:transition-none',
    'hover:not-disabled:after:scale-105',
    // Keyboard focus: the theme's ring, 2 px off the track.
    'focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
    // Disabled: the whole switch at half strength; every hover and press class above is `not-disabled:`.
    'disabled:opacity-50',
    // On a touch screen the track keeps its size under a tap area of the touch size, centred on it.
    TOUCH_HIT,
  ].join(' '),
  {
    variants: {
      size: {
        md: [
          'w-11 h-6 after:top-1 after:start-1 after:h-4 after:w-4',
          'checked:after:translate-x-5 rtl:checked:after:-translate-x-5',
          'active:not-disabled:after:w-5',
          'active:not-disabled:checked:after:translate-x-4 rtl:active:not-disabled:checked:after:-translate-x-4',
        ].join(' '),
        // Ours, md in proportion on whole pixels: the 32 × 18 track, the 12 px knob 3 px from its edges; pressed, 15 px
        // wide (md's quarter more), its far side kept 3 px from the end when on.
        sm: [
          'w-8 h-4.5 after:top-0.75 after:start-0.75 after:h-3 after:w-3',
          'checked:after:translate-x-3.5 rtl:checked:after:-translate-x-3.5',
          'active:not-disabled:after:w-3.75',
          'active:not-disabled:checked:after:translate-x-2.75 rtl:active:not-disabled:checked:after:-translate-x-2.75',
        ].join(' '),
        xs: [
          'w-5 h-3 after:top-0.5 after:start-0.5 after:h-2 after:w-2',
          'checked:after:translate-x-2 rtl:checked:after:-translate-x-2',
          'active:not-disabled:after:w-2.5',
          'active:not-disabled:checked:after:translate-x-1.5 rtl:active:not-disabled:checked:after:-translate-x-1.5',
        ].join(' '),
      },
    },
    defaultVariants: { size: 'md' },
  },
);

/** Hands `node` to the caller's ref, a function (its cleanup returned) or an object. */
function setRef<T>(ref: Ref<T> | undefined, node: T | null): ReturnType<RefCallback<T>> | undefined {
  if (typeof ref === 'function') return ref(node);
  if (ref) ref.current = node;
  return undefined;
}

/**
 * The input's checked state, mirrored for `data-state` (the platform's `checked` is a property, never an attribute): it
 * follows a click, a controlling `checked` prop and a form's reset (which fires no `change`, so the mirror re-reads the
 * input once the reset has put it back). The input is always controlled by the mirror, so a caller that starts or stops
 * handing it `checked` never switches it between uncontrolled and controlled; the caller's default is written on the
 * element (the `checked` attribute a reset returns to). The caller's own `ref` still reaches the input.
 */
function useSwitchState(
  ref: Ref<HTMLInputElement> | undefined,
  checked: boolean | undefined,
  defaultChecked: boolean | undefined,
) {
  const input = useRef<HTMLInputElement | null>(null);
  const [own, setOwn] = useState(Boolean(checked ?? defaultChecked));
  const initial = useRef(Boolean(defaultChecked));
  // a controlling prop keeps the mirror on its value, so a caller that lets go of it keeps the state it last held: as
  // the prop changes, the mirror follows in the same render
  const [held, setHeld] = useState(checked);
  if (checked !== held) {
    setHeld(checked);
    if (checked !== undefined) setOwn(checked);
  }
  // a controlled switch's default follows the value it is held at, so a reset keeps that value
  useEffect(() => {
    if (checked !== undefined && defaultChecked !== undefined && input.current)
      input.current.defaultChecked = defaultChecked;
  }, [checked, defaultChecked]);
  const merged: RefCallback<HTMLInputElement> = useCallback(
    (node: HTMLInputElement | null) => {
      input.current = node;
      if (node) node.defaultChecked = initial.current;
      return setRef(ref, node);
    },
    [ref],
  );
  useEffect(() => {
    const form = input.current?.form;
    if (!form) return;
    const reread = () =>
      queueMicrotask(() => {
        if (input.current) setOwn(input.current.checked);
      });
    form.addEventListener('reset', reread);
    return () => form.removeEventListener('reset', reread);
  }, []);
  return { on: checked ?? own, ref: merged, set: setOwn };
}

/**
 * An on/off control for a setting that takes effect at once; for a choice saved with a form use Checkbox.
 * A native checkbox announced as a switch: a pill track, green when on, its white knob at the start (off) or the end
 * (on). Give it a name (`aria-label`, or a `<label htmlFor>` the row draws) and drive it like any checkbox (`checked` /
 * `defaultChecked`, `onChange` or `onCheckedChange`, `disabled`, `name`, `value`). Its state is the platform's
 * `:checked`, read by assistive tech as the switch's checked state, and is mirrored in `data-state` (`checked` /
 * `unchecked`), so a form's reset puts it back too. Controlled by `checked` with no `defaultChecked`, its default is the
 * controlled value, so its markup, a hydrated page and a reset draw that value. Keys: Space switches it (the platform's
 * own); disabled, nothing does. `size` md (44 × 24, the default: a settings row), sm (32 × 18: a layer's row) or xs
 * (20 × 12: a switch in a line of small words, as an event's all-day switch).
 */
export function Switch({
  className,
  size,
  checked,
  defaultChecked,
  onChange,
  onCheckedChange,
  ref,
  ...props
}: Omit<ComponentProps<'input'>, 'type' | 'role' | 'size'> &
  VariantProps<typeof switchVariants> & {
    /** Called after `onChange` with the switch's new state. */
    onCheckedChange?: (checked: boolean) => void;
  }) {
  // a controlled switch given no default takes the value it is held at as its default
  const { on, ref: attach, set } = useSwitchState(ref, checked, defaultChecked ?? checked);
  return (
    <input
      ref={attach}
      type="checkbox"
      // biome-ignore lint/a11y/useAriaPropsForRole: a native checkbox carries its own checked state, which a switch role reads; aria-checked must not restate it (ARIA in HTML).
      role="switch"
      data-slot="switch"
      data-state={on ? 'checked' : 'unchecked'}
      className={cn(switchVariants({ size }), className)}
      checked={on}
      onChange={(event) => {
        set(event.currentTarget.checked);
        onChange?.(event);
        onCheckedChange?.(event.currentTarget.checked);
      }}
      {...props}
    />
  );
}

/** The props `Switch` takes, by name. */
export type SwitchProps = ComponentProps<typeof Switch>;
