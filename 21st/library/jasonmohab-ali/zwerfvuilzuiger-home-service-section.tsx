import Link from "next/link"
import { Award, Clock, Phone, Wrench } from "lucide-react"

const services = [
  { title: "24/7 Bereikbaar", text: "Dag en nacht service voor al uw reinigingsmachines", icon: Clock, color: "#0054A1" },
  { title: "AMTEK Keurmeesters", text: "Gecertificeerde technici voor professioneel onderhoud", icon: Award, color: "#10A7DE" },
  { title: "Volledig Onderhoud", text: "Van preventief onderhoud tot complete reparaties", icon: Wrench, color: "#92C312" },
]

export default function ZwerfvuilzuigerHomeServiceSection() {
  return (
    <section className="bg-white py-24 lg:py-32">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-16 lg:grid-cols-2">
          <div>
            <span className="mb-6 inline-block text-sm font-bold uppercase tracking-widest text-[#0054A1]">Onze Service</span>
            <h2 className="mb-8 text-4xl font-bold text-foreground md:text-5xl">24/7 Service & AMTEK-Gecertificeerd</h2>
            <p className="mb-12 text-lg leading-relaxed text-muted-foreground">
              Cleantotaal heeft een eigen 24/7 serviceafdeling en AMTEK-keurmeesters voor onderhoud, reparaties en
              professionele ondersteuning.
            </p>
            <div className="mb-12 space-y-6">
              {services.map((service) => (
                <div key={service.title} className="flex gap-6 border border-gray-200 p-6 hover:border-[#0054A1]">
                  <div className="flex h-16 w-16 flex-shrink-0 items-center justify-center" style={{ backgroundColor: service.color }}>
                    <service.icon className="h-8 w-8 text-white" />
                  </div>
                  <div>
                    <h3 className="mb-2 text-xl font-bold text-foreground">{service.title}</h3>
                    <p className="text-muted-foreground">{service.text}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex flex-col gap-4 sm:flex-row">
              <Link href="/service" className="inline-flex h-14 items-center justify-center bg-[#0054A1] px-8 text-white hover:bg-[#003d7a]">
                Meer over Service
              </Link>
              <a href="tel:+31786106082" className="inline-flex h-14 items-center justify-center border-2 border-[#0054A1] px-8 text-[#0054A1] hover:bg-[#0054A1] hover:text-white">
                <Phone className="mr-2 h-5 w-5" /> Direct Bellen
              </a>
            </div>
          </div>
          <div className="relative">
            <div className="aspect-video overflow-hidden border-4 border-[#0054A1]">
              <iframe src="https://www.youtube.com/embed/5hgmFOU2fxw" title="Cleantotaal Service Video" allowFullScreen className="h-full w-full" />
            </div>
            <div className="absolute -bottom-8 -left-8 border-4 border-[#0054A1] bg-white p-8">
              <div className="mb-2 text-5xl font-bold text-[#0054A1]">24/7</div>
              <div className="text-sm uppercase tracking-wider text-muted-foreground">Service</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
