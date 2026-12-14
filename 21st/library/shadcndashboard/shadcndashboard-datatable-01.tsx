"use client"

// Shadcn Dashboard (shadcndashboard.dev), MIT License. Source: https://github.com/shadcndashboard/shadcndashboard
// shadcn/ui primitives used by this block (button, badge, table, card) are inlined below (MIT, shadcn).

import * as React from "react"
import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { useState } from "react"
import { createColumnHelper, useTable as useReactTable, stockFeatures, ColumnDef, flexRender } from "@tanstack/react-table"
import { Download } from "lucide-react"

const buttonVariants = cva(
  "cn-button group/button inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "cn-button-variant-default bg-primary text-primary-foreground [a]:hover:bg-primary/80",
        outline:
          "cn-button-variant-outline border-border bg-background hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
        secondary:
          "cn-button-variant-secondary bg-secondary text-secondary-foreground hover:bg-secondary/80 aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
        ghost:
          "cn-button-variant-ghost hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50",
        destructive:
          "cn-button-variant-destructive bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40",
        link: "cn-button-variant-link text-primary underline-offset-4 hover:underline",
      },
      size: {
        default:
          "cn-button-size-default h-8 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        xs: "cn-button-size-xs h-6 gap-1 rounded-[min(var(--radius-md),10px)] px-2 text-xs in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "cn-button-size-sm h-7 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "cn-button-size-lg h-9 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        icon: "cn-button-size-icon size-8",
        "icon-xs":
          "cn-button-size-icon-xs size-6 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='size-'])]:size-3",
        "icon-sm":
          "cn-button-size-icon-sm size-7 rounded-[min(var(--radius-md),12px)] in-data-[slot=button-group]:rounded-lg",
        "icon-lg": "cn-button-size-icon-lg size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
const badgeVariants = cva(
  "cn-badge group/badge inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-4xl border border-transparent px-2 py-0.5 text-xs font-medium whitespace-nowrap transition-all focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none [&>svg]:size-3!",
  {
    variants: {
      variant: {
        default: "cn-badge-variant-default bg-primary text-primary-foreground [a]:hover:bg-primary/80",
        secondary:
          "cn-badge-variant-secondary bg-secondary text-secondary-foreground [a]:hover:bg-secondary/80",
        destructive:
          "cn-badge-variant-destructive bg-destructive/10 text-destructive focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:focus-visible:ring-destructive/40 [a]:hover:bg-destructive/20",
        outline:
          "cn-badge-variant-outline border-border text-foreground [a]:hover:bg-muted [a]:hover:text-muted-foreground",
        ghost:
          "cn-badge-variant-ghost hover:bg-muted hover:text-muted-foreground dark:hover:bg-muted/50",
        link: "cn-badge-variant-link text-primary underline-offset-4 hover:underline",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant = "default",
  render,
  ...props
}: useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn(badgeVariants({ variant }), className),
      },
      props
    ),
    render,
    state: {
      slot: "badge",
      variant,
    },
  })
}

export { Badge, badgeVariants }
function Table({ className, ...props }: React.ComponentProps<"table">) {
  return (
    <div
      data-slot="table-container"
      className="cn-table-container relative w-full overflow-x-auto"
    >
      <table
        data-slot="table"
        className={cn("cn-table w-full caption-bottom text-sm", className)}
        {...props}
      />
    </div>
  )
}

function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return (
    <thead
      data-slot="table-header"
      className={cn("cn-table-header [&_tr]:border-b", className)}
      {...props}
    />
  )
}

function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return (
    <tbody
      data-slot="table-body"
      className={cn("cn-table-body [&_tr:last-child]:border-0", className)}
      {...props}
    />
  )
}

function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn(
        "cn-table-footer border-t bg-muted/50 font-medium [&>tr]:last:border-b-0",
        className
      )}
      {...props}
    />
  )
}

function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        "cn-table-row border-b transition-colors hover:bg-muted/50 has-aria-expanded:bg-muted/50 data-[state=selected]:bg-muted",
        className
      )}
      {...props}
    />
  )
}

function TableHead({ className, ...props }: React.ComponentProps<"th">) {
  return (
    <th
      data-slot="table-head"
      className={cn(
        "cn-table-head h-10 px-2 text-left align-middle font-medium whitespace-nowrap text-foreground [&:has([role=checkbox])]:pr-0",
        className
      )}
      {...props}
    />
  )
}

