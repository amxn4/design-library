"use client"

import Image from "next/image"
import { ChevronDown } from "lucide-react"
import { useState } from "react"

const items = [
  "Vloeistof sproeifunctie",
  "Gereedschapkit",
  "Afvalbak compartiment",
  "Ingebouwde oplader",
  "Handschoenenkast",
  "Intuitieve console",
  "Sanitaire kit",
  "Stuurbesturing",
  "Werkverlichting",
  "Veiligheidsvoorzieningen",
]

export default function ZwerfvuilzuigerProductHowItWorks() {
  const [open, setOpen] = useState<number[]>([1])

  return (
    <section className="bg-gray-900 py-20">
      <div className="container mx-auto px-4">
        <div className="mb-16 text-center">
          <span className="mb-4 inline-block text-sm font-bold uppercase tracking-widest text-[#8dc149]">
            Ontworpen voor Prestatie
          </span>
          <h2 className="mb-6 text-3xl font-bold text-white md:text-4xl">Hoe het werkt</h2>
          <p className="mx-auto max-w-2xl text-lg text-gray-400">Klik op elk onderdeel om meer te weten te komen.</p>
        </div>
        <div className="grid items-start gap-12 lg:grid-cols-2">
          <div className="overflow-hidden bg-gray-800/50">
            {items.map((title, index) => {
              const number = index + 1
              const isOpen = open.includes(number)
              return (
                <div key={title} className="border-b border-gray-700">
                  <button
                    type="button"
                    onClick={() => setOpen((value) => (value.includes(number) ? value.filter((n) => n !== number) : [...value, number]))}
                    className="flex w-full items-center justify-between px-4 py-4 text-left hover:bg-gray-800/50"
                  >
                    <span className="flex items-center gap-4">
                      <span className="flex h-10 w-10 items-center justify-center bg-[#8dc149] font-bold text-white">
                        {number}
                      </span>
                      <span className="text-lg font-bold text-white">{title}</span>
                    </span>
                    <ChevronDown className={`h-5 w-5 text-[#8dc149] ${isOpen ? "rotate-180" : ""}`} />
                  </button>
                  <div className={`overflow-hidden transition-all ${isOpen ? "max-h-40 pb-4" : "max-h-0"}`}>
                    <p className="ml-14 px-4 pl-18 text-gray-300">
                      Dit onderdeel ondersteunt veilig, efficient en ergonomisch reinigen in openbare ruimtes.
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
          <div className="relative aspect-square lg:sticky lg:top-24">
            <Image src="/images/aria-120-diagram.png" alt="Aria 120 onderdelen diagram" fill className="object-contain" />
          </div>
        </div>
      </div>
    </section>
  )
}
