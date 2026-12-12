import {
  AlertCircle,
  ArrowUpDown,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronRight,
  ChevronsUpDown,
  CircleHelp,
  CircleUserRound,
  Clock3,
  FolderKanban,
  Globe2,
  Link2,
  ListFilter,
  type LucideIcon,
  MoreHorizontal,
  PanelsTopLeft,
  Plus,
  RotateCcw,
  Search,
  Shield,
  SlidersHorizontal,
  Star,
  UsersRound,
} from "lucide-react";
import * as React from "react";
import { useDeferredValue, useMemo, useState } from "react";
import { format } from "date-fns";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";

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
  icon: string;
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
    icon: "🧭",
    joined: true,
    projectIds: ["proj-001", "proj-004", "proj-006"],
  },
  {
    id: "GROWTH",
    name: "Growth",
    icon: "📈",
    joined: true,
    projectIds: ["proj-002", "proj-010"],
  },
  {
    id: "CX",
    name: "Customer Experience",
    icon: "💬",
    joined: false,
    projectIds: ["proj-003", "proj-007", "proj-012"],
  },
  {
    id: "MOBILE",
    name: "Mobile",
    icon: "📱",
    joined: true,
    projectIds: ["proj-005"],
  },
  {
    id: "PARTNER",
    name: "Partnerships",
    icon: "🤝",
    joined: false,
    projectIds: ["proj-008", "proj-010"],
  },
  {
    id: "TALENT",
    name: "Talent",
    icon: "🧲",
    joined: false,
    projectIds: ["proj-009"],
  },
  {
    id: "FIELD",
    name: "Field Services",
    icon: "🛠️",
    joined: false,
    projectIds: ["proj-011"],
  },
  {
    id: "PROGRAM",
    name: "Program Office",
    icon: "🗂️",
    joined: true,
    projectIds: ["proj-001", "proj-002", "proj-008"],
  },
];

