"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

type BubbleVariant = "default" | "muted";
type BubbleAlign = "start" | "end";

const BubbleContext = React.createContext<{
  variant: BubbleVariant;
  align: BubbleAlign;
}>({
  variant: "default",
  align: "start",
});

export function BubbleGroup({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("flex flex-col gap-1", className)} {...props}>
      {children}
    </div>
  );
}

export interface BubbleProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: BubbleVariant;
  align?: BubbleAlign;
}

export function Bubble({
  className,
  variant = "default",
  align = "start",
  children,
  ...props
}: BubbleProps) {
  return (
    <BubbleContext.Provider value={{ variant, align }}>
      <div
        className={cn(
          "flex w-full",
          align === "end" ? "justify-end" : "justify-start",
          className,
        )}
        {...props}
      >
        {children}
      </div>
    </BubbleContext.Provider>
  );
}

export function BubbleContent({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  const { variant, align } = React.useContext(BubbleContext);

  return (
    <div
      className={cn(
        "max-w-[80%] rounded-2xl px-4 py-2 text-sm",
        variant === "muted"
          ? "bg-muted text-foreground"
          : "bg-primary text-primary-foreground",
        align === "end" ? "ml-auto" : "mr-auto",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export default function BubbleDemo() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-6">
      <BubbleGroup>
        <Bubble variant="muted">
          <BubbleContent>Did you see the release notes?</BubbleContent>
        </Bubble>
        <Bubble variant="muted">
          <BubbleContent>
            The new table blocks look great and the dark mode contrast is much
            better now.
          </BubbleContent>
        </Bubble>
        <Bubble variant="muted">
          <BubbleContent>We should upgrade this week.</BubbleContent>
        </Bubble>
      </BubbleGroup>
      <BubbleGroup>
        <Bubble align="end">
          <BubbleContent>Agreed, I already tried the beta.</BubbleContent>
        </Bubble>
        <Bubble align="end">
          <BubbleContent>
            I will open a migration branch tomorrow morning.
          </BubbleContent>
        </Bubble>
      </BubbleGroup>
    </div>
  );
}
