import { CloudShape } from "@/components/graphics/cloud-shapes"
import { SectionTitle } from "@/components/section/section"
import { Text } from "@/components/text/text"

// The copy: change text here, not in the markup.
const COPY = {
  title: "Design team",
  body: "Four people, one shared backlog.",
} as const

const MEMBERS = [
  { initial: "M", name: "Maya Ortiz", role: "Lead", shape: "circle" },
  { initial: "J", name: "Jonas Weber", role: "Product", shape: "squircle" },
  { initial: "A", name: "Amara Okafor", role: "Research", shape: "egg" },
  { initial: "T", name: "Tomás Ruiz", role: "Brand", shape: "pebble" },
] as const

/** Cloud Shapes with initials standing in for avatars in a small team list. */
export default function CloudShapesTeamAvatars() {
  return (
    <div className="flex w-full max-w-md flex-col gap-6 px-6 py-10">
      <div className="flex flex-col gap-1">
        <SectionTitle>{COPY.title}</SectionTitle>
        <Text size="sm" variant="muted">
          {COPY.body}
        </Text>
      </div>
      <ul className="flex flex-col gap-4">
        {MEMBERS.map((member) => (
          <li key={member.name} className="flex items-center gap-4">
            <CloudShape
              shape={member.shape}
              width={44}
              height={44}
              className="text-sm font-semibold"
            >
              {member.initial}
            </CloudShape>
            <div className="flex flex-col text-sm">
              <span className="font-medium">{member.name}</span>
              <span className="text-muted-foreground">{member.role}</span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
