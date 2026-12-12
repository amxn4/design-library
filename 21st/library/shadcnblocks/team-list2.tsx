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

const projectManagementMembers: ProjectManagementMember[] = [
  {
    id: "riya-sharma",
    name: person1.name,
    email: person1.email,
    avatar: person1.avatar,
    role: "Admin",
    status: "online",
    joinedDate: "2024-03-11",
    teamIds: ["OPS", "PROGRAM", "TALENT"],
  },
  {
    id: "ben-lewis",
    name: person2.name,
    email: person2.email,
    avatar: person2.avatar,
    role: "Admin",
    status: "online",
    joinedDate: "2023-11-08",
    teamIds: ["OPS", "GROWTH"],
  },
  {
    id: "ava-reed",
    name: person3.name,
    email: person3.email,
    avatar: person3.avatar,
    role: "Member",
    status: "online",
    joinedDate: "2024-04-22",
    teamIds: ["OPS", "CX", "PROGRAM"],
  },
  {
    id: "maya-rao",
    name: person4.name,
    email: person4.email,
    avatar: person4.avatar,
    role: "Member",
    status: "away",
    joinedDate: "2024-01-17",
    teamIds: ["GROWTH", "PROGRAM"],
  },
  {
    id: "owen-lee",
    name: person5.name,
    email: person5.email,
    avatar: person5.avatar,
    role: "Member",
    status: "offline",
    joinedDate: "2025-02-10",
    teamIds: ["GROWTH", "PARTNER"],
  },
  {
    id: "chloe-park",
    name: person6.name,
    email: person6.email,
    avatar: person6.avatar,
    role: "Member",
    status: "online",
    joinedDate: "2024-09-03",
    teamIds: ["CX", "GROWTH"],
  },
  {
    id: "victor-hale",
    name: person7.name,
    email: person7.email,
    avatar: person7.avatar,
    role: "Admin",
    status: "away",
    joinedDate: "2023-08-14",
    teamIds: ["GROWTH", "PARTNER", "OPS"],
  },
  {
    id: "kabir-sethi",
    name: person8.name,
    email: person8.email,
    avatar: person8.avatar,
    role: "Member",
    status: "online",
    joinedDate: "2024-06-18",
    teamIds: ["CX", "PARTNER"],
  },
  {
    id: "dina-moss",
    name: person9.name,
    email: person9.email,
    avatar: person9.avatar,
    role: "Guest",
    status: "offline",
    joinedDate: "2025-01-09",
    teamIds: ["CX", "PROGRAM"],
  },
  {
    id: "leo-park",
    name: person10.name,
    email: person10.email,
    avatar: person10.avatar,
    role: "Member",
    status: "online",
    joinedDate: "2024-07-01",
    teamIds: ["MOBILE", "FIELD"],
  },
  {
    id: "sofia-ahmed",
    name: person11.name,
    email: person11.email,
    avatar: person11.avatar,
    role: "Admin",
    status: "away",
    joinedDate: "2023-12-05",
    teamIds: ["OPS", "TALENT"],
  },
  {
    id: "tia-west",
    name: person12.name,
    email: person12.email,
    avatar: person12.avatar,
    role: "Member",
    status: "offline",
    joinedDate: "2025-03-07",
    teamIds: ["FIELD", "OPS"],
  },
  {
    id: "ethan-cole",
    name: person13.name,
    email: person13.email,
    avatar: person13.avatar,
    role: "Member",
    status: "online",
    joinedDate: "2024-05-13",
    teamIds: ["MOBILE"],
  },
  {
    id: "nina-brooks",
    name: person14.name,
    email: person14.email,
    avatar: person14.avatar,
    role: "Guest",
    status: "away",
    joinedDate: "2025-02-24",
    teamIds: ["MOBILE", "FIELD"],
  },
  {
    id: "jules-hart",
    name: "Jules Hart",
    email: "jules.hart@example.com",
    avatar: "",
    role: "Member",
    status: "online",
    joinedDate: "2024-08-26",
    teamIds: ["MOBILE", "CX"],
  },
  {
    id: "harper-singh",
    name: "Harper Singh",
    email: "harper.singh@example.com",
    avatar: "",
    role: "Member",
    status: "offline",
    joinedDate: "2024-10-15",
    teamIds: ["OPS", "TALENT"],
  },
];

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

