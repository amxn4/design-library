import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function GithubIcon(props: React.ComponentProps<"svg">) {
  return (
    <svg viewBox="0 0 438.549 438.549" {...props}>
      <path
        d="M409.132 114.573c-19.608-33.596-46.205-60.194-79.798-79.8-33.598-19.607-70.277-29.408-110.063-29.408-39.781 0-76.472 9.804-110.063 29.408-33.596 19.605-60.192 46.204-79.8 79.8C9.803 148.168 0 184.854 0 224.63c0 47.78 13.94 90.745 41.827 128.906 27.884 38.164 63.906 64.572 108.063 79.227 5.14.954 8.945.283 11.419-1.996 2.475-2.282 3.711-5.14 3.711-8.562 0-.571-.049-5.708-.144-15.417a2549.81 2549.81 0 01-.144-25.406l-6.567 1.136c-4.187.767-9.469 1.092-15.846 1-6.374-.089-12.991-.757-19.842-1.999-6.854-1.231-13.229-4.086-19.13-8.559-5.898-4.473-10.085-10.328-12.56-17.556l-2.855-6.57c-1.903-4.374-4.899-9.233-8.992-14.559-4.093-5.331-8.232-8.945-12.419-10.848l-1.999-1.431c-1.332-.951-2.568-2.098-3.711-3.429-1.142-1.331-1.997-2.663-2.568-3.997-.572-1.335-.098-2.43 1.427-3.289 1.525-.859 4.281-1.276 8.28-1.276l5.708.853c3.807.763 8.516 3.042 14.133 6.851 5.614 3.806 10.229 8.754 13.846 14.842 4.38 7.806 9.657 13.754 15.846 17.847 6.184 4.093 12.419 6.136 18.699 6.136 6.28 0 11.704-.476 16.274-1.423 4.565-.952 8.848-2.383 12.847-4.285 1.713-12.758 6.377-22.559 13.988-29.41-10.848-1.14-20.601-2.857-29.264-5.14-8.658-2.286-17.605-5.996-26.835-11.14-9.235-5.137-16.896-11.516-22.985-19.126-6.09-7.614-11.088-17.61-14.987-29.979-3.901-12.374-5.852-26.648-5.852-42.826 0-23.035 7.52-42.637 22.557-58.817-7.044-17.318-6.379-36.732 1.997-58.24 5.52-1.715 13.706-.428 24.554 3.853 10.85 4.283 18.794 7.952 23.84 10.994 5.046 3.041 9.089 5.618 12.135 7.708 17.705-4.947 35.976-7.421 54.818-7.421s37.117 2.474 54.823 7.421l10.849-6.849c7.419-4.57 16.18-8.758 26.262-12.565 10.088-3.805 17.802-4.853 23.134-3.138 8.562 21.509 9.325 40.922 2.279 58.24 15.036 16.18 22.559 35.787 22.559 58.817 0 16.178-1.958 30.497-5.853 42.966-3.9 12.471-8.941 22.457-15.125 29.979-6.191 7.521-13.901 13.85-23.131 18.986-9.232 5.14-18.182 8.85-26.84 11.136-8.662 2.286-18.415 4.004-29.263 5.146 9.894 8.562 14.842 22.077 14.842 40.539v60.237c0 3.422 1.19 6.279 3.572 8.562 2.379 2.279 6.136 2.95 11.276 1.995 44.163-14.653 80.185-41.062 108.068-79.226 27.88-38.161 41.825-81.126 41.825-128.906-.01-39.771-9.818-76.454-29.414-110.049z"
        fill="currentColor"
      />
    </svg>
  );
}

function LinkedinIcon(props: React.ComponentProps<"svg">) {
  return (
    <svg
      fill="currentColor"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

function XIcon(props: React.ComponentProps<"svg">) {
  return (
    <svg
      fill="currentColor"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path d="m18.9,1.153h3.682l-8.042,9.189,9.46,12.506h-7.405l-5.804-7.583-6.634,7.583H.469l8.6-9.831L0,1.153h7.593l5.241,6.931,6.065-6.931Zm-1.293,19.494h2.039L6.482,3.239h-2.19l13.314,17.408Z" />
    </svg>
  );
}

type FullWidthDividerProps = React.ComponentProps<"div"> & {
  contained?: boolean;
  position?: "top" | "bottom";
};

function FullWidthDivider({
  className,
  contained = false,
  position,
  ...props
}: FullWidthDividerProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute h-px bg-border",
        // full-bleed (default)
        "data-[contained=false]:left-1/2 data-[contained=false]:w-screen data-[contained=false]:-translate-x-1/2",
        // contained
        "data-[contained=true]:inset-x-0 data-[contained=true]:w-full",
        // position
        position &&
          "data-[position=top]:-top-px data-[position=bottom]:-bottom-px",
        className,
      )}
      data-contained={contained}
      data-position={position}
      {...props}
    />
  );
}

type Social = {
  label: "X" | "GitHub" | "LinkedIn";
  href: string;
};

