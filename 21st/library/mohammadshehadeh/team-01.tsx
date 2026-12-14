// Team 1 from Hirael <https://hirael.com/blocks/team/team-01>
// MIT · Mohammad Shehadeh · https://github.com/MohammadShehadeh/hirael

"use client";

import * as React from "react";
import Image from "next/image";
import { ArrowRight } from "lucide-react";

import { cn } from "@/lib/utils";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/components/ui/team-01-utils/toggle-group";

const ENTER =
  "animate-in fade-in slide-in-from-bottom-4 duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both motion-reduce:animate-none";
const SWAP =
  "animate-in fade-in slide-in-from-bottom-2 duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both motion-reduce:animate-none";

const stagger = (
  index: number,
  step = 60,
  offset = 0,
): React.CSSProperties => ({
  animationDelay: `${offset + index * step}ms`,
});

const GithubIcon = (props: React.SVGProps<SVGSVGElement>) => {
  return (
    <svg viewBox="0 0 24 24" aria-hidden {...props}>
      <path
        fill="currentColor"
        d="M12 2C6.48 2 2 6.58 2 12.22c0 4.5 2.87 8.32 6.84 9.67.5.1.68-.22.68-.49 0-.24-.01-.87-.01-1.7-2.78.61-3.37-1.36-3.37-1.36-.45-1.18-1.11-1.49-1.11-1.49-.91-.63.07-.62.07-.62 1 .07 1.53 1.05 1.53 1.05.9 1.56 2.35 1.11 2.92.85.09-.66.35-1.11.63-1.37-2.22-.26-4.55-1.13-4.55-5.04 0-1.11.39-2.02 1.03-2.74-.1-.26-.45-1.3.1-2.7 0 0 .84-.27 2.75 1.04A9.4 9.4 0 0 1 12 7.04c.85 0 1.7.12 2.5.34 1.9-1.31 2.74-1.04 2.74-1.04.55 1.4.2 2.44.1 2.7.64.72 1.03 1.63 1.03 2.74 0 3.92-2.34 4.78-4.57 5.03.36.32.68.94.68 1.9 0 1.37-.01 2.47-.01 2.81 0 .27.18.6.69.49A10.04 10.04 0 0 0 22 12.22C22 6.58 17.52 2 12 2Z"
      />
    </svg>
  );
};

type TeamProps = React.ComponentProps<"section">;

const Team = ({ className, children, ...props }: TeamProps) => {
  return (
    <section
      data-slot="team"
      className={cn("bg-background py-20 sm:py-28", className)}
      {...props}
    >
      <div className="container flex w-full flex-col gap-12 sm:gap-16">
        {children}
      </div>
    </section>
  );
};

type TeamHeaderProps = React.ComponentProps<"div">;

const TeamHeader = ({ className, ...props }: TeamHeaderProps) => {
  return (
    <div
      data-slot="team-header"
      className={cn("flex max-w-2xl flex-col gap-5", className)}
      {...props}
    />
  );
};

type TeamEyebrowProps = React.ComponentProps<"span">;

const TeamEyebrow = ({ className, ...props }: TeamEyebrowProps) => {
  return (
    <span
      data-slot="team-eyebrow"
      className={cn("text-xs uppercase text-muted-foreground", className)}
      {...props}
    />
  );
};

type TeamTitleProps = React.ComponentProps<"h2">;

const TeamTitle = ({ className, ...props }: TeamTitleProps) => {
  return (
    <h2
      data-slot="team-title"
      className={cn(
        "font-serif text-4xl font-medium leading-[1.04] tracking-tight text-foreground sm:text-5xl",
        className,
      )}
      {...props}
    />
  );
};

type TeamDescriptionProps = React.ComponentProps<"p">;

const TeamDescription = ({ className, ...props }: TeamDescriptionProps) => {
  return (
    <p
      data-slot="team-description"
      className={cn(
        "max-w-lg text-sm text-muted-foreground sm:text-base",
        className,
      )}
      {...props}
    />
  );
};

type TeamGridProps = React.ComponentProps<"ul">;

const TeamGrid = ({ className, ...props }: TeamGridProps) => {
  return (
    <ul
      data-slot="team-grid"
      className={cn(
        "grid grid-cols-1 border-s border-t border-border sm:grid-cols-2 lg:grid-cols-4",
        className,
      )}
      {...props}
    />
  );
};

type TeamMemberProps = React.ComponentProps<"li">;

