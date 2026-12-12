type ProjectManagementMemberRole = "Guest" | "Member" | "Admin";

type ProjectManagementMemberStatus = "online" | "away" | "offline";

type ProjectManagementProjectSummary = {
  id: string;
  name: string;
  code: string;
};

type ProjectManagementMember = {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: ProjectManagementMemberRole;
  status: ProjectManagementMemberStatus;
  joinedDate: string;
  teamIds: string[];
};

type ProjectManagementTeam = {
  id: string;
  name: string;
  joined: boolean;
  projectIds: string[];
};

const projectManagementProjects: ProjectManagementProjectSummary[] = [
  { id: "proj-001", name: "Revenue Insights Revamp", code: "REV-241" },
  { id: "proj-002", name: "Enterprise Onboarding Flow", code: "ONB-118" },
  { id: "proj-003", name: "Claims Resolution Workspace", code: "CLM-084" },
  { id: "proj-004", name: "Retail Launch Readiness", code: "RTL-062" },
  { id: "proj-005", name: "Mobile Release Train", code: "MOB-092" },
  { id: "proj-006", name: "Inventory Accuracy Audit", code: "INV-176" },
  { id: "proj-007", name: "Knowledge Base Migration", code: "KB-057" },
  { id: "proj-008", name: "Partner SLA Tracker", code: "SLA-203" },
  { id: "proj-009", name: "Hiring Pipeline Cleanup", code: "HIR-074" },
  { id: "proj-010", name: "Renewal Forecast Console", code: "REN-133" },
  { id: "proj-011", name: "Field Ops Dispatch Board", code: "FLD-119" },
  { id: "proj-012", name: "Subscription Save Plays", code: "SUB-088" },
];

const projectManagementTeams: ProjectManagementTeam[] = [
  {
    id: "OPS",
    name: "Operations",
    joined: true,
    projectIds: ["proj-001", "proj-004", "proj-006"],
  },
  {
    id: "GROWTH",
    name: "Growth",
    joined: true,
    projectIds: ["proj-002", "proj-010"],
  },
  {
    id: "CX",
    name: "Customer Experience",
    joined: false,
    projectIds: ["proj-003", "proj-007", "proj-012"],
  },
  {
    id: "MOBILE",
    name: "Mobile",
    joined: true,
    projectIds: ["proj-005"],
  },
  {
    id: "PARTNER",
    name: "Partnerships",
    joined: false,
    projectIds: ["proj-008", "proj-010"],
  },
  {
    id: "TALENT",
    name: "Talent",
    joined: false,
    projectIds: ["proj-009"],
  },
  {
    id: "FIELD",
    name: "Field Services",
    joined: false,
    projectIds: ["proj-011"],
  },
  {
    id: "PROGRAM",
    name: "Program Office",
    joined: true,
    projectIds: ["proj-001", "proj-002", "proj-008"],
  },
];

const memberPeople = [
  person1,
  person2,
  person3,
  person4,
  person5,
  person6,
  person7,
  person8,
  person9,
  person10,
  person11,
  person12,
  person13,
  person14,
  person1,
  person2,
];

const projectManagementMembersExtras: Array<
  Omit<ProjectManagementMember, "name" | "email" | "avatar">
