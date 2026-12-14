import { Star } from "lucide-react";
import {
  attachRef,
  useFieldsetDisabled,
  useFormReset,
} from "@/components/ui/rating-utils/use-form-control";
import { useCallback, useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import cn, { joinTokens } from "@/components/ui/rating-utils/cn";
import FormDescription from "@/components/ui/rating-utils/form-description";
import FormError from "@/components/ui/rating-utils/form-error";
import {
  formatNumber,
  formatPlural,
} from "@/components/ui/rating-utils/format";
import { useLocale } from "@/components/ui/rating-utils/ui-context";
import RequiredMark from "@/components/ui/rating-utils/required-mark";

type Dim = "xs" | "sm" | "md" | "lg";

export type RatingColor = "warning" | "primary" | "success" | "danger";

export interface RatingProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  | "children"
  | "dangerouslySetInnerHTML"
  | "defaultChecked"
  | "defaultValue"
  | "onChange"
> {
  "aria-describedby"?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  allowHalf?: boolean;
  className?: string;
  clearable?: boolean;
  color?: RatingColor;
  defaultValue?: number;
  description?: React.ReactNode;
  dim?: Dim;
  disabled?: boolean;
  emptyIcon?: React.ReactNode;
  error?: string;
  form?: string;
  formatValueText?: (value: number, max: number) => string;
  icon?: React.ReactNode;
  id?: string;
  label?: React.ReactNode;
  max?: number;
  name?: string;
  onBlur?: React.FocusEventHandler<HTMLDivElement>;
  onChange?: (value: number) => void;
  onFocus?: React.FocusEventHandler<HTMLDivElement>;
  readOnly?: boolean;
  ref?: React.Ref<HTMLDivElement>;
  required?: boolean;
  value?: number;
}

const iconSizes: Record<Dim, string> = {
  xs: "size-4",
  sm: "size-5",
  md: "size-6",
  lg: "size-8",
};

const gaps: Record<Dim, string> = {
  xs: "gap-0.5",
  sm: "gap-0.5",
  md: "gap-1",
  lg: "gap-1.5",
};

const filledColors: Record<RatingColor, string> = {
  danger:
    "text-danger-600 [&_svg]:fill-danger-500 [&_svg]:stroke-danger-600 dark:text-danger-400 dark:[&_svg]:fill-danger-400 dark:[&_svg]:stroke-danger-400",
  primary:
    "text-primary-600 [&_svg]:fill-primary-500 [&_svg]:stroke-primary-600 dark:text-primary-400 dark:[&_svg]:fill-primary-400 dark:[&_svg]:stroke-primary-400",
  success:
    "text-success-700 [&_svg]:fill-success-500 [&_svg]:stroke-success-700 dark:text-success-400 dark:[&_svg]:fill-success-400 dark:[&_svg]:stroke-success-400",
  warning:
    "text-warning-700 [&_svg]:fill-warning-400 [&_svg]:stroke-warning-700 dark:text-warning-400 dark:[&_svg]:fill-warning-400 dark:[&_svg]:stroke-warning-400",
};

const emptyColors =
  "text-neutral-500 [&_svg]:stroke-neutral-500 dark:text-neutral-400 dark:[&_svg]:stroke-neutral-400";
const invalidEmptyColors =
  "text-danger-600 [&_svg]:stroke-danger-600 dark:text-danger-400 dark:[&_svg]:stroke-danger-400";

const forcedFilledColors =
  "forced-colors:text-[Highlight] forced-colors:[&_svg]:fill-[Highlight] forced-colors:[&_svg]:stroke-[Highlight]";
const forcedEmptyColors =
  "forced-colors:text-[CanvasText] forced-colors:[&_svg]:stroke-[CanvasText]";

const hiddenValidationStyle: React.CSSProperties = {
  position: "absolute",
  opacity: 0,
  pointerEvents: "none",
  width: 1,
  height: 1,
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

const isRtl = (element: Element) =>
  getComputedStyle(element).direction === "rtl";

/**
 * The element that has the focus - also inside a shadow root, where the
 * document sees only its host. The body, or `null`, when nothing has it.
 * (Flattened from the library's overlay-stack module - only this helper is
 * needed by Rating, so the rest of that ~700-line module is not shipped.)
 */
function getActiveElement(
  root: Document | ShadowRoot = document,
): Element | null {
  let active = root.activeElement;
  while (active?.shadowRoot?.activeElement) {
    active = active.shadowRoot.activeElement;
  }
  return active;
}

/**
 * A rating of 1 to `max` - stars by default, or any icon - optionally in
 * half steps. A slider for assistive technology, as the rating slider of
 * WAI-ARIA: one tab stop, the arrow keys change the value, and it is read
 * as "3 of 5 stars". Hovering previews the value a click picks.
 */
export default function Rating({
  "aria-describedby": ariaDescribedBy,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  allowHalf = false,
  className,
  clearable = false,
  color = "warning",
  defaultValue,
  description,
  dim = "md",
  disabled: disabledProp = false,
  emptyIcon,
  error,
  form,
  formatValueText,
  icon,
  id,
  label,
  max = 5,
  name,
  onBlur,
  onChange,
  onFocus,
  readOnly = false,
  ref,
  required = false,
  value,
  ...props
}: RatingProps) {
  const locale = useLocale();
  const messages = locale.messages.ui;

  const [fieldsetDisabled, fieldsetRef] = useFieldsetDisabled();
  const disabled = disabledProp || fieldsetDisabled;
  const interactive = !disabled && !readOnly;

  const count = Math.max(1, Math.round(max));
  const step = allowHalf ? 0.5 : 1;
  const lowest = clearable ? 0 : step;

  const [enteredValue, setEnteredValue] = useState<number>();
  const isControlled = value !== undefined;
  const current = clamp(
    (isControlled ? value : (enteredValue ?? defaultValue)) || 0,
    0,
    count,
  );

  const [hovered, setHovered] = useState<number | null>(null);
  const shown = interactive && hovered !== null ? hovered : current;

  const generatedId = useId();
  const sliderId = id ?? generatedId;
  const labelId = `${sliderId}-label`;
  const errorId = error ? `${sliderId}-error` : undefined;
  const descriptionId = description ? `${sliderId}-description` : undefined;

  const formResetRef = useFormReset(() => setEnteredValue(undefined), form);

  const wrapperRef = useCallback(
    (element: HTMLDivElement | null) => {
      const detachReset = formResetRef(element);
      const detachFieldset = fieldsetRef(element);

      return () => {
        detachReset?.();
        detachFieldset?.();
      };
    },
    [fieldsetRef, formResetRef],
  );

  const sliderElement = useRef<HTMLDivElement | null>(null);
  const sliderRef = useCallback(
    (element: HTMLDivElement | null) => {
      sliderElement.current = element;
      const detachRef = attachRef(ref, element);

      return () => {
        sliderElement.current = null;
        detachRef();
      };
    },
    [ref],
  );

  const commit = (next: number) => {
    if (!interactive || next === current) return;
    if (!isControlled) flushSync(() => setEnteredValue(next));
    onChange?.(next);
  };

  const valueAt = (index: number, event: React.MouseEvent<HTMLElement>) => {
    if (!allowHalf) return index + 1;

    const rect = event.currentTarget.getBoundingClientRect();
    const along = rect.width > 0 ? (event.clientX - rect.left) / rect.width : 1;
    const fromStart = isRtl(event.currentTarget) ? 1 - along : along;
    return fromStart <= 0.5 ? index + 0.5 : index + 1;
  };

  const stepUp = (from: number) =>
    Math.min(count, Math.floor(from / step + 1e-9) * step + step);
  const stepDown = (from: number) =>
    Math.max(lowest, Math.ceil(from / step - 1e-9) * step - step);
  const onGrid = (target: number) =>
    clamp(Math.round(target / step) * step, lowest, count);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;

    const rtl = isRtl(event.currentTarget);
    const { key } = event;
    const up = key === "ArrowUp" || key === (rtl ? "ArrowLeft" : "ArrowRight");
    const down =
      key === "ArrowDown" || key === (rtl ? "ArrowRight" : "ArrowLeft");
    const canGoDown = current > lowest;

    const target = up
      ? stepUp(current)
      : down
        ? canGoDown
          ? stepDown(current)
          : current
        : key === "PageUp"
          ? onGrid(current + 1)
          : key === "PageDown"
            ? canGoDown
              ? onGrid(current - 1)
              : current
            : key === "Home"
              ? lowest
              : key === "End"
                ? count
                : (key === "Backspace" || key === "Delete") && clearable
                  ? 0
                  : undefined;
    if (target === undefined) return;

    event.preventDefault();
    commit(target);
  };

  const valueText = formatValueText
    ? formatValueText(current, count)
    : current > 0
      ? formatPlural(locale.code, messages.rating.value, count, {
          value: formatNumber(locale.code, current),
        })
      : messages.rating.none;

  const nameId = label ? labelId : ariaLabelledBy;
  const iconElement = icon ?? <Star />;

  return (
    <div className="relative flex flex-col gap-1.5" ref={wrapperRef}>
      {label && (
        <label
          className="block text-sm font-medium"
          id={labelId}
          onClick={() => sliderElement.current?.focus()}
        >
          {label}
          {messages.form.labelSuffix} {/* The star is for the eye */}
          {required && <RequiredMark />}
        </label>
      )}

      <div
        {...props}
        aria-describedby={joinTokens(errorId, descriptionId, ariaDescribedBy)}
        aria-disabled={disabled || undefined}
        aria-invalid={error ? "true" : undefined}
        aria-label={nameId ? undefined : ariaLabel}
        aria-labelledby={nameId}
        aria-orientation="horizontal"
        aria-readonly={readOnly ? "true" : undefined}
        aria-valuemax={count}
        aria-valuemin={0}
        aria-valuenow={current}
        aria-valuetext={valueText}
        className={cn(
          "flex w-fit touch-manipulation items-center rounded select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500",
          gaps[dim],
          disabled
            ? "cursor-not-allowed opacity-60"
            : readOnly
              ? "cursor-default"
              : "cursor-pointer",
          className,
        )}
        data-disabled={disabled ? "" : undefined}
        data-invalid={error ? "" : undefined}
        data-orientation="horizontal"
        data-readonly={readOnly ? "" : undefined}
        id={sliderId}
        onBlur={onBlur}
        onFocus={onFocus}
        onKeyDown={(event) => {
          props.onKeyDown?.(event);
          if (!event.defaultPrevented) handleKeyDown(event);
        }}
        onPointerLeave={(event) => {
          props.onPointerLeave?.(event);
          setHovered(null);
        }}
        ref={sliderRef}
        role="slider"
        tabIndex={disabled ? undefined : 0}
      >
        {Array.from({ length: count }, (_, index) => {
          const fill = clamp(shown - index, 0, 1);

          return (
            <span
              aria-hidden="true"
              className={cn("relative inline-flex shrink-0", iconSizes[dim])}
              data-index={index}
              key={index}
              onClick={(event) => {
                if (!interactive) return;
                const picked = valueAt(index, event);
                commit(clearable && picked === current ? 0 : picked);
                setHovered(null);
              }}
              onPointerMove={(event) => {
                if (interactive && event.pointerType !== "touch") {
                  setHovered(valueAt(index, event));
                }
              }}
            >
              <span
                className={cn(
                  "flex size-full [&_svg]:size-full",
                  error ? invalidEmptyColors : emptyColors,
                  forcedEmptyColors,
                )}
              >
                {emptyIcon ?? iconElement}
              </span>
              {fill > 0 && (
                <span
                  className={cn(
                    "absolute inset-y-0 inset-s-0 flex overflow-hidden",
                    filledColors[color],
                    forcedFilledColors,
                  )}
                  style={{ width: `${fill * 100}%` }}
                >
                  <span
                    className={cn(
                      "flex shrink-0 [&_svg]:size-full",
                      iconSizes[dim],
                    )}
                  >
                    {iconElement}
                  </span>
                </span>
              )}
            </span>
          );
        })}
      </div>

      {name && (
        <input
          disabled={disabled}
          form={form}
          name={name}
          type="hidden"
          value={current > 0 ? String(current) : ""}
        />
      )}
      {required && !readOnly && (
        <input
          disabled={disabled}
          form={form}
          inert
          onChange={() => {}}
          onFocus={(event) => {
            const validationInput = event.currentTarget;
            queueMicrotask(() => {
              if (
                getActiveElement(validationInput.ownerDocument) ===
                validationInput
              ) {
                sliderElement.current?.focus();
              }
            });
          }}
          onInvalid={(event) => {
            const validationInput = event.currentTarget;
            validationInput.removeAttribute("inert");
            validationInput.getBoundingClientRect();
            setTimeout(() => validationInput.setAttribute("inert", ""));
          }}
          required
          style={hiddenValidationStyle}
          tabIndex={-1}
          type="text"
          value={current > 0 ? "valid" : ""}
        />
      )}

      <FormDescription id={descriptionId}>{description}</FormDescription>
      <FormError id={errorId}>{error}</FormError>
    </div>
  );
}
