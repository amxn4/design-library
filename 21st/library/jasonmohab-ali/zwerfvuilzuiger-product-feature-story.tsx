import Image from "next/image"
import { Leaf, Move, Shield } from "lucide-react"

const stories = [
  {
    title: "Gegarandeerde veiligheid en hygiene.",
    text: "De machine ondersteunt veilige afvalinzameling. Afval wordt via de zuigslang opgevangen in de bak, terwijl stofbeheersing en geurverbetering de werkomgeving verbeteren.",
    image: "/images/aria-120-action-waterside.png",
    icon: Shield,
  },
  {
    title: "Compact en licht.",
    text: "Door het compacte formaat beweegt de machine gemakkelijk door stadscentra, parken en industrieterreinen met smalle doorgangen.",
    image: "/images/aria-120-action-industrial.png",
    icon: Move,
  },
  {
    title: "In harmonie met het milieu.",
    text: "Volledig elektrische voeding voorkomt uitlaatgassen en beperkt geluidsoverlast in voetgangerszones en drukke publieke locaties.",
    image: "/images/aria-120-action-park.png",
    icon: Leaf,
  },
]

export default function ZwerfvuilzuigerProductFeatureStory() {
  return (
    <section className="bg-gray-900 py-20">
      <div className="container mx-auto space-y-20 px-4">
        {stories.map((story, index) => (
          <div key={story.title} className="grid items-center gap-12 lg:grid-cols-2">
            <div className={`space-y-6 ${index % 2 === 1 ? "lg:order-2" : ""}`}>
              <div className="flex h-16 w-16 items-center justify-center bg-[#8dc149]">
                <story.icon className="h-8 w-8 text-white" />
              </div>
              <h2 className="text-3xl font-bold leading-tight text-[#8dc149] md:text-4xl">{story.title}</h2>
              <p className="text-lg leading-relaxed text-gray-300">{story.text}</p>
            </div>
            <div className={`relative aspect-[4/3] overflow-hidden ${index % 2 === 1 ? "lg:order-1" : ""}`}>
              <Image src={story.image} alt={story.title} fill className="object-cover" loading="lazy" quality={85} />
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
