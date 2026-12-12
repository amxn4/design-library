import { Link } from "@/components/mizzle/primitives/link"

export default function LinkInlineDemo() {
  return (
    <p className="max-w-[38ch] text-[14px] leading-[1.65] text-foreground">
      The underline is drawn on the text itself, so{" "}
      <Link href="#wrap">
        a link long enough to wrap onto a second line keeps its underline
      </Link>{" "}
      on both. Prose links read better{" "}
      <Link href="#solid" variant="solid">
        already underlined
      </Link>
      , and a link to <Link href="https://motion.dev">another site</Link> opens
      a new tab and says so.
    </p>
  )
}
