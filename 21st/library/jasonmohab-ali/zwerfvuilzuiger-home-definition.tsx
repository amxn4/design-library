import { CheckCircle2 } from "lucide-react"

const points = [
  "68 dB(A) geluidsniveau",
  "100% elektrisch",
  "CO2-neutraal",
  "10-16 uur werktijd",
  "Geen uitlaatgassen",
  "Onderhoudsarm",
]

export default function ZwerfvuilzuigerHomeDefinition() {
  return (
    <section className="bg-muted/30 py-24">
      <div className="container mx-auto px-4">
        <div className="mx-auto mb-12 max-w-3xl text-center">
          <span className="mb-4 inline-block bg-[#0054A1]/10 px-4 py-2 text-sm font-bold uppercase tracking-wide text-[#0054A1]">
            Elektrische Reinigingstechnologie
          </span>
          <h2 className="mb-4 text-4xl font-black text-foreground">Wat is een Elektrische Zwerfvuilzuiger?</h2>
          <div className="mx-auto mb-4 h-1 w-24 bg-gradient-to-r from-[#0054A1] to-[#10A7DE]" />
          <p className="text-sm text-muted-foreground">Laatst bijgewerkt: april 2026</p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-8 shadow-sm md:p-12">
          <p className="mb-8 text-lg leading-relaxed text-muted-foreground">
            Een <strong className="text-foreground">elektrische zwerfvuilzuiger</strong> is een volledig elektrisch
            reinigingsapparaat dat vuil opzuigt via luchttechnologie. In tegenstelling tot traditionele diesel- of
            benzinemachines zijn ze <strong className="text-foreground">100% emissievrij</strong>, stil en effectief
            voor sigarettenpeuken, zand, bladeren en zwerfvuil in stadscentra.
          </p>

          <div className="mb-8 grid gap-6 md:grid-cols-2">
            <div className="rounded-xl bg-muted/50 p-6">
              <h3 className="mb-3 text-lg font-bold text-foreground">Hoe werkt het?</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                De machine zuigt vuil op in een opvangbak. De lucht wordt door filters geleid, zodat ook fijnstof wordt
                vastgehouden. De operator werkt met een slang bij de machine, wat nauwkeurig en ergonomisch reinigen
                mogelijk maakt.
              </p>
            </div>
            <div className="rounded-xl bg-muted/50 p-6">
              <h3 className="mb-3 text-lg font-bold text-foreground">Voor wie?</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Voor gemeenten, reinigingsbedrijven, hoveniers en terreinbeheerders die straten, parken,
                winkelgebieden, trottoirs en historische locaties stil en emissievrij willen reinigen.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-4">
            {points.map((point) => (
              <div key={point} className="flex items-center gap-2 rounded-full bg-[#0054A1]/5 px-4 py-2">
                <CheckCircle2 className="h-4 w-4 text-[#0054A1]" />
                <span className="text-sm font-medium text-foreground">{point}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
