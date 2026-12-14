import { UserCircle } from "lucide-react";
import { useCallback, useState } from "react";
import cn from "@/components/ui/avatar-utils/cn";
import { formatMessage } from "@/components/ui/avatar-utils/format";
import { useMessages } from "@/components/ui/avatar-utils/ui-context";

export type AvatarSize = "sm" | "md" | "lg" | "xl";

export type AvatarColor =
  "primary" | "secondary" | "success" | "danger" | "warning" | "info";

export type AvatarShape = "circle" | "square";

export interface AvatarProps extends Omit<
  React.ComponentProps<"div">,
  "color"
> {
  alt?: string;
  color?: AvatarColor | "auto";
  name?: string;
  shape?: AvatarShape;
  size?: AvatarSize | number;
  src?: string;
  status?: "online" | "offline" | "busy" | "away";
}

const sizeClasses: Record<AvatarSize, string> = {
  sm: "h-6 w-6 text-[10px]",
  md: "h-8 w-8 text-xs",
  lg: "h-12 w-12 text-base",
  xl: "h-16 w-16 text-xl",
};

const squareClasses: Record<AvatarSize, string> = {
  sm: "rounded",
  md: "rounded-md",
  lg: "rounded-lg",
  xl: "rounded-xl",
};

const colorClasses: Record<AvatarColor, string> = {
  danger:
    "bg-danger-100 text-danger-800 dark:bg-danger-900 dark:text-danger-100",
  info: "bg-info-100 text-info-800 dark:bg-info-900 dark:text-info-100",
  primary:
    "bg-primary-100 text-primary-700 dark:bg-primary-900 dark:text-primary-200",
  secondary:
    "bg-secondary-200 text-secondary-800 dark:bg-secondary-700 dark:text-secondary-100",
  success:
    "bg-success-100 text-success-800 dark:bg-success-900 dark:text-success-100",
  warning:
    "bg-warning-100 text-warning-800 dark:bg-warning-900 dark:text-warning-100",
};

const AUTO_COLORS: AvatarColor[] = [
  "primary",
  "success",
  "warning",
  "info",
  "danger",
  "secondary",
];

function getAvatarColor(name: string): AvatarColor {
  let hash = 0;
  for (const character of name.normalize("NFC")) {
    hash = (hash * 31 + (character.codePointAt(0) ?? 0)) >>> 0;
  }
  return AUTO_COLORS[hash % AUTO_COLORS.length];
}

const iconSizes: Record<AvatarSize, number> = {
  sm: 24,
  md: 32,
  lg: 48,
  xl: 64,
};

const statusSizeClasses: Record<AvatarSize, string> = {
  sm: "size-2",
  md: "size-2.5",
  lg: "size-3",
  xl: "size-4",
};

const statusClasses: Record<NonNullable<AvatarProps["status"]>, string> = {
  away: "overflow-hidden bg-warning-700 after:absolute after:inset-s-[-15%] after:top-[-15%] after:size-[70%] after:rounded-full after:bg-surface dark:bg-warning-500 dark:after:bg-surface-dark",
  busy: "bg-danger-500 after:absolute after:inset-x-1/4 after:top-1/2 after:h-[20%] after:min-h-0.5 after:-translate-y-1/2 after:rounded-full after:bg-white",
  offline:
    "border-2 border-neutral-500 bg-surface dark:border-neutral-500 dark:bg-surface-dark",
  online: "bg-success-600 dark:bg-success-500",
};

const graphemeSegmenter = /* @__PURE__ */ (() =>
  typeof Intl.Segmenter === "function"
    ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
    : null)();

const graphemesOf = (text: string) =>
  graphemeSegmenter
    ? Array.from(graphemeSegmenter.segment(text), ({ segment }) => segment)
    : Array.from(text);

function getInitials(name: string) {
  const initials = name
    .normalize("NFC")
    .split(/\s+/)
    .map((word) =>
      graphemesOf(word).find((grapheme) => /^[\p{L}\p{N}]/u.test(grapheme)),
    )
    .filter((initial) => initial !== undefined);

  return (initials.length > 1 ? [initials[0], initials.at(-1)] : initials)
    .map((initial) => initial?.toUpperCase())
    .join("");
}

const nearestSize = (pixels: number): AvatarSize =>
  pixels <= 28 ? "sm" : pixels <= 40 ? "md" : pixels <= 56 ? "lg" : "xl";

export default function Avatar({
  alt,
  className,
  color = "primary",
  name,
  shape = "circle",
  size: sizeProp = "sm",
  src,
  status,
  style,
  ...props
}: AvatarProps) {
  const pixels = typeof sizeProp === "number" ? sizeProp : null;
  const size = pixels === null ? (sizeProp as AvatarSize) : nearestSize(pixels);
  const messages = useMessages().ui;
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showImage = src && failedSrc !== src;
  const imageRef = useCallback(
    (image: HTMLImageElement | null) => {
      if (image?.complete && image.naturalWidth === 0 && src) {
        image.decode?.().catch(() => setFailedSrc(src));
      }
    },
    [src],
  );
  const initials = name ? getInitials(name) : "";
  const label = alt ?? name;
  const statusText = status && messages.avatar.status[status];
  const isNamedImage = !!label && (!showImage || !!statusText);
  const imageLabel = !isNamedImage
    ? undefined
    : statusText
      ? formatMessage(messages.avatar.statusLabel, {
          name: label,
          status: statusText,
        })
      : label;
  const isSquare = shape === "square";
  const initialsColor = color === "auto" ? getAvatarColor(name ?? "") : color;

  return (
    <div
      aria-label={imageLabel}
      role={isNamedImage ? "img" : undefined}
      {...props}
      className={cn(
        "inline-flex shrink-0 items-center justify-center",
        isSquare ? squareClasses[size] : "rounded-full",
        status ? "relative" : "overflow-hidden",
        (showImage || initials) && pixels === null && sizeClasses[size],
        initials &&
          !showImage && ["font-semibold", colorClasses[initialsColor]],
        className,
      )}
      style={
        pixels === null
          ? style
          : {
              fontSize: Math.round(pixels * 0.4),
              height: pixels,
              width: pixels,
              ...style,
            }
      }
      title={props.title ?? imageLabel ?? name}
    >
      {showImage ? (
        <img
          alt={isNamedImage ? "" : (alt ?? name ?? "")}
          className={cn(
            "h-full w-full object-cover",
            status && "rounded-[inherit]",
          )}
          onError={() => setFailedSrc(src)}
          ref={imageRef}
          src={src}
        />
      ) : initials ? (
        <span aria-hidden={!!name}>{initials}</span>
      ) : (
        <UserCircle aria-hidden="true" size={pixels ?? iconSizes[size]} />
      )}
      {status && (
        <span
          aria-label={isNamedImage ? undefined : statusText}
          className={cn(
            "absolute rounded-full ring-2 ring-surface forced-color-adjust-none dark:ring-surface-dark",
            isSquare ? "-inset-e-0.5 -bottom-0.5" : "inset-e-0 bottom-0",
            statusSizeClasses[size],
            statusClasses[status],
          )}
          role={isNamedImage ? undefined : "img"}
          title={statusText}
        />
      )}
    </div>
  );
}
