import Image from "next/image"

const applications = [
  {
    title: "Stadscentra",
    subtitle: "Professioneel & stil reinigen",
    image: "/images/productimages/aria-plein.webp",
    alt: "Aria 240 elektrische zwerfvuilzuiger reinigt stadsplein in Nederland",
  },
  {
    title: "Waterkanten",
    subtitle: "Emissievrij reinigen",
    image: "/images/productimages/aria-erasmusbrug-skyline.webp",
    alt: "Aria 240 zwerfvuilzuiger bij Erasmusbrug Rotterdam skyline",
  },
  {
    title: "Parken & Groen",
    subtitle: "Stil & efficient",
    image: "/images/productimages/aria-maas-boom.webp",
    alt: "Aria 240 elektrische reinigingsmachine in parkgebied langs de Maas",
  },
]

export default function ZwerfvuilzuigerHomeApplicationGallery() {
  return (
    <section className="bg-white py-24">
      <div className="container mx-auto px-4">
        <div className="grid gap-6 md:grid-cols-3">
          {applications.map((item) => (
            <div key={item.title} className="group relative h-80 overflow-hidden bg-black">
              <Image
                src={item.image}
                alt={item.alt}
                fill
                className="object-cover opacity-90 transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
                quality={75}
                sizes="(max-width: 768px) 100vw, 33vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                <p className="mb-1 text-xl font-bold">{item.title}</p>
                <p className="text-sm text-white/90">{item.subtitle}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
