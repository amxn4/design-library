"use client"

// A delete that asks first. The destructive button opens an alert dialog; the final Delete stays disabled
// until the project's name is typed, which stops a reflex click from removing it.
import * as React from "react"
import { Trash2 } from "lucide-react"

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const PROJECT = "acme-website"

export default function ButtonConfirmExample() {
  const [open, setOpen] = React.useState(false)
  const [typed, setTyped] = React.useState("")
  const [deleted, setDeleted] = React.useState(false)

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Delete project</CardTitle>
        <CardDescription>
          {deleted ? "acme-website was deleted. This example resets when you reload." : "Removes acme-website, its 14 deployments and its domains. This can't be undone."}
        </CardDescription>
      </CardHeader>
      <CardFooter>
        <AlertDialog
          open={open}
          onOpenChange={(o) => {
            setOpen(o)
            if (!o) setTyped("")
          }}
        >
          <AlertDialogTrigger render={<Button variant="destructive" disabled={deleted} />}>
            <Trash2 data-icon="inline-start" />
            Delete project
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete acme-website?</AlertDialogTitle>
              <AlertDialogDescription>Its deployments, domains and environment variables go with it. Type the project&apos;s name to confirm.</AlertDialogDescription>
            </AlertDialogHeader>
            <div className="grid gap-2">
              <Label htmlFor="btn-confirm-name">Project name</Label>
              <Input id="btn-confirm-name" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder={PROJECT} autoComplete="off" />
            </div>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <Button
                variant="destructive"
                disabled={typed !== PROJECT}
                onClick={() => {
                  setDeleted(true)
                  setOpen(false)
                }}
              >
                Delete
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardFooter>
    </Card>
  )
}
