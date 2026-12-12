"use client"

// What a role may do, as a tree of check boxes. Checking a group checks everything in it; a group with
// some checked shows a dash (aria-checked="mixed") and counts them. Two permissions only the owner can
// grant are disabled and say so. The summary counts what is allowed, and Save stays off until something
// changed.
import * as React from "react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { TreeView, TreeViewItemLabel, TreeViewItemMeta, type TreeViewItem } from "@/components/ui/tree-view"

type Permission = TreeViewItem<{ note?: string }>

const PERMISSIONS: Permission[] = [
  {
    id: "customers",
    label: "Customers",
    children: [
      { id: "customers.view", label: "View customers" },
      { id: "customers.edit", label: "Edit contact details" },
      { id: "customers.notes", label: "Add internal notes" },
      { id: "customers.merge", label: "Merge duplicates" },
      { id: "customers.delete", label: "Delete customers" },
    ],
  },
  {
    id: "orders",
    label: "Orders",
    children: [
      { id: "orders.view", label: "View orders" },
      { id: "orders.address", label: "Change shipping address" },
      { id: "orders.cancel", label: "Cancel orders" },
      {
        id: "orders.refunds",
        label: "Refunds",
        children: [
          { id: "orders.refunds.small", label: "Up to $100" },
          { id: "orders.refunds.large", label: "Over $100" },
        ],
      },
    ],
  },
  {
    id: "billing",
    label: "Billing",
    children: [
      { id: "billing.invoices", label: "View invoices" },
      { id: "billing.resend", label: "Resend invoices" },
      { id: "billing.plan", label: "Change plan" },
      { id: "billing.card", label: "Update payment method" },
    ],
  },
  {
    id: "reports",
    label: "Reports",
    children: [
      { id: "reports.dashboards", label: "View dashboards" },
      { id: "reports.export", label: "Export to CSV" },
      { id: "reports.schedule", label: "Schedule email reports" },
    ],
  },
  {
    id: "workspace",
    label: "Workspace",
    children: [
      { id: "workspace.audit", label: "View audit log" },
      { id: "workspace.team", label: "Invite and remove people", disabled: true, note: "Owner only" },
      { id: "workspace.keys", label: "Manage API keys", disabled: true, note: "Owner only" },
    ],
  },
]

const SAVED = [
  "customers.view",
  "customers.edit",
  "customers.notes",
  "customers.merge",
  "orders.view",
  "orders.address",
  "orders.cancel",
  "orders.refunds.small",
  "billing.invoices",
  "billing.resend",
  "reports.dashboards",
  "reports.export",
]

/** The permissions themselves: the items without children. */
function leaves(items: readonly Permission[]): Permission[] {
  return items.flatMap((item) => (item.children ? leaves(item.children) : [item]))
}
const TOTAL = leaves(PERMISSIONS).length

export default function TreeViewPermissionsExample() {
  const [saved, setSaved] = React.useState(SAVED)
  const [allowed, setAllowed] = React.useState(SAVED)
  const [message, setMessage] = React.useState("")
  const changed = allowed.length !== saved.length || allowed.some((id) => !saved.includes(id))

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle id="permissions-title">Support agent</CardTitle>
        <CardDescription>What people with this role can do in Northwind Desk.</CardDescription>
      </CardHeader>
      <CardContent className="px-2">
        <TreeView
          aria-labelledby="permissions-title"
          items={PERMISSIONS}
          checkboxes
          selected={allowed}
          onSelectedChange={(ids) => {
            setAllowed(ids)
            setMessage("")
          }}
          defaultExpanded={["orders", "orders.refunds"]}
          renderItem={(item, state) => {
            const inside = item.children ? leaves(item.children) : []
            return (
              <>
                <TreeViewItemLabel className={state.isParent ? "font-medium" : undefined}>{item.label}</TreeViewItemLabel>
                {item.note ? (
                  <TreeViewItemMeta>{item.note}</TreeViewItemMeta>
                ) : inside.length ? (
                  <TreeViewItemMeta>
                    {inside.filter((p) => allowed.includes(p.id)).length} of {inside.length}
                  </TreeViewItemMeta>
                ) : null}
              </>
            )
          }}
        />
      </CardContent>
      <CardFooter className="flex flex-wrap items-center gap-2 border-t">
        <p role="status" className="me-auto text-sm text-muted-foreground">
          {message || `${allowed.length} of ${TOTAL} allowed`}
        </p>
        <Button variant="ghost" size="sm" disabled={!changed} onClick={() => setAllowed(saved)}>
          Reset
        </Button>
        <Button
          size="sm"
          disabled={!changed}
          onClick={() => {
            setSaved(allowed)
            setMessage(`Saved. ${allowed.length} of ${TOTAL} allowed`)
          }}
        >
          Save changes
        </Button>
      </CardFooter>
    </Card>
  )
}
