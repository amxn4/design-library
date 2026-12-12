import {
  BookOpenIcon,
  GithubLogoIcon,
  RssSimpleIcon,
} from "@phosphor-icons/react/ssr"

import { LinkButton } from "@/components/link-button/link-button"

// The copy: change text here, not in the markup.
const COPY = {
  navLabel: "Resources",
} as const

const LINKS = [
  { label: "Documentation", icon: BookOpenIcon, weight: "fill" },
  { label: "GitHub", icon: GithubLogoIcon, weight: "bold" },
  { label: "RSS", icon: RssSimpleIcon, weight: "bold" },
] as const

// Nav links styled as ghost buttons. On hover the icon turns to the primary color and a fading
// hairline grows in under the link from the center: an after: layer scaled
// from zero.
export default function ButtonLinkHairline() {
  return (
    <nav aria-label={COPY.navLabel} className="flex gap-1">
      {LINKS.map((link) => (
        <LinkButton
          key={link.label}
          href="#"
          variant="ghost"
          className="relative h-auto gap-2.5 rounded-lg px-2.5 py-1 text-sm/6 text-foreground/35 transition-colors after:absolute after:inset-x-2.5 after:-bottom-px after:h-px after:scale-x-0 after:bg-primary after:opacity-0 after:transition-all after:duration-300 hover:bg-transparent hover:text-primary hover:after:scale-x-100 hover:after:opacity-100 dark:hover:bg-transparent"
        >
          <link.icon weight={link.weight} aria-hidden="true" />
          <span className="text-foreground">{link.label}</span>
        </LinkButton>
      ))}
    </nav>
  )
}
