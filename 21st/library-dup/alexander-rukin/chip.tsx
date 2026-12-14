/**
 * Chip - a selectable filter chip.
 *
 *   filter (default) - rectangular, accent border + accentSoft fill when active.
 *                      The filter chip of the kit.
 *   tab              - pill that reads as a tab row: the active one is filled
 *                      solid with the accent, idle ones sit on the card colour.
 *                      This is the shape the gallery app uses for its category
 *                      row, and it is what a swipeable tab strip should look
 *                      like across the apps. `count` appends a dimmed number.
 *
 * Takes a ref so a scrolling chip row can pull the active chip into view
 * (scrollIntoView) after the tab is switched by a swipe, not by a tap.
 * flexShrink/nowrap keep chips at their own width inside such a row.
 */
import { forwardRef } from "react";
import { FS, FW, R } from "@/components/ui/chip-utils/tokens";
import { useTheme } from "@/components/ui/chip-utils/theme";

export type ChipVariant = "filter" | "tab";

export type ChipProps = {
  label: string;
  active?: boolean;
  onClick?: () => void;
  variant?: ChipVariant;
  /** Dimmed counter after the label (tab variant reads best with it). */
  count?: number;
};

export const Chip = forwardRef<HTMLButtonElement, ChipProps>(function Chip(
  { label, active = false, onClick, variant = "filter", count },
  ref,
) {
  const { C } = useTheme();
  const tab = variant === "tab";
  return (
    <button
      ref={ref}
      onClick={onClick}
      // Selection is visible to the eye through colour, but not to a machine: a
      // gesture test needs to read the active tab, not compare border shades.
      aria-pressed={active}
      style={{
        flex: "0 0 auto",
        whiteSpace: "nowrap",
        border: `1.5px solid ${active ? C.accent : C.hairline}`,
        background: active ? (tab ? C.accent : C.accentSoft) : C.card,
        color: active ? (tab ? "#fff" : C.accent) : tab ? C.body : C.ink,
        fontSize: FS.sm,
        fontWeight: FW.semibold,
        padding: tab ? "7px 14px" : "9px 16px",
        borderRadius: tab ? R.pill : R.sm,
        cursor: "pointer",
        transition: "all .2s",
        WebkitTapHighlightColor: "transparent",
      }}
    >
      {label}
      {count !== undefined && (
        <span style={{ opacity: 0.6, fontWeight: FW.medium, marginLeft: 4 }}>
          {count}
        </span>
      )}
    </button>
  );
});

export default Chip;
