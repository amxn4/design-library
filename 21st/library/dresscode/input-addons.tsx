"use client"

// A product form built from InputGroup: the title counts its characters in an addon at the end, the price
// has a currency sign before it and the currency code after, and the web address shows its fixed start
// before the editable part (filled in from the title until you change it). Addons are text, not part of
// the value; the counter is announced only when it gets close to the limit.
import * as React from "react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field"
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group"
import { cn } from "@/lib/utils"

const TITLE_MAX = 70

function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

export default function InputAddonsExample() {
  const [title, setTitle] = React.useState("Ethiopia Yirgacheffe, washed, 250 g")
  const [price, setPrice] = React.useState("16.50")
  const [slug, setSlug] = React.useState<string | null>(null)

  const left = TITLE_MAX - title.length
  const handle = slug ?? slugify(title)

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Edit product</CardTitle>
        <CardDescription>Mesa Coffee Roasters · Single origin</CardDescription>
      </CardHeader>
      <CardContent>
        <FieldGroup className="gap-4">
          <Field>
            <FieldLabel htmlFor="input-addons-title">Title</FieldLabel>
            <InputGroup>
              <InputGroupInput id="input-addons-title" value={title} maxLength={TITLE_MAX} onChange={(e) => setTitle(e.target.value)} aria-describedby="input-addons-title-count" />
              <InputGroupAddon align="inline-end">
                <InputGroupText id="input-addons-title-count" className={cn("tabular-nums", left <= 10 && "text-destructive")}>
                  {title.length}/{TITLE_MAX}
                </InputGroupText>
              </InputGroupAddon>
            </InputGroup>
            <span role="status" aria-live="polite" className="sr-only">
              {left === 0 ? "Character limit reached" : left <= 10 ? `${left} characters left` : ""}
            </span>
          </Field>
          <Field>
            <FieldLabel htmlFor="input-addons-price">Price</FieldLabel>
            <InputGroup className="sm:max-w-48">
              <InputGroupAddon>
                <InputGroupText>$</InputGroupText>
              </InputGroupAddon>
              <InputGroupInput
                id="input-addons-price"
                inputMode="decimal"
                value={price}
                onChange={(e) => setPrice(e.target.value.replace(/[^0-9.]/g, ""))}
                onBlur={() => setPrice((p) => (p && !Number.isNaN(Number(p)) ? Number(p).toFixed(2) : p))}
                className="tabular-nums"
              />
              <InputGroupAddon align="inline-end">
                <InputGroupText>USD</InputGroupText>
              </InputGroupAddon>
            </InputGroup>
          </Field>
          <Field>
            <FieldLabel htmlFor="input-addons-slug">Web address</FieldLabel>
            <InputGroup>
              <InputGroupAddon>
                <InputGroupText>mesa.coffee/p/</InputGroupText>
              </InputGroupAddon>
              <InputGroupInput
                id="input-addons-slug"
                value={handle}
                onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))}
                onBlur={() => setSlug((s) => (s === null ? s : slugify(s)))}
                aria-describedby="input-addons-slug-hint"
                spellCheck={false}
              />
            </InputGroup>
            <FieldDescription id="input-addons-slug-hint">
              {slug === null ? "Follows the title until you edit it." : "Changing it later breaks links people saved."}
            </FieldDescription>
          </Field>
        </FieldGroup>
      </CardContent>
    </Card>
  )
}
