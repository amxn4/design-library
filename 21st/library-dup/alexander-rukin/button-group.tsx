/**
 * ButtonGroup - buttons joined edge-to-edge into one segmented control.
 *
 * Two modes:
 *  - Wrapper: pass Button children; the group flattens their touching corners
 *    (only the outer edges stay rounded) and collapses the doubled borders with
 *    a -1px overlap. Good for a toolbar of related actions.
 *  - Segmented: pass `items` + `value` + `onChange` for a single-choice control
 *    (radio-like); the active segment takes the accent, the rest are neutral.
 *    role="radiogroup" / aria-checked so AT reads the selection.
 *
 * Colours from the theme, radii from tokens; both themes.
 */
import { Children, cloneElement, isValidElement } from "react";
import type { CSSProperties, ReactElement, ReactNode } from "react";
import { FS, FW, R, SP } from "@/components/ui/button-group-utils/tokens";
import { useTheme } from "@/components/ui/button-group-utils/theme";

export type SegmentItem = {
  value: string;
  label: ReactNode;
  disabled?: boolean;
};

export type ButtonGroupProps = {
  /** Wrapper mode: Button children to fuse. */
  children?: ReactNode;
  /** Segmented mode: single-choice options. */
  items?: SegmentItem[];
  value?: string;
  onChange?: (value: string) => void;
  style?: CSSProperties;
};

function edgeRadius(i: number, n: number): CSSProperties {
  const left = i === 0 ? R.md : 0;
  const right = i === n - 1 ? R.md : 0;
  return {
    borderTopLeftRadius: left,
    borderBottomLeftRadius: left,
    borderTopRightRadius: right,
    borderBottomRightRadius: right,
  };
}

export function ButtonGroup({
  children,
  items,
  value,
  onChange,
  style,
}: ButtonGroupProps) {
  const { C } = useTheme();

  const wrap: CSSProperties = {
    display: "inline-flex",
    ...style,
  };

  // Segmented single-choice control.
  if (items && items.length > 0) {
    return (
      <div role="radiogroup" style={wrap}>
        {items.map((it, i) => {
          const on = it.value === value;
          return (
            <button
              key={it.value}
              type="button"
              role="radio"
              aria-checked={on}
              disabled={it.disabled}
              onClick={() => !it.disabled && onChange?.(it.value)}
              style={{
                ...edgeRadius(i, items.length),
                marginLeft: i === 0 ? 0 : -1,
                padding: `10px ${SP[4]}px`,
                fontSize: FS.sm,
                fontWeight: FW.semibold,
                fontFamily: "inherit",
                border: `1.5px solid ${on ? C.accent : C.hairline}`,
                background: on ? C.accent : C.card,
                color: on ? C.accentForeground : it.disabled ? C.muted : C.body,
                cursor: it.disabled ? "not-allowed" : "pointer",
                opacity: it.disabled ? 0.55 : 1,
                position: "relative",
                zIndex: on ? 1 : 0,
                transition: "background .15s, color .15s, border-color .15s",
                whiteSpace: "nowrap",
              }}
            >
              {it.label}
            </button>
          );
        })}
      </div>
    );
  }

  // Wrapper mode: fuse arbitrary Button children.
  const arr = Children.toArray(children).filter(
    isValidElement,
  ) as ReactElement<{ style?: CSSProperties }>[];
  return (
    <div style={wrap}>
      {arr.map((child, i) =>
        cloneElement(child, {
          key: child.key ?? i,
          style: {
            ...edgeRadius(i, arr.length),
            marginLeft: i === 0 ? 0 : -1,
            ...(child.props.style ?? {}),
          },
        }),
      )}
    </div>
  );
}

export default ButtonGroup;
