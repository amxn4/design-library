"use client"

// next
import Link from "next/link"
import { usePathname } from "next/navigation"

// third-party
import { cn } from "cn"

// project-imports
import { NAV_TEMPLATES } from "@/components-grid"
import { getTemplateHref } from "@/data/templates/templates"

interface TemplateListProps {
  search?: string
  onSelect?: () => void
}

interface TemplateLinkProps {
  title: string
  badge: string | number
  href: string
  isActive: boolean
  newTab?: boolean
  onSelect?: () => void
}

function TemplateLink({
  title,
  badge,
  href,
  isActive,
  newTab,
  onSelect,
}: TemplateLinkProps) {
  const isExternal = newTab ?? href.startsWith("http")
  return (
    <Link
      href={href}
      onClick={onSelect}
      target={isExternal ? "_blank" : undefined}
      rel={isExternal ? "noopener noreferrer" : undefined}
      className={cn(
        "group flex items-center justify-between rounded-lg p-2 text-sm font-medium transition-all",
        isActive
          ? "bg-primary/10 text-primary"
          : "text-sidebar-foreground hover:bg-muted-foreground/6 hover:text-foreground"
      )}
    >
      <span className="capitalize">{title}</span>
      <span
        className={cn(
          "text-xs transition-colors",
          isActive ? "text-primary" : "text-sidebar-ring"
        )}
      >
        {badge}
      </span>
    </Link>
  )
}

//  ------------------------------ | LAYOUT - TEMPLATE LIST | ------------------------------  //

export default function TemplateList({
  search = "",
  onSelect,
}: TemplateListProps) {
  const pathname = usePathname()

  const filteredSections = NAV_TEMPLATES.map((section) => ({
    ...section,
    items: section.items.filter(
      (item) =>
        item.title.toLowerCase().includes(search.toLowerCase()) ||
        item.slug.toLowerCase().includes(search.toLowerCase())
    ),
  })).filter((section) => section.items.length > 0)

  const totalTemplates = NAV_TEMPLATES.reduce(
    (total, section) => total + section.items.length,
    0
  )

  return (
    <div className="flex flex-col gap-1 p-2 pb-20">
      <TemplateLink
        title="All Templates"
        badge={totalTemplates}
        href="/templates"
        isActive={pathname === "/templates"}
        onSelect={onSelect}
      />
      {filteredSections.map((section) => (
        <div key={section.title} className="mt-4 flex flex-col gap-1">
          <div className="flex items-center gap-2 px-2 pb-1">
            <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              {section.title}
            </p>
            <div className="h-[1px] flex-1 bg-border" />
          </div>
          {section.items.map((item) => {
            const href = getTemplateHref(item.slug)
            return (
              <TemplateLink
                key={item.slug}
                title={item.title}
                badge={item.slug}
                href={href}
                isActive={pathname === href}
                newTab
                onSelect={onSelect}
              />
            )
          })}
        </div>
      ))}
    </div>
  )
}