const TeamMember = ({ className, ...props }: TeamMemberProps) => {
  return (
    <li
      data-slot="team-member"
      className={cn(
        "flex flex-col gap-4 border-e border-b border-border bg-background p-5 sm:p-6",
        className,
      )}
      {...props}
    />
  );
};

interface TeamMemberAvatarProps extends Omit<
  React.ComponentProps<"div">,
  "children"
> {
  /** Shown when there is no image. */
  initials: string;
  /** Optional portrait; falls back to the initials. */
  src?: string;
  alt?: string;
}

const TeamMemberAvatar = ({
  initials,
  src,
  alt = "",
  className,
  ...props
}: TeamMemberAvatarProps) => {
  return (
    <div
      data-slot="team-member-avatar"
      className={cn(
        "relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted ring-1 ring-border",
        className,
      )}
      {...props}
    >
      {src ? (
        <Image src={src} alt={alt} fill sizes="56px" className="object-cover" />
      ) : (
        <span
          aria-hidden
          className="text-sm font-medium tracking-wide text-muted-foreground"
        >
          {initials}
        </span>
      )}
    </div>
  );
};

type TeamMemberNameProps = React.ComponentProps<"h3">;

const TeamMemberName = ({ className, ...props }: TeamMemberNameProps) => {
  return (
    <h3
      data-slot="team-member-name"
      className={cn(
        "text-sm font-semibold tracking-[-0.01em] text-foreground",
        className,
      )}
      {...props}
    />
  );
};

type TeamMemberRoleProps = React.ComponentProps<"p">;

const TeamMemberRole = ({ className, ...props }: TeamMemberRoleProps) => {
  return (
    <p
      data-slot="team-member-role"
      className={cn("text-xs uppercase text-muted-foreground", className)}
      {...props}
    />
  );
};

type TeamMemberBioProps = React.ComponentProps<"p">;

