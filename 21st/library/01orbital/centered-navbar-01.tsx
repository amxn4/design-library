import { SiteNavigation } from "@/components/site-navigation/site-navigation"

// The copy: change text here, not in the markup.
const BRAND = {
  label: "Orbcore",
  href: "#",
  "aria-label": "Orbcore home",
} as const

const LINKS = [
  { label: "Product", href: "#" },
  { label: "Customers", href: "#" },
  { label: "Pricing", href: "#" },
  { label: "Changelog", href: "#" },
  { label: "Company", href: "#" },
] as const

const ACTION = { label: "Start free", href: "#" } as const
const SECONDARY_ACTION = { label: "Sign in", href: "#" } as const

// Logo left, links centered on the page, actions right.
export default function CenteredNavbar01() {
  return (
    <SiteNavigation
      variant="centered-links"
      brand={BRAND}
      links={LINKS}
      action={ACTION}
      secondaryAction={SECONDARY_ACTION}
    />
  )
}
