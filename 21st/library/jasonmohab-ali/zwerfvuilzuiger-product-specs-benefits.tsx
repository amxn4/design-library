import { Battery, Check, Droplets, Gauge, Volume2 } from "lucide-react"

const stats = [
  { value: "6-8u", label: "Werktijd", icon: Battery },
  { value: "1060W", label: "Zuigkracht", icon: Gauge },
  { value: "68 dB", label: "Geluidsniveau", icon: Volume2 },
  { value: "120L", label: "Opvangbak", icon: Droplets },
]

const benefits = [
  "100% elektrisch en volledig emissievrij",
  "Lichtgewicht zuigslang voor comfort",
  "Filtersysteem voor fijnstof",
  "Ruime opvangcapaciteit",
  "Geschikt voor breed scala aan afval",
  "Compact formaat voor nauwe ruimtes",
]

const specs = [
  ["Opvangcapaciteit", "120 liter"],
  ["Filterreiniging", "Elektrisch"],
  ["Werktijd", "6-8 uur"],
  ["Max. snelheid", "6 km/u"],
  ["Geluidsniveau", "68 dB(A)"],
  ["Afmetingen", "1172 x 732 x 1557 mm"],
]

export default function ZwerfvuilzuigerProductSpecsBenefits() {
  return (
    <>
      <section className="bg-muted/30 py-16">
        <div className="container mx-auto grid gap-6 px-4 md:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="bg-card p-6 text-center shadow-md">
              <stat.icon className="mx-auto mb-4 h-10 w-10 text-[#0054A1]" />
              <div className="text-2xl font-bold text-card-foreground">{stat.value}</div>
              <div className="text-muted-foreground">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>
      <section className="bg-background py-20">
        <div className="container mx-auto grid gap-12 px-4 lg:grid-cols-2">
          <div>
            <h2 className="mb-8 text-3xl font-bold text-foreground">Voordelen</h2>
            <div className="space-y-4">
              {benefits.map((benefit) => (
                <div key={benefit} className="flex items-start gap-4">
                  <span className="mt-0.5 flex h-6 w-6 flex-shrink-0 items-center justify-center bg-[#0054A1]">
                    <Check className="h-4 w-4 text-white" />
                  </span>
                  <span className="text-muted-foreground">{benefit}</span>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h2 className="mb-8 text-3xl font-bold text-foreground">Specificaties</h2>
            <div className="bg-card p-6 shadow-lg">
              {specs.map(([label, value], index) => (
                <div key={label} className={`flex justify-between py-2 ${index !== specs.length - 1 ? "border-b border-border" : ""}`}>
                  <span className="text-muted-foreground">{label}</span>
                  <span className="font-semibold text-card-foreground">{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