type TeamMember = {
  name: string;
  role: string;
  image: string;
  socials: Social[];
};

const socialIcons = {
  X: XIcon,
  GitHub: GithubIcon,
  LinkedIn: LinkedinIcon,
} as const;

const team: TeamMember[] = [
  {
    name: "Shaban Haider",
    role: "Founder & CEO",
    image:
      "https://cdn.21st.dev/assets/localized/29273f98396f9e34f6ba9ee298141e2b24fc8a2fd1420b388184a0f542076b49.jpg",
    socials: [
      { label: "X", href: "#" },
      { label: "GitHub", href: "#" },
      { label: "LinkedIn", href: "#" },
    ],
  },
  {
    name: "Jordan Blake",
    role: "Head of Product",
    image:
      "https://cdn.21st.dev/assets/mirror/66/667369889ffd12e510897fcb9ba5b817d56f735faea85f9ccd12bcedbfaa819b.jpg",
    socials: [
      { label: "X", href: "#" },
      { label: "GitHub", href: "#" },
    ],
  },
  {
    name: "Priya Nair",
    role: "Design Lead",
    image:
      "https://cdn.21st.dev/assets/mirror/c6/c6c51783628e317008b03004640a273251c41c6373a6fc63738dc2d56df83965.jpg",
    socials: [
      { label: "X", href: "#" },
      { label: "LinkedIn", href: "#" },
    ],
  },
  {
    name: "Alex Rivera",
    role: "Engineering",
    image:
      "https://cdn.21st.dev/assets/mirror/bf/bf5e190044b602e47fe1fd6933360d80a1503e25b1f86bb28222d49e797224f3.jpg",
    socials: [
      { label: "X", href: "#" },
      { label: "GitHub", href: "#" },
    ],
  },
  {
    name: "Sam Okonkwo",
    role: "Growth",
    image:
      "https://cdn.21st.dev/assets/mirror/b1/b139443f668603ec71ae0be3e12a55975bb87b1277b9bd1dcaa15c2cf8a1a205.jpg",
    socials: [
      { label: "X", href: "#" },
      { label: "LinkedIn", href: "#" },
    ],
  },
  {
    name: "Leo Park",
    role: "Developer Experience",
    image:
      "https://cdn.21st.dev/assets/mirror/6c/6c6d84386a9aef2d7d173c8cedc91a76ff102e4f629d23d5f58217f81241ed0d.jpg",
    socials: [
      { label: "X", href: "#" },
      { label: "GitHub", href: "#" },
    ],
  },
];

function TeamSection() {
  return (
    <section
      aria-labelledby="team-heading"
      className="mx-auto w-full max-w-5xl border-x py-4"
    >
      <div className="flex flex-col gap-2 px-4 py-8 md:px-6 md:py-12">
        <h2
          className="text-balance font-medium text-3xl md:text-4xl"
          id="team-heading"
        >
          Meet the <span className="font-serif italic">people</span>
        </h2>
        <p className="max-w-lg text-pretty text-muted-foreground text-sm md:text-base">
          The humans who design, ship, and obsess over every Efferd block.
        </p>
      </div>

      <div className="relative">
        <FullWidthDivider position="top" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-px bg-border sm:block lg:hidden"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-1/3 hidden w-px bg-border lg:block"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-2/3 hidden w-px bg-border lg:block"
        />
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {team.map((member) => (
            <TeamMemberCard key={member.name} member={member} />
          ))}
        </ul>
        <FullWidthDivider position="bottom" />
      </div>

      <div className="relative flex flex-col items-start justify-between gap-4 px-4 py-6 md:flex-row md:items-center md:px-6">
        <FullWidthDivider position="bottom" />
        <p className="text-pretty text-lg text-muted-foreground">
          <span className="font-medium text-foreground">Join us!</span> Let's
          shape the future of the web together
        </p>
        <Button asChild variant="outline">
          <a href="#careers">View openings</a>
        </Button>
      </div>
    </section>
  );
}

function TeamMemberCard({ member }: { member: TeamMember }) {
  const { name, role, image, socials } = member;

  return (
    <li className="flex flex-col items-center gap-5 px-6 py-10 text-center md:py-14">
      <Avatar className="size-20 md:size-24">
        <AvatarImage alt={`${name}'s portrait`} src={image} />
        <AvatarFallback>{getInitials(name)}</AvatarFallback>
      </Avatar>
      <div className="flex flex-col items-center gap-1">
        <h3 className="font-medium text-foreground">{name}</h3>
        <p className="text-pretty text-muted-foreground text-sm">{role}</p>
        <div className="mt-1 flex">
          {socials.map((social) => {
            const Icon = socialIcons[social.label];

            return (
              <Button
                asChild
                className="text-muted-foreground"
                key={social.label}
                size="icon-xs"
                variant="ghost"
              >
                <a aria-label={`${name} on ${social.label}`} href={social.href}>
                  <Icon />
                </a>
              </Button>
            );
          })}
        </div>
      </div>
    </li>
  );
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default TeamSection;
