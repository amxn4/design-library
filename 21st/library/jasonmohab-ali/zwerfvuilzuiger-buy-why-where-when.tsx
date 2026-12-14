const blocks = [
  {
    title: "Waar koop je een professionele zwerfvuilzuiger?",
    text: "Een zwerfvuilzuiger koop je niet alleen op prijs. Je koopt vooral zekerheid dat de machine past bij jouw toepassing, operators, ondergrond en onderhoudsproces.",
    items: ["Advies op basis van route en vuilbeeld.", "Demonstratie of uitleg voor definitieve keuze.", "Service, onderhoud, onderdelen en bereikbaarheid."],
  },
  {
    title: "Waarom een zwerfvuilzuiger kopen?",
    text: "Kopen is interessant wanneer zwerfafval structureel terugkomt en je controle wilt houden over planning, beschikbaarheid en inzet.",
    items: ["Sneller werken op terugkerende rondes.", "Minder handmatig prikken en vegen.", "Eigen materieel beschikbaar wanneer de route daarom vraagt."],
  },
  {
    title: "Wanneer is een zwerfvuilzuiger kopen de beste keuze?",
    text: "Kopen is logisch wanneer de machine vaak terugkomt in de planning en onderdeel wordt van het vaste materieel.",
    items: ["Dagelijks of wekelijks gebruik.", "Groot terrein of vaste openbare route.", "Eigen schoonmaakploeg of gemeentelijk team."],
  },
]

export default function ZwerfvuilzuigerBuyWhyWhereWhen() {
  return (
    <section className="bg-gray-50 py-16 sm:py-20">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 lg:grid-cols-3 lg:px-8">
        {blocks.map((block) => (
          <article key={block.title} className="border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-2xl font-black text-gray-950">{block.title}</h2>
            <p className="mt-4 leading-relaxed text-gray-700">{block.text}</p>
            <ul className="mt-5 space-y-3">
              {block.items.map((item) => (
                <li key={item} className="border-l-4 border-[#0054A1] bg-gray-50 p-3 text-sm font-semibold text-gray-700">
                  {item}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  )
}
