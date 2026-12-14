const products = [
  {
    name: "Aria 120",
    image: "/images/products/Aria-120-Immagine-in-evidenza-3.webp",
    href: "/producten/aria-120",
    suitableFor: "Smallere routes, scholen, parken en plekken met beperkte doorgang.",
    idealUse: "Compacte dagelijkse inzet.",
  },
  {
    name: "Aria 120 Super",
    image: "/images/products/Aria-120-Super_45-3.webp",
    href: "/producten/aria-120-super",
    suitableFor: "Teams die veel met de zuigslang werken.",
    idealUse: "Compact werk met extra ergonomische ondersteuning.",
  },
  {
    name: "Aria 240",
    image: "/images/products/ARIA_01.webp",
    href: "/producten/aria-240",
    suitableFor: "Gemeenten, reinigingsdiensten en bedrijventerreinen.",
    idealUse: "Langere zwerfvuilroutes en vaste dagrondes.",
  },
  {
    name: "Aria 240 Hydro",
    image: "/images/products/aria-hydro.webp",
    href: "/producten/aria-240-hydro",
    suitableFor: "Routes waar droog en nat reinigen samenkomen.",
    idealUse: "Hardere ondergronden en extra reinigingsbehoefte.",
  },
  {
    name: "Ariamatic 240",
    image: "/images/products/Ariamatic-240-Immagine-in-evidenza.webp",
    href: "/producten/ariamatic",
    suitableFor: "Organisaties die slimme operatorondersteuning willen onderzoeken.",
    idealUse: "Routes waar Follow Me-ondersteuning relevant is.",
  },
]

export default function ZwerfvuilzuigerProductChoiceSection() {
  return (
    <section className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-12 max-w-3xl text-center">
          <span className="mb-4 inline-block bg-[#0054A1] px-4 py-2 text-xs font-black uppercase tracking-[0.2em] text-white">
            Productkeuze
          </span>
          <h2 className="text-3xl font-black text-gray-950 sm:text-4xl">
            Welke zwerfvuilzuiger past bij jouw situatie?
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-gray-700">
            Kies op routebreedte, vuiltype, capaciteit, ergonomie en opties zoals waterfunctie of robotische ondersteuning.
          </p>
        </div>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-5">
          {products.map((product) => (
            <article key={product.name} className="flex h-full flex-col border border-gray-200 bg-white shadow-sm">
              <a href={product.href} className="block bg-white p-6">
                <img src={product.image} alt={product.name} className="mx-auto h-44 w-full object-contain" />
              </a>
              <div className="flex flex-1 flex-col p-5">
                <h3 className="text-xl font-black text-gray-950">{product.name}</h3>
                <p className="mt-3 text-sm leading-relaxed text-gray-700">{product.suitableFor}</p>
                <p className="mt-3 border-l-4 border-[#8dc149] bg-gray-50 p-3 text-sm font-semibold text-gray-700">{product.idealUse}</p>
                <a href={product.href} className="mt-5 inline-flex h-11 items-center justify-center bg-[#0054A1] px-4 text-sm font-black uppercase tracking-widest text-white">
                  Vraag advies over dit model
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
