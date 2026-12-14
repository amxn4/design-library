import { CSSProperties, ElementType, ReactNode } from "react";

// Ported from MillaiStudio/millai-ui (Vue) src/lib/components/display/MCard.vue
// Original license: MIT, Copyright (c) 2026 Millai
// https://github.com/MillaiStudio/millai-ui/blob/main/LICENSE

export type SpacingToken =
  "none" | "xSmall" | "small" | "medium" | "large" | "xLarge";
export type Space = SpacingToken | number | string;

// Ported from src/lib/util/string.ts
const camelToKebab = (value: string): string => {
  return value.replace(/[A-Z]/g, (letter) => {
    return `-${letter.toLowerCase()}`;
  });
};

const themeSpacingTokens: string[] = [
  "xSmall",
  "small",
  "medium",
  "large",
  "xLarge",
];

// Ported from src/lib/util/spacing.ts
const resolveSpace = (value: Space | undefined): string | undefined => {
  if (value === undefined) {
    return undefined;
  }

  if (typeof value === "number") {
    return `${value}px`;
  }

  if (value === "none") {
    return "0";
  }

  return themeSpacingTokens.includes(value)
    ? `var(--spacing-${camelToKebab(value)})`
    : value;
};

export interface MCardProps {
  as?: "div" | "section" | "article" | "aside";
  padding?: Space;
  elevated?: boolean;
  children?: ReactNode;
}

export default function MCard({
  as: Component = "div",
  padding = "medium",
  elevated = false,
  children,
}: MCardProps) {
  const paddingStyle = resolveSpace(padding);
  const Tag = Component as ElementType;

  return (
    <Tag
      className={elevated ? "m-card m-card--elevated" : "m-card"}
      style={{ padding: paddingStyle } as CSSProperties}
    >
      {children}
    </Tag>
  );
}
