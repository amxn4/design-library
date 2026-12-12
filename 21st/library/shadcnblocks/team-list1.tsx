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
  ArrowUpDown,
  CheckIcon,
  ChevronRight,
  Clock3,
  FolderKanban,
  Gauge,
  ListFilter,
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

type TeamFocus = "Revenue" | "Experience" | "Delivery" | "Platform";
type TeamFilterType = "focus" | "identifiers" | "sort";
type TeamSort =
  | "name-asc"
  | "name-desc"
  | "members-asc"
  | "members-desc"
  | "projects-asc"
  | "projects-desc";

type TeamRecord = ProjectManagementTeam & {
  focus: TeamFocus;
  sla: string;
  openWork: number;
  lastActivity: string;
  members: ProjectManagementMember[];
  projects: ProjectManagementProjectSummary[];
};

const mutedControlClassName =
  "border-border bg-background text-foreground hover:bg-accent hover:text-accent-foreground";

const focusOptions: TeamFocus[] = [
  "Revenue",
  "Experience",
  "Delivery",
  "Platform",
];
const slaOptions = ["4h", "8h", "12h", "24h"];
const activityDates = [
  "2026-04-16",
  "2026-04-15",
  "2026-04-13",
  "2026-04-11",
  "2026-04-09",
];

function TeamMembersTooltip({
  members,
}: {
  members: ProjectManagementMember[];
}) {
  const displayedMembers = members.slice(0, 3);
  const remainingCount = members.length - displayedMembers.length;

  return (
    <Tooltip delayDuration={0}>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={`View ${members.length} maintainers`}
          className="flex -space-x-2 transition-transform hover:translate-x-0.5"
        >
          {displayedMembers.map((member) => (
            <Avatar
              key={member.id}
              className="size-7 border-2 border-background dark:border-background"
            >
              <AvatarImage src={member.avatar} alt={member.name} />
              <AvatarFallback className="text-[10px]">
                {getProjectManagementInitials(member.name)}
              </AvatarFallback>
            </Avatar>
          ))}
          {remainingCount > 0 ? (
            <span className="flex size-7 items-center justify-center rounded-full border-2 border-background bg-muted text-[10px] font-medium text-muted-foreground dark:border-background dark:bg-muted">
              +{remainingCount}
            </span>
          ) : null}
        </button>
      </TooltipTrigger>
      <TooltipContent className="w-72 p-3">
        <div className="flex flex-col gap-2">
          {members.map((member) => (
            <div key={member.id} className="flex items-center gap-2">
              <Avatar className="size-7">
                <AvatarImage src={member.avatar} alt={member.name} />
                <AvatarFallback className="text-[10px]">
                  {getProjectManagementInitials(member.name)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{member.name}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {member.email} - {member.role}
                </p>
              </div>
            </div>
          ))}
        </div>
      </TooltipContent>
    </Tooltip>
  );
}

function TeamProjectsTooltip({
  projects,
}: {
  projects: ProjectManagementProjectSummary[];
}) {
  return (
    <Tooltip delayDuration={0}>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={`View ${projects.length} linked projects`}
          className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground"
        >
          <FolderKanban className="size-3.5" />
          {projects.length}
        </button>
      </TooltipTrigger>
      <TooltipContent className="w-64 p-3">
        <div className="flex flex-col gap-2">
          {projects.map((project) => (
            <div key={project.id} className="flex items-center gap-2">
              <FolderKanban className="size-4 shrink-0" />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{project.name}</p>
                <p className="text-xs text-muted-foreground">{project.code}</p>
              </div>
            </div>
          ))}
        </div>
      </TooltipContent>
    </Tooltip>
  );
}

function TeamFilterControl({
  focusFilters,
  identifierFilters,
  sort,
  onToggleFocus,
  onToggleIdentifier,
  onSetSort,
  onClearFilters,
}: {
  focusFilters: TeamFocus[];
  identifierFilters: string[];
  sort: TeamSort;
  onToggleFocus: (focus: TeamFocus) => void;
  onToggleIdentifier: (identifier: string) => void;
  onSetSort: (value: TeamSort) => void;
  onClearFilters: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<TeamFilterType | null>(null);
  const activeFilterCount = focusFilters.length + identifierFilters.length;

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
                  onSelect={() => setActive("focus")}
                  className="flex items-center justify-between"
                >
                  <span className="flex items-center gap-2">
                    <Gauge className="size-4 text-muted-foreground" />
                    Focus area
                  </span>
                  <div className="flex items-center">
                    {focusFilters.length > 0 ? (
                      <span className="mr-1 text-xs text-muted-foreground">
                        {focusFilters.length}
                      </span>
                    ) : null}
                    <ChevronRight className="size-4" />
                  </div>
                </CommandItem>
                <CommandItem
                  onSelect={() => setActive("identifiers")}
                  className="flex items-center justify-between"
                >
                  <span className="flex items-center gap-2">
                    <Shield className="size-4 text-muted-foreground" />
                    Identifiers
                  </span>
                  <div className="flex items-center">
                    {identifierFilters.length > 0 ? (
                      <span className="mr-1 text-xs text-muted-foreground">
                        {identifierFilters.length}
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
        ) : active === "focus" ? (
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
              <span className="ml-2 text-sm font-medium">Focus area</span>
            </div>
            <CommandList>
              <CommandGroup>
                {focusOptions.map((focus) => (
                  <CommandItem
                    key={focus}
                    onSelect={() => onToggleFocus(focus)}
                    className="flex items-center justify-between"
                  >
                    {focus}
                    {focusFilters.includes(focus) ? (
                      <CheckIcon className="size-4" />
                    ) : null}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        ) : active === "identifiers" ? (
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
              <span className="ml-2 text-sm font-medium">Identifiers</span>
            </div>
            <CommandList>
              <CommandGroup>
                {projectManagementTeams.map((team) => (
                  <CommandItem
                    key={team.id}
                    onSelect={() => onToggleIdentifier(team.id)}
                    className="flex items-center justify-between"
                  >
                    {team.id}
                    {identifierFilters.includes(team.id) ? (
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
              <CommandGroup heading="Team">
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
              <CommandGroup heading="Open work">
                <CommandItem
                  onSelect={() => onSetSort("projects-asc")}
                  className="flex items-center justify-between"
                >
                  Lowest first
                  {sort === "projects-asc" ? (
                    <CheckIcon className="size-4" />
                  ) : null}
                </CommandItem>
                <CommandItem
                  onSelect={() => onSetSort("projects-desc")}
                  className="flex items-center justify-between"
                >
                  Highest first
                  {sort === "projects-desc" ? (
                    <CheckIcon className="size-4" />
                  ) : null}
                </CommandItem>
              </CommandGroup>
              <CommandSeparator />
              <CommandGroup heading="Maintainers">
                <CommandItem
                  onSelect={() => onSetSort("members-asc")}
                  className="flex items-center justify-between"
                >
                  Fewest first
                  {sort === "members-asc" ? (
                    <CheckIcon className="size-4" />
                  ) : null}
                </CommandItem>
                <CommandItem
                  onSelect={() => onSetSort("members-desc")}
                  className="flex items-center justify-between"
                >
                  Most first
                  {sort === "members-desc" ? (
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

function TeamLine({ team }: { team: TeamRecord }) {
  return (
    <div className="flex min-w-[860px] items-center border-b px-4 py-3 text-sm transition-colors last:border-b-0 hover:bg-muted/40 sm:px-6 lg:min-w-0 dark:hover:bg-card/4">
      <div className="w-[300px] shrink-0 lg:w-[30%] lg:shrink">
        <div className="flex items-center gap-2">
          <span
            aria-hidden
            className={cn("size-7 shrink-0 rounded-md", teamMarkClass(team.id))}
          />
          <div className="min-w-0">
            <p className="truncate font-medium">{team.name}</p>
            <p className="truncate text-xs text-muted-foreground">{team.id}</p>
          </div>
        </div>
      </div>
      <div className="w-[120px] shrink-0 text-xs text-muted-foreground lg:w-[14%] lg:shrink">
        {team.focus}
      </div>
      <div className="w-[100px] shrink-0 lg:w-[12%] lg:shrink">
        <span className="inline-flex items-center gap-1 rounded-md bg-secondary px-2 py-1 text-[11px] font-medium text-secondary-foreground">
          <Clock3 className="size-3.5" />
          {team.sla}
        </span>
      </div>
      <div className="w-[150px] shrink-0 lg:w-[16%] lg:shrink">
        {team.members.length > 0 ? (
          <TeamMembersTooltip members={team.members} />
        ) : null}
      </div>
      <div className="flex w-[120px] shrink-0 lg:w-[14%] lg:shrink">
        <div className="flex items-center gap-3">
          <TeamProjectsTooltip projects={team.projects} />
          <span className="text-xs text-muted-foreground">
            {team.openWork} open
          </span>
        </div>
      </div>
      <div className="w-[90px] shrink-0 pl-2 lg:w-[14%] lg:shrink">
        <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
          <Clock3 className="size-3.5 shrink-0" />
          <span>{format(new Date(team.lastActivity), "MMM d")}</span>
        </div>
      </div>
    </div>
  );
}

function TeamList1Screen() {
  const [focusFilters, setFocusFilters] = useState<TeamFocus[]>([]);
  const [identifierFilters, setIdentifierFilters] = useState<string[]>([]);
  const [sort, setSort] = useState<TeamSort>("name-asc");

  const teams = useMemo<TeamRecord[]>(
    () =>
      projectManagementTeams.map((team, index) => {
        const projects = getProjectManagementTeamProjects(team.id);

        return {
          ...team,
          focus: focusOptions[index % focusOptions.length],
          sla: slaOptions[(index * 2 + 1) % slaOptions.length],
          openWork: projects.length * 3 + ((index * 2) % 5),
          lastActivity: activityDates[index % activityDates.length],
          members: getProjectManagementTeamMembers(team.id),
          projects,
        };
      }),
    [],
  );

  const visibleTeams = useMemo(() => {
    let filtered = teams.filter((team) => {
      const matchesFocus =
        focusFilters.length === 0 || focusFilters.includes(team.focus);
      const matchesIdentifier =
        identifierFilters.length === 0 || identifierFilters.includes(team.id);

      return matchesFocus && matchesIdentifier;
    });

    filtered = [...filtered].sort((a, b) => {
      switch (sort) {
        case "name-asc":
          return a.name.localeCompare(b.name);
        case "name-desc":
          return b.name.localeCompare(a.name);
        case "members-asc":
          return a.members.length - b.members.length;
        case "members-desc":
          return b.members.length - a.members.length;
        case "projects-asc":
          return a.openWork - b.openWork;
        case "projects-desc":
          return b.openWork - a.openWork;
      }
    });

    return filtered;
  }, [focusFilters, identifierFilters, sort, teams]);

  const hasFiltersApplied =
    focusFilters.length > 0 ||
    identifierFilters.length > 0 ||
    sort !== "name-asc";

  const activeFilterCount = focusFilters.length + identifierFilters.length;

  const toggleFocus = (value: TeamFocus) => {
    setFocusFilters((current) =>
      current.includes(value)
        ? current.filter((entry) => entry !== value)
        : [...current, value],
    );
  };

  const toggleIdentifier = (value: string) => {
    setIdentifierFilters((current) =>
      current.includes(value)
        ? current.filter((entry) => entry !== value)
        : [...current, value],
    );
  };

  const resetFilters = () => {
    setFocusFilters([]);
    setIdentifierFilters([]);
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
              <span className="truncate">Teams</span>
              <span className="shrink-0 rounded-md bg-muted px-1.5 py-0.5 text-xs text-muted-foreground dark:bg-muted">
                {teams.length}
              </span>
            </div>
            <Button
              size="sm"
              className="size-9 shrink-0 gap-1.5 p-0 sm:w-auto sm:px-3 lg:hidden"
              aria-label="Add team"
            >
              <Plus className="size-3.5" />
              <span className="hidden sm:inline">Add Team</span>
            </Button>
          </div>

          <div className="grid min-w-0 grid-cols-2 items-center gap-2 lg:flex lg:flex-wrap lg:justify-end">
            <TeamFilterControl
              focusFilters={focusFilters}
              identifierFilters={identifierFilters}
              sort={sort}
              onToggleFocus={toggleFocus}
              onToggleIdentifier={toggleIdentifier}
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
                {activeFilterCount > 0 ? (
                  <span className="rounded-sm bg-muted px-1.5 text-[10px] font-semibold text-foreground dark:bg-muted">
                    {activeFilterCount}
                  </span>
                ) : null}
              </Button>
            ) : null}

            <Button size="sm" className="hidden h-8 gap-1.5 lg:inline-flex">
              <Plus className="size-3.5" />
              Add Team
            </Button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        <div className="min-w-[860px] border-b px-4 py-2 text-sm text-muted-foreground sm:px-6 lg:min-w-0">
          <div className="flex items-center">
            <div className="w-[300px] shrink-0 lg:w-[30%] lg:shrink">Team</div>
            <div className="w-[120px] shrink-0 lg:w-[14%] lg:shrink">Focus</div>
            <div className="w-[100px] shrink-0 lg:w-[12%] lg:shrink">SLA</div>
            <div className="w-[150px] shrink-0 lg:w-[16%] lg:shrink">
              Maintainers
            </div>
            <div className="w-[120px] shrink-0 lg:w-[14%] lg:shrink">
              Open work
            </div>
            <div className="w-[90px] shrink-0 pl-2 lg:w-[14%] lg:shrink">
              Activity
            </div>
          </div>
        </div>

        {visibleTeams.length > 0 ? (
          <div>
            {visibleTeams.map((team) => (
              <TeamLine key={team.id} team={team} />
            ))}
          </div>
        ) : (
          <div className="flex min-h-72 items-center justify-center px-4 py-8 sm:px-6">
            <div className="w-full rounded-xl border border-dashed border-border/60 bg-card p-8 text-center dark:bg-card">
              <p className="text-sm font-medium">
                No teams match the current filters
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                Adjust the focus or identifier filters to see more teams.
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

export function TeamList1({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex min-h-svh min-w-0 flex-col overflow-hidden bg-background",
        className,
      )}
    >
      <TooltipProvider>
        <TeamList1Screen />
      </TooltipProvider>
    </div>
  );
}
