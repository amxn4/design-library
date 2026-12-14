import Link from "next/link"
import { ArrowRight, Play } from "lucide-react"

export default function ZwerfvuilzuigerHomeHeroSection() {
  return (
    <section className="relative flex min-h-[90vh] items-center overflow-hidden bg-black">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: "url('/images/productimages/aria-erasmusbrug-skyline.webp')" }}
      />
      <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-[#0054A1]/50 to-transparent" />

      <div className="container relative z-10 mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl">
          <span className="mb-10 inline-block bg-white px-8 py-4 text-sm font-black tracking-widest text-[#0054A1]">
            100% ELEKTRISCH | 0% EMISSIE
          </span>
          <h1 className="mb-10 text-4xl font-black leading-[1.1] tracking-tight text-white md:text-7xl">
            CO2-NEUTRAAL REINIGEN VOOR DE BENELUX
          </h1>
          <p className="mb-14 max-w-2xl text-xl font-light leading-relaxed text-white/95 md:text-2xl">
            Cleantotaal is uw partner voor het TSM elektrisch outdoor assortiment. Krachtig, stil en volledig
            emissievrij.
          </p>
          <div className="mb-16 flex flex-col gap-5 sm:flex-row">
            <Link href="/contact#demo" className="inline-flex h-16 items-center justify-center bg-[#8dc149] px-12 text-sm font-black tracking-widest text-white hover:bg-[#7db33d]">
              DEMO AANVRAGEN <ArrowRight className="ml-3 h-5 w-5" />
            </Link>
            <Link href="/producten" className="inline-flex h-16 items-center justify-center border-2 border-white bg-transparent px-12 text-sm font-bold tracking-widest text-white hover:bg-white hover:text-[#0054A1]">
              BEKIJK PRODUCTEN
            </Link>
          </div>
          <a href="https://youtu.be/l9ZbPJ_NVGc" target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-5 text-white hover:text-white/80">
            <span className="flex h-16 w-16 items-center justify-center border-2 border-white transition-all group-hover:bg-white group-hover:text-[#0054A1]">
              <Play className="h-6 w-6 fill-current" />
            </span>
            <span className="font-semibold tracking-wide">BEKIJK UITLEG VIDEO</span>
          </a>
        </div>
      </div>
    </section>
  )
}
