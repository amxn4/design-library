import * as React from "react";

import { Collapsible as CollapsiblePrimitive } from "@base-ui/react/collapsible";
import { AnimatePresence, type Transition, motion } from "motion/react";

import { cn } from "@/lib/utils";

export interface CollapsibleProps extends CollapsiblePrimitive.Root.Props {}

function Collapsible({ className, children, ...props }: CollapsibleProps) {
  return (
    <CollapsiblePrimitive.Root
      data-slot="collapsible"
      className={cn("w-full", className)}
      {...props}
    >
      {children}
    </CollapsiblePrimitive.Root>
  );
}

function CollapsibleTrigger({ ...props }: CollapsiblePrimitive.Trigger.Props) {
  return (
    <CollapsiblePrimitive.Trigger data-slot="collapsible-trigger" {...props} />
  );
}

export interface CollapsibleContentProps
  extends CollapsiblePrimitive.Panel.Props {
  transition?: Transition;
}

function CollapsibleContent({
  transition = { type: "spring", stiffness: 200, damping: 24 },
  className,
  children,
  ...props
}: CollapsibleContentProps) {
  return (
    <CollapsiblePrimitive.Panel
      data-slot="collapsible-content"
      keepMounted
      {...props}
      render={(panelProps, state) => (
        <AnimatePresence initial={false}>
          {state.open && (
            <motion.div
              {...panelProps}
              key="collapsible-panel"
              initial={{ height: 0, opacity: 0, "--mask-stop": "0%", y: -6 }}
              animate={{
                height: "auto",
                opacity: 1,
                "--mask-stop": "100%",
                y: 0,
              }}
              exit={{ height: 0, opacity: 0, "--mask-stop": "0%", y: -6 }}
              transition={transition}
              style={{
                maskImage:
                  "linear-gradient(black var(--mask-stop), transparent var(--mask-stop))",
                WebkitMaskImage:
                  "linear-gradient(black var(--mask-stop), transparent var(--mask-stop))",
                overflow: "hidden",
              }}
            >
              <div className={cn(className)}>{children}</div>
            </motion.div>
          )}
        </AnimatePresence>
      )}
    />
  );
}

export { Collapsible, CollapsibleTrigger, CollapsibleContent };

export default Collapsible;
