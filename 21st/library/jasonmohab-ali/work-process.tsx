'use client'

import { FileText, Phone, MapPin, FileCheck, Wrench, ArrowRight, Sparkles } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

const steps = [
  {
    number: 1,
    icon: FileText,
    title: "Offerte aanvraag",
    description:
      "Vraag eenvoudig een vrijblijvende offerte aan via ons contactformulier, WhatsApp of telefonisch. Beschrijf uw wensen en situatie, dan nemen wij binnen 24 uur contact met u op.",
  },
  {
    number: 2,
    icon: Phone,
    title: "Persoonlijk advies",
    description:
      "Een van onze adviseurs neemt telefonisch contact met u op om uw situatie te bespreken. Wij luisteren naar uw wensen en geven een eerste indicatie van mogelijkheden en prijzen.",
  },
  {
    number: 3,
    icon: MapPin,
    title: "Locatie inspectie",
    description:
      "Voor een nauwkeurig advies plannen wij een afspraak op locatie. Onze specialist bekijkt de ruimte, meet op en bespreekt technische mogelijkheden. Kosteloos en vrijblijvend.",
  },
  {
    number: 4,
    icon: FileCheck,
    title: "Gedetailleerde offerte",
    description:
      "U ontvangt een heldere offerte met specificaties, capaciteitsberekeningen en verwachte kosten. Inclusief uitleg over garanties en mogelijke subsidies.",
  },
  {
    number: 5,
    icon: Wrench,
    title: "Vakkundige installatie",
    description:
      "Na akkoord plannen wij de montage op een voor u passende datum. Onze gecertificeerde monteurs voeren de installatie zorgvuldig uit volgens NEN-normen.",
  },
]