> = [
  {
    id: "riya-sharma",
    role: "Admin",
    status: "online",
    joinedDate: "2024-03-11",
    teamIds: ["OPS", "PROGRAM", "TALENT"],
  },
  {
    id: "ben-lewis",
    role: "Admin",
    status: "online",
    joinedDate: "2023-11-08",
    teamIds: ["OPS", "GROWTH"],
  },
  {
    id: "ava-reed",
    role: "Member",
    status: "online",
    joinedDate: "2024-04-22",
    teamIds: ["OPS", "CX", "PROGRAM"],
  },
  {
    id: "maya-rao",
    role: "Member",
    status: "away",
    joinedDate: "2024-01-17",
    teamIds: ["GROWTH", "PROGRAM"],
  },
  {
    id: "owen-lee",
    role: "Member",
    status: "offline",
    joinedDate: "2025-02-10",
    teamIds: ["GROWTH", "PARTNER"],
  },
  {
    id: "chloe-park",
    role: "Member",
    status: "online",
    joinedDate: "2024-09-03",
    teamIds: ["CX", "GROWTH"],
  },
  {
    id: "victor-hale",
    role: "Admin",
    status: "away",
    joinedDate: "2023-08-14",
    teamIds: ["GROWTH", "PARTNER", "OPS"],
  },
  {
    id: "kabir-sethi",
    role: "Member",
    status: "online",
    joinedDate: "2024-06-18",
    teamIds: ["CX", "PARTNER"],
  },
  {
    id: "dina-moss",
    role: "Guest",
    status: "offline",
    joinedDate: "2025-01-09",
    teamIds: ["CX", "PROGRAM"],
  },
  {
    id: "leo-park",
    role: "Member",
    status: "online",
    joinedDate: "2024-07-01",
    teamIds: ["MOBILE", "FIELD"],
  },
  {
    id: "sofia-ahmed",
    role: "Admin",
    status: "away",
    joinedDate: "2023-12-05",
    teamIds: ["OPS", "TALENT"],
  },
  {
    id: "tia-west",
    role: "Member",
    status: "offline",
    joinedDate: "2025-03-07",
    teamIds: ["FIELD", "OPS"],
  },
  {
    id: "ethan-cole",
    role: "Member",
    status: "online",
    joinedDate: "2024-05-13",
    teamIds: ["MOBILE"],
  },
  {
    id: "nina-brooks",
    role: "Guest",
    status: "away",
    joinedDate: "2025-02-24",
    teamIds: ["MOBILE", "FIELD"],
  },
  {
    id: "jules-hart",
    role: "Member",
    status: "online",
    joinedDate: "2024-08-26",
    teamIds: ["MOBILE", "CX"],
  },
  {
    id: "harper-singh",
    role: "Member",
    status: "offline",
    joinedDate: "2024-10-15",
    teamIds: ["OPS", "TALENT"],
  },
];

const projectManagementMembers: ProjectManagementMember[] = memberPeople.map(
  (person, index) => ({
    ...projectManagementMembersExtras[index],
    name: person.name,
    email: person.email,
    avatar: person.avatar,
  }),
);

const teamById = new Map(
  projectManagementTeams.map((team) => [team.id, team] as const),
);

const projectById = new Map(
  projectManagementProjects.map((project) => [project.id, project] as const),
);

const projectManagementStatusColors: Record<
  ProjectManagementMemberStatus,
  string
> = {
  online: "var(--chart-2)",
  away: "var(--chart-4)",
  offline: "var(--muted-foreground)",
};

