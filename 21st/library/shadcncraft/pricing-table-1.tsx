import type { ReactNode } from "react";

import { cn } from "@/lib/utils";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export interface PricingComparisonRow {
  label: string;
  current: ReactNode;
  target: ReactNode;
}

export function PricingTable1({
  currentPlan,
  targetPlan,
  rows,
  featuresLabel = "Features",
  className,
}: {
  currentPlan: string;
  targetPlan: string;
  rows: PricingComparisonRow[];
  /** Heading of the first column. */
  featuresLabel?: string;
  className?: string;
}) {
  return (
    <div className={cn("min-w-0 shrink-0", className)}>
      <Table className="w-full table-fixed border-separate border-spacing-0 text-sm">
        <caption className="sr-only">
          Compare {currentPlan} with {targetPlan}
        </caption>
        <colgroup>
          <col className="w-[42.857%] lg:w-auto" />
          <col className="w-[28.571%] lg:w-33" />
          <col className="w-[28.571%] lg:w-33" />
        </colgroup>
        <TableHeader>
          <TableRow className="border-0 hover:bg-transparent">
            <TableHead
              scope="col"
              className="h-auto border-b py-4 ps-0 pe-1 font-normal wrap-anywhere whitespace-normal text-muted-foreground"
            >
              {featuresLabel}
            </TableHead>
            <TableHead
              scope="col"
              className="h-auto border-b px-2 py-4 font-normal wrap-anywhere whitespace-normal text-muted-foreground lg:px-3"
            >
              {currentPlan}
            </TableHead>
            <TableHead
              scope="col"
              className="h-auto rounded-t-lg border-b bg-muted px-4 py-4 font-medium wrap-anywhere whitespace-normal lg:px-6"
            >
              {targetPlan}
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row, index) => (
            <TableRow key={row.label} className="border-0 hover:bg-transparent">
              <TableHead
                scope="row"
                className={cn(
                  "h-auto ps-0 pe-1 pt-3 pb-0 align-top font-normal wrap-anywhere whitespace-normal",
                  index === rows.length - 1 && "pb-4"
                )}
              >
                {row.label}
              </TableHead>
              <TableCell
                className={cn(
                  "px-2 pt-3 pb-0 align-top wrap-anywhere whitespace-normal text-muted-foreground lg:px-3",
                  index === rows.length - 1 && "pb-4"
                )}
              >
                {row.current}
              </TableCell>
              <TableCell
                className={cn(
                  "bg-muted px-4 pt-3 pb-0 align-top wrap-anywhere whitespace-normal lg:px-6",
                  index === rows.length - 1 && "rounded-b-lg pb-4"
                )}
              >
                {row.target}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