export function WorkProcess() {
  const [activeStep, setActiveStep] = useState<number | null>(null)
  const sectionRef = useRef<HTMLDivElement>(null)
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setIsVisible(true)
        }
      },
      { threshold: 0.1 }
    )

    if (sectionRef.current) {
      observer.observe(sectionRef.current)
    }

    return () => observer.disconnect()
  }, [])

  return (
    <section ref={sectionRef} className="py-20 md:py-28 bg-gradient-to-b from-white via-blue-50/30 to-white relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 right-10 w-72 h-72 bg-gradient-to-br from-primary/10 to-transparent rounded-full blur-3xl animate-float"></div>
        <div className="absolute bottom-40 left-10 w-96 h-96 bg-gradient-to-tr from-secondary/8 to-transparent rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-gradient-to-r from-primary/5 to-secondary/5 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }}></div>
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center mb-16 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-gradient-to-r from-primary/10 to-secondary/10 text-primary font-semibold text-sm uppercase tracking-wider mb-4 px-4 py-2 rounded-full">
            <Sparkles className="w-4 h-4" />
            <span>Onze werkwijze</span>
          </div>
          <h2 className="text-3xl md:text-5xl font-bold mb-6 text-foreground text-balance">
            Van eerste contact tot <span className="gradient-text">nazorg in 5 stappen</span>
          </h2>
          <p className="text-lg text-muted-foreground leading-relaxed">
            Een gestructureerde aanpak voor een zorgeloze ervaring. Wij begeleiden u door het hele proces, van advies
            tot installatie en daarbuiten.
          </p>
        </div>

        <div className="relative max-w-7xl mx-auto">
          {/* Animated connecting line */}
          <div className="hidden lg:block absolute top-24 left-[10%] right-[10%] h-2">
            <div className="relative h-full">
              <div className="absolute inset-0 bg-gradient-to-r from-primary/20 via-secondary/30 to-primary/20 rounded-full"></div>
              <div 
                className="absolute inset-0 bg-gradient-to-r from-primary to-secondary rounded-full transition-all duration-1000"
                style={{ 
                  width: isVisible ? '100%' : '0%',
                  opacity: isVisible ? 1 : 0
                }}
              ></div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 lg:gap-4 relative">
            {steps.map((step, index) => {
              const Icon = step.icon
              const isActive = activeStep === index
              
              return (
                <div 
                  key={step.number} 
                  className="relative"
                  style={{ 
                    opacity: isVisible ? 1 : 0,
                    transform: isVisible ? 'translateY(0)' : 'translateY(30px)',
                    transition: `opacity 0.6s ease-out ${index * 0.1}s, transform 0.6s ease-out ${index * 0.1}s`
                  }}
                  onMouseEnter={() => setActiveStep(index)}
                  onMouseLeave={() => setActiveStep(null)}
                >
                  <div className={`bg-white p-6 rounded-2xl h-full border-2 group cursor-pointer transition-all duration-500 ${
                    isActive 
                      ? 'border-primary shadow-premium-hover -translate-y-3 scale-105' 
                      : 'border-border/50 shadow-lg hover:border-primary/40 hover:-translate-y-2'
                  }`}>
                    {/* Step number badge with playful animation */}
                    <div className={`absolute -top-4 -right-4 w-14 h-14 rounded-2xl flex items-center justify-center font-bold text-xl shadow-xl transition-all duration-500 ${
                      isActive 
                        ? 'bg-gradient-to-br from-secondary to-primary text-white scale-125 rotate-12' 
                        : 'bg-gradient-to-br from-primary to-secondary text-white group-hover:scale-110 group-hover:rotate-6'
                    }`}>
                      <span className="relative z-10">{step.number}</span>
                      {isActive && (
                        <div className="absolute inset-0 bg-white/20 rounded-2xl animate-ping"></div>
                      )}
                    </div>

                    {/* Icon with background glow effect */}
                    <div className={`w-20 h-20 mx-auto mb-5 rounded-2xl flex items-center justify-center relative overflow-hidden transition-all duration-500 ${
                      isActive 
                        ? 'bg-gradient-to-br from-primary/20 to-secondary/20 scale-110' 
                        : 'bg-gradient-to-br from-primary/10 to-secondary/10 group-hover:scale-105'
                    }`}>
                      <div className={`absolute inset-0 bg-gradient-to-br from-primary/30 to-secondary/30 transition-opacity duration-300 ${
                        isActive ? 'opacity-100' : 'opacity-0'
                      }`}></div>
                      <Icon className={`w-10 h-10 relative z-10 transition-all duration-300 ${
                        isActive ? 'text-primary scale-110' : 'text-primary/80'
                      }`} />
                    </div>

                    {/* Content */}
                    <h3 className={`font-bold text-lg mb-3 text-center transition-colors duration-300 ${
                      isActive ? 'text-primary' : 'text-foreground group-hover:text-primary'
                    }`}>
                      {step.title}
                    </h3>
                    <p className="text-sm text-muted-foreground text-center leading-relaxed">
                      {step.description}
                    </p>

                    {/* Subtle corner accent */}
                    <div className={`absolute bottom-0 right-0 w-16 h-16 bg-gradient-to-tl from-primary/5 to-transparent rounded-tl-full transition-opacity duration-300 ${
                      isActive ? 'opacity-100' : 'opacity-0'
                    }`}></div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="mt-20 flex justify-center">
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-primary via-secondary to-primary rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000 animate-pulse"></div>
            <div className="relative flex flex-col sm:flex-row items-center gap-6 bg-white p-8 rounded-2xl border-2 border-primary/20">
              <div className="text-left">
                <p className="text-xl font-semibold text-foreground mb-2">Klaar om te starten met uw klimaatproject?</p>
                <p className="text-muted-foreground">Vraag vandaag nog een vrijblijvende offerte aan</p>
              </div>
              <a
                href="#contact"
                className="inline-flex items-center justify-center h-14 px-8 bg-gradient-to-r from-primary to-secondary text-white font-semibold rounded-xl transition-all duration-300 hover:shadow-xl hover:scale-105 whitespace-nowrap relative overflow-hidden group"
              >
                <span className="relative z-10 flex items-center">
                  Plan een afspraak
                  <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-secondary to-primary opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default WorkProcess;
