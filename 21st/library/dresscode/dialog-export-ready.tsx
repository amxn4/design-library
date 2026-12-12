"use client"

// A modal opened from code, not by a trigger. The export runs with its progress on the page; when it's done,
// setOpen(true) shows the result. With no DialogTrigger to return to, finalFocus sends focus back to the
// Export button when the modal closes. Download is a real link to the file (a small CSV made in the browser).
import * as React from "react"
import { Download, FileSpreadsheet } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress"

const CSV = "order,date,customer,total\n#1284,2026-12-02,Ana Duarte,48.00\n#1283,2026-12-02,Leo Park,112.50\n#1282,2026-12-01,Sam Okafor,23.90\n"
const HREF = `data:text/csv;charset=utf-8,${encodeURIComponent(CSV)}`

export default function DialogExportReadyExample() {
  const [open, setOpen] = React.useState(false)
  const [progress, setProgress] = React.useState<number | null>(null)
  const exportButton = React.useRef<HTMLButtonElement>(null)
  const timer = React.useRef<number | undefined>(undefined)

  React.useEffect(
    () => () => {
      window.clearInterval(timer.current)
      window.clearTimeout(timer.current)
    },
    [],
  )

  function startExport() {
    let done = 0
    setProgress(0)
    timer.current = window.setInterval(() => {
      done = Math.min(100, done + 20)
      setProgress(done)
      if (done < 100) return
      window.clearInterval(timer.current)
      // The work is finished: open the modal from code.
      timer.current = window.setTimeout(() => {
        setProgress(null)
        setOpen(true)
      }, 250)
    }, 300)
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Orders</CardTitle>
        <CardDescription>1,284 orders from September 1 to today.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3">
        {progress !== null ? (
          <Progress value={progress}>
            <ProgressLabel className="font-normal text-muted-foreground">Preparing your export…</ProgressLabel>
            <ProgressValue />
          </Progress>
        ) : null}
        <Button ref={exportButton} variant="outline" className="w-fit" onClick={startExport} disabled={progress !== null}>
          <FileSpreadsheet data-icon="inline-start" />
          Export as CSV
        </Button>
      </CardContent>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent finalFocus={exportButton}>
          <DialogHeader>
            <DialogTitle>Your export is ready</DialogTitle>
            <DialogDescription>orders-2026-12-03.csv, 1,284 rows. The link also works from Settings for 24 hours.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Close</DialogClose>
            <Button nativeButton={false} render={<a href={HREF} download="orders-2026-12-03.csv" />} onClick={() => setOpen(false)}>
              <Download data-icon="inline-start" />
              Download CSV
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  )
}