function getProjectManagementInitials(name: string) {
  return name
    .split(" ")
    .map((segment) => segment[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function getProjectManagementTeamMembers(teamId: string) {
  return projectManagementMembers.filter((member) =>
    member.teamIds.includes(teamId),
  );
}

function getProjectManagementTeamProjects(teamId: string) {
  const team = teamById.get(teamId);

  if (!team) {
    return [];
  }

  return team.projectIds
    .map((projectId) => projectById.get(projectId))
    .filter((project): project is ProjectManagementProjectSummary =>
      Boolean(project),
    );
}

function getProjectManagementMemberTeams(memberId: string) {
  const member = projectManagementMembers.find(
    (projectManagementMember) => projectManagementMember.id === memberId,
  );

  if (!member) {
    return [];
  }

  return member.teamIds
    .map((teamId) => teamById.get(teamId))
    .filter((team): team is ProjectManagementTeam => Boolean(team));
}

import {
  ArrowUpDown,
  CheckCircle2,
  CircleDotDashed,
  Clock3,
  type LucideIcon,
  Mail,
  Phone,
  Plus,
  Search,
  Shield,
  SlidersHorizontal,
} from "lucide-react";
import { useDeferredValue, useMemo, useState } from "react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { cn } from "cn";

const person1 = {
  name: "Jack Walsh",
  firstName: "Jack",
  lastName: "Walsh",
  initials: "JW",
  email: "jack.walsh@example.com",
  username: "jackwalsh",
  role: "Product Designer",
  company: "Cartwright",
  location: "Brisbane, Australia",
  avatar: "https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/avatars/avatar1.webp",
};
const person2 = {
  name: "Ilze Pērkone",
  firstName: "Ilze",
  lastName: "Pērkone",
  initials: "MK",
  email: "iperkone@example.com",
  username: "iperkone",
  role: "Brand Director",
  company: "Kivit",
  location: "Rīga, Latvia",
  avatar: "https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/avatars/avatar2.webp",
};
const person3 = {
  name: "Vernon Desilets",
  firstName: "Vernon",
  lastName: "Desilets",
  initials: "VD",
  email: "vernod@example.com",
  username: "vernod",
  role: "Creative Director",
  company: "Soho Logix",
  location: "Paris, France",
  avatar: "https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/avatars/avatar3.webp",
};
const person4 = {
  name: "Lín Wàngshū",
  firstName: "Lín",
  lastName: "Wangshu",
  initials: "LW",
  email: "linwang4@example.com",
  username: "liwang",
  role: "Graphic Designer",
  company: "Tenxcloud",
  location: "Shanghai, China",
  avatar: "https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/avatars/avatar4.webp",
};
const person5 = {
  name: "Rajesh Bhatt",
  firstName: "Rajesh",
  lastName: "Bhatt",
  initials: "RB",
  email: "rajesh.bhatt@example.com",
  username: "rajeshbhatt",
  role: "UX Researcher",
  company: "Mindtree",
  location: "Mumbai, India",
  avatar: "https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/avatars/avatar5.webp",
};
const person6 = {
  name: "Jessica Cannon",
  firstName: "Jessica",
  lastName: "Cannon",
  initials: "JC",
  email: "jessica.cannon@example.com",
  username: "jessicacannon",
  role: "Data Analyst",
  company: "Fidelity Investments",
  location: "Boston, USA",
  avatar: "https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/avatars/avatar6.webp",
};
const person7 = {
  name: "Allison Goldstein",
  firstName: "Allison",
  lastName: "Goldstein",
  initials: "AG",
  email: "allison.goldstein@example.com",
  username: "allisongoldstein",
  role: "VP of Product",
  company: "General Mills",
  location: "San Diego, CA",
  avatar: "https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/avatars/avatar7.webp",
};
const person8 = {
  name: "Kim Jihoon",
  firstName: "Kim",
  lastName: "Jihoon",
  initials: "KJ",
  email: "kim.jihoon@example.com",
  username: "kimjihoon",
  role: "Software Engineer",
  company: "Saehan Electronics",
  location: "Seoul, South Korea",
  avatar: "https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/avatars/avatar8.webp",
};
const person9 = {
  name: "Charmaine Bellows",
  firstName: "Charmaine",
  lastName: "Bellows",
  initials: "CB",
  email: "charmaine.bellows@example.com",
  username: "charmainebellows",
  role: "Marketing Manager",
  company: "Solstice Digital",
  location: "New York, USA",
  avatar: "https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/avatars/avatar9.webp",
};
const person10 = {
  name: "Mariana Reyes",
  firstName: "Mariana",
  lastName: "Reyes",
  initials: "MR",
  email: "mariana.reyes@example.com",
  username: "marianareyes",
  role: "Marketing Lead",
  company: "Bruma",
  location: "Mexico City, Mexico",
  avatar: "https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/avatars/avatar10.webp",
};
const person11 = {
  name: "Rafael Almeida",
  firstName: "Rafael",
  lastName: "Almeida",
  initials: "RA",
  email: "rafael.almeida@example.com",
  username: "rafaelalmeida",
  role: "Software Engineer",
  company: "Lume",
  location: "São Paulo, Brazil",
  avatar: "https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/avatars/avatar11.webp",
};
const person12 = {
  name: "Yuki Tanaka",
  firstName: "Yuki",
  lastName: "Tanaka",
  initials: "YT",
  email: "yuki.tanaka@example.com",
  username: "yukitanaka",
  role: "General Manager",
  company: "Hinoki",
  location: "Tokyo, Japan",
  avatar: "https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/avatars/avatar12.webp",
};
const person13 = {
  name: "Dewi Lestari",
  firstName: "Dewi",
  lastName: "Lestari",
  initials: "DL",
  email: "dewi.lestari@example.com",
  username: "dewilestari",
  role: "Operations Manager",
  company: "Sawah",
  location: "Jakarta, Indonesia",
  avatar: "https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/avatars/avatar13.webp",
};
const person14 = {
  name: "Tariq Mansour",
  firstName: "Tariq",
  lastName: "Mansour",
  initials: "TM",
  email: "tariq.mansour@example.com",
  username: "tariqmansour",
  role: "Finance Director",
  company: "Qantara",
  location: "Cairo, Egypt",
  avatar: "https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/avatars/avatar14.webp",
};

type MemberCardRecord = ProjectManagementMember & {
  phone: string;
  title: string;
  teams: ProjectManagementTeam[];
};

type MemberGridSort = "name-asc" | "name-desc" | "joined-desc";

const mutedControlClassName =
  "border-border bg-background text-foreground hover:bg-accent hover:text-accent-foreground";

const statusDetails: Record<
  ProjectManagementMemberStatus,
  {
    label: string;
    icon: LucideIcon;
    className: string;
  }
> = {
  online: {
    label: "Available",
    icon: CheckCircle2,
    className: "text-green-500",
  },
  away: {
    label: "Away",
    icon: Clock3,
    className: "text-amber-500",
  },
  offline: {
    label: "Offline",
    icon: CircleDotDashed,
    className: "text-muted-foreground",
  },
};

const memberTitles = [
  "Program lead",
  "Customer operations",
  "Delivery manager",
  "Release coordinator",
  "Field strategist",
  "Support partner",
  "Planning lead",
  "Experience owner",
];

const phoneNumbers = [
  "+1-202-555-0108",
  "+1-202-555-0146",
  "+1-202-555-0184",
  "+1-202-555-0129",
  "+1-202-555-0163",
  "+1-202-555-0197",
];

function MemberGridCard({ member }: { member: MemberCardRecord }) {
  const statusDetail = statusDetails[member.status];
  const StatusIcon = statusDetail.icon;

  return (
    <Card className="gap-0 overflow-hidden rounded-xl border py-0 shadow-none ring-0 transition-colors hover:bg-muted/40">
      <div className="flex flex-col items-center gap-3 p-4 text-center">
        <div className="relative">
          <Avatar className="size-14 border">
            <AvatarImage src={member.avatar} alt={member.name} />
            <AvatarFallback>
              {getProjectManagementInitials(member.name)}
            </AvatarFallback>
          </Avatar>
          <span
            className="absolute right-0.5 bottom-0.5 size-2.5 rounded-full border-2 border-background"
            style={{
              backgroundColor: projectManagementStatusColors[member.status],
            }}
          />
        </div>

        <div className="min-w-0">
          <h3 className="truncate text-sm font-semibold">{member.name}</h3>
          <p className="mt-1 truncate text-xs text-muted-foreground">
            {member.title}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          <Badge variant="secondary" className="rounded-full">
            {member.role}
          </Badge>
          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
            <StatusIcon className={cn("size-3.5", statusDetail.className)} />
            {statusDetail.label}
          </span>
        </div>
      </div>

      <div className="flex border-t">
        <a
          href={`mailto:${member.email}`}
          className="flex min-w-0 flex-1 items-center justify-center gap-2 px-3 py-2.5 text-sm font-medium transition-colors hover:bg-muted/50"
        >
          <Mail className="size-4 text-muted-foreground" />
          Email
        </a>
        <a
          href={`tel:${member.phone}`}
          className="flex min-w-0 flex-1 items-center justify-center gap-2 border-l px-3 py-2.5 text-sm font-medium transition-colors hover:bg-muted/50"
        >
          <Phone className="size-4 text-muted-foreground" />
          Call
        </a>
      </div>
    </Card>
  );
}

function MemberList2Screen() {
  const [searchQuery, setSearchQuery] = useState("");
  const [sort, setSort] = useState<MemberGridSort>("name-asc");
  const deferredSearchQuery = useDeferredValue(searchQuery);

  const members = useMemo<MemberCardRecord[]>(
    () =>
      projectManagementMembers.map((member, index) => ({
        ...member,
        phone: phoneNumbers[index % phoneNumbers.length],
        title: memberTitles[(index * 3 + 1) % memberTitles.length],
        teams: getProjectManagementMemberTeams(member.id),
      })),
    [],
  );

  const visibleMembers = useMemo(() => {
    const normalizedQuery = deferredSearchQuery.trim().toLowerCase();

    return members
      .filter((member) => {
        if (!normalizedQuery) {
          return true;
        }

        return [
          member.name,
          member.email,
          member.title,
          member.role,
          member.teams.map((team) => team.name).join(" "),
        ]
          .join(" ")
          .toLowerCase()
          .includes(normalizedQuery);
      })
      .sort((a, b) => {
        if (sort === "name-desc") {
          return b.name.localeCompare(a.name);
        }

        if (sort === "joined-desc") {
          return (
            new Date(b.joinedDate).getTime() - new Date(a.joinedDate).getTime()
          );
        }

        return a.name.localeCompare(b.name);
      });
  }, [deferredSearchQuery, members, sort]);

  const hasSearch = deferredSearchQuery.trim().length > 0;

  return (
    <main
      id="main-content"
      className="flex min-h-0 flex-1 flex-col overflow-hidden bg-background"
    >
      <div className="border-b">
        <div className="flex flex-col gap-2 px-4 py-3 sm:px-6 lg:min-h-14 lg:flex-row lg:items-center lg:justify-between lg:gap-4 lg:py-0">
          <div className="flex min-w-0 items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2.5 text-sm font-medium">
              <span className="truncate">Members</span>
              <span className="shrink-0 rounded-md bg-muted px-1.5 py-0.5 text-xs text-muted-foreground dark:bg-muted">
                {visibleMembers.length}
              </span>
            </div>

            <Button
              size="sm"
              className="size-9 shrink-0 gap-1.5 p-0 sm:w-auto sm:px-3 lg:hidden"
              aria-label="Invite member"
            >
              <Plus className="size-3.5" />
              <span className="hidden sm:inline">Invite Member</span>
            </Button>
          </div>

          <div className="grid min-w-0 grid-cols-3 items-center gap-2 lg:flex lg:flex-wrap lg:justify-end">
            <Button
              variant="outline"
              size="sm"
              className={cn(
                "h-9 w-full justify-center gap-1.5 px-2 lg:h-8 lg:w-auto lg:px-3",
                mutedControlClassName,
              )}
              onClick={() =>
                setSort((current) =>
                  current === "name-asc" ? "name-desc" : "name-asc",
                )
              }
            >
              <ArrowUpDown className="size-3.5" />
              Sort
            </Button>

            <Button
              variant="outline"
              size="sm"
              className={cn(
                "h-9 w-full justify-center gap-1.5 px-2 lg:h-8 lg:w-auto lg:px-3",
                mutedControlClassName,
              )}
              onClick={() => setSort("joined-desc")}
            >
              <Shield className="size-3.5" />
              Recent
            </Button>

            <Button
              variant="outline"
              size="sm"
              className={cn(
                "h-9 w-full justify-center gap-1.5 px-2 lg:h-8 lg:w-auto lg:px-3",
                mutedControlClassName,
              )}
            >
              <SlidersHorizontal className="size-3.5" />
              Display
            </Button>

            <Button size="sm" className="hidden h-8 gap-1.5 lg:inline-flex">
              <Plus className="size-3.5" />
              Invite Member
            </Button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-semibold tracking-tight">
              Member List 2
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Contact-card grid with team ownership and quick member actions.
            </p>
          </div>

          <div className="relative w-full sm:max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground dark:text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search members..."
              className="h-9 pl-9 shadow-none dark:bg-zinc-950/70 dark:placeholder:text-muted-foreground"
            />
          </div>
        </div>

        {visibleMembers.length > 0 ? (
          <ul
            role="list"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
          >
            {visibleMembers.map((member) => (
              <li key={member.id}>
                <MemberGridCard member={member} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex min-h-72 items-center justify-center rounded-xl border border-dashed border-border/60 bg-card p-8 text-center dark:bg-card">
            <div>
              <p className="text-sm font-medium">
                No members match the current search
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                Clear the search query to bring the contact cards back.
              </p>
              {hasSearch ? (
                <Button
                  variant="outline"
                  size="sm"
                  className={cn("mt-4 h-8", mutedControlClassName)}
                  onClick={() => setSearchQuery("")}
                >
                  Clear search
                </Button>
              ) : null}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

export function MemberList2({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex min-h-svh min-w-0 flex-col overflow-hidden bg-background",
        className,
      )}
    >
      <MemberList2Screen />
    </div>
  );
}
