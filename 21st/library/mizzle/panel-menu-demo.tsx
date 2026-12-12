"use client"

import * as React from "react"

import { PanelMenu } from "@/components/mizzle/widgets/panel-menu"

const CITIES = [
  ["Seoul", "10 May"],
  ["Tokyo", "14 May"],
  ["Sydney", "21 May"],
  ["Mexico City", "2 June"],
  ["London", "9 June"],
]

function Mark() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="-ml-0.5 size-5"
      aria-hidden
    >
      <path d="M13.5 1.5a10.5 10.5 0 1 0 9 15.9A9 9 0 1 1 13.5 1.5Z" />
    </svg>
  )
}

export default function PanelMenuDemo() {
  const [open, setOpen] = React.useState(false)

  return (
    <div className="relative h-[460px] w-[440px] max-w-full overflow-hidden rounded-[20px] bg-[#0b0b0d]">
      <div
        className="absolute inset-0 flex flex-col justify-end bg-[#0b0b0d] p-6 text-white [transition:scale_500ms_cubic-bezier(0.32,0.72,0,1)] will-change-transform motion-reduce:transition-none"
        style={{ scale: open ? 0.97 : 1 }}
      >
        <div className="absolute inset-0 bg-[radial-gradient(90%_60%_at_20%_100%,#ff375f,transparent_70%),radial-gradient(80%_60%_at_90%_80%,#ff9f0a,transparent_70%),radial-gradient(70%_50%_at_60%_20%,#5e5ce6,transparent_70%)]" />
        <p className="relative text-[13px] font-medium text-white/70">
          After Dark Tour
        </p>
        <p className="relative text-[44px] leading-[1.05] font-medium tracking-[-0.03em]">
          Five cities,
          <br />
          one summer
        </p>
        <div
          aria-hidden
          className="absolute inset-0 bg-[#0b0b0d] [transition:opacity_500ms_cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none"
          style={{ opacity: open ? 0.45 : 0 }}
        />
      </div>

      <div className="absolute inset-x-4 top-4">
        <PanelMenu
          open={open}
          onOpenChange={setOpen}
          logo={<Mark />}
          bodyHeight="224px"
          links={[
            { label: "Tickets", href: "#tickets" },
            { label: "Venues", href: "#venues" },
            { label: "Contact", href: "#contact" },
          ]}
          locales={["EN", "KO", "ES", "FR"]}
          className="max-w-none"
        >
          <ul className="flex h-full w-full flex-col px-5 py-1.5">
            {CITIES.map(([city, date]) => (
              <li
                key={city}
                className="flex-1 border-b border-white/10 last:border-b-0"
              >
                <a
                  href="#city"
                  className="flex h-full items-center justify-between text-[15px] font-medium text-white/85 [transition:color_150ms_ease-out] hover:text-white"
                >
                  {city}
                  <span className="text-[13px] font-normal text-white/50">
                    {date}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </PanelMenu>
      </div>
    </div>
  )
}
