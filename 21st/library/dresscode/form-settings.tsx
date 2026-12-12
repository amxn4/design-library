"use client"

// Every kind of control in one settings form: a Select, a Switch, a RadioGroup and two Checkboxes, each in a
// FormField with a name. They're Base UI controls, so the field wires them up the same way it does an input,
// and onFormSubmit receives one object keyed by those names, with real booleans for the switch and boxes.
// Save shows what was sent.
import * as React from "react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import {
  Form,
  FormActions,
  FormDescription,
  FormField,
  FormFieldset,
  FormItem,
  FormLabel,
  FormLegend,
} from "@/components/ui/form"

const DIGEST = [
  { value: "daily", label: "Every morning" },
  { value: "weekly", label: "Monday mornings" },
  { value: "never", label: "Never" },
]
const NOTIFY = [
  { value: "all", label: "All activity", hint: "Comments, edits and new cards." },
  { value: "mentions", label: "Mentions and assignments", hint: "Only when someone needs you." },
  { value: "none", label: "Nothing", hint: "Check the inbox when you like." },
]

export default function FormSettingsExample() {
  const [sent, setSent] = React.useState<Record<string, unknown> | null>(null)

  return (
    <Form className="w-full max-w-md gap-5" onFormSubmit={(values) => setSent(values)}>
      <FormField name="digest">
        <FormLabel>Email digest</FormLabel>
        <Select items={DIGEST} defaultValue="weekly">
          <SelectTrigger className="w-full sm:w-56">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {DIGEST.map((d) => (
              <SelectItem key={d.value} value={d.value}>
                {d.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <FormDescription>A summary of what changed on your boards.</FormDescription>
      </FormField>

      <FormField name="push">
        <FormItem className="items-center justify-between gap-4 rounded-lg border p-3">
          <div className="grid gap-1">
            <FormLabel className="font-medium">Push notifications</FormLabel>
            <FormDescription>On your phone, when the app is closed.</FormDescription>
          </div>
          <Switch defaultChecked />
        </FormItem>
      </FormField>

      <FormField name="notify">
        <FormFieldset render={<RadioGroup defaultValue="mentions" />}>
          <FormLegend className="text-sm">Notify me about</FormLegend>
          {NOTIFY.map((n) => (
            <FormItem key={n.value}>
              <RadioGroupItem value={n.value} className="mt-0.5" />
              <div className="grid gap-0.5">
                <FormLabel>{n.label}</FormLabel>
                <span className="text-sm text-muted-foreground">{n.hint}</span>
              </div>
            </FormItem>
          ))}
        </FormFieldset>
      </FormField>

      <FormFieldset>
        <FormLegend className="text-sm">Also email me</FormLegend>
        <FormField name="productNews">
          <FormItem>
            <Checkbox className="mt-0.5" />
            <FormLabel>Product news, about once a month</FormLabel>
          </FormItem>
        </FormField>
        <FormField name="tips">
          <FormItem>
            <Checkbox defaultChecked className="mt-0.5" />
            <FormLabel>Tips for new features I haven&apos;t tried</FormLabel>
          </FormItem>
        </FormField>
      </FormFieldset>

      <FormActions>
        <Button type="submit">Save preferences</Button>
      </FormActions>
      <div role="status" aria-live="polite">
        {sent ? (
          <pre className="rounded-lg bg-muted p-3 text-xs break-all whitespace-pre-wrap">
            <code>{`onFormSubmit(${JSON.stringify(sent)})`}</code>
          </pre>
        ) : null}
      </div>
    </Form>
  )
}
