// Table — adapted from laikit UI (@lailai0916/ui)
// Source: https://github.com/lailai0916/ui/blob/main/src/components/Table/index.tsx
// License: MIT — Copyright (c) 2025 lailai0916 (see LICENSE in this package)
import type { TableHTMLAttributes } from "react";
import clsx from "clsx";
import styles from "./table-utils/styles.module.css";

export type TableProps = TableHTMLAttributes<HTMLTableElement> & {
  wrapperClassName?: string;
};

export default function Table({
  children,
  className,
  wrapperClassName,
  ...props
}: TableProps) {
  return (
    <div
      data-lk="table-scroll"
      className={clsx(styles.scroll, wrapperClassName)}
    >
      <table
        {...props}
        data-lk="table"
        className={clsx(styles.table, className)}
      >
        {children}
      </table>
    </div>
  );
}
