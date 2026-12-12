"use client"

// A centered modal on desktop that fills the whole screen on phones, where a small floating box leaves no
// room for a form. A few max-sm: classes on DialogContent pin it to the edges and drop the corners; the
// popup is a three-row grid, so the title and the Save bar stay put while the fields scroll between them.
import * as React from "react"
import { MapPin } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const COUNTRIES = [
  { value: "US", label: "United States" },
  { value: "CA", label: "Canada" },
  { value: "GB", label: "United Kingdom" },
  { value: "IE", label: "Ireland" },
  { value: "AU", label: "Australia" },
]

type Address = { name: string; line1: string; line2: string; city: string; postcode: string; country: string }

export default function DialogFullScreenPhoneExample() {
  const [open, setOpen] = React.useState(false)
  const [country, setCountry] = React.useState("US")
  const [address, setAddress] = React.useState<Address | null>(null)

  function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const d = new FormData(e.currentTarget)
    const get = (k: string) => String(d.get(k) ?? "").trim()
    setAddress({ name: get("name"), line1: get("line1"), line2: get("line2"), city: get("city"), postcode: get("postcode"), country })
    setOpen(false)
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Shipping</CardTitle>
        <CardDescription>Where should we send your order?</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        {address ? (
          <div className="flex gap-3 rounded-lg border p-3 text-sm">
            <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
            <p>
              <span className="font-medium">{address.name}</span>
              <br />
              {address.line1}
              {address.line2 ? `, ${address.line2}` : ""}
              <br />
              {address.city} {address.postcode}, {COUNTRIES.find((c) => c.value === address.country)?.label}
            </p>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No address yet.</p>
        )}
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger render={<Button variant={address ? "outline" : "default"} className="w-fit" />}>
            {address ? "Change address" : "Add address"}
          </DialogTrigger>
          <DialogContent className="max-h-[calc(100dvh-2rem)] grid-rows-[auto_minmax(0,1fr)_auto] sm:max-w-lg max-sm:top-0 max-sm:left-0 max-sm:h-dvh max-sm:max-h-none max-sm:max-w-none max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rounded-none max-sm:ring-0">
            <DialogHeader>
              <DialogTitle>Shipping address</DialogTitle>
              <DialogDescription>We deliver Monday to Saturday. Someone may need to sign.</DialogDescription>
            </DialogHeader>
            <form id="dialog-ship-form" onSubmit={save} className="-mx-4 grid content-start gap-4 overflow-y-auto px-4 py-1">
              <div className="grid gap-2">
                <Label htmlFor="dialog-ship-name">Full name</Label>
                <Input id="dialog-ship-name" name="name" required autoComplete="shipping name" defaultValue={address?.name} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="dialog-ship-country">Country</Label>
                <Select items={COUNTRIES} value={country} onValueChange={(v) => v != null && setCountry(String(v))}>
                  <SelectTrigger id="dialog-ship-country" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {COUNTRIES.map((c) => (
                      <SelectItem key={c.value} value={c.value}>
                        {c.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="dialog-ship-line1">Address</Label>
                <Input id="dialog-ship-line1" name="line1" required autoComplete="shipping address-line1" defaultValue={address?.line1} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="dialog-ship-line2">Apartment, suite, floor (optional)</Label>
                <Input id="dialog-ship-line2" name="line2" autoComplete="shipping address-line2" defaultValue={address?.line2} />
              </div>
              <div className="grid gap-4 sm:grid-cols-[1fr_9rem]">
                <div className="grid gap-2">
                  <Label htmlFor="dialog-ship-city">City</Label>
                  <Input id="dialog-ship-city" name="city" required autoComplete="shipping address-level2" defaultValue={address?.city} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="dialog-ship-postcode">Postcode</Label>
                  <Input id="dialog-ship-postcode" name="postcode" required autoComplete="shipping postal-code" defaultValue={address?.postcode} />
                </div>
              </div>
              <Label className="font-normal">
                <Checkbox name="billing" defaultChecked />
                Use as my billing address too
              </Label>
            </form>
            <DialogFooter className="max-sm:rounded-none">
              <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
              <Button type="submit" form="dialog-ship-form">
                Save address
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  )
}
