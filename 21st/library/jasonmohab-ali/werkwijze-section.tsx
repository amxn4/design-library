'use client'

import { FileText, Phone, Calendar, FileCheck, Wrench } from 'lucide-react'
import Image from 'next/image'

const steps = [
  {
    icon: FileText,
    title: 'Aanvraag offerte',
    description: 'Bij KH Installaties maken we het eenvoudig om een vrijblijvende offerte aan te vragen via onze website of telefonisch. Geef uw specifieke wensen en projectdetails aan, zodat we u gericht kunnen helpen.'
  },
  {
    icon: Phone,
    title: 'Telefonisch contact',
    description: 'Zodra uw aanvraag binnen is, nemen wij telefonisch contact op om uw situatie en wensen te bespreken. Tijdens dit gesprek bespreken we de belangrijkste punten en beantwoorden we eventuele vragen.'
  },
  {
    icon: Calendar,
    title: 'Afspraak op locatie',
    description: 'We plannen een afspraak in op uw locatie om uw situatie te bekijken. Dit stelt ons in staat een voorstel te doen dat aansluit op de behoeften van uw organisatie en de technische mogelijkheden.'
  },
  {
    icon: FileCheck,
    title: 'Vakkundige offerte',
    description: 'Binnen korte tijd ontvangt u van ons een heldere en complete offerte, afgestemd op de specifieke eisen van uw project. We houden hierbij rekening met budget, planning en zakelijke prioriteiten.'
  },
  {
    icon: Wrench,
    title: 'Montage afspraak',
    description: 'Na uw akkoord plannen we direct een montageafspraak in. Ons team van ervaren monteurs zorgt voor een efficiënte en zorgvuldige installatie die aan al uw verwachtingen voldoet.'
  }
]

export function WerkwijzeSection() {
  return (
    <section className="py-20 bg-gradient-to-br from-muted/30 to-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="gradient-text-kh">Werkwijze</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Van aanvraag tot installatie: zo werken wij voor u
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-8 mb-16">
          {steps.map((step, index) => (
            <div
              key={index}
              className="relative group"
            >
              {/* Connecting line */}
              {index < steps.length - 1 && (
                <div className="hidden lg:block absolute top-16 left-[60%] w-[80%] h-0.5 bg-gradient-to-r from-primary via-primary/50 to-transparent z-0" />
              )}

              {/* Step card */}
              <div className="relative bg-white rounded-2xl p-6 shadow-premium hover:shadow-premium-lg transition-all duration-300 border border-border group-hover:border-primary/30 z-10">
                <div className="mb-4">
                  <div className="w-16 h-16 rounded-xl bg-gradient-kh flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                    <step.icon className="w-8 h-8 text-white" />
                  </div>
                  <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-bold text-lg absolute -top-3 -right-3 shadow-lg">
                    {index + 1}
                  </div>
                </div>
                <h3 className="font-bold text-lg mb-3 text-foreground group-hover:text-primary transition-colors">
                  {step.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Image section */}
        <div className="relative h-[400px] rounded-3xl overflow-hidden shadow-2xl">
          <Image
            src="/images/eenvoudig-installeren.jpg"
            alt="KH Installaties team bij installatie"
            fill
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent flex items-end">
            <div className="p-8 text-white">
              <h3 className="text-2xl md:text-3xl font-bold mb-2">
                Eenvoudig installeren?
              </h3>
              <p className="text-lg text-white/90">
                De installatie van een airconditioningsysteem door KH Installaties biedt het voordeel van verhoogd comfort en welzijn, omdat het zorgt voor een aangename temperatuur en optimale luchtvochtigheid in de ruimte, wat bijdraagt aan een aangenamer binnenklimaat.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default WerkwijzeSection;
