import { Wind, Flame, Droplet, Thermometer, Zap } from "lucide-react"
import Link from "next/link"

const services = [
  { icon: Wind, label: "AIRCO", href: "/airco-advies" },
  { icon: Flame, label: "CV", href: "/cv-ketel-advies" },
  { icon: Droplet, label: "BOILER", href: "/producten?category=Boiler" },
  { icon: Thermometer, label: "WARMTEPOMPEN", href: "/intergas-xtend" },
]

export function ServiceIcons() {
  return (
    <section className="py-12 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {services.map((service, index) => {
            const Icon = service.icon
            return (
              <Link
                key={index}
                href={service.href}
                className="flex flex-col items-center justify-center p-6 bg-white rounded-lg shadow-sm hover:shadow-md transition-all group hover:-translate-y-1"
              >
                <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-3 group-hover:bg-primary/20 transition-colors">
                  <Icon className="w-10 h-10 text-primary" />
                </div>
                <span className="text-sm font-semibold text-center text-foreground group-hover:text-primary transition-colors">
                  {service.label}
                </span>
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export default ServiceIcons;
