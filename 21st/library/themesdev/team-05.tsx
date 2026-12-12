import { ArrowRight } from "lucide-react"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"

/** A photo with `fit: "contain"` shows all of it: no crop, at its own aspect where the slot allows, else on a muted ground. */
function photoFit(img?: { fit?: "cover" | "contain"; width?: number; height?: number } | null) {
  return img?.fit === "contain" ? { objectFit: "contain" as const, aspectRatio: img.width && img.height ? `${img.width} / ${img.height}` : undefined, backgroundColor: "var(--muted)" } : undefined
}

export type ImageRef = { src: string; alt: string; width: number; height: number; /** "contain": the whole image, no crop (screenshots) */ fit?: "cover" | "contain" }
export type LinkRef = { label: string; href: string }
export type Person = { name: string; role: string; photo: ImageRef; bio?: string; href?: string }

export type TeamOakhollowProps = {
  kicker: string
  title: string
  body: string
  action: LinkRef
  /** Eighteen fills six columns by three rows; any count works. */
  people: Person[]
  /** The line under the grid: everyone who is not pictured, and a way in. */
  closing: { text: string; action: LinkRef }
}

const photo = (slug: string, name: string): ImageRef => ({
  src: `https://www.themes.dev/r/ui/media/team/oakhollow/${slug}.webp`,
  alt: `Portrait of ${name}`,
  width: 440,
  height: 440,
})

export const teamOakhollowDefaults: TeamOakhollowProps = {
  kicker: "Our clinicians",
  title: "Familiar faces at all five clinics",
  body: "Oakhollow Dental looks after 28,000 patients in Bristol, Bath and Cheltenham. Most of them see the same dentist, the same nurse and the same hygienist every visit, and these are the people they see.",
  action: { label: "Book a check-up", href: "#book" },
  people: [
    { name: "Dr Helen Oakhollow", role: "Founder, Clifton", photo: photo("helen", "Dr Helen Oakhollow"), href: "#helen-oakhollow" },
    { name: "Dr Samir Qureshi", role: "Orthodontist, Bath", photo: photo("samir", "Dr Samir Qureshi"), href: "#samir-qureshi" },
    { name: "Dr Olivia Hartnell", role: "Dentist, Clifton", photo: photo("olivia", "Dr Olivia Hartnell"), href: "#olivia-hartnell" },
    { name: "Marcus Adeyemi", role: "Practice manager, Bath", photo: photo("marcus", "Marcus Adeyemi"), href: "#marcus-adeyemi" },
    { name: "Dr Priya Nair", role: "Implants, Cheltenham", photo: photo("priya", "Dr Priya Nair"), href: "#priya-nair" },
    { name: "Joan Whitlock", role: "Head nurse, Clifton", photo: photo("joan", "Joan Whitlock"), href: "#joan-whitlock" },
    { name: "Tomasz Wrona", role: "Dental technician", photo: photo("tomasz", "Tomasz Wrona"), href: "#tomasz-wrona" },
    { name: "Dr Amélie Laurent", role: "Children's dentist, Bath", photo: photo("amelie", "Dr Amélie Laurent"), href: "#amelie-laurent" },
    { name: "Callum Reid", role: "Dental nurse, Filton", photo: photo("callum", "Callum Reid"), href: "#callum-reid" },
    { name: "Dr Wei Zhang", role: "Endodontist, Clifton", photo: photo("wei", "Dr Wei Zhang"), href: "#wei-zhang" },
    { name: "Fatima Rahman", role: "Hygienist, Filton", photo: photo("fatima", "Fatima Rahman"), href: "#fatima-rahman" },
    { name: "Dr Edwin Cole", role: "Dentist, Cheltenham", photo: photo("edwin", "Dr Edwin Cole"), href: "#edwin-cole" },
    { name: "Keisha Brown", role: "Reception lead, Bath", photo: photo("keisha", "Keisha Brown"), href: "#keisha-brown" },
    { name: "Dr Rosa Marín", role: "Gum specialist, Clifton", photo: photo("rosa", "Dr Rosa Marín"), href: "#rosa-marin" },
    { name: "Ben Hollis", role: "Dental therapist, Filton", photo: photo("ben", "Ben Hollis"), href: "#ben-hollis" },
    { name: "Anneka Visser", role: "Treatment coordinator", photo: photo("anneka", "Anneka Visser"), href: "#anneka-visser" },
    { name: "Dr Kwame Boateng", role: "Dentist, Filton", photo: photo("kwame", "Dr Kwame Boateng"), href: "#kwame-boateng" },
    { name: "Niamh Doyle", role: "Hygienist, Cheltenham", photo: photo("niamh", "Niamh Doyle"), href: "#niamh-doyle" },
  ],
  closing: {
    text: "Another 41 nurses, hygienists and receptionists work across the five clinics. We are hiring two dentists and a hygienist this spring.",
    action: { label: "See open roles", href: "#careers" },
  },
}

