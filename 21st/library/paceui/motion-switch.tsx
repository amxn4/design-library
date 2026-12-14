import * as React from "react";

import { Switch as SwitchPrimitive } from "@base-ui/react/switch";
import { type Transition, motion } from "motion/react";

import { cn } from "@/lib/utils";

export interface SwitchProps extends SwitchPrimitive.Root.Props {
  size?: "sm" | "default";
  transition?: Transition;
}

function Switch({
  className,
  size = "default",
  transition = { type: "spring", stiffness: 500, damping: 22, mass: 0.8 },
  disabled,
  ...props
}: SwitchProps) {
  const [isPressed, setIsPressed] = React.useState(false);

  const travelDistance = size === "sm" ? 10 : 14;

  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      data-size={size}
      disabled={disabled}
      className={cn(
        "data-checked:bg-primary data-unchecked:bg-input focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 dark:data-unchecked:bg-input/80 peer group/switch relative inline-flex shrink-0 items-center rounded-full border border-transparent shadow-xs transition-all outline-none after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:ring-[3px] aria-invalid:ring-[3px] data-disabled:cursor-not-allowed data-disabled:opacity-50 data-[size=default]:h-[18.4px] data-[size=default]:w-[32px] data-[size=sm]:h-[14px] data-[size=sm]:w-[24px]",
        className,
      )}
      onPointerDown={(e) => {
        if (!disabled) setIsPressed(true);
        props.onPointerDown?.(e);
      }}
      onPointerUp={(e) => {
        setIsPressed(false);
        props.onPointerUp?.(e);
      }}
      onPointerLeave={(e) => {
        setIsPressed(false);
        props.onPointerLeave?.(e);
      }}
      onKeyDown={(e) => {
        if (!disabled && (e.key === " " || e.key === "Enter")) {
          setIsPressed(true);
        }
        props.onKeyDown?.(e);
      }}
      onKeyUp={(e) => {
        setIsPressed(false);
        props.onKeyUp?.(e);
      }}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className="bg-background dark:data-unchecked:bg-foreground dark:data-checked:bg-primary-foreground pointer-events-none block rounded-full ring-0 group-data-[size=default]/switch:size-4 group-data-[size=sm]/switch:size-3"
        render={(thumbProps, state) => (
          <motion.span
            {...thumbProps}
            initial={false}
            animate={{
              x: state.checked ? travelDistance : 0,
              scaleX: isPressed ? 1.15 : 1,
              scaleY: isPressed ? 0.92 : 1,
              originX: state.checked ? 0.8 : 0.2,
              originY: 0.5,
            }}
            transition={transition}
            className="bg-background dark:data-unchecked:bg-foreground dark:data-checked:bg-primary-foreground pointer-events-none block rounded-full ring-0 group-data-[size=default]/switch:size-4 group-data-[size=sm]/switch:size-3"
          />
        )}
      />
    </SwitchPrimitive.Root>
  );
}

export { Switch };

export default Switch;
