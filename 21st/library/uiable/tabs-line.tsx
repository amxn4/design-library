"use client"

// A project's page with its sections as underline tabs: variant="line" on TabsList drops the muted pill and
// draws a bar under the active tab, the look for page-level sections under a heading. The list sits on a
// border-b rule that runs the full width, and each panel is a real view of the project.
import * as React from "react"
import { GitBranch, GitCommitHorizontal } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

const DEPLOYS = [
  { id: "d1", message: "Fix the invoice total on small screens", branch: "main", when: "12 min ago", status: "Ready" },
  { id: "d2", message: "Add Spanish translations", branch: "i18n-es", when: "3 h ago", status: "Preview" },
  { id: "d3", message: "Bump the image cache to one week", branch: "main", when: "Yesterday", status: "Failed" },
]

const LOGS = [
  "09:41:07  GET  /invoices/2041        200  38 ms",
  "09:41:09  POST /api/payments         201  112 ms",
  "09:41:12  GET  /clients?page=2       200  41 ms",
  "09:41:15  GET  /reports/q3.pdf       404  9 ms",
]

export default function TabsLineExample() {
  const [saved, setSaved] = React.useState("")
  return (
    <div className="flex w-full max-w-2xl flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <p className="font-heading text-lg font-medium">northwind-web</p>
        <Badge variant="secondary">Production</Badge>
      </div>
      <Tabs defaultValue="overview">
        <div className="border-b">
          <TabsList variant="line">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="deployments">Deploys</TabsTrigger>
            <TabsTrigger value="logs">Logs</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="overview" className="pt-3">
          <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {[
              ["Last deploy", "12 min ago"],
              ["Domains", "2"],
              ["Build time", "48 s"],
            ].map(([k, v]) => (
              <div key={k} className="grid gap-1 rounded-lg border p-3">
                <dt className="text-xs text-muted-foreground">{k}</dt>
                <dd className="font-heading text-lg font-medium">{v}</dd>
              </div>
            ))}
          </dl>
        </TabsContent>

        <TabsContent value="deployments" className="pt-3">
          <ul className="divide-y rounded-lg border">
            {DEPLOYS.map((d) => (
              <li key={d.id} className="flex items-center gap-3 p-3">
                <GitCommitHorizontal className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                <div className="grid min-w-0 flex-1 gap-0.5">
                  <p className="truncate font-medium">{d.message}</p>
                  <p className="flex items-center gap-1 text-xs text-muted-foreground">
                    <GitBranch className="size-3" aria-hidden />
                    {d.branch} · {d.when}
                  </p>
                </div>
                <Badge variant={d.status === "Failed" ? "destructive" : d.status === "Ready" ? "default" : "outline"}>{d.status}</Badge>
              </li>
            ))}
          </ul>
        </TabsContent>

        <TabsContent value="logs" className="pt-3">
          <pre className="overflow-x-auto rounded-lg border bg-muted/40 p-3 text-xs leading-relaxed">{LOGS.join("\n")}</pre>
        </TabsContent>

        <TabsContent value="settings" className="pt-3">
          <form
            className="grid max-w-sm gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              const branch = new FormData(e.currentTarget).get("branch")
              setSaved(`Saved. Pushes to ${branch} now deploy to production.`)
            }}
          >
            <Label htmlFor="tabs-line-branch">Production branch</Label>
            <div className="flex gap-2">
              <Input id="tabs-line-branch" name="branch" defaultValue="main" onChange={() => setSaved("")} />
              <Button type="submit" variant="outline">
                Save
              </Button>
            </div>
            <p role="status" aria-live="polite" className="text-xs text-muted-foreground">
              {saved || "Pushes to this branch deploy to northwind.studio."}
            </p>
          </form>
        </TabsContent>
      </Tabs>
    </div>
  )
}
