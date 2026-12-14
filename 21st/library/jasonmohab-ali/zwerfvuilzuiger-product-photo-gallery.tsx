import Image from "next/image"

const images = [
  ["/images/aria-120-action-industrial.png", "Aria 120 in gebruik bij industriele locatie"],
  ["/images/aria-120-action-waterside.png", "Aria 120 langs waterweg in stadspark"],
  ["/images/aria-120-action-park.png", "Aria 120 in gebruik bij groengebied"],
  ["/images/aria-120-action-willow.png", "Aria 120 bij waterweg met wilgenbomen"],
  ["/images/aria-120-action-fence.png", "Aria 120 bij waterweg met hekwerk"],
  ["/images/aria-120-action-canal.png", "Aria 120 in gebruik langs kanaal"],
]

export default function ZwerfvuilzuigerProductPhotoGallery() {
  return (
    <section className="bg-muted/30 py-20">
      <div className="container mx-auto px-4">
        <div className="mb-12 text-center">
          <span className="mb-4 inline-block text-sm font-bold uppercase tracking-widest text-[#0054A1]">In Actie</span>
          <h2 className="mb-4 text-3xl font-bold text-foreground md:text-4xl">Aria 120 in verschillende omgevingen</h2>
          <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
            Van stadsparken tot industriele locaties: de machine is veelzijdig inzetbaar.
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {images.map(([src, alt]) => (
            <div key={src} className="group relative aspect-[4/3] overflow-hidden bg-card">
              <Image src={src} alt={alt} fill className="object-cover transition-transform group-hover:scale-105" loading="lazy" quality={75} />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
