import Link from "next/link"
import { ArrowRight } from "lucide-react"

export default function ZwerfvuilzuigerHomeCtaSection() {
  return (
    <section className="relative overflow-hidden bg-[#0054A1] py-24 lg:py-32">
      <div className="container relative z-10 mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="mb-8 text-3xl font-bold text-white md:text-6xl">
            Klaar om over te stappen naar elektrisch reinigen?
          </h2>
          <p className="mx-auto mb-12 max-w-2xl text-xl leading-relaxed text-white/90">
            Vraag vandaag nog een vrijblijvende demonstratie aan en ontdek hoe onze elektrische reinigingsmachines uw
            werk kunnen verbeteren.
          </p>
          <div className="flex flex-col justify-center gap-4 sm:flex-row">
            <Link href="/contact#demo" className="inline-flex h-14 items-center justify-center bg-[#92C312] px-10 text-white hover:bg-[#7db33d]">
              Demo Aanvragen <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
            <Link href="/contact" className="inline-flex h-14 items-center justify-center border-2 border-white bg-transparent px-10 text-white hover:bg-white hover:text-[#0054A1]">
              Contact Opnemen
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
