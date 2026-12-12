import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarImage,
} from "@/components/mizzle/primitives/avatar"

const TEAM = [
  { name: "Amara Okafor", avatar: "amara-okafor" },
  { name: "Daniel Reyes", avatar: "daniel-reyes" },
  { name: "Priya Raman", avatar: "priya-raman" },
  { name: "Mei Tanaka", avatar: "mei-tanaka" },
]

const src = (avatar: string) => `/avatars/${avatar}.svg`

const initials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("")

export default function AvatarDemo() {
  return (
    <AvatarGroup size="lg" more={3}>
      {TEAM.map(({ name, avatar }) => (
        <Avatar key={name}>
          <AvatarImage src={src(avatar)} alt={name} />
          <AvatarFallback>{initials(name)}</AvatarFallback>
        </Avatar>
      ))}
    </AvatarGroup>
  )
}