export function TeamOakhollow(props: TeamOakhollowProps | Partial<Record<keyof TeamOakhollowProps, never>>) {
  // No props: the demo above. Your props: only yours, a part you leave out or set to null is not drawn.
  const c = (Object.keys(props).length ? (props as TeamOakhollowProps) : teamOakhollowDefaults)

  return (
    <section aria-labelledby="oakhollow-team-title" className="bg-background py-24 lg:py-32">
      <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-7">
            <p className="text-[13px] font-medium tracking-[0.08em] text-muted-foreground uppercase">{c.kicker}</p>
            <h2
              id="oakhollow-team-title"
              className="mt-4 max-w-[16ch] text-4xl leading-[1.08] font-semibold tracking-[-0.018em] text-balance lg:text-[56px] lg:leading-[1.04] lg:tracking-[-0.024em]"
            >
              {c.title}
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="max-w-[52ch] text-lg leading-[1.5] text-muted-foreground">{c.body}</p>
            <a
              href={c.action.href}
              className={cn(buttonVariants({ size: "lg" }), "mt-7 h-11 px-5 text-[15px]")}
            >
              {c.action.label}
              <ArrowRight data-icon="inline-end" aria-hidden />
            </a>
          </div>
        </div>

        <ul className="mt-14 grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 lg:mt-16 lg:grid-cols-6 lg:gap-x-5 lg:gap-y-10">
          {c.people.map((p) => (
            <li key={p.name} className="group relative">
              <img
                src={p.photo.src}
                style={photoFit(p.photo)}
                alt={p.photo.alt}
                width={p.photo.width}
                height={p.photo.height}
                className="aspect-square w-full rounded-xl bg-muted object-cover grayscale transition-[filter] duration-300 group-hover:grayscale-0 group-focus-within:grayscale-0"
              />
              <h3 className="mt-3.5 text-base leading-[1.25] font-semibold">
                {p.href ? (
                  <a
                    href={p.href}
                    className="after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:rounded-xl focus-visible:after:ring-3 focus-visible:after:ring-ring/50"
                  >
                    {p.name}
                  </a>
                ) : (
                  p.name
                )}
              </h3>
              <p className="mt-1 text-[14px] leading-[1.35] text-muted-foreground">{p.role}</p>
            </li>
          ))}
        </ul>

        <div className="mt-14 flex flex-col gap-5 border-t border-border pt-8 sm:flex-row sm:items-center sm:justify-between sm:gap-10 lg:mt-16">
          <p className="max-w-[62ch] text-[17px] leading-[1.5] text-muted-foreground">{c.closing.text}</p>
          <a
            href={c.closing.action.href}
            className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11 shrink-0 self-start px-5 text-[15px] sm:self-auto")}
          >
            {c.closing.action.label}
          </a>
        </div>
      </div>
    </section>
  )
}
