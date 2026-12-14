const sections = [
  {
    title: "Het probleem wanneer zwerfafval handmatig wordt opgeruimd",
    text: "Handmatig prikken en vegen wordt traag, fysiek zwaar en lastig planbaar zodra routes groter worden of vaker terugkomen.",
    items: [
      "Personeel is lang bezig met repeterend opruimwerk.",
      "Centra, parken en bedrijfsterreinen ogen snel weer rommelig.",
      "Handmatig werk belast rug, schouders en armen.",
      "Grote terreinen zijn lastig structureel schoon te houden.",
    ],
  },
  {
    title: "Wat gebeurt er als je geen zwerfvuilzuiger gebruikt?",
    text: "Zwerfafvalbeheer blijft afhankelijk van veel handwerk en losse rondes. Daardoor wordt grip houden op planning, uitstraling en klachten moeilijker.",
    items: [
      "Opruimrondes kosten meer arbeidstijd dan nodig.",
      "Klachten over zichtbaar zwerfvuil blijven sneller terugkomen.",
      "De uitstraling van terrein of openbare ruimte gaat achteruit.",
      "Teams houden minder tijd over voor andere onderhoudstaken.",
    ],
  },
  {
    title: "De oplossing: efficient zwerfafval opruimen met een zwerfvuilzuiger",
    text: "Een professionele zwerfvuilzuiger ondersteunt de dagelijkse opruimronde door los afval sneller en met minder fysieke belasting te verzamelen.",
    items: [
      "Sneller opruimen op pleinen, parken, scholen en bedrijfsterreinen.",
      "Minder handmatig prikken en minder fysieke belasting.",
      "Meer grip op terugkerende schoonmaakrondes.",
      "Keuze uit compact, hydro, super en robotisch ondersteund.",
    ],
  },
]

export default function ZwerfvuilzuigerProblemSolution() {
  return (
    <section className="bg-gray-50 py-16 sm:py-20">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 lg:px-8">
        {sections.map((section) => (
          <article key={section.title} className="border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-3xl font-black text-gray-950 sm:text-4xl">{section.title}</h2>
            <p className="mt-4 text-lg leading-relaxed text-gray-700">{section.text}</p>
            <div className="mt-6 grid gap-3 md:grid-cols-2">
              {section.items.map((item) => (
                <p key={item} className="border-l-4 border-[#8dc149] bg-gray-50 p-4 leading-relaxed text-gray-700">
                  {item}
                </p>
              ))}
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
