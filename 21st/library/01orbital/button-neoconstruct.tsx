import { ArrowRightIcon } from "@phosphor-icons/react/ssr"

import { LinkButton } from "@/components/link-button/link-button"

// The copy: change text here, not in the markup.
const COPY = {
  cta: "Get started",
} as const

export default function ButtonNeoconstruct() {
  return (
    <LinkButton
      href="#"
      data-theme="neoconstruct"
      variant={null}
      size={null}
      className="h-11 gap-2 rounded-(--radius-base) border-3 border-border bg-main px-6 font-heading text-sm font-normal text-main-foreground shadow-shadow ring-offset-white duration-100 hover:translate-x-boxShadowX hover:translate-y-boxShadowY hover:shadow-none focus-visible:border-border focus-visible:ring-2 focus-visible:ring-border focus-visible:ring-offset-2 active:not-aria-[haspopup]:translate-x-boxShadowX active:not-aria-[haspopup]:translate-y-boxShadowY active:not-aria-[haspopup]:shadow-none [&_svg]:size-4"
    >
      {COPY.cta}
      <ArrowRightIcon aria-hidden="true" />
    </LinkButton>
  )
}
