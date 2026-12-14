const rows = [
  {
    option: "Kopen",
    bestWhen: "Je de machine structureel gebruikt op vaste routes.",
    benefit: "Eigendom en volledige beschikbaarheid voor dagelijks of wekelijks gebruik.",
  },
  {
    option: "Huren",
    bestWhen: "Je tijdelijk extra capaciteit nodig hebt of eerst praktijkervaring wilt opdoen.",
    benefit: "Flexibel inzetten zonder directe investering.",
  },
  {
    option: "Leasen",
    bestWhen: "Je professioneel wilt werken en de investering liever spreidt.",
    benefit: "Vast maandbedrag en voorspelbare inzet voor langere termijn.",
  },
]

export default function ZwerfvuilzuigerBuyOptionsTable() {
  return (
    <section className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-3xl">
          <h2 className="text-3xl font-black text-gray-950 sm:text-4xl">
            Een zwerfvuilzuiger kopen, huren of leasen bij Cleantotaal
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-gray-700">
            Niet elke situatie vraagt direct om aankoop. Vergelijk de inzetvorm op gebruik, looptijd en budget.
          </p>
        </div>
        <div className="overflow-hidden border border-gray-200">
          <div className="hidden grid-cols-[0.7fr_1.2fr_1.2fr] bg-[#0054A1] text-sm font-black uppercase tracking-widest text-white md:grid">
            <div className="p-4">Optie</div>
            <div className="p-4">Beste keuze wanneer</div>
            <div className="p-4">Voordeel</div>
          </div>
          {rows.map((row) => (
            <div key={row.option} className="grid border-t border-gray-200 bg-white md:grid-cols-[0.7fr_1.2fr_1.2fr]">
              <div className="p-4 font-black text-[#0054A1]">{row.option}</div>
              <div className="p-4 text-gray-700">{row.bestWhen}</div>
              <div className="p-4 text-gray-700">{row.benefit}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
