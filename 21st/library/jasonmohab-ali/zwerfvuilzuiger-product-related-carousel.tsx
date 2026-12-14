import Image from "next/image"
import Link from "next/link"
import { ArrowRight } from "lucide-react"

const products = [
  { name: "Aria 240", subtitle: "Krachtige zwerfvuilzuiger", image: "/images/products/ARIA_01.webp", href: "/producten/aria-240" },
  { name: "Aria 240 Super", subtitle: "Met AIR BLAST filterreiniging", image: "/images/products/Aria-240-Super_2024_Overview-copia-1.webp", href: "/producten/aria-240-super" },
  { name: "Aria 240 Super Hydro", subtitle: "Met 100L watertank", image: "/images/products/Super-Hydro_01.webp", href: "/producten/aria-240-super-hydro" },
  { name: "Ariamatic 240", subtitle: "Autonome Follow-Me technologie", image: "/images/products/Ariamatic-240-Immagine-in-evidenza.webp", href: "/producten/ariamatic" },
  { name: "Itala 135", subtitle: "Compacte straatveegmachine", image: "/images/products/Itala-135-Immagine-in-evidenza-2-600x573.webp", href: "/producten/itala-135" },
]

export default function ZwerfvuilzuigerProductRelatedCarousel() {
  return (
    <section className="bg-gray-100 py-20">
      <div className="container mx-auto px-4">
        <div className="mb-10 flex items-end justify-between gap-6">
          <div>
            <h2 className="mb-2 text-3xl font-bold text-gray-900 md:text-4xl">Ontdek onze andere producten</h2>
            <p className="text-gray-600">Bekijk het complete assortiment professionele reinigingsmachines.</p>
          </div>
          <Link href="/producten" className="hidden font-semibold text-[#0054A1] md:inline-flex">
            Alles bekijken <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </div>
        <div className="flex gap-6 overflow-x-auto pb-4">
          {products.map((product) => (
            <Link key={product.name} href={product.href} className="group w-[280px] flex-shrink-0">
              <div className="overflow-hidden rounded-2xl bg-white shadow-lg transition-all group-hover:-translate-y-2 group-hover:shadow-xl">
                <div className="relative h-48 bg-gray-50">
                  <Image src={product.image} alt={product.name} fill className="object-contain p-4 transition-transform group-hover:scale-105" loading="lazy" />
                </div>
                <div className="p-6">
                  <h3 className="mb-1 text-lg font-bold text-gray-900 group-hover:text-[#0054A1]">{product.name}</h3>
                  <p className="mb-4 text-sm text-gray-600">{product.subtitle}</p>
                  <div className="flex items-center text-sm font-semibold text-[#0054A1]">
                    Bekijk product <ArrowRight className="ml-2 h-4 w-4" />
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
