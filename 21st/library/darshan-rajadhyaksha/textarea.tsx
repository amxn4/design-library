import * as React from "react";
import { cn } from "tailwind-variants";
import textareaDefaultStyles, {
  type TextareaStyleVariants,
} from "./textarea-utils/style";
import type { ThemeColors } from "./textarea-utils/theme";

export type TextareaProps = {
  className?: string;
  color?: keyof ThemeColors;
  disabled?: boolean;
  fullWidth?: boolean;
  resize?: "x" | "y" | "both" | "none";
  size?: TextareaStyleVariants["size"];
  variant?: TextareaStyleVariants["variant"];
} & Omit<React.ComponentProps<"textarea">, "size">;

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      className,
      color = "default",
      disabled = false,
      fullWidth,
      resize = "y",
      size = "medium",
      variant = "outlined",
      ...rest
    },
    ref,
  ) => {
    const classes = textareaDefaultStyles({
      color,
      disabled,
      fullWidth,
      resize,
      size,
      variant,
    });

    return (
      <textarea
        {...rest}
        ref={ref}
        disabled={disabled}
        className={cn(classes, className)}
      />
    );
  },
);

Textarea.displayName = "Textarea";

export default Textarea;
