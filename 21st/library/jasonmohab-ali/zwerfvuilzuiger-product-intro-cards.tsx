import { Sparkles, Wind, Zap } from "lucide-react"

const cards = [
  {
    title: "Krachtige Zuigkracht",
    text: "1060W vermogen vangt afval op, van sigarettenpeuken tot blikjes en bladeren.",
    icon: Zap,
  },
  {
    title: "Fluisterstil",
    text: "Met 68 dB(A) geluidsniveau reinigt u zonder overlast, ook in drukke gebieden.",
    icon: Wind,
  },
  {
    title: "Zuivere Lucht",
    text: "Het filtersysteem vangt fijnstof en geeft alleen schone lucht terug.",
    icon: Sparkles,
  },
]

export default function ZwerfvuilzuigerProductIntroCards() {
  return (
    <section className="bg-background py-20">
      <div className="container mx-auto px-4">
        <div className="mx-auto mb-16 max-w-4xl text-center">
          <span className="mb-4 inline-block text-sm font-bold uppercase tracking-widest text-[#0054A1]">
            De Uitdaging van Vandaag
          </span>
          <h2 className="mb-6 text-3xl font-bold text-foreground md:text-4xl">Verbetering van de Levenskwaliteit</h2>
          <p className="text-lg leading-relaxed text-muted-foreground">
            Elektrische zwerfvuilzuigers helpen openbare ruimtes schoner, stiller en aantrekkelijker te maken, zonder
            uitstoot en met minder fysieke belasting voor de operator.
          </p>
        </div>
        <div className="grid gap-8 md:grid-cols-3">
          {cards.map((card) => (
            <div key={card.title} className="bg-card p-8 text-center shadow-lg">
              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center bg-gradient-to-br from-[#0054A1] to-[#10A7DE]">
                <card.icon className="h-8 w-8 text-white" />
              </div>
              <h3 className="mb-3 text-xl font-bold text-card-foreground">{card.title}</h3>
              <p className="text-muted-foreground">{card.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
