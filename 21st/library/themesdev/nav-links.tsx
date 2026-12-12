import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

export type NavLink = { label: string; href: string; badge?: string }

export type NavLinksProps = {
  label: string
  links: NavLink[]
  /** The href of the page you are on; that link gets aria-current and the underline. */
  current: string
}

export const navLinksDefaults: NavLinksProps = {
  label: "Main",
  links: [
    { label: "Health insurance", href: "#health" },
    { label: "Dental cover", href: "#dental" },
    { label: "Care near you", href: "#care" },
    { label: "Waiting times", href: "#waiting", badge: "New" },
    { label: "Claims", href: "#claims" },
    { label: "About Lindeloo", href: "#about" },
  ],
  current: "#care",
}

/** A row of text links; the current page is underlined. In a narrow space the row scrolls sideways instead of wrapping. */
export function NavLinks(props: Partial<NavLinksProps>) {
  const c = { ...navLinksDefaults, ...props }
  return (
    <nav aria-label={c.label} className="min-w-0">
      <ul className="flex snap-x items-center gap-1 overflow-x-auto [scrollbar-width:none] max-lg:pr-10 max-lg:[mask-image:linear-gradient(to_right,black_calc(100%-48px),transparent)] [&::-webkit-scrollbar]:hidden">
        {c.links.map((l) => {
          const on = l.href === c.current
          return (
            <li key={l.href} className="shrink-0 snap-start">
              <a
                href={l.href}
                aria-current={on ? "page" : undefined}
                className={cn(
                  "group flex h-11 items-center gap-2 rounded-md px-3 text-[15px] font-medium whitespace-nowrap text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
                  on && "text-foreground"
                )}
              >
                <span
                  className={cn(
                    "underline-offset-[9px] group-hover:underline group-hover:decoration-1",
                    on && "font-semibold underline decoration-2 group-hover:decoration-2"
                  )}
                >
                  {l.label}
                </span>
                {l.badge ? (
                  <Badge variant="secondary" className="h-5 px-1.5 text-[11px] font-semibold">
                    {l.badge}
                  </Badge>
                ) : null}
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
