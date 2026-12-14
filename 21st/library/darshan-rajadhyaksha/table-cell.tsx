"use client";

import * as React from "react";
import { tv, cn, type VariantProps } from "tailwind-variants";

// Ported from src/components/TableContext/TableContext.ts (solid-js -> React context)
type TableContextValue = {
  dense: boolean;
};
const TableContext = React.createContext<TableContextValue | undefined>(
  undefined,
);
const useTableContext = () => React.useContext(TableContext);

// Ported from src/components/TableHeadContext/TableHeadContext.ts
type TableHeadContextValue = {
  isHead: boolean;
};
const TableHeadContext = React.createContext<TableHeadContextValue | undefined>(
  undefined,
);
const useTableHeadContext = () => React.useContext(TableHeadContext);

// Ported from src/components/TableCell/style.ts (default/no-ThemeProvider branch)
const tableCellDefaultStyles = tv({
  base: [
    "text-inherit text-left align-[inherit]",
    "border-neutral-300 dark:border-neutral-700",
  ],
  variants: {
    dense: {
      true: "py-1.5 px-2",
      false: "py-3 px-3.5",
    },
    align: {
      left: "text-left",
      center: "text-center",
      right: "text-right",
      justify: "text-justify",
    },
  },
});

type TableCellVariants = VariantProps<typeof tableCellDefaultStyles>;

export type TableCellProps = {
  as?: "th" | "td";
  align?: TableCellVariants["align"];
} & Omit<React.ComponentPropsWithoutRef<"td">, "align"> & {
    scope?: string;
  };

const TableCell = React.forwardRef<HTMLTableCellElement, TableCellProps>(
  (props, ref) => {
    const { align = "left", as, className, children, ...rest } = props;

    const tableContextValue = useTableContext();
    const tableHeadContextValue = useTableHeadContext();

    const Tag = (
      tableHeadContextValue?.isHead ? "th" : as === "th" ? "th" : "td"
    ) as "th" | "td";

    const classes = tableCellDefaultStyles({
      align,
      dense: !!tableContextValue?.dense,
    });

    const Component = Tag as any;

    return (
      <Component ref={ref} {...rest} className={cn(classes, className)}>
        {children}
      </Component>
    );
  },
);

TableCell.displayName = "TableCell";

export default TableCell;