import { format } from "date-fns";

import {
  Check,
  Copy,
  LayoutGrid,
  ListTodo,
  Search,
  SlidersHorizontal,
  UserPlus,
  UsersRound,
} from "lucide-react";
import { useMemo, useState } from "react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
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

type TeamMemberCard = ProjectManagementMember & {
  teams: ProjectManagementTeam[];
};

const statusStyles = {
  online:
    "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/35 dark:text-emerald-300",
  away: "border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-900 dark:bg-sky-950/35 dark:text-sky-300",
  offline:
    "border-orange-200 bg-orange-50 text-orange-700 dark:border-orange-900 dark:bg-orange-950/35 dark:text-orange-300",
};

const statusLabels = {
  online: "Active",
  away: "Part-time",
  offline: "Remote",
};

function TeamMemberCard({
  member,
  copiedEmailId,
  onCopyEmail,
}: {
  member: TeamMemberCard;
  copiedEmailId: string | null;
  onCopyEmail: (member: TeamMemberCard) => void;
}) {
  const primaryTeam = member.teams[0];
  const isEmailCopied = copiedEmailId === member.id;
  const phoneNumber = `(${200 + member.name.length * 7}) 555-${String(
    1000 + member.id.length * 13,
  ).slice(0, 4)}`;

  return (
    <article className="group relative flex min-h-[248px] flex-col rounded-xl border border-border bg-card p-4 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-border hover:shadow-md dark:bg-card dark:hover:border-border">
      <div className="flex items-start justify-between gap-3">
        <div className="relative">
          <Avatar className="size-14 border border-border bg-muted dark:bg-muted">
            <AvatarImage src={member.avatar} alt={member.name} />
            <AvatarFallback className="text-sm">
              {getProjectManagementInitials(member.name)}
            </AvatarFallback>
          </Avatar>
          <span
            className="absolute right-0.5 bottom-0.5 size-3 rounded-full border-2 border-white dark:border-card"
            style={{
              backgroundColor: projectManagementStatusColors[member.status],
            }}
          />
        </div>

        <span
          className={cn(
            "inline-flex rounded-full border px-2 py-1 text-[11px] font-medium",
            statusStyles[member.status],
          )}
        >
          {statusLabels[member.status]}
        </span>
      </div>

      <div className="mt-4 min-w-0">
        <h2 className="truncate text-[15px] font-semibold text-foreground">
          {member.name}
        </h2>
        <p className="mt-1 truncate text-sm text-muted-foreground">
          {member.role}
        </p>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-4">
        <div className="min-w-0">
          <p className="text-[11px] text-muted-foreground">Team</p>
          <p className="mt-1 truncate text-sm font-medium text-zinc-900">
            {primaryTeam?.name ?? "Unassigned"}
          </p>
        </div>
        <div className="min-w-0">
          <p className="text-[11px] text-muted-foreground">Joined</p>
          <p className="mt-1 truncate text-sm font-medium text-zinc-900">
            {format(new Date(member.joinedDate), "MMM d, yyyy")}
          </p>
        </div>
      </div>

      <div className="mt-4 min-w-0 space-y-1.5 text-sm text-zinc-600">
        <div className="flex min-w-0 items-center gap-2">
          <p className="truncate">{member.email}</p>
          <Button
            variant="ghost"
            size="icon"
            className="size-6 shrink-0 rounded-md text-zinc-400 hover:text-foreground dark:text-muted-foreground"
            onClick={() => onCopyEmail(member)}
            aria-label={`Copy ${member.email}`}
          >
            {isEmailCopied ? (
              <Check className="size-3.5" />
            ) : (
              <Copy className="size-3.5" />
            )}
          </Button>
        </div>
        <div className="flex items-center justify-between gap-4 pt-1 text-xs text-muted-foreground">
          <span className="truncate">{phoneNumber}</span>
          <span className="shrink-0">{member.teams.length} teams</span>
        </div>
      </div>
    </article>
  );
}

