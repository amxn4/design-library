"use client"

import { DemoLabel } from "@/components/text/demo-label"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"

// The copy: change text here, not in the markup.
const COPY = {
  label: "Email me when new blocks are out",
  captions: {
    unchecked: "Unchecked",
    checked: "Checked",
    disabled: "Disabled",
    disabledChecked: "Disabled and checked",
    invalid: "Invalid",
  },
} as const

const STATES = [
  { key: "unchecked", props: {} },
  { key: "checked", props: { defaultChecked: true } },
  { key: "disabled", props: { disabled: true } },
  { key: "disabledChecked", props: { disabled: true, defaultChecked: true } },
  { key: "invalid", props: { "aria-invalid": true } },
] as const

/** Checkbox in each state, each with its Label and a caption. */
export default function CheckboxDemo() {
  return (
    <div className="flex flex-wrap items-start gap-6 p-6">
      {STATES.map(({ key, props }) => (
        <div key={key} className="grid gap-4">
          <div className="flex items-center gap-3">
            <Checkbox id={`updates-${key}`} {...props} />
            <Label htmlFor={`updates-${key}`}>{COPY.label}</Label>
          </div>
          <DemoLabel>{COPY.captions[key]}</DemoLabel>
        </div>
      ))}
    </div>
  )
}
