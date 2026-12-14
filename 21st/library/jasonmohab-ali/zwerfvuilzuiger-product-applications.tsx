import { Building2, Factory, ParkingSquare, Palmtree, TreePine } from "lucide-react"

const applications = [
  { title: "Industrieel", icon: Factory },
  { title: "Stedelijke gebieden", icon: Building2 },
  { title: "Parken en groengebieden", icon: TreePine },
  { title: "Straten en parkeerplaatsen", icon: ParkingSquare },
  { title: "Toeristische locaties", icon: Palmtree },
]

export default function ZwerfvuilzuigerProductApplications() {
  return (
    <section className="bg-muted/30 py-16">
      <div className="container mx-auto px-4">
        <div className="mb-12 text-center">
          <span className="mb-4 inline-block text-sm font-bold uppercase tracking-widest text-[#0054A1]">
            Toepassingsgebieden
          </span>
          <h2 className="mb-4 text-3xl font-bold text-foreground md:text-4xl">Perfect voor elke omgeving</h2>
          <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
            Een compacte elektrische straatstofzuiger is breed inzetbaar voor professionele reiniging.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          {applications.map((app) => (
            <div key={app.title} className="group border border-border bg-card p-6 text-center hover:border-[#0054A1]">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center bg-gradient-to-br from-[#0054A1] to-[#10A7DE] transition-transform group-hover:scale-110">
                <app.icon className="h-6 w-6 text-white" />
              </div>
              <h3 className="text-base font-bold text-card-foreground">{app.title}</h3>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
