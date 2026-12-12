"use client"

import { useId, useState } from "react"

import { Button } from "@/components/ui/button"

// The copy: change text here, not in the markup.
const COPY = {
  openLabel: "Open menu",
  closeLabel: "Close menu",
} as const

const LINKS = ["Overview", "Components", "Pricing", "Changelog"] as const

export default function ButtonMenu() {
  const [open, setOpen] = useState(false)
  const panelId = useId()
  return (
    <div className="relative">
      <Button
        size="icon"
        variant="outline"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? COPY.closeLabel : COPY.openLabel}
        onClick={() => setOpen((v) => !v)}
        className="group/menu-button"
      >
        {/* The three lines fold into an X while aria-expanded is true. */}
        <svg
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          viewBox="0 0 24 24"
        >
          <path
            className="origin-center -translate-y-1.75 transition-transform duration-300 ease-out group-aria-expanded/menu-button:translate-y-0 group-aria-expanded/menu-button:-rotate-45 motion-reduce:transition-none"
            d="M4 12L20 12"
          />
          <path
            className="origin-center transition-transform duration-300 ease-out group-aria-expanded/menu-button:rotate-45 motion-reduce:transition-none"
            d="M4 12H20"
          />
          <path
            className="origin-center translate-y-1.75 transition-transform duration-300 ease-out group-aria-expanded/menu-button:translate-y-0 group-aria-expanded/menu-button:-rotate-45 motion-reduce:transition-none"
            d="M4 12H20"
          />
        </svg>
      </Button>
      <nav
        id={panelId}
        hidden={!open}
        className="absolute top-full left-1/2 mt-2 min-w-48 -translate-x-1/2 rounded-3xl bg-popover p-1.5 text-popover-foreground shadow-lg ring-1 ring-foreground/5 dark:ring-foreground/10"
      >
        <ul>
          {LINKS.map((link) => (
            <li key={link}>
              <a
                href="#"
                className="flex rounded-2xl px-3 py-2 text-sm outline-none hover:bg-accent focus-visible:bg-accent"
              >
                {link}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}