function TableCell({ className, ...props }: React.ComponentProps<"td">) {
  return (
    <td
      data-slot="table-cell"
      className={cn(
        "cn-table-cell p-2 align-middle whitespace-nowrap [&:has([role=checkbox])]:pr-0",
        className
      )}
      {...props}
    />
  )
}

function TableCaption({
  className,
  ...props
}: React.ComponentProps<"caption">) {
  return (
    <caption
      data-slot="table-caption"
      className={cn("cn-table-caption mt-4 text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

export { Table, TableHeader, TableBody, TableFooter, TableHead, TableRow, TableCell, TableCaption }
function Card({
  className,
  size = "default",
  ...props
}: React.ComponentProps<"div"> & { size?: "default" | "sm" }) {
  return (
    <div
      data-slot="card"
      data-size={size}
      className={cn(
        "cn-card group/card flex flex-col gap-4 overflow-hidden rounded-xl bg-card py-4 text-sm text-card-foreground ring-1 ring-foreground/10 has-data-[slot=card-footer]:pb-0 has-[>img:first-child]:pt-0 data-[size=sm]:gap-3 data-[size=sm]:py-3 data-[size=sm]:has-data-[slot=card-footer]:pb-0 *:[img:first-child]:rounded-t-xl *:[img:last-child]:rounded-b-xl",
        className
      )}
      {...props}
    />
  )
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "cn-card-header group/card-header @container/card-header grid auto-rows-min items-start gap-1 rounded-t-xl px-4 group-data-[size=sm]/card:px-3 has-data-[slot=card-action]:grid-cols-[1fr_auto] has-data-[slot=card-description]:grid-rows-[auto_auto] [.border-b]:pb-4 group-data-[size=sm]/card:[.border-b]:pb-3",
        className
      )}
      {...props}
    />
  )
}

function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-title"
      className={cn(
        "cn-card-title text-base leading-snug font-medium group-data-[size=sm]/card:text-sm",
        className
      )}
      {...props}
    />
  )
}

function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-description"
      className={cn("cn-card-description text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn(
        "cn-card-action col-start-2 row-span-2 row-start-1 self-start justify-self-end",
        className
      )}
      {...props}
    />
  )
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cn("cn-card-content px-4 group-data-[size=sm]/card:px-3", className)}
      {...props}
    />
  )
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn(
        "cn-card-footer flex items-center rounded-b-xl border-t bg-muted/50 p-4 group-data-[size=sm]/card:p-3",
        className
      )}
      {...props}
    />
  )
}

export { Card, CardHeader, CardFooter, CardTitle, CardAction, CardDescription, CardContent }
export interface TableType2 {
    name: string;
    email: string;
    role: string;
    plan: string;
    billing: string;
    status: string;
    avatar: string;
}

const basicTableData: TableType2[] = [
    {
        name: "Olivia Rhye",
        email: "olivia@ui.com",
        role: "Maintainer",
        plan: "Enterprise",
        billing: "Auto debit",
        status: "Active",
        avatar: "https://cdn.21st.dev/assets/mirror/60/60c1a0220983932342c49dee8e59f899254e0bcb5bc5f157fda31d56dee06a6e.webp",
    },
    {
        name: "Barbara Steele",
        email: "steele@ui.com",
        role: "Admin",
        plan: "Enterprise",
        billing: "Auto debit",
        status: "Inactive",
        avatar: "https://cdn.21st.dev/assets/mirror/fd/fd0c53630c53edeecfea07ecf9cde71345fc8158c7243082f94f3a78fe775fcc.webp",
    },
    {
        name: "Leonard Gordon",
        email: "leonard@ui.com",
        role: "Editor",
        plan: "Team",
        billing: "Manual - PayPal",
        status: "Active",
        avatar: "https://cdn.21st.dev/assets/mirror/77/77828afdeb091ce7cc8a03e87a66e641953f54cf3f56523608177391622e050e.webp",
    },
    {
        name: "Evelyn Pope",
        email: "evelyn@ui.com",
        role: "Author",
        plan: "Basic",
        billing: "Manual - cash",
        status: "Pending",
        avatar: "https://cdn.21st.dev/assets/mirror/f2/f229d31f5810c2bd7fd63e9f08969f42aaa95f16e78ad5d302b113375e4ecf96.webp",
    },
    {
        name: "Tommy Garza",
        email: "tommy@ui.com",
        role: "Subscriber",
        plan: "Company",
        billing: "Auto debit",
        status: "Inactive",
        avatar: "https://cdn.21st.dev/assets/mirror/5b/5b715998b6b01a28d5fd3f6d6626eede4c303a171bea1a303b4a7dbd046962fb.webp",
    },
    {
        name: "Isabel Vasquez",
        email: "isabel@ui.com",
        role: "Editor",
        plan: "Team",
        billing: "Auto debit",
        status: "Active",
        avatar: "https://cdn.21st.dev/assets/mirror/7b/7bbb88b1531ece961089bdf0ea3b77f6c8d4c8dc8557e57e7f8ac8a494051eb1.webp",
    }
];

