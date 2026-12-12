"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { Separator } from "@/components/ui/separator";

export type SectionFooter1Props = {
  /** Segment labels; the selected one is outlined. */
  tabs?: string[];
  selectedTab?: number;
  onTabChange?: (index: number) => void;
  tabsDisabled?: boolean;
  primaryLabel?: string;
  /** "" hides the outline button. */
  secondaryLabel?: string;
  /** "" hides the ghost button. */
  tertiaryLabel?: string;
  onPrimaryAction?: () => void;
  onSecondaryAction?: () => void;
  onTertiaryAction?: () => void;
  primaryDisabled?: boolean;
  secondaryDisabled?: boolean;
  tertiaryDisabled?: boolean;
};

export function SectionFooter1({
  tabs = ["All", "Open", "Overdue", "Paid"],
  selectedTab,
  onTabChange,
  tabsDisabled,
  primaryLabel = "Save changes",
  secondaryLabel = "Discard",
  tertiaryLabel = "Export",
  onPrimaryAction,
  onSecondaryAction,
  onTertiaryAction,
  primaryDisabled,
  secondaryDisabled,
  tertiaryDisabled,
}: SectionFooter1Props) {
  const [ownTab, setOwnTab] = React.useState(0);
  const activeTab = selectedTab ?? ownTab;

  return (
    <footer className="flex flex-col gap-5 p-6 lg:p-10">
      <Separator />

      <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        <div className="max-w-full min-w-0 [scrollbar-width:none] overflow-x-auto max-md:w-full">
          <ButtonGroup className="min-w-full md:w-fit md:min-w-0">
            {tabs.map((tab, index) => (
              <Button
                key={index}
                variant={index === activeTab ? "outline" : "secondary"}
                className={
                  index === activeTab
                    ? "flex-1 shrink-0 max-md:px-2.5"
                    : "flex-1 shrink-0 border max-md:px-2.5"
                }
                aria-pressed={index === activeTab}
                onClick={() => {
                  if (selectedTab === undefined) setOwnTab(index);
                  onTabChange?.(index);
                }}
                disabled={tabsDisabled}
              >
                {tab}
              </Button>
            ))}
          </ButtonGroup>
        </div>

        <div className="flex shrink-0 flex-col gap-2.5 md:flex-row-reverse max-md:w-full">
          <Button variant="default" onClick={onPrimaryAction} disabled={primaryDisabled}>
            {primaryLabel}
          </Button>
          {secondaryLabel && (
            <Button
              variant="outline"
              onClick={onSecondaryAction}
              disabled={secondaryDisabled}
            >
              {secondaryLabel}
            </Button>
          )}
          {tertiaryLabel && (
            <Button
              variant="ghost"
              onClick={onTertiaryAction}
              disabled={tertiaryDisabled}
            >
              {tertiaryLabel}
            </Button>
          )}
        </div>
      </div>
    </footer>
  );
}