const TeamMemberBio = ({ className, ...props }: TeamMemberBioProps) => {
  return (
    <p
      data-slot="team-member-bio"
      className={cn(
        "text-sm leading-relaxed text-pretty text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
};

type TeamMemberLinksProps = React.ComponentProps<"div">;

const TeamMemberLinks = ({ className, ...props }: TeamMemberLinksProps) => {
  return (
    <div
      data-slot="team-member-links"
      className={cn("mt-auto flex items-center gap-1 pt-1", className)}
      {...props}
    />
  );
};

type TeamMemberLinkProps = React.ComponentProps<"a">;

const TeamMemberLink = ({ className, ...props }: TeamMemberLinkProps) => {
  return (
    <a
      data-slot="team-member-link"
      className={cn(
        "-ms-1.5 inline-flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors duration-150 hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-4",
        className,
      )}
      {...props}
    />
  );
};

type TeamFooterProps = React.ComponentProps<"div">;

const TeamFooter = ({ className, ...props }: TeamFooterProps) => {
  return (
    <div
      data-slot="team-footer"
      className={cn(
        "flex flex-wrap items-center justify-between gap-4 border-t border-border pt-8",
        className,
      )}
      {...props}
    />
  );
};

export {
  Team,
  TeamHeader,
  TeamEyebrow,
  TeamTitle,
  TeamDescription,
  TeamGrid,
  TeamMember,
  TeamMemberAvatar,
  TeamMemberName,
  TeamMemberRole,
  TeamMemberBio,
  TeamMemberLinks,
  TeamMemberLink,
  TeamFooter,
};

// Placeholder photos served from hirael.com. Swap them for your own assets, or
// add the host to `images.remotePatterns` in next.config to keep them.
const AVATARS = {
  nadia:
    "data:image/jpeg;base64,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",
  tomasz:
    "data:image/jpeg;base64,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",
  maya: "data:image/jpeg;base64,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",
  arjun:
    "data:image/jpeg;base64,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",
} as const;

const DEPARTMENTS = [
  "All",
  "Leadership",
  "Engineering",
  "Design and product",
] as const;

type Department = (typeof DEPARTMENTS)[number];

interface Member {
  name: string;
  initials: string;
  role: string;
  department: Exclude<Department, "All">;
  bio: string;
  github: string;
  avatar?: string;
}

const MEMBERS: readonly Member[] = [
  {
    name: "Nadia Haddad",
    initials: "NH",
    role: "Co-founder, CEO",
    department: "Leadership",
    bio: "Ran platform at a payments company before starting Plinth.",
    github: "#",
    avatar: AVATARS.nadia,
  },
  {
    name: "Tomasz Wierzbicki",
    initials: "TW",
    role: "Co-founder, CTO",
    department: "Leadership",
    bio: "Wrote the first scheduler and still reviews every migration.",
    github: "#",
    avatar: AVATARS.tomasz,
  },
  {
    name: "Maya Renner",
    initials: "MR",
    role: "Staff engineer",
    department: "Engineering",
    bio: "Owns the runtime. Cares a lot about p99s.",
    github: "#",
    avatar: AVATARS.maya,
  },
  {
    name: "Kwame Boateng",
    initials: "KB",
    role: "Design",
    department: "Design and product",
    bio: "Designs the console and the docs, in that order.",
    github: "#",
  },
  {
    name: "Elif Demir",
    initials: "ED",
    role: "Infrastructure",
    department: "Engineering",
    bio: "Keeps three regions boring. Previously SRE at a CDN.",
    github: "#",
  },
  {
    name: "Jonas Lindqvist",
    initials: "JL",
    role: "Developer experience",
    department: "Engineering",
    bio: "Maintains the CLI and answers most of the GitHub issues.",
    github: "#",
  },
  {
    name: "Priya Raman",
    initials: "PR",
    role: "Product",
    department: "Design and product",
    bio: "Turns support threads into the roadmap. Ran product at a scheduling startup.",
    github: "#",
  },
  {
    name: "Arjun Menon",
    initials: "AM",
    role: "Security",
    department: "Engineering",
    bio: "Runs the audit program and the bug bounty.",
    github: "#",
    avatar: AVATARS.arjun,
  },
];

const countFor = (department: Department) =>
  department === "All"
    ? MEMBERS.length
    : MEMBERS.filter((member) => member.department === department).length;

const Team01Block = () => {
  const [department, setDepartment] = React.useState<Department>("All");

  const members =
    department === "All"
      ? MEMBERS
      : MEMBERS.filter((member) => member.department === department);

  return (
    <Team>
      <TeamHeader>
        <TeamEyebrow className={ENTER}>The team</TeamEyebrow>
        <TeamTitle style={stagger(1, 70)} className={ENTER}>
          Eight people, three time zones.
        </TeamTitle>
        <TeamDescription style={stagger(2, 70)} className={ENTER}>
          Everyone here has shipped and operated the thing they now build. We
          keep the team small on purpose and hire when a seat is clearly
          missing.
        </TeamDescription>
      </TeamHeader>

      <div className="flex flex-col gap-6">
        <ToggleGroup
          type="single"
          variant="outline"
          size="sm"
          spacing={2}
          value={department}
          onValueChange={(next) => {
            if (next) setDepartment(next as Department);
          }}
          aria-label="Filter the team by department"
          data-slot="team-filter"
          style={stagger(3, 70)}
          className={cn(ENTER, "flex-wrap")}
        >
          {DEPARTMENTS.map((dept) => (
            <ToggleGroupItem
              key={dept}
              value={dept}
              className="group/chip gap-1.5 rounded-full data-[state=on]:border-primary data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
            >
              {dept}
              <span className="text-xs tabular-nums text-muted-foreground group-data-[state=on]/chip:text-primary-foreground/70">
                {countFor(dept)}
              </span>
            </ToggleGroupItem>
          ))}
        </ToggleGroup>

        <TeamGrid style={stagger(4, 70)} className={ENTER}>
          {members.map((member, index) => (
            <TeamMember
              key={`${department}-${member.name}`}
              style={stagger(index, 40)}
              className={SWAP}
            >
              <div className="flex items-center gap-3">
                <TeamMemberAvatar
                  initials={member.initials}
                  src={member.avatar}
                  alt={member.name}
                />
                <div className="flex min-w-0 flex-col gap-1">
                  <TeamMemberName>{member.name}</TeamMemberName>
                  <TeamMemberRole>{member.role}</TeamMemberRole>
                </div>
              </div>
              <TeamMemberBio>{member.bio}</TeamMemberBio>
              <TeamMemberLinks>
                <TeamMemberLink
                  href={member.github}
                  aria-label={`${member.name} on GitHub`}
                >
                  <GithubIcon />
                </TeamMemberLink>
              </TeamMemberLinks>
            </TeamMember>
          ))}
        </TeamGrid>
      </div>

      <TeamFooter>
        <p className="text-sm text-muted-foreground">
          We&apos;re hiring across engineering and design.
        </p>
        <a
          href="#"
          className="group inline-flex items-center gap-2 text-sm font-medium text-foreground underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          See open roles
          <ArrowRight className="size-4 transition-transform duration-150 group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
        </a>
      </TeamFooter>
    </Team>
  );
};

export default Team01Block;
