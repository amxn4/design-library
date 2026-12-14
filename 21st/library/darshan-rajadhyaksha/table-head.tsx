import * as React from "react";
import { TableHeadContext } from "./table-head-utils/table-head-context";

export type TableHeadProps = React.ComponentPropsWithoutRef<"thead">;

const TableHead = ({ children, ...rest }: TableHeadProps) => {
  const tableHeadContextValue = {
    isHead: true,
  };

  return (
    <thead {...rest}>
      <TableHeadContext.Provider value={tableHeadContextValue}>
        {children}
      </TableHeadContext.Provider>
    </thead>
  );
};

export default TableHead;
