"use client";

import * as React from "react";
import MuiAccordion, { type AccordionProps as MuiAccordionProps } from "@mui/material/Accordion";
import MuiAccordionSummary, { type AccordionSummaryProps } from "@mui/material/AccordionSummary";
import MuiAccordionDetails from "@mui/material/AccordionDetails";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";

// ─── Types ─────────────────────────────────────────────────────────────────────

export interface AccordionItem {
  id: string;
  summary: React.ReactNode;
  details: React.ReactNode;
  disabled?: boolean;
  /** Custom expand icon — pass `null` to hide entirely */
  expandIcon?: React.ReactElement | null;
  defaultExpanded?: boolean;
  /** Extra props forwarded to MuiAccordionSummary (e.g. sx to reorder icon) */
  summaryProps?: Omit<AccordionSummaryProps, "expandIcon" | "children">;
}

export interface AccordionProps {
  items: AccordionItem[];
  /** When true only one panel can be open at a time */
  exclusive?: boolean;
  /** Controlled expanded value (item id or null) */
  expanded?: string | null;
  /** Controlled multi-expanded values (for non-exclusive) */
  expandedMulti?: string[];
  onChange?: (id: string, isExpanded: boolean) => void;
  /** Remove top border from first item and merge items flush */
  flush?: boolean;
  disableGutters?: boolean;
  square?: boolean;
  /** Applied to each MuiAccordion */
  accordionProps?: Omit<MuiAccordionProps, "expanded" | "onChange" | "children">;
}

// ─── Component ─────────────────────────────────────────────────────────────────

export function Accordion({
  items,
  exclusive = false,
  expanded: expandedProp,
  expandedMulti: expandedMultiProp,
  onChange,
  flush = false,
  disableGutters = false,
  square = false,
  accordionProps,
}: AccordionProps) {
  // ── Uncontrolled state ──
  const [singleOpen, setSingleOpen] = React.useState<string | null>(
    items.find((i) => i.defaultExpanded && !i.disabled)?.id ?? null
  );
  const [multiOpen, setMultiOpen] = React.useState<string[]>(
    items.filter((i) => i.defaultExpanded && !i.disabled).map((i) => i.id)
  );

  const controlledSingle = expandedProp !== undefined;
  const controlledMulti = expandedMultiProp !== undefined;

  const isExpanded = (id: string): boolean => {
    if (exclusive) {
      return controlledSingle ? expandedProp === id : singleOpen === id;
    }
    return controlledMulti
      ? (expandedMultiProp ?? []).includes(id)
      : multiOpen.includes(id);
  };

  const handleChange = (id: string) => (_: React.SyntheticEvent, open: boolean) => {
    if (exclusive) {
      if (!controlledSingle) setSingleOpen(open ? id : null);
    } else {
      if (!controlledMulti) {
        setMultiOpen((prev) =>
          open ? [...prev, id] : prev.filter((x) => x !== id)
        );
      }
    }
    onChange?.(id, open);
  };

  return (
    <>
      {items.map((item, idx) => (
        <MuiAccordion
          key={item.id}
          expanded={isExpanded(item.id)}
          onChange={handleChange(item.id)}
          disabled={item.disabled}
          disableGutters={disableGutters}
          square={square}
          {...accordionProps}
          sx={{
            ...(flush && {
              "&:before": { display: idx === 0 ? "none" : undefined },
              boxShadow: "none",
              border: "1px solid",
              borderColor: "divider",
              borderTop: idx === 0 ? "1px solid" : "none",
              borderTopColor: "divider",
            }),
            ...accordionProps?.sx,
          }}
        >
          <MuiAccordionSummary
            expandIcon={item.expandIcon === null ? undefined : (item.expandIcon ?? <ExpandMoreIcon />)}
            {...item.summaryProps}
          >
            {item.summary}
          </MuiAccordionSummary>
          <MuiAccordionDetails>{item.details}</MuiAccordionDetails>
        </MuiAccordion>
      ))}
    </>
  );
}

Accordion.displayName = "Accordion";
