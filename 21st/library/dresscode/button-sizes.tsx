"use client"

// The four heights side by side, each with the square icon button of the same size. Icon buttons carry an
// aria-label (what a screen reader says) and a tooltip (what a mouse user sees).
import { Bell, Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

const SIZES = [
  { size: "xs", icon: "icon-xs", note: "24px, dense tables" },
  { size: "sm", icon: "icon-sm", note: "28px, toolbars" },
  { size: "default", icon: "icon", note: "32px, forms" },
  { size: "lg", icon: "icon-lg", note: "36px, page actions" },
] as const

export default function ButtonSizesExample() {
  return (
    <TooltipProvider>
      <div className="grid w-full max-w-lg gap-3">
        {SIZES.map((s) => (
          <div key={s.size} className="grid grid-cols-[48px_1fr] items-center gap-3 sm:grid-cols-[72px_1fr_140px] sm:gap-4">
            <code className="text-xs text-muted-foreground">{s.size}</code>
            <div className="flex items-center gap-2">
              <Button size={s.size}>
                <Plus data-icon="inline-start" />
                New invoice
              </Button>
              <Button size={s.size} variant="outline">
                Cancel
              </Button>
              <Tooltip>
                <TooltipTrigger render={<Button size={s.icon} variant="ghost" aria-label="Notifications" />}>
                  <Bell />
                </TooltipTrigger>
                <TooltipContent>Notifications</TooltipContent>
              </Tooltip>
            </div>
            <p className="hidden text-xs text-muted-foreground sm:block">{s.note}</p>
          </div>
        ))}
      </div>
    </TooltipProvider>
  )
}
