import { EyesIcon, HeartIcon, ThumbsUpIcon } from "@phosphor-icons/react/ssr"

import { DemoLabel } from "@/components/text/demo-label"
import {
  Bubble,
  BubbleContent,
  BubbleGroup,
  BubbleReactions,
} from "@/components/ui/bubble"

// The copy: change text here, not in the markup.
const COPY = {
  ask: "Is the Vesper scene ready for the launch page?",
  groupFirst: "Almost. I'm tuning the grain now.",
  groupSecond: "It's at 18%, so the orb still reads clearly in dark mode.",
  reply: "Perfect, ship it.",
  answer: "Exported. The PNG and the React component are both in the release.",
  reactionOne: "Reaction: heart",
  reactionMany: "Reactions: heart, thumbs up, eyes, and 2 more",
  more: "+2",
  variantText: "Warmth is stronger on the pricing page.",
  captions: {
    variants: {
      default: "Variant default",
      secondary: "Variant secondary",
      muted: "Variant muted",
      tinted: "Variant tinted",
      outline: "Variant outline",
      ghost: "Variant ghost",
      destructive: "Variant destructive",
    },
    chat: "Align end for sent, the default for received, a BubbleGroup and BubbleReactions",
  },
} as const

const VARIANTS = [
  "default",
  "secondary",
  "muted",
  "tinted",
  "outline",
  "ghost",
  "destructive",
] as const

const REACTIONS = [
  { name: "heart", Icon: HeartIcon },
  { name: "thumbs up", Icon: ThumbsUpIcon },
  { name: "eyes", Icon: EyesIcon },
] as const

/** Bubble in every variant, each captioned, then a chat with sent and
 * received sides, a grouped run and reactions. */
export default function BubbleDemo() {
  return (
    <div className="grid w-full max-w-sm gap-8 p-6">
      {VARIANTS.map((variant) => (
        <div key={variant} className="grid justify-items-start gap-4">
          <Bubble variant={variant}>
            <BubbleContent>{COPY.variantText}</BubbleContent>
          </Bubble>
          <DemoLabel>{COPY.captions.variants[variant]}</DemoLabel>
        </div>
      ))}
      <div className="grid gap-4">
        <BubbleChat />
        <DemoLabel>{COPY.captions.chat}</DemoLabel>
      </div>
    </div>
  )
}

function BubbleChat() {
  return (
    <div className="flex w-full flex-col gap-8 pb-6">
      <Bubble align="end">
        <BubbleContent>{COPY.ask}</BubbleContent>
      </Bubble>
      <BubbleGroup>
        <Bubble variant="muted">
          <BubbleContent>{COPY.groupFirst}</BubbleContent>
        </Bubble>
        <Bubble variant="muted">
          <BubbleContent>{COPY.groupSecond}</BubbleContent>
          <BubbleReactions role="img" aria-label={COPY.reactionOne}>
            <HeartIcon weight="fill" aria-hidden="true" />
          </BubbleReactions>
        </Bubble>
      </BubbleGroup>
      <Bubble align="end">
        <BubbleContent>{COPY.reply}</BubbleContent>
      </Bubble>
      <Bubble variant="muted">
        <BubbleContent>{COPY.answer}</BubbleContent>
        <BubbleReactions role="img" aria-label={COPY.reactionMany}>
          {REACTIONS.map(({ name, Icon }) => (
            <Icon key={name} weight="fill" aria-hidden="true" />
          ))}
          <span>{COPY.more}</span>
        </BubbleReactions>
      </Bubble>
    </div>
  )
}