// Colors for status badges
const statusColors: Record<string, string> = {
    Active: "bg-chart-2/10! text-chart-2! hover:bg-chart-2/10!",
    Pending: "bg-orange-400/10! text-orange-400! hover:bg-orange-400/10!",
    Inactive: "bg-destructive/10! text-destructive! hover:bg-destructive/10!",
};

const features = stockFeatures;

const columnHelper = createColumnHelper<typeof features, TableType2>();

const columns: ColumnDef<typeof features, TableType2, any>[] = [
    columnHelper.accessor("name", {
        header: () => <span>User</span>,
        cell: (info) => (
            <div className="flex gap-3 items-center min-w-48">
                <img
                    src={info.row.original.avatar}
                    alt="avatar"
                    height={40}
                    width={40}
                    className="h-10 w-10 rounded-full"
                />
                <div>
                    <h6 className="text-sm font-medium">{info.getValue()}</h6>
                    <p className="text-xs text-muted-foreground">
                        {info.row.original.email}
                    </p>
                </div>
            </div>
        ),
    }),
    columnHelper.accessor("role", {
        header: () => <span>Role</span>,
        cell: (info) => (
            <span className="text-sm">{info.getValue()}</span>
        ),
    }),
    columnHelper.accessor("plan", {
        header: () => <span>Plan</span>,
        cell: (info) => (
            <span className="text-sm">{info.getValue()}</span>
        ),
    }),
    columnHelper.accessor("billing", {
        header: () => <span>Billing</span>,
        cell: (info) => (
            <span className="text-sm">{info.getValue()}</span>
        ),
    }),
    columnHelper.accessor("status", {
        header: () => <span>Status</span>,
        cell: (info) => (
            <Badge className={`${statusColors[info.getValue()]} border-0 capitalize shadow-none`}>
                {info.getValue()}
            </Badge>
        ),
    }),
];

const Datatable = () => {
    const [data] = useState(basicTableData);

    const table = useReactTable({
        features,
        data,
        columns,
    });

    const handleDownload = () => {
        const headers = ["Name", "Email", "Role", "Plan", "Billing", "Status"];

        const csvRows = data.map((item) =>
            [
                `"${item.name}"`,
                `"${item.email}"`,
                `"${item.role}"`,
                `"${item.plan}"`,
                `"${item.billing}"`,
                `"${item.status}"`,
            ].join(",")
        );

        const csvContent = [headers.join(","), ...csvRows].join("\n");

        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", "table-data.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    return (
        <section className="py-8 px-4 max-w-4xl w-full mx-auto">
            {/* Toolbar */}
            <div className="flex items-center justify-end mb-3">
                <Button
                    onClick={handleDownload}
                    className="inline-flex items-center gap-2 cursor-pointer hover:bg-primary/80"
                >
                    <Download size={15} />
                    Export CSV
                </Button>
            </div>

            <Card className="">
                <div className="overflow-x-auto">
                    <Table className="min-w-full">
                        <TableHeader>
                            {table.getHeaderGroups().map((headerGroup) => (
                                <TableRow key={headerGroup.id}>
                                    {headerGroup.headers.map((header) => (
                                        <TableHead
                                            key={header.id}
                                            className="text-base font-medium text-left border-b border-border px-4 py-3 h-auto"
                                        >
                                            {header.isPlaceholder
                                                ? null
                                                : flexRender(
                                                    header.column.columnDef.header,
                                                    header.getContext(),
                                                )}
                                        </TableHead>
                                    ))}
                                </TableRow>
                            ))}
                        </TableHeader>
                        <TableBody className="divide-y divide-border">
                            {table.getRowModel().rows.map((row) => (
                                <TableRow key={row.id}>
                                    {row.getVisibleCells().map((cell) => (
                                        <TableCell
                                            key={cell.id}
                                            className="whitespace-nowrap py-3 px-4"
                                        >
                                            {flexRender(
                                                cell.column.columnDef.cell,
                                                cell.getContext(),
                                            )}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            </Card>
        </section>
    );
};

export default Datatable;
