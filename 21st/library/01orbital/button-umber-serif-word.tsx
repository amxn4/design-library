import { LinkButton } from "@/components/link-button/link-button"

// The copy: change text here, not in the markup.
const COPY = {
  lead: "Read the",
  emphasis: "recipe",
} as const

/** An umber button with one word of its label set in serif italic; cream with umber ink in dark mode. */
export default function ButtonUmberSerifWord() {
  return (
    <LinkButton
      href="#"
      size="lg"
      className="bg-stone-800 text-base text-stone-100 transition-all duration-150 ease-out hover:bg-stone-700 hover:shadow-(--box-shadow) active:duration-0 motion-safe:active:scale-95 dark:bg-stone-200 dark:text-stone-800 dark:hover:bg-stone-100"
    >
      {COPY.lead}{" "}
      <em className="font-serif text-base italic">{COPY.emphasis}</em>
    </LinkButton>
  )
}
