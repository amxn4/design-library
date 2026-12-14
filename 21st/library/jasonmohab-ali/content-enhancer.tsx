import Link from "next/link"

export type FaqItem = { question: string; answer: string }

export function FAQSection({
  title,
  subtitle,
  faqs,
  backgroundClass = "bg-muted/20",
}: {
  title: string
  subtitle?: string
  faqs: FaqItem[]
  backgroundClass?: string
}) {
  return (
    <section className={`py-16 ${backgroundClass}`}>
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold mb-3">{title}</h2>
            {subtitle && <p className="text-muted-foreground">{subtitle}</p>}
          </div>
          <div className="space-y-4">
            {faqs.map((faq, idx) => (
              <details
                key={idx}
                className="group bg-white rounded-xl border border-border overflow-hidden"
              >
                <summary className="flex items-center justify-between gap-4 p-5 cursor-pointer list-none">
                  <h3 className="font-semibold pr-4">{faq.question}</h3>
                  <span className="flex-shrink-0 w-8 h-8 rounded-full bg-[#0066CC]/10 text-[#0066CC] flex items-center justify-center group-open:rotate-45 transition-transform text-xl leading-none">
                    +
                  </span>
                </summary>
                <div className="px-5 pb-5 text-muted-foreground leading-relaxed">
                  {faq.answer}
                </div>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export function RelatedLinks({
  title = "Gerelateerde pagina's",
  links,
}: {
  title?: string
  links: Array<{ href: string; title: string; description: string }>
}) {
  return (
    <section className="py-12 bg-white border-t border-border">
      <div className="container mx-auto px-4">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl font-bold mb-6 text-center">{title}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="block bg-muted/30 hover:bg-muted/50 rounded-xl p-5 border border-border transition-colors"
              >
                <h3 className="font-bold mb-1">{link.title}</h3>
                <p className="text-sm text-muted-foreground">{link.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

// Standaard FAQ-set voor de meeste info/service-pagina's.
// Gebruikt als basis waar geen eigen FAQ-data is.
export const standaardFaqs: FaqItem[] = [
  {
    question: "Wat zijn de tarieven van KH Installaties?",
    answer:
      "Onze tarieven zijn transparant en vooraf bekend. Een standaard CV-ketel onderhoudsbeurt kost tussen €89 en €149. Een complete airco installatie start vanaf €1.899 inclusief montage en btw. We werken met vaste offertes zonder verrassingen achteraf.",
  },
  {
    question: "In welke regio is KH Installaties actief?",
    answer:
      "KH Installaties is gevestigd in Vierpolders en actief in Zuid-Holland, Noord-Holland en Utrecht. Binnen 30 km rond Vierpolders rekenen we geen voorrijkosten. Voor klussen buiten dit gebied maken we graag een offerte op maat.",
  },
  {
    question: "Hoe snel kan KH Installaties ter plaatse zijn bij een storing?",
    answer:
      "Bij storingen zijn we 24/7 bereikbaar op 085 902 59 07. In de regio Zuid-Holland zijn we vaak binnen 2 tot 4 uur ter plaatse. Klanten met een onderhoudscontract krijgen voorrang.",
  },
  {
    question: "Biedt KH Installaties garantie op de installatie?",
    answer:
      "Ja, op alle installaties geven wij standaard 5 jaar garantie. Daarnaast is de fabrieksgarantie van de fabrikant van toepassing — bij jaarlijks onderhoud vaak 10 jaar op de compressor of ketel.",
  },
]

// Standaard cross-link set: 3 links naar verwante kennisartikelen + diensten.
export const standaardRelatedLinks = [
  {
    href: "/kennis/kosten-airco-installatie",
    title: "Airco installatie: kosten 2026",
    description: "Opbouw van de prijs, opties en subsidies voor een complete airco.",
  },
  {
    href: "/kennis/cv-ketel-vervangen-kosten",
    title: "CV-ketel vervangen: kosten 2026",
    description: "Wat kost een nieuwe CV-ketel en wanneer is vervangen voordeliger?",
  },
  {
    href: "/afspraak-inplannen",
    title: "Afspraak inplannen",
    description: "Plan direct een afspraak met onze monteurs.",
  },
]

export default FAQSection;
