"use client";

import React, {
  forwardRef,
  useRef,
  useState,
  useEffect,
  type ChangeEvent,
  type FC,
} from "react";
import cn, { type ArgumentArray } from "classnames";
import { twMerge } from "tailwind-merge";
import { useMergeRefs } from "@floating-ui/react";
import { ExclamationCircleIcon } from "@heroicons/react/20/solid";

// cn-equivalent helper (classes() in src/utils/classes.ts of the source library)
const classes = (...args: ArgumentArray) => twMerge(cn(args));

export interface CheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  indeterminate?: boolean;
  errorMessage?: string;
}

// Folded from src/ui/input/Input.tsx (useFieldValidation): drives native HTML5
// validation (setCustomValidity) so `errorMessage` surfaces as a validationMessage.
const useFieldValidation = (
  errorMessage: string | undefined,
  ref: React.MutableRefObject<HTMLInputElement | null>,
  onChange: React.ChangeEventHandler<HTMLInputElement> | undefined,
) => {
  const [errorText, setErrorText] = useState<string | undefined>(undefined);

  useEffect(() => {
    ref.current?.setCustomValidity(errorMessage ?? "");
    setErrorText(ref.current?.validationMessage);
  }, [errorMessage]);

  const handleChange = (evt: ChangeEvent<HTMLInputElement>) => {
    setErrorText(evt.target.validationMessage);
    onChange?.(evt);
  };

  const checkValidity = ref.current?.checkValidity();
  const isValid = checkValidity !== undefined ? checkValidity : true;

  return { errorText, isValid, handleChange };
};

// Folded from src/ui/input/Input.tsx (ErrorNotification): error icon with a native
// title tooltip (avoids a hard dependency on a shadcn Tooltip component with a
// different API).
const ErrorNotification: FC<{ errorText: string; className?: string }> = ({
  errorText,
  className,
}) => (
  <ExclamationCircleIcon
    title={errorText}
    className={classes("h-5 w-5 text-danger-default box-content", className)}
  />
);

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  (
    {
      label,
      disabled = false,
      indeterminate = false,
      onChange,
      errorMessage,
      ...props
    },
    propRef,
  ) => {
    const localRef = useRef<HTMLInputElement | null>(null);
    const ref = useMergeRefs<HTMLInputElement>([localRef, propRef]);

    if (indeterminate && localRef.current)
      localRef.current.indeterminate = true;
    if (!indeterminate && localRef.current)
      localRef.current.indeterminate = false;

    const { errorText, isValid, handleChange } = useFieldValidation(
      errorMessage,
      localRef,
      onChange,
    );

    return (
      <label
        className={classes(
          "w-full flex items-start gap-2 break-words hyphens-auto",
          disabled ? "cursor-default" : "cursor-pointer",
          !isValid && "relative",
        )}
      >
        <input
          {...props}
          ref={ref}
          type="checkbox"
          id={label}
          disabled={disabled}
          onChange={handleChange}
          className={classes(
            "shrink-0 appearance-none h-4 w-4 m-1 border rounded-sm transition bg-page focus:ring-offset-1 focus:ring-4",

            isValid &&
              "accent-accent-default text-accent-default border-border-soft hover:border-accent-soft focus:border-accent-soft focus:ring-accent-container-default",
            !isValid &&
              "accent-danger-default text-danger-default border-danger-soft hover:border-danger-soft focus:border-danger-soft focus:ring-danger-container-default",

            isValid &&
              "checked:bg-accent-default checked:hover:bg-accent-hover checked:border-accent-default checked:hover:border-accent-hover",
            !isValid &&
              "checked:bg-danger-default checked:hover:bg-danger-hover checked:border-danger-default checked:hover:border-danger-hover",

            indeterminate &&
              isValid &&
              "indeterminate:bg-accent-default indeterminate:border-accent-default indeterminate:hover:bg-accent-hover indeterminate:hover:border-accent-hover",
            indeterminate &&
              !isValid &&
              "indeterminate:bg-danger-default indeterminate:border-danger-default indeterminate:hover:bg-danger-hover indeterminate:hover:border-danger-hover",
            disabled &&
              "disabled:border-border-soft disabled:bg-bg-disabled disabled:hover:border-border-soft disabled:checked:bg-bg-disabled disabled:indeterminate:bg-bg-disabled",
            // same for default and error states
          )}
        />
        {label && (
          <span
            className={classes(
              "text-sm pt-0.5 font-normal text-wrap break-words ",
              !isValid && "pr-6 relative",
              disabled
                ? "cursor-default text-fg-disabled"
                : "cursor-pointer text-fg-default",
            )}
          >
            {label}
            {!isValid && errorText && (
              <div className={classes("right-0 top-0.5 absolute")}>
                <ErrorNotification errorText={errorText} />
              </div>
            )}
          </span>
        )}
        {!label && !isValid && errorText && (
          <div className={classes("left-6 top-0.5 absolute")}>
            <ErrorNotification errorText={errorText} />
          </div>
        )}
      </label>
    );
  },
);

Checkbox.displayName = "Checkbox";

export default Checkbox;
