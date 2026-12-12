import * as React from 'react';
import { cn } from '@/lib/utils';

export const Table = ({ className, ...p }: React.TableHTMLAttributes<HTMLTableElement>) => (
  <div className="w-full overflow-x-auto rounded-lg border border-line-subtle bg-surface-default">
    <table className={cn('w-full border-collapse text-body-sm', className)} {...p} />
  </div>
);
export const THead = (p: React.HTMLAttributes<HTMLTableSectionElement>) => <thead className="bg-bg-subtle" {...p} />;
export const TBody = (p: React.HTMLAttributes<HTMLTableSectionElement>) => <tbody {...p} />;
export const TR = ({ className, selected, ...p }: React.HTMLAttributes<HTMLTableRowElement> & { selected?: boolean }) => (
  <tr className={cn('border-b border-line-subtle last:border-0 hover:bg-surface-hover', selected && 'bg-surface-selected hover:bg-surface-selected', className)} {...p} />
);
export const TH = ({ className, align, ...p }: React.ThHTMLAttributes<HTMLTableCellElement> & { align?: 'left' | 'right' }) => (
  <th className={cn('h-9 px-4 text-left text-label-sm font-medium text-fg-tertiary', align === 'right' && 'text-right', className)} {...p} />
);
export const TD = ({ className, align, mono, ...p }: React.TdHTMLAttributes<HTMLTableCellElement> & { align?: 'left' | 'right'; mono?: boolean }) => (
  <td className={cn('h-12 px-4 text-fg-primary', align === 'right' && 'text-right', mono && 'font-mono text-code tabular', className)} {...p} />
);