function TeamList2Screen() {
  const [query, setQuery] = useState("");
  const [copiedEmailId, setCopiedEmailId] = useState<string | null>(null);

  const members = useMemo<TeamMemberCard[]>(
    () =>
      projectManagementMembers.map((member) => ({
        ...member,
        teams: getProjectManagementMemberTeams(member.id),
      })),
    [],
  );

  const visibleMembers = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    if (!normalizedQuery) {
      return members;
    }

    return members.filter((member) => {
      const searchable = [
        member.name,
        member.email,
        member.role,
        member.status,
        ...member.teams.flatMap((team) => [team.name, team.id]),
      ]
        .join(" ")
        .toLowerCase();

      return searchable.includes(normalizedQuery);
    });
  }, [members, query]);

  const copyEmail = (member: TeamMemberCard) => {
    void navigator.clipboard?.writeText(member.email);
    setCopiedEmailId(member.id);
    window.setTimeout(() => setCopiedEmailId(null), 1400);
  };

  return (
    <main
      id="main-content"
      className="flex min-h-0 flex-1 flex-col overflow-hidden bg-background"
    >
      <div className="border-b bg-card">
        <div className="px-4 pt-5 sm:px-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="mb-2 text-sm text-muted-foreground">Teams</p>
              <h1 className="mt-2 text-4xl font-semibold tracking-tight text-foreground">
                Teams
              </h1>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button className="gap-2">
                <UserPlus className="size-4" />
                New Member
              </Button>
            </div>
          </div>

          <div className="mt-6 flex gap-6 overflow-x-auto text-sm">
            {[
              { label: "Directory", icon: UsersRound, active: true },
              { label: "Departments", icon: LayoutGrid },
              { label: "Tasks", icon: ListTodo },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <button
                  key={item.label}
                  type="button"
                  className={cn(
                    "flex shrink-0 items-center gap-2 border-b-2 px-0 pb-3 text-muted-foreground transition hover:text-foreground",
                    item.active
                      ? "border-zinc-950 text-foreground dark:border-zinc-100"
                      : "border-transparent",
                  )}
                >
                  <Icon className="size-4" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <section className="flex min-h-0 flex-1 flex-col overflow-hidden bg-muted/80 dark:bg-[#0f0f0f]">
        <div className="grid gap-3 border-b bg-card px-4 py-4 sm:px-6 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <h2 className="text-xl font-semibold text-foreground">Members</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {visibleMembers.length} people across active project teams
            </p>
          </div>

          <div className="grid grid-cols-[1fr_auto] gap-2 sm:flex sm:justify-end">
            <div className="relative col-span-2 sm:col-span-1 sm:w-72">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-400" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search members..."
                className="h-9 bg-card pl-9 dark:bg-zinc-950"
              />
            </div>
            <Button variant="outline" size="sm" className="h-9 gap-2">
              <SlidersHorizontal className="size-4" />
              Filter
            </Button>
            <Button variant="outline" size="icon" className="size-9">
              <LayoutGrid className="size-4" />
            </Button>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-auto p-4 sm:p-6">
          {visibleMembers.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {visibleMembers.map((member) => (
                <TeamMemberCard
                  key={member.id}
                  member={member}
                  copiedEmailId={copiedEmailId}
                  onCopyEmail={copyEmail}
                />
              ))}
            </div>
          ) : (
            <div className="flex min-h-72 items-center justify-center rounded-xl border border-dashed bg-card p-8 text-center dark:bg-card">
              <div>
                <p className="text-sm font-medium text-foreground">
                  No members found
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Try a different name, team, or role.
                </p>
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export function TeamList2({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex min-h-svh min-w-0 flex-col overflow-hidden bg-background",
        className,
      )}
    >
      <TeamList2Screen />
    </div>
  );
}
