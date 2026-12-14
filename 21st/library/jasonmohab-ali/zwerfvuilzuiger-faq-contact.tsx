"use client"

import { useState } from "react"

const faqs = [
  {
    question: "Wie gebruikt een professionele zwerfvuilzuiger?",
    answer: "Vooral gemeenten, reinigingsdiensten, aannemers, campings, parken en terreinbeheerders die dagelijks zwerfvuil verwijderen.",
  },
  {
    question: "Wat is het verschil tussen kopen, huren en leasen?",
    answer: "Kopen past bij structureel gebruik, huren bij tijdelijke inzet en leasen bij spreiding van investering en onderhoud.",
  },
  {
    question: "Waar kan de machine worden ingezet?",
    answer: "Op pleinen, straten, parken, fietspaden, bedrijfsterreinen, winkelgebieden en andere professionele buitenruimtes.",
  },
  {
    question: "Hoe kies ik de juiste uitvoering?",
    answer: "Kijk naar route, ondergrond, vuilsoort, werktijd, opvangvolume, ergonomie, waterfunctie en onderhoudsbehoefte.",
  },
  {
    question: "Waarom eerst een demo aanvragen?",
    answer: "Een demonstratie laat direct zien welke machine past bij de echte route, operator en dagelijkse werkzaamheden.",
  },
  {
    question: "Wanneer is onderhoud belangrijk?",
    answer: "Vanaf de eerste inzet. Goed onderhoud houdt zuigkracht, veiligheid, beschikbaarheid en levensduur op niveau.",
  },
]

export default function ZwerfvuilzuigerFaqContact() {
  const [sent, setSent] = useState(false)

  return (
    <section className="bg-gray-50 py-16 sm:py-20">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-[1fr_0.9fr] lg:px-8">
        <div>
          <span className="mb-4 inline-block bg-white px-4 py-2 text-xs font-black uppercase tracking-[0.2em] text-[#0054A1]">
            FAQ
          </span>
          <h2 className="mb-8 text-3xl font-black text-gray-950 sm:text-4xl">Vragen die een SEO-pagina moet beantwoorden</h2>
          <div className="grid gap-4">
            {faqs.map((faq) => (
              <article key={faq.question} className="border border-gray-200 bg-white p-5">
                <h3 className="text-lg font-black text-gray-950">{faq.question}</h3>
                <p className="mt-2 leading-relaxed text-gray-700">{faq.answer}</p>
              </article>
            ))}
          </div>
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault()
            setSent(true)
          }}
          className="border border-gray-200 bg-white p-6 shadow-sm"
        >
          <h3 className="text-2xl font-black text-gray-950">Contact opnemen</h3>
          <p className="mt-2 text-sm leading-relaxed text-gray-600">
            Deel uw toepassing. Dan kan Cleantotaal gericht adviseren over machine, uitvoering, demo en service.
          </p>
          <div className="mt-6 grid gap-4">
            <input required name="name" placeholder="Naam" className="h-12 border border-gray-300 px-4 text-sm outline-none focus:border-[#0054A1]" />
            <input name="company" placeholder="Organisatie" className="h-12 border border-gray-300 px-4 text-sm outline-none focus:border-[#0054A1]" />
            <input required type="email" name="email" placeholder="E-mail" className="h-12 border border-gray-300 px-4 text-sm outline-none focus:border-[#0054A1]" />
            <input name="phone" placeholder="Telefoon" className="h-12 border border-gray-300 px-4 text-sm outline-none focus:border-[#0054A1]" />
            <textarea name="message" placeholder="Waar wilt u de machine inzetten?" className="min-h-32 border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#0054A1]" />
          </div>
          <button type="submit" className="mt-6 h-12 w-full bg-[#0054A1] text-sm font-black uppercase tracking-widest text-white hover:bg-[#003d7a]">
            Verstuur aanvraag
          </button>
          {sent && <p className="mt-4 text-sm font-bold text-[#4f8f24]">Bedankt, de aanvraag is vastgelegd in deze demo.</p>}
        </form>
      </div>
    </section>
  )
}
