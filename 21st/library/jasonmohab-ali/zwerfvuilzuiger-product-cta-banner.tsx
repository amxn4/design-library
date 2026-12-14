import Link from "next/link"

export default function ZwerfvuilzuigerProductCtaBanner() {
  return (
    <section className="bg-gradient-to-r from-[#0054A1] to-[#10A7DE] py-16">
      <div className="container mx-auto px-4">
        <div className="flex flex-col items-center justify-between gap-8 lg:flex-row">
          <div className="text-center lg:text-left">
            <h2 className="mb-4 text-3xl font-bold text-white md:text-4xl">Klaar om de Aria 120 te ervaren?</h2>
            <p className="max-w-xl text-lg text-white/90">
              Vraag een gratis demo aan en ontdek hoe de Aria 120 uw reinigingsefficientie kan verbeteren.
            </p>
          </div>
          <div className="flex flex-col gap-4 sm:flex-row">
            <Link href="/demo-aanvragen" className="inline-flex h-14 items-center justify-center bg-white px-8 font-bold text-[#0054A1] hover:bg-gray-100">
              Demo Aanvragen
            </Link>
            <Link href="/contact" className="inline-flex h-14 items-center justify-center border-2 border-white bg-transparent px-8 font-bold text-white hover:bg-white/10">
              Contact Opnemen
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
