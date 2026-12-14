import type { ButtonHTMLAttributes, CSSProperties, ReactNode } from "react";
import { useEffect, useState } from "react";
import { cx } from "@/components/ui/state-utils/cx.utils";
import { Icon } from "@/components/ui/state-utils/icon";
import type { IconName } from "@/components/ui/state-utils/icons";
import "@/components/ui/state-utils/button.component.css";

export type ButtonIconSlotProps =
  | { iconLeft?: IconName; iconRight?: never }
  | { iconLeft?: never; iconRight?: IconName };

export type ButtonSize = "sm" | "md" | "xl";

type ButtonSizeProps = {
  size?: ButtonSize;
};

type ButtonMonoProps = {
  mono?: boolean;
};

type ButtonVariantProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> &
  ButtonIconSlotProps &
  ButtonSizeProps &
  ButtonMonoProps & {
    children: ReactNode;
  };

export type ButtonProps = ButtonVariantProps & {
  fullWidth?: boolean;
  loading?: boolean;
  flipIntervalMs?: number;
};

export interface IconButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children">,
    ButtonSizeProps,
    ButtonMonoProps {
  icon: IconName;
  "aria-label": string;
}

const ICON_SIZES: Record<ButtonSize, number> = {
  sm: 14,
  md: 16,
  xl: 24,
};

const DEFAULT_LOADING_FLIP_INTERVAL_MS = 2000;

function renderContent({
  iconLeft,
  iconRight,
  iconSize,
  iconClassName,
  iconStyle,
  children,
}: {
  iconLeft?: IconName;
  iconRight?: IconName;
  iconSize: number;
  iconClassName?: string;
  iconStyle?: CSSProperties;
  children: ReactNode;
}) {
  const iconClasses = cx("eink-button__icon", [iconClassName ?? "", !!iconClassName]);

  return (
    <>
      {iconLeft ? (
        <Icon
          name={iconLeft}
          size={iconSize}
          className={iconClasses}
          style={iconStyle}
          aria-hidden="true"
        />
      ) : null}
      <span className="eink-button__label">{children}</span>
      {iconRight ? (
        <Icon
          name={iconRight}
          size={iconSize}
          className={iconClasses}
          style={iconStyle}
          aria-hidden="true"
        />
      ) : null}
    </>
  );
}

function useLoadingFlipStyle(loading: boolean, flipIntervalMs: number): CSSProperties | undefined {
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    if (!loading) {
      setFlipped(false);
      return;
    }

    const id = setInterval(() => setFlipped((current) => !current), flipIntervalMs);
    return () => clearInterval(id);
  }, [loading, flipIntervalMs]);

  return loading ? { transform: flipped ? "rotate(180deg)" : "rotate(0deg)" } : undefined;
}

export function Button({
  className,
  children,
  iconLeft,
  iconRight,
  size = "md",
  fullWidth,
  loading = false,
  flipIntervalMs = DEFAULT_LOADING_FLIP_INTERVAL_MS,
  disabled,
  mono,
  ...rest
}: ButtonProps) {
  const iconStyle = useLoadingFlipStyle(loading, flipIntervalMs);

  return (
    <button
      type="button"
      className={cx(
        `eink-button eink-button--filled eink-button--${size}`,
        ["eink-button--full-width", !!fullWidth],
        ["eink-button--loading", loading],
        ["eink-button--mono", !!mono],
        [className ?? "", !!className],
      )}
      disabled={disabled ?? loading}
      {...rest}
    >
      {renderContent({
        iconLeft: loading ? "hourglass-high" : iconLeft,
        iconRight: loading ? undefined : iconRight,
        iconSize: ICON_SIZES[size],
        iconStyle,
        children,
      })}
    </button>
  );
}

function Outlined({
  className,
  children,
  iconLeft,
  iconRight,
  size = "md",
  fullWidth,
  loading = false,
  flipIntervalMs = DEFAULT_LOADING_FLIP_INTERVAL_MS,
  disabled,
  mono,
  ...rest
}: ButtonProps) {
  const iconStyle = useLoadingFlipStyle(loading, flipIntervalMs);

  return (
    <button
      type="button"
      className={cx(
        `eink-button eink-button--outlined eink-button--${size}`,
        ["eink-button--full-width", !!fullWidth],
        ["eink-button--loading", loading],
        ["eink-button--mono", !!mono],
        [className ?? "", !!className],
      )}
      disabled={disabled ?? loading}
      {...rest}
    >
      {renderContent({
        iconLeft: loading ? "hourglass-high" : iconLeft,
        iconRight: loading ? undefined : iconRight,
        iconSize: ICON_SIZES[size],
        iconStyle,
        children,
      })}
    </button>
  );
}

function Naked({
  className,
  children,
  iconLeft,
  iconRight,
  size = "md",
  mono,
  ...rest
}: ButtonVariantProps) {
  return (
    <button
      type="button"
      className={cx(
        `eink-button eink-button--naked eink-button--${size}`,
        ["eink-button--mono", !!mono],
        [className ?? "", !!className],
      )}
      {...rest}
    >
      {renderContent({ iconLeft, iconRight, iconSize: ICON_SIZES[size], children })}
    </button>
  );
}

function IconButton({ className, icon, size = "md", mono, ...rest }: IconButtonProps) {
  return (
    <button
      type="button"
      className={cx(
        `eink-button eink-button--filled eink-button--icon eink-button--${size}`,
        ["eink-button--mono", !!mono],
        [className ?? "", !!className],
      )}
      {...rest}
    >
      <Icon name={icon} size={ICON_SIZES[size]} className="eink-button__icon" aria-hidden="true" />
    </button>
  );
}

function IconOutlined({ className, icon, size = "md", mono, ...rest }: IconButtonProps) {
  return (
    <button
      type="button"
      className={cx(
        `eink-button eink-button--outlined eink-button--icon eink-button--${size}`,
        ["eink-button--mono", !!mono],
        [className ?? "", !!className],
      )}
      {...rest}
    >
      <Icon name={icon} size={ICON_SIZES[size]} className="eink-button__icon" aria-hidden="true" />
    </button>
  );
}

function IconNaked({ className, icon, size = "md", mono, ...rest }: IconButtonProps) {
  return (
    <button
      type="button"
      className={cx(
        `eink-button eink-button--naked eink-button--icon eink-button--${size}`,
        ["eink-button--mono", !!mono],
        [className ?? "", !!className],
      )}
      {...rest}
    >
      <Icon name={icon} size={ICON_SIZES[size]} className="eink-button__icon" aria-hidden="true" />
    </button>
  );
}

Button.Outlined = Outlined;
Button.Naked = Naked;
Button.Icon = IconButton;
Button.IconOutlined = IconOutlined;
Button.IconNaked = IconNaked;
