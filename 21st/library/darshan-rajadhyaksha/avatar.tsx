"use client";

import * as React from "react";
import { tv, cn, type VariantProps } from "tailwind-variants";

// Resolved from the original RockSolid theme defaults
// (styles/theme/colors.ts, rounded.ts, typography.ts) and inlined here,
// since this port ships a single standalone component without the
// library-wide ThemeProvider/theme system.
const avatarStyles = tv({
  slots: {
    base: [
      "size-8 grid place-items-center shrink-0 select-none",
      "text-sm font-normal leading-normal tracking-normal",
    ],
    img: "w-full h-full rounded-[inherit]",
  },
  variants: {
    color: {
      default: {
        base: [
          "bg-neutral-900 dark:bg-neutral-100",
          "text-neutral-50 dark:text-neutral-950",
        ],
      },
      success: {
        base: [
          "bg-emerald-600 dark:bg-emerald-500",
          "text-white dark:text-neutral-950",
        ],
      },
      warning: {
        base: [
          "bg-amber-500 dark:bg-amber-400",
          "text-amber-950 dark:text-amber-950",
        ],
      },
      info: {
        base: [
          "bg-blue-600 dark:bg-blue-500",
          "text-white dark:text-neutral-950",
        ],
      },
      error: {
        base: [
          "bg-red-600 dark:bg-red-500",
          "text-white dark:text-neutral-950",
        ],
      },
    },
    rounded: {
      none: { base: "rounded-none" },
      small: { base: "rounded-sm" },
      medium: { base: "rounded-md" },
      large: { base: "rounded-lg" },
      full: { base: "rounded-full" },
    },
    size: {
      small: { base: "size-6 text-sm" },
      medium: { base: "size-8 text-sm" },
      large: { base: "size-10 text-md" },
    },
  },
  defaultVariants: {
    color: "default",
    rounded: "full",
    size: "medium",
  },
});

type AvatarVariants = VariantProps<typeof avatarStyles>;

const getAvatarLetters = (name: string): string =>
  name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

export type AvatarProps = {
  alt?: string;
  as?: React.ElementType;
  className?: string;
  color?: AvatarVariants["color"];
  rounded?: AvatarVariants["rounded"];
  size?: AvatarVariants["size"];
  slotProps?: {
    img?: React.ImgHTMLAttributes<HTMLImageElement>;
  };
  src?: string;
  children?: React.ReactNode;
} & Omit<React.HTMLAttributes<HTMLElement>, "color">;

const Avatar = ({
  alt,
  as,
  className,
  color = "default",
  rounded = "full",
  size = "medium",
  slotProps,
  src,
  children,
  ...rest
}: AvatarProps) => {
  const [isShowImage, setIsShowImage] = React.useState(
    Boolean(src && typeof src === "string"),
  );

  const avatarLetters = React.useMemo(
    () =>
      getAvatarLetters(
        alt || (typeof children === "string" ? children : "") || "",
      ),
    [alt, children],
  );

  const handleImageError = (
    event: React.SyntheticEvent<HTMLImageElement, Event>,
  ) => {
    setIsShowImage(false);
    slotProps?.img?.onError?.(event);
  };

  const classes = avatarStyles({ color, rounded, size });

  const Component = (as ?? "div") as React.ElementType;

  return (
    <Component {...rest} className={cn(classes.base(), className)}>
      {isShowImage ? (
        <img
          {...slotProps?.img}
          src={src}
          alt={avatarLetters}
          onError={handleImageError}
          className={cn(classes.img(), slotProps?.img?.className)}
        />
      ) : (
        avatarLetters
      )}
    </Component>
  );
};

export default Avatar;
