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

import { format } from "date-fns";
import {
  ArrowUpDown,
  CheckCircle2,
  CheckIcon,
  ChevronRight,
  CircleDotDashed,
  Clock3,
  ContactRound,
  ListFilter,
  type LucideIcon,
  Plus,
  Shield,
  SlidersHorizontal,
} from "lucide-react";
import { useMemo, useState } from "react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

import { Button } from "@/components/ui/button";
import {
  Command,
  CommandGroup,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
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

const teamMarkClasses = [
  "bg-gradient-to-br from-chart-1 to-chart-3",
  "bg-gradient-to-br from-chart-2 to-chart-5",
  "bg-gradient-to-tr from-chart-4 to-chart-1",
  "bg-gradient-to-tr from-chart-5 to-chart-2",
  "bg-gradient-to-bl from-chart-3 to-chart-5",
  "bg-gradient-to-bl from-chart-1 to-chart-4",
  "bg-gradient-to-r from-chart-2 to-chart-4",
  "bg-gradient-to-r from-chart-5 to-chart-3",
] as const;

function teamMarkClass(id: string) {
  let hash = 0;
  for (const char of id) {
    hash = (hash + char.charCodeAt(0)) % teamMarkClasses.length;
  }
  return teamMarkClasses[hash];
}

type MemberFilterType = "availability" | "role" | "sort";
type MemberSort =
  | "name-asc"
  | "name-desc"
  | "joined-asc"
  | "joined-desc"
  | "teams-asc"
  | "teams-desc";

type MemberRecord = ProjectManagementMember & {
  teams: ProjectManagementTeam[];
};

const mutedControlClassName =
  "border-border bg-background text-foreground hover:bg-accent hover:text-accent-foreground";

const roles: ProjectManagementMemberRole[] = ["Guest", "Member", "Admin"];
const statuses: ProjectManagementMemberStatus[] = ["online", "away", "offline"];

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

function MemberTeamsTooltip({ teams }: { teams: ProjectManagementTeam[] }) {
  return (
    <Tooltip delayDuration={0}>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={`View ${teams.length} teams`}
          className="flex items-center gap-1 truncate text-xs font-medium text-muted-foreground"
        >
          <ContactRound className="size-3.5 shrink-0" />
          <span className="truncate">
            {teams
              .slice(0, 2)
              .map((team) => team.id)
              .join(", ")}
            {teams.length > 2 ? ` +${teams.length - 2}` : ""}
          </span>
        </button>
      </TooltipTrigger>
      <TooltipContent className="w-56 p-3">
        <div className="space-y-2">
          {teams.map((team) => (
            <div key={team.id} className="flex items-center gap-2">
              <span
                aria-hidden
                className={cn(
                  "size-7 shrink-0 rounded-md",
                  teamMarkClass(team.id),
                )}
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{team.name}</p>
                <p className="text-xs text-muted-foreground">{team.id}</p>
              </div>
            </div>
          ))}
        </div>
      </TooltipContent>
    </Tooltip>
  );
}

function MemberFilterControl({
  statusFilters,
  roleFilters,
  sort,
  onToggleStatus,
  onToggleRole,
  onSetSort,
  onClearFilters,
}: {
  statusFilters: ProjectManagementMemberStatus[];
  roleFilters: ProjectManagementMemberRole[];
  sort: MemberSort;
  onToggleStatus: (status: ProjectManagementMemberStatus) => void;
  onToggleRole: (role: ProjectManagementMemberRole) => void;
  onSetSort: (value: MemberSort) => void;
  onClearFilters: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<MemberFilterType | null>(null);
  const activeFilterCount =
    statusFilters.length + roleFilters.length + (sort !== "name-asc" ? 1 : 0);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className={cn(
            "relative h-9 w-full justify-center gap-1.5 px-2.5 lg:h-8 lg:w-auto lg:border-transparent lg:bg-transparent lg:shadow-none",
            mutedControlClassName,
          )}
        >
          <ListFilter className="size-3.5" />
          Filter
          {activeFilterCount > 0 ? (
            <span className="absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground">
              {activeFilterCount}
            </span>
          ) : null}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-60 p-0" align="start">
        {active === null ? (
          <Command>
            <CommandList>
              <CommandGroup>
                <CommandItem
                  onSelect={() => setActive("availability")}
                  className="flex items-center justify-between"
                >
                  <span className="flex items-center gap-2">
                    <CheckCircle2 className="size-4 text-muted-foreground" />
                    Availability
                  </span>
                  <div className="flex items-center">
                    {statusFilters.length > 0 ? (
                      <span className="mr-1 text-xs text-muted-foreground">
                        {statusFilters.length}
                      </span>
                    ) : null}
                    <ChevronRight className="size-4" />
                  </div>
                </CommandItem>
                <CommandItem
                  onSelect={() => setActive("role")}
                  className="flex items-center justify-between"
                >
                  <span className="flex items-center gap-2">
                    <Shield className="size-4 text-muted-foreground" />
                    Role
                  </span>
                  <div className="flex items-center">
                    {roleFilters.length > 0 ? (
                      <span className="mr-1 text-xs text-muted-foreground">
                        {roleFilters.length}
                      </span>
                    ) : null}
                    <ChevronRight className="size-4" />
                  </div>
                </CommandItem>
                <CommandItem
                  onSelect={() => setActive("sort")}
                  className="flex items-center justify-between"
                >
                  <span className="flex items-center gap-2">
                    <ArrowUpDown className="size-4 text-muted-foreground" />
                    Sort by
                  </span>
                  <ChevronRight className="size-4" />
                </CommandItem>
              </CommandGroup>
              {activeFilterCount > 0 ? (
                <>
                  <CommandSeparator />
                  <CommandGroup>
                    <CommandItem onSelect={onClearFilters}>
                      Clear all filters
                    </CommandItem>
                  </CommandGroup>
                </>
              ) : null}
            </CommandList>
          </Command>
        ) : active === "availability" ? (
          <Command>
            <div className="flex items-center border-b p-2">
              <Button
                variant="ghost"
                size="sm"
                className="size-6 p-0"
                onClick={() => setActive(null)}
              >
                <ChevronRight className="size-4 rotate-180" />
              </Button>
              <span className="ml-2 text-sm font-medium">Availability</span>
            </div>
            <CommandList>
              <CommandGroup>
                {statuses.map((status) => {
                  const statusDetail = statusDetails[status];
                  const Icon = statusDetail.icon;

                  return (
                    <CommandItem
                      key={status}
                      onSelect={() => onToggleStatus(status)}
                      className="flex items-center justify-between"
                    >
                      <span className="flex items-center gap-2">
                        <Icon
                          className={cn("size-4", statusDetail.className)}
                        />
                        {statusDetail.label}
                      </span>
                      {statusFilters.includes(status) ? (
                        <CheckIcon className="size-4" />
                      ) : null}
                    </CommandItem>
                  );
                })}
              </CommandGroup>
            </CommandList>
          </Command>
        ) : active === "role" ? (
          <Command>
            <div className="flex items-center border-b p-2">
              <Button
                variant="ghost"
                size="sm"
                className="size-6 p-0"
                onClick={() => setActive(null)}
              >
                <ChevronRight className="size-4 rotate-180" />
              </Button>
              <span className="ml-2 text-sm font-medium">Role</span>
            </div>
            <CommandList>
              <CommandGroup>
                {roles.map((role) => (
                  <CommandItem
                    key={role}
                    onSelect={() => onToggleRole(role)}
                    className="flex items-center justify-between"
                  >
                    {role}
                    {roleFilters.includes(role) ? (
                      <CheckIcon className="size-4" />
                    ) : null}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        ) : (
          <Command>
            <div className="flex items-center border-b p-2">
              <Button
                variant="ghost"
                size="sm"
                className="size-6 p-0"
                onClick={() => setActive(null)}
              >
                <ChevronRight className="size-4 rotate-180" />
              </Button>
              <span className="ml-2 text-sm font-medium">Sort by</span>
            </div>
            <CommandList>
              <CommandGroup heading="Name">
                <CommandItem
                  onSelect={() => onSetSort("name-asc")}
                  className="flex items-center justify-between"
                >
                  A-Z
                  {sort === "name-asc" ? (
                    <CheckIcon className="size-4" />
                  ) : null}
                </CommandItem>
                <CommandItem
                  onSelect={() => onSetSort("name-desc")}
                  className="flex items-center justify-between"
                >
                  Z-A
                  {sort === "name-desc" ? (
                    <CheckIcon className="size-4" />
                  ) : null}
                </CommandItem>
              </CommandGroup>
              <CommandSeparator />
              <CommandGroup heading="Joined">
                <CommandItem
                  onSelect={() => onSetSort("joined-asc")}
                  className="flex items-center justify-between"
                >
                  Oldest first
                  {sort === "joined-asc" ? (
                    <CheckIcon className="size-4" />
                  ) : null}
                </CommandItem>
                <CommandItem
                  onSelect={() => onSetSort("joined-desc")}
                  className="flex items-center justify-between"
                >
                  Newest first
                  {sort === "joined-desc" ? (
                    <CheckIcon className="size-4" />
                  ) : null}
                </CommandItem>
              </CommandGroup>
              <CommandSeparator />
              <CommandGroup heading="Teams">
                <CommandItem
                  onSelect={() => onSetSort("teams-asc")}
                  className="flex items-center justify-between"
                >
                  Fewest first
                  {sort === "teams-asc" ? (
                    <CheckIcon className="size-4" />
                  ) : null}
                </CommandItem>
                <CommandItem
                  onSelect={() => onSetSort("teams-desc")}
                  className="flex items-center justify-between"
                >
                  Most first
                  {sort === "teams-desc" ? (
                    <CheckIcon className="size-4" />
                  ) : null}
                </CommandItem>
              </CommandGroup>
            </CommandList>
          </Command>
        )}
      </PopoverContent>
    </Popover>
  );
}

function MemberLine({ member }: { member: MemberRecord }) {
  const statusDetail = statusDetails[member.status];
  const StatusIcon = statusDetail.icon;

  return (
    <div className="flex min-w-[900px] items-center border-b px-4 py-3 text-sm transition-colors last:border-b-0 hover:bg-muted/40 sm:px-6 lg:min-w-0 dark:hover:bg-card/4">
      <div className="w-[320px] shrink-0 lg:w-[36%] lg:shrink">
        <div className="flex items-center gap-2">
          <div className="relative">
            <Avatar className="size-8 shrink-0">
              <AvatarImage src={member.avatar} alt={member.name} />
              <AvatarFallback>
                {getProjectManagementInitials(member.name)}
              </AvatarFallback>
            </Avatar>
            <span
              className="absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full border-2 border-background dark:border-background"
              style={{
                backgroundColor: projectManagementStatusColors[member.status],
              }}
            >
              <span className="sr-only">{member.status}</span>
            </span>
          </div>
          <div className="min-w-0">
            <p className="truncate font-medium">{member.name}</p>
            <p className="truncate text-xs text-muted-foreground">
              {member.email}
            </p>
          </div>
        </div>
      </div>

      <div className="w-[150px] shrink-0 lg:w-[16%] lg:shrink">
        <div className="flex items-center gap-2">
          <StatusIcon
            className={cn("size-4 shrink-0", statusDetail.className)}
          />
          <span className="truncate text-xs font-medium">
            {statusDetail.label}
          </span>
        </div>
      </div>

      <div className="w-[100px] shrink-0 text-xs text-muted-foreground lg:w-[14%] lg:shrink">
        {member.role}
      </div>

      <div className="flex w-[220px] shrink-0 lg:w-[20%] lg:shrink">
        <MemberTeamsTooltip teams={member.teams} />
      </div>

      <div className="w-[110px] shrink-0 text-xs text-muted-foreground lg:w-[14%] lg:shrink">
        {format(new Date(member.joinedDate), "MMM yyyy")}
      </div>
    </div>
  );
}

function MemberList1Screen() {
  const [statusFilters, setStatusFilters] = useState<
    ProjectManagementMemberStatus[]
  >([]);
  const [roleFilters, setRoleFilters] = useState<ProjectManagementMemberRole[]>(
    [],
  );
  const [sort, setSort] = useState<MemberSort>("name-asc");

  const members = useMemo<MemberRecord[]>(
    () =>
      projectManagementMembers.map((member) => ({
        ...member,
        teams: getProjectManagementMemberTeams(member.id),
      })),
    [],
  );

  const visibleMembers = useMemo(() => {
    let filtered = members.filter((member) => {
      const matchesStatus =
        statusFilters.length === 0 || statusFilters.includes(member.status);
      const matchesRole =
        roleFilters.length === 0 || roleFilters.includes(member.role);

      return matchesStatus && matchesRole;
    });

    filtered = [...filtered].sort((a, b) => {
      switch (sort) {
        case "name-asc":
          return a.name.localeCompare(b.name);
        case "name-desc":
          return b.name.localeCompare(a.name);
        case "joined-asc":
          return (
            new Date(a.joinedDate).getTime() - new Date(b.joinedDate).getTime()
          );
        case "joined-desc":
          return (
            new Date(b.joinedDate).getTime() - new Date(a.joinedDate).getTime()
          );
        case "teams-asc":
          return a.teams.length - b.teams.length;
        case "teams-desc":
          return b.teams.length - a.teams.length;
      }
    });

    return filtered;
  }, [members, statusFilters, roleFilters, sort]);

  const hasFiltersApplied =
    statusFilters.length > 0 || roleFilters.length > 0 || sort !== "name-asc";

  const toggleStatus = (value: ProjectManagementMemberStatus) => {
    setStatusFilters((current) =>
      current.includes(value)
        ? current.filter((entry) => entry !== value)
        : [...current, value],
    );
  };

  const toggleRole = (value: ProjectManagementMemberRole) => {
    setRoleFilters((current) =>
      current.includes(value)
        ? current.filter((entry) => entry !== value)
        : [...current, value],
    );
  };

  const resetFilters = () => {
    setStatusFilters([]);
    setRoleFilters([]);
    setSort("name-asc");
  };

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
                {members.length}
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

          <div className="grid min-w-0 grid-cols-2 items-center gap-2 lg:flex lg:flex-wrap lg:justify-end">
            <MemberFilterControl
              statusFilters={statusFilters}
              roleFilters={roleFilters}
              sort={sort}
              onToggleStatus={toggleStatus}
              onToggleRole={toggleRole}
              onSetSort={setSort}
              onClearFilters={resetFilters}
            />

            <Button
              variant="outline"
              size="sm"
              className={cn(
                "h-9 w-full justify-center gap-1.5 lg:h-8 lg:w-auto",
                mutedControlClassName,
              )}
            >
              <SlidersHorizontal className="size-3.5" />
              Display
            </Button>

            {hasFiltersApplied ? (
              <Button
                variant="ghost"
                size="sm"
                className="col-span-2 h-9 w-full gap-1.5 px-2.5 lg:h-8 lg:w-auto dark:hover:bg-muted"
                onClick={resetFilters}
              >
                Reset
                {statusFilters.length + roleFilters.length > 0 ? (
                  <span className="rounded-sm bg-muted px-1.5 text-[10px] font-semibold text-foreground dark:bg-muted">
                    {statusFilters.length + roleFilters.length}
                  </span>
                ) : null}
              </Button>
            ) : null}

            <Button size="sm" className="hidden h-8 gap-1.5 lg:inline-flex">
              <Plus className="size-3.5" />
              Invite Member
            </Button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        <div className="min-w-[900px] border-b px-4 py-2 text-sm text-muted-foreground sm:px-6 lg:min-w-0">
          <div className="flex items-center">
            <div className="w-[320px] shrink-0 lg:w-[36%] lg:shrink">
              Member
            </div>
            <div className="w-[150px] shrink-0 lg:w-[16%] lg:shrink">
              Availability
            </div>
            <div className="w-[100px] shrink-0 lg:w-[14%] lg:shrink">Role</div>
            <div className="w-[220px] shrink-0 lg:w-[20%] lg:shrink">Teams</div>
            <div className="w-[110px] shrink-0 lg:w-[14%] lg:shrink">
              Joined
            </div>
          </div>
        </div>

        {visibleMembers.length > 0 ? (
          <div>
            {visibleMembers.map((member) => (
              <MemberLine key={member.id} member={member} />
            ))}
          </div>
        ) : (
          <div className="flex min-h-72 items-center justify-center px-4 py-8 sm:px-6">
            <div className="w-full rounded-xl border border-dashed border-border/60 bg-card p-8 text-center dark:bg-card">
              <p className="text-sm font-medium">
                No members match the current filters
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                Adjust the selected availability or roles to bring team members
                back into view.
              </p>
              <Button
                variant="outline"
                size="sm"
                className={cn("mt-4 h-8 gap-1.5", mutedControlClassName)}
                onClick={resetFilters}
              >
                Reset filters
              </Button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

export function MemberList1({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex min-h-svh min-w-0 flex-col overflow-hidden bg-background",
        className,
      )}
    >
      <TooltipProvider>
        <MemberList1Screen />
      </TooltipProvider>
    </div>
  );
}