const projectManagementMembers: ProjectManagementMember[] = [
  {
    id: person1.username,
    name: person1.name,
    email: person1.email,
    avatar: person1.avatar,
    role: "Admin",
    status: "online",
    joinedDate: "2024-03-11",
    teamIds: ["OPS", "PROGRAM", "TALENT"],
  },
  {
    id: person2.username,
    name: person2.name,
    email: person2.email,
    avatar: person2.avatar,
    role: "Admin",
    status: "online",
    joinedDate: "2023-11-08",
    teamIds: ["OPS", "GROWTH"],
  },
  {
    id: person3.username,
    name: person3.name,
    email: person3.email,
    avatar: person3.avatar,
    role: "Member",
    status: "online",
    joinedDate: "2024-04-22",
    teamIds: ["OPS", "CX", "PROGRAM"],
  },
  {
    id: person4.username,
    name: person4.name,
    email: person4.email,
    avatar: person4.avatar,
    role: "Member",
    status: "away",
    joinedDate: "2024-01-17",
    teamIds: ["GROWTH", "PROGRAM"],
  },
  {
    id: person5.username,
    name: person5.name,
    email: person5.email,
    avatar: person5.avatar,
    role: "Member",
    status: "offline",
    joinedDate: "2025-02-10",
    teamIds: ["GROWTH", "PARTNER"],
  },
  {
    id: person6.username,
    name: person6.name,
    email: person6.email,
    avatar: person6.avatar,
    role: "Member",
    status: "online",
    joinedDate: "2024-09-03",
    teamIds: ["CX", "GROWTH"],
  },
  {
    id: person7.username,
    name: person7.name,
    email: person7.email,
    avatar: person7.avatar,
    role: "Admin",
    status: "away",
    joinedDate: "2023-08-14",
    teamIds: ["GROWTH", "PARTNER", "OPS"],
  },
  {
    id: person8.username,
    name: person8.name,
    email: person8.email,
    avatar: person8.avatar,
    role: "Member",
    status: "online",
    joinedDate: "2024-06-18",
    teamIds: ["CX", "PARTNER"],
  },
  {
    id: person9.username,
    name: person9.name,
    email: person9.email,
    avatar: person9.avatar,
    role: "Guest",
    status: "offline",
    joinedDate: "2025-01-09",
    teamIds: ["CX", "PROGRAM"],
  },
  {
    id: person10.username,
    name: person10.name,
    email: person10.email,
    avatar: person10.avatar,
    role: "Member",
    status: "online",
    joinedDate: "2024-07-01",
    teamIds: ["MOBILE", "FIELD"],
  },
  {
    id: person11.username,
    name: person11.name,
    email: person11.email,
    avatar: person11.avatar,
    role: "Admin",
    status: "away",
    joinedDate: "2023-12-05",
    teamIds: ["OPS", "TALENT"],
  },
  {
    id: person12.username,
    name: person12.name,
    email: person12.email,
    avatar: person12.avatar,
    role: "Member",
    status: "offline",
    joinedDate: "2025-03-07",
    teamIds: ["FIELD", "OPS"],
  },
  {
    id: person13.username,
    name: person13.name,
    email: person13.email,
    avatar: person13.avatar,
    role: "Member",
    status: "online",
    joinedDate: "2024-05-13",
    teamIds: ["MOBILE"],
  },
  {
    id: person14.username,
    name: person14.name,
    email: person14.email,
    avatar: person14.avatar,
    role: "Guest",
    status: "away",
    joinedDate: "2025-02-24",
    teamIds: ["MOBILE", "FIELD"],
  },
  {
    id: `${person1.username}-2`,
    name: person1.name,
    email: person1.email,
    avatar: person1.avatar,
    role: "Member",
    status: "online",
    joinedDate: "2024-08-26",
    teamIds: ["MOBILE", "CX"],
  },
  {
    id: `${person2.username}-2`,
    name: person2.name,
    email: person2.email,
    avatar: person2.avatar,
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

type ProjectMember = {
  name: string;
};

type ProjectState = "Active" | "Archived";

type CoverConfig = {
  accentClassName: string;
  hueA: number;
  hueB: number;
  hueC: number;
  positionA: string;
  positionB: string;
  sizeA: string;
  sizeB: string;
  alphaA: number;
  alphaB: number;
};

type ProjectMeta = {
  cycle: string;
  cycleDuration: string;
  timelineHealth: number;
  daysLeft: number;
  dueDate: string;
  dueDuration: string;
  tasksClosed: number;
  tasksTotal: number;
};

type ProjectRecord = {
  id: string;
  name: string;
  code: string;
  description: string;
  state: ProjectState;
  updatedAt: string;
  members: ProjectMember[];
  cover: CoverConfig;
  backgroundImage: string;
  meta: ProjectMeta;
};

type SortOption = "newest" | "oldest" | "name-asc" | "name-desc";
type TeamSizeFilter = "all" | "3" | "4+";
type UpdatedWindowFilter = "all" | "7" | "14";

function createMembers(names: string[]): ProjectMember[] {
  return names.map((name) => ({ name }));
}

const mutedControlClassName =
  "border-border bg-background text-foreground hover:bg-accent hover:text-accent-foreground";

const statusOptions: ProjectState[] = ["Active", "Archived"];

const projects: ProjectRecord[] = [
  {
    id: "proj-001",
    name: "Revenue Insights Revamp",
    code: "REV-241",
    description:
      "Consolidate reporting, exception tracking, and approval notes into one operating surface for the weekly revenue review.",
    state: "Active",
    updatedAt: "Apr 12, 2026",
    members: createMembers([person1.name, person2.name, person3.name]),
    backgroundImage: "https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/project-backgrounds/1.png",
    meta: {
      cycle: "Improvement",
      cycleDuration: "4 weeks",
      timelineHealth: 58,
      daysLeft: 34,
      dueDate: "14 Feb 2026",
      dueDuration: "6 weeks",
      tasksClosed: 1,
      tasksTotal: 11,
    },
    cover: {
      accentClassName: "bg-amber-400/90",
      hueA: 3,
      hueB: 213,
      hueC: 292,
      positionA: "18% 22%",
      positionB: "78% 18%",
      sizeA: "29%",
      sizeB: "26%",
      alphaA: 0.62,
      alphaB: 0.32,
    },
  },
  {
    id: "proj-002",
    name: "Enterprise Onboarding Flow",
    code: "ONB-118",
    description:
      "Reduce activation time for new enterprise accounts with clearer handoffs, owner visibility, and unblock queues.",
    state: "Active",
    updatedAt: "Apr 11, 2026",
    members: createMembers([
      person4.name,
      person5.name,
      person6.name,
      person7.name,
    ]),
    backgroundImage: "https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/project-backgrounds/2.png",
    meta: {
      cycle: "Launch",
      cycleDuration: "6 weeks",
      timelineHealth: 72,
      daysLeft: 41,
      dueDate: "22 Feb 2026",
      dueDuration: "7 weeks",
      tasksClosed: 5,
      tasksTotal: 14,
    },
    cover: {
      accentClassName: "bg-sky-400/90",
      hueA: 234,
      hueB: 194,
      hueC: 165,
      positionA: "20% 16%",
      positionB: "84% 20%",
      sizeA: "30%",
      sizeB: "28%",
      alphaA: 0.42,
      alphaB: 0.24,
    },
  },
  {
    id: "proj-003",
    name: "Claims Resolution Workspace",
    code: "CLM-084",
    description:
      "Bring case intake, review steps, and escalation notes together so the support and finance teams stop working from separate trackers.",
    state: "Active",
    updatedAt: "Apr 10, 2026",
    members: createMembers([person8.name, person9.name, person10.name]),
    backgroundImage: "https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/project-backgrounds/3.png",
    meta: {
      cycle: "Fix",
      cycleDuration: "2 weeks",
      timelineHealth: 24,
      daysLeft: 8,
      dueDate: "20 Jan 2026",
      dueDuration: "2 weeks",
      tasksClosed: 3,
      tasksTotal: 9,
    },
    cover: {
      accentClassName: "bg-muted-foreground/40",
      hueA: 214,
      hueB: 38,
      hueC: 260,
      positionA: "22% 28%",
      positionB: "74% 16%",
      sizeA: "27%",
      sizeB: "24%",
      alphaA: 0.22,
      alphaB: 0.18,
    },
  },
  {
    id: "proj-004",
    name: "Retail Launch Readiness",
    code: "RTL-062",
    description:
      "Coordinate launch blockers, merchandising deadlines, and store feedback ahead of the summer retail rollout.",
    state: "Active",
    updatedAt: "Apr 9, 2026",
    members: createMembers([person11.name, person3.name, person12.name]),
    backgroundImage: "https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/project-backgrounds/4.png",
    meta: {
      cycle: "Improvement",
      cycleDuration: "3 weeks",
      timelineHealth: 85,
      daysLeft: 52,
      dueDate: "3 Mar 2026",
      dueDuration: "8 weeks",
      tasksClosed: 8,
      tasksTotal: 12,
    },
    cover: {
      accentClassName: "bg-lime-300/90",
      hueA: 82,
      hueB: 42,
      hueC: 142,
      positionA: "16% 18%",
      positionB: "81% 24%",
      sizeA: "26%",
      sizeB: "24%",
      alphaA: 0.28,
      alphaB: 0.2,
    },
  },
  {
    id: "proj-005",
    name: "Mobile Release Train",
    code: "MOB-092",
    description:
      "Track release scope, QA sign-off, and ship-room notes across the next three mobile drops without losing ownership.",
    state: "Active",
    updatedAt: "Apr 8, 2026",
    members: createMembers([
      person13.name,
      person14.name,
      person1.name,
      person10.name,
    ]),
    backgroundImage: "https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/project-backgrounds/5.png",
    meta: {
      cycle: "Launch",
      cycleDuration: "5 weeks",
      timelineHealth: 45,
      daysLeft: 19,
      dueDate: "1 Feb 2026",
      dueDuration: "4 weeks",
      tasksClosed: 6,
      tasksTotal: 18,
    },
    cover: {
      accentClassName: "bg-cyan-300/90",
      hueA: 205,
      hueB: 276,
      hueC: 227,
      positionA: "30% 14%",
      positionB: "86% 30%",
      sizeA: "25%",
      sizeB: "30%",
      alphaA: 0.3,
      alphaB: 0.22,
    },
  },
  {
    id: "proj-006",
    name: "Inventory Accuracy Audit",
    code: "INV-176",
    description:
      "Close the gap between warehouse counts and storefront availability with a focused audit stream for the highest-variance SKUs.",
    state: "Active",
    updatedAt: "Apr 7, 2026",
    members: createMembers([person10.name, person7.name, person2.name]),
    backgroundImage: "https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/project-backgrounds/6.png",
    meta: {
      cycle: "Maintenance",
      cycleDuration: "8 weeks",
      timelineHealth: 91,
      daysLeft: 64,
      dueDate: "18 Mar 2026",
      dueDuration: "10 weeks",
      tasksClosed: 11,
      tasksTotal: 13,
    },
    cover: {
      accentClassName: "bg-emerald-400/90",
      hueA: 152,
      hueB: 183,
      hueC: 124,
      positionA: "18% 34%",
      positionB: "78% 16%",
      sizeA: "31%",
      sizeB: "23%",
      alphaA: 0.26,
      alphaB: 0.16,
    },
  },
  {
    id: "proj-007",
    name: "Knowledge Base Migration",
    code: "KB-057",
    description:
      "Move support guides into the new publishing workflow with clean ownership, review checkpoints, and release-linked updates.",
    state: "Active",
    updatedAt: "Apr 6, 2026",
    members: createMembers([person6.name, person4.name, person3.name]),
    backgroundImage: "https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/project-backgrounds/7.png",
    meta: {
      cycle: "Improvement",
      cycleDuration: "4 weeks",
      timelineHealth: 66,
      daysLeft: 28,
      dueDate: "8 Feb 2026",
      dueDuration: "5 weeks",
      tasksClosed: 4,
      tasksTotal: 10,
    },
    cover: {
      accentClassName: "bg-fuchsia-300/90",
      hueA: 295,
      hueB: 22,
      hueC: 258,
      positionA: "17% 18%",
      positionB: "72% 22%",
      sizeA: "28%",
      sizeB: "25%",
      alphaA: 0.3,
      alphaB: 0.18,
    },
  },
  {
    id: "proj-008",
    name: "Partner SLA Tracker",
    code: "SLA-203",
    description:
      "Create a shared tracker for partner response commitments, renewal risk, and the exceptions that need follow-up each week.",
    state: "Active",
    updatedAt: "Apr 5, 2026",
    members: createMembers([person5.name, person9.name, person8.name]),
    backgroundImage: "https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/project-backgrounds/8.png",
    meta: {
      cycle: "Fix",
      cycleDuration: "3 weeks",
      timelineHealth: 38,
      daysLeft: 12,
      dueDate: "24 Jan 2026",
      dueDuration: "3 weeks",
      tasksClosed: 2,
      tasksTotal: 7,
    },
    cover: {
      accentClassName: "bg-violet-300/90",
      hueA: 249,
      hueB: 177,
      hueC: 223,
      positionA: "24% 22%",
      positionB: "88% 18%",
      sizeA: "24%",
      sizeB: "31%",
      alphaA: 0.24,
      alphaB: 0.16,
    },
  },
  {
    id: "proj-009",
    name: "Hiring Pipeline Cleanup",
    code: "HIR-074",
    description:
      "Standardize interview stages, recruiter notes, and decision handoffs so open roles stop stalling between reviews.",
    state: "Active",
    updatedAt: "Apr 4, 2026",
    members: createMembers([person11.name, person1.name, person2.name]),
    backgroundImage: "https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/project-backgrounds/9.png",
    meta: {
      cycle: "Maintenance",
      cycleDuration: "6 weeks",
      timelineHealth: 78,
      daysLeft: 45,
      dueDate: "28 Feb 2026",
      dueDuration: "7 weeks",
      tasksClosed: 9,
      tasksTotal: 15,
    },
    cover: {
      accentClassName: "bg-rose-300/90",
      hueA: 352,
      hueB: 24,
      hueC: 326,
      positionA: "21% 17%",
      positionB: "75% 26%",
      sizeA: "27%",
      sizeB: "26%",
      alphaA: 0.36,
      alphaB: 0.18,
    },
  },
  {
    id: "proj-010",
    name: "Renewal Forecast Console",
    code: "REN-133",
    description:
      "Give account teams one place to review upcoming renewals, pricing changes, and intervention plans before quarter close.",
    state: "Active",
    updatedAt: "Apr 3, 2026",
    members: createMembers([person2.name, person7.name, person4.name]),
    backgroundImage: "https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/project-backgrounds/10.png",
    meta: {
      cycle: "Launch",
      cycleDuration: "2 weeks",
      timelineHealth: 15,
      daysLeft: 5,
      dueDate: "17 Jan 2026",
      dueDuration: "2 weeks",
      tasksClosed: 7,
      tasksTotal: 20,
    },
    cover: {
      accentClassName: "bg-teal-300/90",
      hueA: 167,
      hueB: 208,
      hueC: 136,
      positionA: "15% 22%",
      positionB: "82% 20%",
      sizeA: "25%",
      sizeB: "27%",
      alphaA: 0.22,
      alphaB: 0.2,
    },
  },
  {
    id: "proj-011",
    name: "Field Ops Dispatch Board",
    code: "FLD-119",
    description:
      "Improve scheduling and exception handling for field teams managing same-day service requests across priority regions.",
    state: "Archived",
    updatedAt: "Apr 2, 2026",
    members: createMembers([person12.name, person10.name, person14.name]),
    backgroundImage: "https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/project-backgrounds/11.png",
    meta: {
      cycle: "Improvement",
      cycleDuration: "5 weeks",
      timelineHealth: 100,
      daysLeft: 0,
      dueDate: "6 Jan 2026",
      dueDuration: "5 weeks",
      tasksClosed: 16,
      tasksTotal: 16,
    },
    cover: {
      accentClassName: "bg-yellow-300/90",
      hueA: 46,
      hueB: 214,
      hueC: 28,
      positionA: "20% 19%",
      positionB: "84% 15%",
      sizeA: "26%",
      sizeB: "23%",
      alphaA: 0.26,
      alphaB: 0.14,
    },
  },
  {
    id: "proj-012",
    name: "Subscription Save Plays",
    code: "SUB-088",
    description:
      "Organize churn signals, outreach experiments, and hand-raise workflows for the accounts most likely to cancel next month.",
    state: "Archived",
    updatedAt: "Apr 1, 2026",
    members: createMembers([person1.name, person8.name, person5.name]),
    backgroundImage: "https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/project-backgrounds/12.png",
    meta: {
      cycle: "Fix",
      cycleDuration: "3 weeks",
      timelineHealth: 100,
      daysLeft: 0,
      dueDate: "20 Dec 2025",
      dueDuration: "3 weeks",
      tasksClosed: 12,
      tasksTotal: 12,
    },
    cover: {
      accentClassName: "bg-purple-300/90",
      hueA: 278,
      hueB: 342,
      hueC: 246,
      positionA: "18% 28%",
      positionB: "78% 18%",
      sizeA: "30%",
      sizeB: "24%",
      alphaA: 0.28,
      alphaB: 0.16,
    },
  },
];

function filterAndSortProjects({
  searchQuery,
  sortOption,
  teamSizeFilter,
  updatedWindow,
  statusFilter,
}: {
  searchQuery: string;
  sortOption: SortOption;
  teamSizeFilter: TeamSizeFilter;
  updatedWindow: UpdatedWindowFilter;
  statusFilter: ProjectState[];
}) {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filtered = projects.filter((project) => {
    const daysSinceUpdate = Math.floor(
      (new Date("2026-04-12").getTime() -
        new Date(project.updatedAt).getTime()) /
        (1000 * 60 * 60 * 24),
    );
    const matchesStatus = statusFilter.includes(project.state);
    const matchesTeamSize =
      teamSizeFilter === "all"
        ? true
        : teamSizeFilter === "3"
          ? project.members.length === 3
          : project.members.length >= 4;
    const matchesUpdatedWindow =
      updatedWindow === "all" ? true : daysSinceUpdate <= Number(updatedWindow);
    const matchesSearch =
      normalizedQuery.length === 0
        ? true
        : [
            project.name,
            project.code,
            project.description,
            ...project.members.map((member) => member.name),
          ]
            .join(" ")
            .toLowerCase()
            .includes(normalizedQuery);

    return (
      matchesStatus && matchesTeamSize && matchesUpdatedWindow && matchesSearch
    );
  });

  return [...filtered].sort((a, b) => {
    if (sortOption === "newest") {
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    }

    if (sortOption === "oldest") {
      return new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
    }

    if (sortOption === "name-asc") {
      return a.name.localeCompare(b.name);
    }

    return b.name.localeCompare(a.name);
  });
}

function ProjectCard({
  project,
  className,
}: {
  project: ProjectRecord;
  className?: string;
}) {
  const progress = project.meta.timelineHealth;
  const closedTasks = project.meta.tasksClosed;
  const totalTasks = project.meta.tasksTotal;
  const progressColor =
    progress >= 70
      ? "var(--primary)"
      : progress >= 40
        ? "var(--foreground)"
        : progress > 0
          ? "var(--destructive)"
          : "var(--muted-foreground)";
  const openTasks = Math.max(totalTasks - closedTasks, 0);
  const memberPreview = project.members.slice(0, 3).map((member) => {
    const details = projectManagementMembers.find(
      (projectManagementMember) => projectManagementMember.name === member.name,
    );

    return {
      name: member.name,
      avatar: details?.avatar,
      initials: getProjectManagementInitials(member.name),
    };
  });
  const hiddenMemberCount = Math.max(
    project.members.length - memberPreview.length,
    0,
  );

  return (
    <Card
      className={cn(
        "w-full max-w-none cursor-pointer overflow-hidden rounded-2xl border border-border bg-background shadow-none transition-shadow focus-within:outline-none hover:shadow-lg/5 dark:bg-card",
        className,
      )}
    >
      <CardContent className="p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
              <PanelsTopLeft className="size-4" />
            </div>
            <span className="truncate text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
              {project.code}
            </span>
          </div>

          <div
            className={cn(
              "inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium",
              project.state === "Active"
                ? "border-primary/20 bg-primary/5 text-foreground"
                : "border-border bg-muted text-muted-foreground",
            )}
          >
            <span
              className={cn(
                "size-1.5 rounded-full",
                project.state === "Active"
                  ? "bg-primary"
                  : "bg-muted-foreground",
              )}
            />
            {project.state}
          </div>
        </div>

        <div className="mt-3 min-w-0">
          <p className="text-[15px] leading-6 font-semibold text-foreground">
            {project.name}
          </p>
          <p className="mt-1 truncate text-sm text-muted-foreground">
            {[project.meta.cycle, project.meta.cycleDuration]
              .filter(Boolean)
              .join(" • ")}
          </p>
        </div>

        <p className="mt-3 line-clamp-2 min-h-10 text-sm leading-5 text-muted-foreground">
          {project.description}
        </p>

        <div className="mt-2 flex items-center justify-between gap-3 text-sm text-muted-foreground">
          <div className="flex min-w-0 items-center gap-2">
            <CalendarDays className="size-4 shrink-0" />
            <span className="truncate">{project.meta.dueDate}</span>
          </div>
          <div className="flex shrink-0 -space-x-2">
            {memberPreview.map((member) => (
              <Avatar
                key={member.name}
                className="size-7 border-2 border-background dark:border-card"
                title={member.name}
              >
                <AvatarImage src={member.avatar} alt={member.name} />
                <AvatarFallback className="text-[10px] font-medium">
                  {member.initials}
                </AvatarFallback>
              </Avatar>
            ))}
            {hiddenMemberCount > 0 ? (
              <span className="grid size-7 place-items-center rounded-full border-2 border-background bg-muted text-[10px] font-medium text-muted-foreground dark:border-card">
                +{hiddenMemberCount}
              </span>
            ) : null}
            {project.members.length === 0 ? (
              <Avatar className="size-7 border-2 border-background dark:border-card">
                <AvatarFallback>
                  <CircleUserRound className="size-4 text-muted-foreground" />
                </AvatarFallback>
              </Avatar>
            ) : null}
          </div>
        </div>

        <div className="mt-4 border-t border-border/60" />

        <div className="mt-3">
          <div className="flex items-center justify-between gap-3 text-sm">
            <span className="font-medium text-foreground">{progress}%</span>
            <span className="text-xs text-muted-foreground tabular-nums">
              {closedTasks}/{totalTasks} done · {openTasks} open
            </span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full"
              style={{
                width: `${Math.min(100, Math.max(0, progress))}%`,
                backgroundColor: progressColor,
              }}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function MetaLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="text-[11px] font-medium text-muted-foreground">
      {children}
    </span>
  );
}

function MetaValue({ children }: { children: React.ReactNode }) {
  return (
    <span className="text-sm font-medium text-foreground">{children}</span>
  );
}

function MetaSub({ children }: { children: React.ReactNode }) {
  return <span className="text-[11px] text-muted-foreground">{children}</span>;
}

function HealthBar({ value }: { value: number }) {
  const color =
    value >= 70
      ? "bg-emerald-500"
      : value >= 40
        ? "bg-amber-500"
        : "bg-red-500";
  return (
    <div className="flex items-center gap-2.5">
      <div className="h-1.5 flex-1 rounded-full bg-muted">
        <div
          className={cn("h-full rounded-full", color)}
          style={{ width: `${Math.min(100, value)}%` }}
        />
      </div>
      <span className="text-sm font-semibold text-foreground tabular-nums">
        {value}%
      </span>
    </div>
  );
}

function ProjectCardLarge({
  project,
  className,
}: {
  project: ProjectRecord;
  className?: string;
}) {
  const { meta } = project;
  const openTasks = meta.tasksTotal - meta.tasksClosed;

  return (
    <Card
      className={cn(
        "group w-full gap-0 overflow-hidden rounded-xl border border-border/70 bg-card py-0 shadow-none ring-0 transition-colors",
        className,
      )}
    >
      <div className="relative h-[160px] w-full overflow-hidden">
        <img
          src={project.backgroundImage}
          alt=""
          className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent" />

        <div className="absolute inset-0 flex flex-col justify-between px-5 pt-4 pb-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  "inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium",
                  project.state === "Active"
                    ? "bg-emerald-500/20 text-emerald-200"
                    : "bg-white/10 text-white/60",
                )}
              >
                {project.state}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <Button
                variant="secondary"
                size="icon"
                className="h-7 w-7 rounded-md border-0 bg-white/15 text-white shadow-none hover:bg-white/25"
              >
                <Link2 className="size-3.5" />
              </Button>
              <Button
                variant="secondary"
                size="icon"
                className="h-7 w-7 rounded-md border-0 bg-white/15 text-white shadow-none hover:bg-white/25"
              >
                <Star className="size-3.5" />
              </Button>
            </div>
          </div>

          <div className="min-w-0">
            <div className="mb-1.5 flex items-center gap-2">
              <div
                className={cn(
                  "h-4 w-1 rounded-full",
                  project.cover.accentClassName,
                )}
              />
              <span className="text-[11px] font-medium tracking-[0.18em] text-white/75 uppercase">
                {project.code}
              </span>
            </div>
            <h3 className="truncate text-lg font-semibold text-white">
              {project.name}
            </h3>
          </div>
        </div>
      </div>

      <CardContent className="space-y-4 p-5 dark:bg-muted/30">
        <div className="grid grid-cols-2 gap-x-4 gap-y-3">
          <div className="space-y-0.5">
            <MetaLabel>Cycle</MetaLabel>
            <div className="flex items-baseline gap-1.5">
              <MetaValue>{meta.cycle}</MetaValue>
              <MetaSub>{meta.cycleDuration}</MetaSub>
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <MetaLabel>Timeline health</MetaLabel>
            {meta.daysLeft > 0 && <MetaSub>{meta.daysLeft} days left</MetaSub>}
          </div>
          <HealthBar value={meta.timelineHealth} />
        </div>

        <div className="grid grid-cols-2 gap-x-4 gap-y-3 border-t border-border/60 pt-3.5">
          <div className="space-y-0.5">
            <MetaLabel>Due date</MetaLabel>
            <div className="flex items-baseline gap-1.5">
              <MetaValue>{meta.dueDate}</MetaValue>
            </div>
            <MetaSub>{meta.dueDuration}</MetaSub>
          </div>
          <div className="space-y-0.5">
            <MetaLabel>Tasks closed</MetaLabel>
            <div className="flex items-baseline gap-1.5">
              <MetaValue>
                {meta.tasksClosed}/{meta.tasksTotal}
              </MetaValue>
            </div>
            <MetaSub>
              {openTasks > 0
                ? `${openTasks} open task${openTasks !== 1 ? "s" : ""}`
                : "All tasks complete"}
            </MetaSub>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

type SidebarVariant = "quick-views" | "stacked-filters" | "compact-nav";

type SavedView = "all" | "active" | "archived" | "recent" | "3" | "4+";

type SidebarProjectsProps = {
  variant: SidebarVariant;
  title: string;
  description: string;
};

function SidebarButton({
  active,
  onClick,
  className,
  children,
}: {
  active?: boolean;
  onClick: () => void;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex h-9 w-full items-center justify-between gap-3 rounded-xl px-3 text-left text-sm transition-colors lg:h-auto lg:py-2",
        active
          ? "bg-muted text-foreground"
          : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
        className,
      )}
    >
      {children}
    </button>
  );
}

