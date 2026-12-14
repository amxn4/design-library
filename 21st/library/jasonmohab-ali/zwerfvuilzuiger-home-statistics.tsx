const stats = [
  { value: "200+", label: "Gemeenten en industriele klanten in de Benelux" },
  { value: "68 dB", label: "Geluidsniveau, tot 50% stiller dan dieselmachines" },
  { value: "96%", label: "CO2-reductie ten opzichte van dieseltechnologie" },
  { value: "30+", label: "Jaar ervaring in professionele reinigingsoplossingen" },
]

export default function ZwerfvuilzuigerHomeStatistics() {
  return (
    <section className="bg-[#0054A1] py-16">
      <div className="container mx-auto px-4">
        <div className="grid gap-8 text-center text-white md:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.value}>
              <div className="mb-2 text-5xl font-black">{stat.value}</div>
              <div className="text-sm text-white/80">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
