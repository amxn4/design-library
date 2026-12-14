import * as React from "react";
import { tv, cn } from "tailwind-variants";

type TableContextValue = {
  dense: boolean;
};

const TableContext = React.createContext<TableContextValue>({
  dense: false,
});

const useTableContext = () => React.useContext(TableContext);

type TableHeadContextValue = {
  isHead: boolean;
};

const TableHeadContext = React.createContext<TableHeadContextValue | undefined>(
  undefined,
);

const useTableHeadContext = () => React.useContext(TableHeadContext);

const tableDefaultStyles = tv({
  base: [
    "w-full border-collapse border-spacing-0 text-sm",
    "text-neutral-900 dark:text-neutral-50",
  ],
});

export type TableProps = {
  className?: string;
  dense?: boolean;
} & React.ComponentProps<"table">;

const Table = ({ className, dense = false, children, ...rest }: TableProps) => {
  const tableContextValue = React.useMemo<TableContextValue>(
    () => ({ dense }),
    [dense],
  );

  return (
    <table {...rest} className={cn(tableDefaultStyles(), className)}>
      <TableContext.Provider value={tableContextValue}>
        {children}
      </TableContext.Provider>
    </table>
  );
};

export type TableHeadProps = React.ComponentProps<"thead">;

export const TableHead = ({ children, ...rest }: TableHeadProps) => {
  const tableHeadContextValue = React.useMemo<TableHeadContextValue>(
    () => ({ isHead: true }),
    [],
  );

  return (
    <thead {...rest}>
      <TableHeadContext.Provider value={tableHeadContextValue}>
        {children}
      </TableHeadContext.Provider>
    </thead>
  );
};

export type TableBodyProps = React.ComponentProps<"tbody">;

export const TableBody = (props: TableBodyProps) => {
  return <tbody {...props} />;
};

const tableRowDefaultStyles = tv({
  base: [
    "text-inherit align-middle",
    "[&_th]:border-b",
    "[&:not(:last-child)>td]:border-b",
  ],
  variants: {
    selected: {
      true: ["bg-neutral-200/70 dark:bg-neutral-800"],
      false: "",
    },
  },
});

export type TableRowProps = {
  className?: string;
  selected?: boolean;
} & React.ComponentProps<"tr">;

export const TableRow = ({
  className,
  selected,
  children,
  ...rest
}: TableRowProps) => {
  return (
    <tr
      aria-selected={selected}
      {...rest}
      className={cn(tableRowDefaultStyles({ selected }), className)}
    >
      {children}
    </tr>
  );
};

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

export type TableCellProps = {
  as?: "th" | "td";
  className?: string;
  align?: "left" | "center" | "right" | "justify";
} & React.ComponentProps<"th" | "td">;

export const TableCell = ({
  as,
  align = "left",
  className,
  children,
  ...rest
}: TableCellProps) => {
  const tableContextValue = useTableContext();
  const tableHeadContextValue = useTableHeadContext();

  const Component = (
    tableHeadContextValue?.isHead ? "th" : as === "th" ? "th" : "td"
  ) as React.ElementType;

  return (
    <Component
      {...rest}
      className={cn(
        tableCellDefaultStyles({
          align,
          dense: !!tableContextValue?.dense,
        }),
        className,
      )}
    >
      {children}
    </Component>
  );
};

const tableFooterDefaultStyles = tv({
  base: "bg-neutral-100 dark:bg-neutral-900",
});

export type TableFooterProps = React.ComponentProps<"tfoot">;

export const TableFooter = ({ className, ...rest }: TableFooterProps) => {
  return (
    <tfoot {...rest} className={cn(tableFooterDefaultStyles(), className)} />
  );
};

export default Table;
