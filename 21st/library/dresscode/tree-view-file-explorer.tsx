"use client"

// A code editor's sidebar. Folders open with a click or the arrow keys, files get an icon by extension
// and a git status letter at the end of the row, and opening a file (a click or Enter) shows it next to
// the tree as the current file. size="sm" keeps the rows dense, the way editors draw them. On phones the
// file stacks under the tree.
import * as React from "react"
import { BracesIcon, FileCodeIcon, FileIcon, FileImageIcon, FileTextIcon, FileTypeIcon, FolderIcon, FolderOpenIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import {
  TreeView,
  TreeViewItemIcon,
  TreeViewItemLabel,
  TreeViewItemMeta,
  findTreeItem,
  getTreeAncestorIds,
  type TreeViewItem,
} from "@/components/ui/tree-view"

type FileItem = TreeViewItem<{ status?: "M" | "U" }>

const FILES: FileItem[] = [
  {
    id: "app",
    label: "app",
    children: [
      {
        id: "app/invoices",
        label: "invoices",
        children: [
          { id: "app/invoices/[id]", label: "[id]", children: [{ id: "app/invoices/[id]/page.tsx", label: "page.tsx", status: "M" }] },
          { id: "app/invoices/actions.ts", label: "actions.ts", status: "U" },
          { id: "app/invoices/page.tsx", label: "page.tsx" },
        ],
      },
      { id: "app/globals.css", label: "globals.css" },
      { id: "app/layout.tsx", label: "layout.tsx" },
      { id: "app/page.tsx", label: "page.tsx" },
    ],
  },
  {
    id: "components",
    label: "components",
    children: [
      {
        id: "components/ui",
        label: "ui",
        children: [
          { id: "components/ui/button.tsx", label: "button.tsx" },
          { id: "components/ui/tree-view.tsx", label: "tree-view.tsx" },
        ],
      },
      { id: "components/invoice-table.tsx", label: "invoice-table.tsx", status: "M" },
    ],
  },
  {
    id: "lib",
    label: "lib",
    children: [
      { id: "lib/format-money.ts", label: "format-money.ts" },
      { id: "lib/utils.ts", label: "utils.ts" },
    ],
  },
  {
    id: "public",
    label: "public",
    children: [
      { id: "public/logo.svg", label: "logo.svg" },
      { id: "public/og-image.png", label: "og-image.png" },
    ],
  },
  { id: "package.json", label: "package.json" },
  { id: "README.md", label: "README.md" },
]

const SOURCE: Record<string, string> = {
  "app/invoices/[id]/page.tsx": `import { getInvoice } from '../actions'
import { InvoiceTable } from '@/components/invoice-table'

export default async function InvoicePage({ params }) {
  const { id } = await params
  const invoice = await getInvoice(id)
  return <InvoiceTable invoice={invoice} />
}`,
  "app/invoices/actions.ts": `'use server'

export async function getInvoice(id: string) {
  const res = await fetch(\`\${process.env.API_URL}/invoices/\${id}\`)
  if (!res.ok) throw new Error('Invoice not found')
  return res.json()
}`,
  "app/invoices/page.tsx": `export default function InvoicesPage() {
  return <h1>Invoices</h1>
}`,
  "app/globals.css": `@import "tailwindcss";

body {
  font-feature-settings: "tnum";
}`,
  "app/layout.tsx": `export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}`,
  "app/page.tsx": `import { redirect } from 'next/navigation'

export default function Home() {
  redirect('/invoices')
}`,
  "components/ui/button.tsx": `export { Button } from '@base-ui/react/button'`,
  "components/ui/tree-view.tsx": `'use client'

// Tree view: a nested list people open and close.
export function TreeView({ items, ...props }) { … }`,
  "components/invoice-table.tsx": `import { formatMoney } from '@/lib/format-money'

export function InvoiceTable({ invoice }) {
  return (
    <table>
      {invoice.lines.map((line) => (
        <tr key={line.id}>
          <td>{line.description}</td>
          <td>{formatMoney(line.amount, invoice.currency)}</td>
        </tr>
      ))}
    </table>
  )
}`,
  "lib/format-money.ts": `export function formatMoney(cents: number, currency = 'EUR') {
  return new Intl.NumberFormat('en', { style: 'currency', currency })
    .format(cents / 100)
}`,
  "lib/utils.ts": `export const sleep = (ms: number) =>
  new Promise((resolve) => setTimeout(resolve, ms))`,
  "public/logo.svg": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <rect width="32" height="32" rx="8" />
</svg>`,
  "public/og-image.png": `Binary file, 1200 × 630, 84 KB`,
  "package.json": `{
  "name": "acme-invoices",
  "private": true,
  "scripts": { "dev": "next dev", "build": "next build" }
}`,
  "README.md": `# Acme invoices

Send invoices, track who has paid and chase who hasn't.
Run npm run dev and open localhost:3000.`,
}

function iconFor(name: string) {
  const ext = name.split(".").pop()
  if (ext === "tsx" || ext === "ts") return <FileCodeIcon />
  if (ext === "json") return <BracesIcon />
  if (ext === "md") return <FileTextIcon />
  if (ext === "css") return <FileTypeIcon />
  if (ext === "svg" || ext === "png") return <FileImageIcon />
  return <FileIcon />
}

const START = "app/invoices/[id]/page.tsx"

export default function TreeViewFileExplorerExample() {
  const [openId, setOpenId] = React.useState(START)
  const [announcement, setAnnouncement] = React.useState("")
  const file = findTreeItem(FILES, openId)!
  const folders = getTreeAncestorIds(FILES, openId)
  const lines = SOURCE[openId].split("\n")

  return (
    <div className="grid w-full max-w-3xl overflow-hidden rounded-xl border bg-card text-card-foreground md:h-[27rem] md:grid-cols-[15rem_minmax(0,1fr)]">
      <div className="flex min-h-0 min-w-0 flex-col border-b md:border-e md:border-b-0">
        <p id="files-explorer-title" className="px-3 pt-3 pb-1 text-xs font-medium text-muted-foreground">
          acme-invoices
        </p>
        <div className="max-h-60 min-h-0 overflow-y-auto p-1.5 md:max-h-none md:flex-1">
          <TreeView
            aria-labelledby="files-explorer-title"
            items={FILES}
            size="sm"
            defaultExpanded={["app", "app/invoices", "app/invoices/[id]"]}
            defaultSelected={[START]}
            onAction={(item) => {
              if (item.children) return
              setOpenId(item.id)
              setAnnouncement(`Opened ${item.id}`)
            }}
            renderItem={(item, state) => (
              <>
                <TreeViewItemIcon className={state.isParent ? "text-primary" : undefined}>
                  {item.children ? state.expanded ? <FolderOpenIcon /> : <FolderIcon /> : iconFor(item.label)}
                </TreeViewItemIcon>
                <TreeViewItemLabel>{item.label}</TreeViewItemLabel>
                {item.status ? (
                  <TreeViewItemMeta title={item.status === "M" ? "Modified" : "Untracked"} className="font-medium text-primary">
                    <span aria-hidden="true">{item.status}</span>
                    <span className="sr-only">, {item.status === "M" ? "modified" : "untracked"}</span>
                  </TreeViewItemMeta>
                ) : null}
              </>
            )}
          />
        </div>
      </div>

      <section aria-labelledby="files-explorer-current" className="flex min-h-0 min-w-0 flex-col">
        <div className="flex min-w-0 items-center gap-2 border-b px-4 py-2.5">
          <span aria-hidden="true" className="text-muted-foreground [&_svg]:size-4">
            {iconFor(file.label)}
          </span>
          <h3 id="files-explorer-current" className="shrink-0 text-sm font-medium">
            {file.label}
          </h3>
          <span className="min-w-0 truncate text-xs text-muted-foreground">{folders.map((id) => findTreeItem(FILES, id)!.label).join(" / ")}</span>
          {file.status ? (
            <Badge variant="secondary" className="ms-auto">
              {file.status === "M" ? "Modified" : "New file"}
            </Badge>
          ) : null}
        </div>
        <pre className="min-h-0 flex-1 overflow-auto p-4 font-mono text-xs leading-5">
          <code>
            {lines.map((line, i) => (
              <span key={i} className="block">
                <span aria-hidden="true" className="inline-block w-7 pe-3 text-end text-muted-foreground/60 select-none">
                  {i + 1}
                </span>
                {line}
              </span>
            ))}
          </code>
        </pre>
        <p role="status" className="sr-only">
          {announcement}
        </p>
      </section>
    </div>
  )
}
