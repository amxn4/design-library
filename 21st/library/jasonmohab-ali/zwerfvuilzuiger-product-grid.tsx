type Product = {
  name: string
  description: string
  href: string
  image: string
  specs: string[]
}

const products: Product[] = [
  {
    name: "Aria 120 Basis",
    description: "Compacte elektrische zwerfvuilzuiger voor kleinere routes, parken en smalle doorgangen.",
    href: "/producten/aria-120",
    image: "/images/products/Aria-120-Immagine-in-evidenza-3.webp",
    specs: ["120L opvangbak", "6 tot 8 uur werktijd", "Compact en wendbaar"],
  },
  {
    name: "Aria 120 Super",
    description: "Compact model met mechanische slangondersteuning en automatische filterreiniging.",
    href: "/producten/aria-120-super",
    image: "/images/products/Aria-120-Super_45-3.webp",
    specs: ["120L opvangbak", "AIR BLAST filter", "Mechanische ondersteuning"],
  },
  {
    name: "Aria 240 Basis",
    description: "Professionele zwerfvuilzuiger voor dagelijkse stadsreiniging en langere routes.",
    href: "/producten/aria-240",
    image: "/images/products/ARIA_01.webp",
    specs: ["240L opvangbak", "Lange werktijd", "Stil elektrisch gebruik"],
  },
  {
    name: "Aria 240 Super",
    description: "Krachtige uitvoering met mechanische arm en automatische filterreiniging.",
    href: "/producten/aria-240-super",
    image: "/images/products/Aria-240-Super_2024_Overview-copia-1.webp",
    specs: ["240L opvangbak", "Mechanische arm", "AIR BLAST filter"],
  },
  {
    name: "Aria 240 Hydro",
    description: "Elektrische zwerfvuilzuiger met watertank voor hardnekkig vuil op straatniveau.",
    href: "/producten/aria-240-hydro",
    image: "/images/products/aria-hydro.webp",
    specs: ["240L opvangbak", "100L watertank", "Medium-druk waterlans"],
  },
  {
    name: "Aria 240 Super Hydro",
    description: "Meest complete Aria-uitvoering voor zware reiniging met water en armondersteuning.",
    href: "/producten/aria-240-super-hydro",
    image: "/images/products/aria-240-super-hydro/Aria 240 super hydro.webp",
    specs: ["240L opvangbak", "Waterfunctie", "Voor intensief gebruik"],
  },
  {
    name: "Ariamatic 240",
    description: "Autonome zwerfvuilzuiger met Follow Me-technologie voor ergonomisch werken.",
    href: "/producten/ariamatic",
    image: "/images/products/Ariamatic-240-Immagine-in-evidenza.webp",
    specs: ["Follow Me", "Slimme ondersteuning", "Voor lange routes"],
  },
  {
    name: "Ariamatic 240 Super",
    description: "Robotische uitvoering met extra ondersteuning voor professioneel dagelijks gebruik.",
    href: "/producten/ariamatic-240-super",
    image: "/images/products/Ariamatic-SUPER-Immagine-in-evidenza.webp",
    specs: ["Follow Me", "Mechanische arm", "AIR BLAST filter"],
  },
  {
    name: "Itala 135 BT",
    description: "Compacte elektrische stoepveger voor trottoirs, pleinen en winkelgebieden.",
    href: "/producten/itala-135",
    image: "/images/products/Itala-135-Immagine-in-evidenza-2-600x573.webp",
    specs: ["135L opvangbak", "Stoep en straat", "Wendbaar ontwerp"],
  },
  {
    name: "Itala 135 BT Mowing",
    description: "Stoepveger met maaifunctie voor onderhoud van randen, groenstroken en verharding.",
    href: "/producten/itala-135-bt-mowing",
    image: "/images/products/Itala-135-BT-Immagine.webp",
    specs: ["135L opvangbak", "Maaifunctie", "Voor groenonderhoud"],
  },
]

export default function ZwerfvuilzuigerProductGrid() {
  return (
    <section className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <span className="mb-4 inline-block bg-[#0054A1] px-4 py-2 text-xs font-black uppercase tracking-[0.2em] text-white">
            Ons assortiment
          </span>
          <h2 className="text-3xl font-black text-gray-950 sm:text-5xl">Elektrische reinigingsmachines</h2>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-gray-600 sm:text-lg">
            Tien machines voor gemeenten, reinigingsbedrijven en terreinbeheerders. Geen losse prijslijst, wel gericht advies per route en toepassing.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {products.map((product) => (
            <article key={product.name} className="group flex h-full flex-col border border-gray-200 bg-white transition hover:border-[#0054A1] hover:shadow-xl">
              <a href={product.href} className="block bg-white p-6">
                <img src={product.image} alt={product.name} className="mx-auto h-44 w-full object-contain transition duration-300 group-hover:scale-105" />
              </a>
              <div className="flex flex-1 flex-col p-5">
                <h3 className="text-lg font-black text-gray-950">{product.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-600">{product.description}</p>
                <ul className="mt-4 flex-1 space-y-2">
                  {product.specs.map((spec) => (
                    <li key={spec} className="flex items-center gap-2 text-sm text-gray-700">
                      <span className="h-1.5 w-1.5 bg-[#0054A1]" />
                      {spec}
                    </li>
                  ))}
                </ul>
                <a href={product.href} className="mt-5 inline-flex h-11 items-center justify-center bg-[#0054A1] px-4 text-sm font-black uppercase tracking-widest text-white transition hover:bg-[#003d7a]">
                  Bekijk details
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