function EmptyProjects({ onReset }: { onReset: () => void }) {
  return (
    <div className="flex min-h-48 w-full items-center justify-center rounded-xl border border-dashed border-border/60 bg-card">
      <div className="flex flex-col items-center gap-2 text-center">
        <p className="text-sm font-medium text-foreground">
          No projects match the current filters
        </p>
        <p className="text-sm text-muted-foreground">
          Adjust the sidebar filters or reset them to see the full project list.
        </p>
        <Button
          variant="outline"
          size="sm"
          className={cn("mt-2 h-8 gap-1.5", mutedControlClassName)}
          onClick={onReset}
        >
          <RotateCcw className="size-3.5" />
          Reset filters
        </Button>
      </div>
    </div>
  );
}

function ProjectListSidebarVariant({
  variant,
  title,
  description,
}: SidebarProjectsProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOption, setSortOption] = useState<SortOption>("newest");
  const [teamSizeFilter, setTeamSizeFilter] = useState<TeamSizeFilter>("all");
  const [updatedWindow, setUpdatedWindow] =
    useState<UpdatedWindowFilter>("all");
  const [statusFilter, setStatusFilter] = useState<ProjectState[]>(["Active"]);
  const [savedView, setSavedView] = useState<SavedView>("active");
  const deferredSearchQuery = useDeferredValue(searchQuery);

  const hasFiltersApplied =
    deferredSearchQuery.trim().length > 0 ||
    sortOption !== "newest" ||
    teamSizeFilter !== "all" ||
    updatedWindow !== "all" ||
    statusFilter.length !== 1 ||
    statusFilter[0] !== "Active";

  const resetFilters = () => {
    setSearchQuery("");
    setSortOption("newest");
    setTeamSizeFilter("all");
    setUpdatedWindow("all");
    setStatusFilter(["Active"]);
    setSavedView("active");
  };

  const setSingleStatus = (state: ProjectState | "all") => {
    setStatusFilter(state === "all" ? ["Active", "Archived"] : [state]);
  };

  const applySavedView = (view: SavedView) => {
    setSavedView(view);

    if (view === "all") {
      setStatusFilter(["Active", "Archived"]);
      setTeamSizeFilter("all");
      setUpdatedWindow("all");
      return;
    }

    if (view === "active") {
      setStatusFilter(["Active"]);
      setTeamSizeFilter("all");
      setUpdatedWindow("all");
      return;
    }

    if (view === "archived") {
      setStatusFilter(["Archived"]);
      setTeamSizeFilter("all");
      setUpdatedWindow("all");
      return;
    }

    if (view === "recent") {
      setStatusFilter(["Active", "Archived"]);
      setTeamSizeFilter("all");
      setUpdatedWindow("7");
      return;
    }

    if (view === "3") {
      setStatusFilter(["Active", "Archived"]);
      setTeamSizeFilter("3");
      setUpdatedWindow("all");
      return;
    }

    setStatusFilter(["Active", "Archived"]);
    setTeamSizeFilter("4+");
    setUpdatedWindow("all");
  };

  const visibleProjects = useMemo(
    () =>
      filterAndSortProjects({
        searchQuery: deferredSearchQuery,
        sortOption,
        teamSizeFilter,
        updatedWindow,
        statusFilter,
      }),
    [
      deferredSearchQuery,
      sortOption,
      statusFilter,
      teamSizeFilter,
      updatedWindow,
    ],
  );

  const titleSuffix =
    variant === "quick-views"
      ? "Browse curated views for your projects."
      : variant === "stacked-filters"
        ? "Refine the grid with simple sidebar filters."
        : "A compact sidebar for faster browsing.";

  return (
    <main
      id="main-content"
      className="flex min-h-0 flex-1 flex-col overflow-hidden bg-background"
    >
      <div className="border-b bg-background">
        <div className="flex min-h-14 items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5 text-sm font-medium text-foreground">
            <FolderKanban className="size-4 shrink-0 text-muted-foreground" />
            <span className="truncate">{title}</span>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {hasFiltersApplied ? (
              <Button
                variant="ghost"
                size="sm"
                className="hidden h-8 gap-1.5 px-2.5 text-muted-foreground hover:bg-muted hover:text-foreground sm:inline-flex"
                onClick={resetFilters}
              >
                <RotateCcw className="size-3.5" />
                Reset
              </Button>
            ) : null}

            <Button
              size="sm"
              className="size-8 gap-1.5 p-0 sm:h-8 sm:w-auto sm:px-3"
              aria-label="Add project"
            >
              <Plus className="size-3.5" />
              <span className="hidden sm:inline">Add Project</span>
            </Button>
          </div>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden lg:flex-row">
        <aside className="w-full shrink-0 border-b px-4 py-4 sm:px-6 lg:w-[280px] lg:overflow-y-auto lg:border-r lg:border-b-0 lg:px-5 lg:py-5">
          <div className="flex flex-col gap-3 lg:gap-5">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search projects..."
                className="h-10 rounded-xl pl-9 text-sm text-foreground shadow-none dark:placeholder:text-muted-foreground"
              />
            </div>

            {variant === "quick-views" ? (
              <div className="horizontal-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:px-6 lg:mx-0 lg:flex-col lg:gap-1 lg:overflow-visible lg:px-0 lg:pb-0">
                <SidebarButton
                  active={savedView === "all"}
                  onClick={() => applySavedView("all")}
                  className="w-auto shrink-0 px-4 lg:w-full lg:px-3"
                >
                  <span>Browse all</span>
                </SidebarButton>
                <SidebarButton
                  active={savedView === "active"}
                  onClick={() => applySavedView("active")}
                  className="w-auto shrink-0 px-4 lg:w-full lg:px-3"
                >
                  <span>Active</span>
                </SidebarButton>
                <SidebarButton
                  active={savedView === "archived"}
                  onClick={() => applySavedView("archived")}
                  className="w-auto shrink-0 px-4 lg:w-full lg:px-3"
                >
                  <span>Archived</span>
                </SidebarButton>
                <SidebarButton
                  active={savedView === "recent"}
                  onClick={() => applySavedView("recent")}
                  className="w-auto shrink-0 px-4 lg:w-full lg:px-3"
                >
                  <span>Recently updated</span>
                </SidebarButton>
                <SidebarButton
                  active={savedView === "3"}
                  onClick={() => applySavedView("3")}
                  className="w-auto shrink-0 px-4 lg:w-full lg:px-3"
                >
                  <span>3-member teams</span>
                </SidebarButton>
                <SidebarButton
                  active={savedView === "4+"}
                  onClick={() => applySavedView("4+")}
                  className="w-auto shrink-0 px-4 lg:w-full lg:px-3"
                >
                  <span>4+ member teams</span>
                </SidebarButton>
              </div>
            ) : null}

            {variant !== "quick-views" ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:flex lg:flex-col lg:gap-4">
                <div className="flex flex-col gap-1">
                  <p className="px-3 text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
                    Status
                  </p>
                  <SidebarButton
                    active={statusFilter.length === 2}
                    onClick={() => setSingleStatus("all")}
                  >
                    <span>All projects</span>
                  </SidebarButton>
                  {statusOptions.map((state) => (
                    <SidebarButton
                      key={state}
                      active={
                        statusFilter.length === 1 && statusFilter[0] === state
                      }
                      onClick={() => setSingleStatus(state)}
                    >
                      <span>{state}</span>
                    </SidebarButton>
                  ))}
                </div>

                <Separator className="hidden lg:block" />

                <div className="flex flex-col gap-1">
                  <p className="px-3 text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
                    Team Size
                  </p>
                  <SidebarButton
                    active={teamSizeFilter === "all"}
                    onClick={() => setTeamSizeFilter("all")}
                  >
                    <span>Any team size</span>
                  </SidebarButton>
                  <SidebarButton
                    active={teamSizeFilter === "3"}
                    onClick={() => setTeamSizeFilter("3")}
                  >
                    <span>3 members</span>
                  </SidebarButton>
                  <SidebarButton
                    active={teamSizeFilter === "4+"}
                    onClick={() => setTeamSizeFilter("4+")}
                  >
                    <span>4+ members</span>
                  </SidebarButton>
                </div>

                <Separator className="hidden lg:block" />

                <div className="flex flex-col gap-1">
                  <p className="px-3 text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
                    Updated
                  </p>
                  <SidebarButton
                    active={updatedWindow === "all"}
                    onClick={() => setUpdatedWindow("all")}
                  >
                    <span>Any time</span>
                  </SidebarButton>
                  <SidebarButton
                    active={updatedWindow === "7"}
                    onClick={() => setUpdatedWindow("7")}
                  >
                    <span>Last 7 days</span>
                  </SidebarButton>
                  <SidebarButton
                    active={updatedWindow === "14"}
                    onClick={() => setUpdatedWindow("14")}
                  >
                    <span>Last 14 days</span>
                  </SidebarButton>
                </div>
              </div>
            ) : null}

            {variant === "compact-nav" ? (
              <>
                <Separator />
                <div className="rounded-2xl border border-border/70 bg-muted/30 p-4">
                  <p className="text-sm font-medium">Current view</p>
                  <p className="pt-1 text-sm text-muted-foreground">
                    {statusFilter.length === 2
                      ? "All project states"
                      : `${statusFilter[0]} projects`}{" "}
                    with{" "}
                    {teamSizeFilter === "all"
                      ? "any team size"
                      : teamSizeFilter === "3"
                        ? "3 members"
                        : "4+ members"}
                    .
                  </p>
                </div>
              </>
            ) : null}
          </div>
        </aside>

        <section className="flex min-h-0 flex-1 flex-col overflow-hidden">
          <div className="border-b px-4 py-4 sm:px-6">
            <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
              <div className="flex min-w-0 items-center gap-3">
                <div className="min-w-0">
                  <h1 className="text-xl font-semibold tracking-tight">
                    {title}
                  </h1>
                  <p className="pt-1 text-sm text-muted-foreground">
                    {visibleProjects.length}{" "}
                    {visibleProjects.length === 1 ? "project" : "projects"} in
                    this view
                  </p>
                  <p className="sr-only">
                    {description} {titleSuffix}
                  </p>
                </div>
              </div>

              <div className="flex min-w-0 flex-wrap items-center gap-2 sm:justify-end">
                <Select
                  value={sortOption}
                  onValueChange={(value) => setSortOption(value as SortOption)}
                >
                  <SelectTrigger
                    className={cn(
                      "h-9 w-full gap-1.5 rounded-md shadow-none sm:w-[156px]",
                      mutedControlClassName,
                    )}
                    aria-label="Sort projects"
                  >
                    <SelectValue placeholder="Sort projects" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="newest">Newest first</SelectItem>
                    <SelectItem value="oldest">Oldest first</SelectItem>
                    <SelectItem value="name-asc">Name A-Z</SelectItem>
                    <SelectItem value="name-desc">Name Z-A</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            {visibleProjects.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                {visibleProjects.map((project) => (
                  <ProjectCardLarge
                    key={project.id}
                    project={project}
                    className="max-w-none"
                  />
                ))}
                <button
                  type="button"
                  className="flex min-h-[180px] cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-border/60 bg-background p-6 text-center text-sm text-muted-foreground transition-colors hover:border-solid hover:border-border/80 hover:text-foreground"
                >
                  <Plus className="mb-2 size-5" />
                  Create new project
                </button>
              </div>
            ) : (
              <EmptyProjects onReset={resetFilters} />
            )}
          </div>
        </section>
      </div>
    </main>
  );
}

export function ProjectList2({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex min-h-svh min-w-0 flex-col overflow-hidden bg-background",
        className,
      )}
    >
      <ProjectListSidebarVariant
        variant="quick-views"
        title="Projects"
        description="A simple browse-first project surface with quick sidebar views."
      />
    </div>
  );
}
