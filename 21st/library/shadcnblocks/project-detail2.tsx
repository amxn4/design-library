import "@xyflow/react/dist/style.css";

import {
  addEdge,
  Background,
  type Connection,
  Controls,
  type Edge,
  Handle,
  MarkerType,
  type Node,
  type NodeProps,
  Position,
  ReactFlow,
  useEdgesState,
  useNodesState,
} from "@xyflow/react";
import {
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Clock3,
  File,
  FileText,
  GitBranch,
  Info,
  Lightbulb,
  Link2,
  MoreHorizontal,
  Package,
  Settings,
  Share2,
  Star,
  Users,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useTheme } from "next-themes";

import { cn } from "cn";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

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

const backlogItems = [
  "Automate status reports",
  "Advanced search and filters",
  "Timesheet enhancements",
  "Resource planning view",
  "Mobile notifications",
];

const contributors = [
  {
    name: person3.name,
    role: "Program Lead",
    avatar: person3.avatar,
  },
  {
    name: person2.name,
    role: "Product Manager",
    avatar: person2.avatar,
  },
];

const tabs = [
  "Overview",
  "Tasks",
  "Issues",
  "Dependencies",
  "Timeline",
  "Activity",
  "Comments",
] as const;

type DetailTab = (typeof tabs)[number];

const activityRows = [
  {
    title: "Requirements.xlsx uploaded",
    detail: `${person2.name} added the latest requirements export.`,
    date: "Today",
  },
  {
    title: "Database schema moved forward",
    detail: `${person3.name} marked the schema review as in progress.`,
    date: "Yesterday",
  },
  {
    title: "Client assets requested",
    detail: "Waiting on source files before design validation can complete.",
    date: "08 Jan",
  },
];

const comments = [
  {
    author: person3.name,
    text: "Need the client asset pack before design validation can close.",
    time: "10:42 AM",
  },
  {
    author: person2.name,
    text: "Requirements are updated. I added notes for reporting and permissions.",
    time: "Yesterday",
  },
];

const flowMetrics = [
  { label: "Issues", value: "6" },
  { label: "In progress", value: "1" },
  { label: "Links sent", value: "3" },
  { label: "Blocked", value: "1" },
  { label: "Done", value: "1" },
];

const flowRates = [
  { x: 24, label: "17%" },
  { x: 45, label: "50%" },
  { x: 64, label: "33%" },
  { x: 84, label: "17%" },
];

const flowChartStops = [
  { offset: "0%", color: "var(--chart-1)", opacity: 0.55 },
  { offset: "25%", color: "var(--chart-2)", opacity: 0.5 },
  { offset: "50%", color: "var(--destructive)", opacity: 0.45 },
  { offset: "75%", color: "var(--muted-foreground)", opacity: 0.28 },
  { offset: "100%", color: "var(--muted-foreground)", opacity: 0.6 },
];

function FlowGradient({ id }: { id: string }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2="1" y2="0">
      {flowChartStops.map((stop) => (
        <stop
          key={stop.offset}
          offset={stop.offset}
          stopColor={stop.color}
          stopOpacity={stop.opacity}
        />
      ))}
    </linearGradient>
  );
}

type DependencyStatus = "on-track" | "at-risk" | "blocked" | "external";

type DependencyProgram = {
  id: string;
  label: string;
  status: DependencyStatus;
  x: number;
  y: number;
  w: number;
  avatars?: string[];
  extra?: string;
  meta?: string;
};

const dependencyPrograms: DependencyProgram[] = [
  {
    id: "discovery",
    label: "Initial discovery & alignment",
    status: "on-track",
    x: 40,
    y: 70,
    w: 250,
    avatars: [person3.avatar, person2.avatar],
    extra: "+1",
  },
  {
    id: "assets",
    label: "Client assets and files",
    status: "external",
    x: 40,
    y: 270,
    w: 240,
    meta: "External",
  },
  {
    id: "core",
    label: "Internal PM System",
    status: "at-risk",
    x: 360,
    y: 175,
    w: 260,
    avatars: [person3.avatar, person2.avatar],
    extra: "+1",
  },
  {
    id: "design",
    label: "Design & validation",
    status: "at-risk",
    x: 760,
    y: 40,
    w: 260,
    avatars: [person1.avatar, person4.avatar],
  },
  {
    id: "engineering",
    label: "Engineering delivery",
    status: "on-track",
    x: 760,
    y: 170,
    w: 260,
    avatars: [person9.avatar, person8.avatar],
    extra: "+2",
  },
  {
    id: "notes",
    label: "Stakeholder notes",
    status: "external",
    x: 760,
    y: 315,
    w: 260,
    meta: "External",
  },
  {
    id: "rollout",
    label: "QA and rollout",
    status: "at-risk",
    x: 1080,
    y: 185,
    w: 190,
    avatars: [person3.avatar, person5.avatar],
  },
];

type DependencyNodeData = Record<string, unknown> & {
  program: DependencyProgram;
};

type DependencyNodeType = Node<DependencyNodeData, "dependency">;

const dependencyEdgeColor = "var(--muted-foreground)";

const statusClass = {
  "on-track": "bg-chart-1",
  "at-risk": "bg-chart-2",
  blocked: "bg-destructive",
  external: "bg-muted-foreground/50",
};

const dependencyLinks = [
  { from: "discovery", to: "core" },
  { from: "assets", to: "core" },
  { from: "core", to: "design" },
  { from: "core", to: "engineering" },
  { from: "core", to: "notes" },
  { from: "design", to: "rollout" },
  { from: "engineering", to: "rollout" },
  { from: "notes", to: "rollout" },
];

function MiniAvatarStack({
  avatars = [],
  extra,
}: {
  avatars?: string[];
  extra?: string;
}) {
  if (!avatars.length && !extra) return null;

  return (
    <div className="mt-3 flex items-center">
      {avatars.map((avatar, index) => (
        <Avatar key={avatar} className="-mr-1 size-5 border border-background">
          <AvatarImage src={avatar} alt="" />
          <AvatarFallback>{index + 1}</AvatarFallback>
        </Avatar>
      ))}
      {extra ? (
        <span className="ml-2 grid size-5 place-items-center rounded-full bg-muted text-[10px] text-muted-foreground">
          {extra}
        </span>
      ) : null}
    </div>
  );
}

function DependencyFlowNode({ data, selected }: NodeProps<DependencyNodeType>) {
  const { program } = data;

  return (
    <div
      className={cn(
        "group relative rounded-md border bg-background px-4 py-3 shadow-sm",
        selected || program.id === "core"
          ? "border-primary ring-1 ring-primary"
          : "border-border",
      )}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!size-2 !border-0 !bg-muted-foreground !opacity-0 transition-opacity group-hover:!opacity-100"
      />
      <Handle
        type="target"
        position={Position.Top}
        className="!size-2 !border-0 !bg-muted-foreground !opacity-0 transition-opacity group-hover:!opacity-100"
      />
      <div className="flex min-w-0 items-center gap-2">
        <span
          className={cn(
            "size-2.5 shrink-0 rounded-full",
            statusClass[program.status],
          )}
        />
        <p className="truncate text-sm font-medium">{program.label}</p>
      </div>
      {program.meta ? (
        <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
          <Package className="size-3.5" />
          {program.meta}
        </div>
      ) : (
        <MiniAvatarStack avatars={program.avatars} extra={program.extra} />
      )}
      <Handle
        type="source"
        position={Position.Right}
        className="!size-2 !border-0 !bg-muted-foreground !opacity-0 transition-opacity group-hover:!opacity-100"
      />
      <Handle
        type="source"
        position={Position.Bottom}
        className="!size-2 !border-0 !bg-muted-foreground !opacity-0 transition-opacity group-hover:!opacity-100"
      />
    </div>
  );
}

const nodeTypes = {
  dependency: DependencyFlowNode,
};

function DependencyCanvas() {
  const { resolvedTheme } = useTheme();
  const [isMounted, setIsMounted] = useState(false);
  const flowColorMode = resolvedTheme === "dark" ? "dark" : "light";
  const backgroundDotColor =
    resolvedTheme === "dark"
      ? "color-mix(in oklab, var(--muted-foreground) 42%, transparent)"
      : "var(--muted-foreground)";

  const initialNodes = useMemo<DependencyNodeType[]>(
    () =>
      dependencyPrograms.map((program) => ({
        id: program.id,
        type: "dependency",
        position: { x: program.x, y: program.y },
        data: { program },
        style: { width: program.w },
      })),
    [],
  );

  const initialEdges = useMemo<Edge[]>(
    () =>
      dependencyLinks.map((dependency) => ({
        id: `${dependency.from}-${dependency.to}`,
        source: dependency.from,
        target: dependency.to,
        type: "smoothstep",
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: dependencyEdgeColor,
        },
        style: {
          stroke: dependencyEdgeColor,
          strokeDasharray: "6 6",
          strokeWidth: 1.5,
        },
      })),
    [],
  );

  const [nodes, , onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const onConnect = useCallback(
    (connection: Connection) => {
      setEdges((currentEdges) =>
        addEdge(
          {
            ...connection,
            type: "smoothstep",
            markerEnd: {
              type: MarkerType.ArrowClosed,
              color: dependencyEdgeColor,
            },
            style: {
              stroke: dependencyEdgeColor,
              strokeDasharray: "6 6",
              strokeWidth: 1.5,
            },
          },
          currentEdges,
        ),
      );
    },
    [setEdges],
  );

  return (
    <section className="overflow-hidden border-y bg-background">
      <div className="relative h-[320px] overflow-hidden sm:h-[360px]">
        {isMounted ? (
          <ReactFlow
            colorMode={flowColorMode}
            connectionLineStyle={{
              stroke: dependencyEdgeColor,
              strokeDasharray: "6 6",
              strokeWidth: 1.5,
            }}
            defaultEdgeOptions={{
              type: "smoothstep",
              markerEnd: { type: MarkerType.ArrowClosed },
              style: {
                stroke: dependencyEdgeColor,
                strokeDasharray: "6 6",
                strokeWidth: 1.5,
              },
            }}
            edges={edges}
            fitView
            fitViewOptions={{ padding: 0.12 }}
            maxZoom={1.5}
            minZoom={0.32}
            nodes={nodes}
            nodeTypes={nodeTypes}
            onConnect={onConnect}
            onEdgesChange={onEdgesChange}
            onNodesChange={onNodesChange}
            panOnDrag
            proOptions={{ hideAttribution: true }}
            className="!bg-background [&_.react-flow__attribution]:hidden [&_.react-flow__controls]:!m-3 [&_.react-flow__controls]:!flex [&_.react-flow__controls]:!flex-row [&_.react-flow__controls]:!overflow-hidden [&_.react-flow__controls]:!rounded-md [&_.react-flow__controls]:!border [&_.react-flow__controls]:!bg-background [&_.react-flow__controls]:!shadow-sm sm:[&_.react-flow__controls]:!m-5 [&_.react-flow__controls-button]:!size-8 [&_.react-flow__controls-button]:!border-border [&_.react-flow__controls-button]:!bg-background [&_.react-flow__controls-button]:!text-foreground"
          >
            <Background color={backgroundDotColor} gap={16} size={1} />
            <Controls position="top-right" showInteractive />
          </ReactFlow>
        ) : (
          <div className="grid size-full place-items-center">
            <div className="text-xs text-muted-foreground">
              Loading dependency canvas...
            </div>
          </div>
        )}
      </div>
      <div className="flex min-h-14 flex-wrap items-center gap-x-5 gap-y-2 border-t px-4 py-3 text-sm sm:px-5">
        {[
          ["On Track", "bg-chart-1"],
          ["At Risk", "bg-chart-2"],
          ["Blocked", "bg-destructive"],
          ["External", "bg-muted-foreground/50"],
        ].map(([label, color]) => (
          <span key={label} className="flex items-center gap-2">
            <span className={`size-3 rounded-full ${color}`} />
            {label}
          </span>
        ))}
        <span className="flex items-center gap-2">
          <span className="h-px w-8 border-t border-dashed border-muted-foreground" />
          Dependency
        </span>
      </div>
    </section>
  );
}

function OverviewPanel() {
  return (
    <section className="grid gap-4 lg:grid-cols-3">
      <div className="rounded-md border p-5">
        <h2 className="font-semibold">Outcomes</h2>
        <div className="mt-4 space-y-3 text-sm">
          {[
            "Reduce weekly status prep to 20 minutes",
            "Centralize blockers before standup",
            "Improve delivery predictability",
          ].map((item) => (
            <div key={item} className="flex gap-3">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
              <span>{item}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="rounded-md border p-5">
        <h2 className="font-semibold">Scope</h2>
        <div className="mt-4 space-y-3 text-sm">
          {[
            "Project intake",
            "Issue planning",
            "Role permissions",
            "Delivery reporting",
          ].map((item) => (
            <div key={item} className="flex items-center justify-between gap-3">
              <span>{item}</span>
              <Badge variant="secondary" className="rounded-md">
                In scope
              </Badge>
            </div>
          ))}
        </div>
      </div>
      <div className="rounded-md border p-5">
        <h2 className="font-semibold">Health notes</h2>
        <p className="mt-4 text-sm leading-6 text-muted-foreground">
          Timeline is at risk because client assets are still blocking design
          validation. Engineering can continue schema and API work while the
          asset dependency is resolved.
        </p>
      </div>
    </section>
  );
}

function ActivityPanel() {
  return (
    <section className="rounded-md border p-5">
      <div className="space-y-5">
        {activityRows.map((item, index) => (
          <div key={item.title} className="grid grid-cols-[24px_1fr] gap-3">
            <div className="relative flex justify-center pt-1.5">
              <span
                className={
                  index === 0
                    ? "size-2.5 rounded-full bg-foreground"
                    : "size-2.5 rounded-full bg-muted-foreground/40"
                }
              />
              {index < activityRows.length - 1 ? (
                <span className="absolute top-5 bottom-[-22px] w-px bg-border" />
              ) : null}
            </div>
            <div>
              <div className="flex items-baseline justify-between gap-3">
                <p className="text-sm font-semibold">{item.title}</p>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {item.date}
                </span>
              </div>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                {item.detail}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function CommentsPanel() {
  return (
    <section className="space-y-3">
      {comments.map((comment) => (
        <div
          key={`${comment.author}-${comment.time}`}
          className="rounded-md border p-4"
        >
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-semibold">{comment.author}</p>
            <span className="text-xs text-muted-foreground">
              {comment.time}
            </span>
          </div>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {comment.text}
          </p>
        </div>
      ))}
      <div className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">
        Add a comment...
      </div>
    </section>
  );
}

function SimpleTasks() {
  return (
    <section className="grid gap-2 sm:grid-cols-3">
      {(
        [
          ["Backlog", ["Automate status reports", "Mobile notifications"]],
          ["In progress", ["Database schema review"]],
          ["Done", ["Requirements export"]],
        ] as const
      ).map(([title, items]) => (
        <div key={title} className="rounded-md border p-3">
          <p className="text-sm font-medium">{title}</p>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            {items.map((item) => (
              <li key={item} className="rounded-md bg-muted px-2 py-1.5">
                {item}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}

function SimpleIssues() {
  return (
    <section className="overflow-hidden rounded-md border">
      {[
        ["PM-14", "Role guard on archived projects", "Review"],
        ["PM-18", "Standup blocker digest", "In progress"],
        ["PM-21", "Saved view for cycle time", "Backlog"],
      ].map(([code, title, status]) => (
        <div
          key={code}
          className="flex items-center gap-3 border-b px-3 py-2 text-sm last:border-b-0"
        >
          <span className="w-14 text-xs text-muted-foreground">{code}</span>
          <span className="min-w-0 flex-1 truncate">{title}</span>
          <span className="text-xs text-muted-foreground">{status}</span>
        </div>
      ))}
    </section>
  );
}

function SimpleTimeline() {
  return (
    <section className="space-y-3">
      {[
        ["Discovery", "80%"],
        ["Design", "45%"],
        ["Engineering", "30%"],
        ["Rollout", "10%"],
      ].map(([label, width]) => (
        <div
          key={label}
          className="grid grid-cols-[8rem_1fr] items-center gap-3 text-sm"
        >
          <span>{label}</span>
          <div className="h-2 overflow-hidden rounded-full bg-muted">
            <div className="h-full bg-primary" style={{ width }} />
          </div>
        </div>
      ))}
    </section>
  );
}

function TabPanel({ activeTab }: { activeTab: DetailTab }) {
  if (activeTab === "Overview") return <OverviewPanel />;
  if (activeTab === "Tasks") return <SimpleTasks />;
  if (activeTab === "Issues") return <SimpleIssues />;
  if (activeTab === "Timeline") return <SimpleTimeline />;
  if (activeTab === "Activity") return <ActivityPanel />;
  if (activeTab === "Comments") return <CommentsPanel />;

  return <DependencyCanvas />;
}

function DeliveryFlowPanel() {
  return (
    <section className="overflow-hidden rounded-xl border bg-background">
      <div className="md:hidden">
        <div className="grid grid-cols-6 border-b">
          {flowMetrics.map((metric, index) => (
            <div
              key={metric.label}
              className={`min-h-20 border-border px-4 py-3 ${
                index < 3
                  ? `col-span-2 border-b ${index < 2 ? "border-r" : ""}`
                  : `col-span-3 ${index === 3 ? "border-r" : ""}`
              }`}
            >
              <p className="text-xs text-muted-foreground">{metric.label}</p>
              <p className="mt-1 text-xl font-semibold tracking-tight">
                {metric.value}
              </p>
            </div>
          ))}
        </div>

        <div className="relative h-32 border-b">
          <svg
            className="pointer-events-none absolute inset-x-0 top-6 h-20 w-full"
            viewBox="0 0 1000 150"
            preserveAspectRatio="none"
          >
            <defs>
              <FlowGradient id="project-detail-flow-gradient-mobile" />
            </defs>
            <path
              d="M0 38 C62 29 112 31 158 39 C206 48 238 58 300 61 C354 64 382 55 430 56 C486 58 524 70 586 73 C646 76 684 68 742 69 C804 70 838 82 900 85 C942 87 972 84 1000 85 L1000 106 C940 105 902 111 846 112 C792 113 758 104 704 103 C640 102 600 112 538 111 C476 110 434 100 376 100 C318 100 276 111 216 109 C158 107 120 97 66 100 C38 101 16 105 0 106 Z"
              fill="url(#project-detail-flow-gradient-mobile)"
            />
          </svg>

          <div className="pointer-events-none absolute inset-x-4 top-[62px]">
            {flowRates.map((rate) => (
              <span
                key={rate.x}
                className="absolute -translate-x-1/2 rounded-full border bg-background px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground shadow-sm"
                style={{ left: `${rate.x}%` }}
              >
                {rate.label}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="relative hidden min-h-[230px] md:grid md:grid-cols-5">
        {flowMetrics.map((metric) => (
          <div
            key={metric.label}
            className="min-h-[230px] border-b p-4 md:border-r md:border-b-0 md:last:border-r-0"
          >
            <p className="text-sm text-muted-foreground">{metric.label}</p>
            <p className="mt-2 text-lg font-semibold tracking-tight">
              {metric.value}
            </p>
          </div>
        ))}

        <svg
          className="pointer-events-none absolute inset-x-0 top-16 bottom-0 h-[150px] w-full"
          viewBox="0 0 1000 150"
          preserveAspectRatio="none"
        >
          <defs>
            <FlowGradient id="project-detail-flow-gradient" />
          </defs>
          <path
            d="M0 38 C62 29 112 31 158 39 C206 48 238 58 300 61 C354 64 382 55 430 56 C486 58 524 70 586 73 C646 76 684 68 742 69 C804 70 838 82 900 85 C942 87 972 84 1000 85 L1000 106 C940 105 902 111 846 112 C792 113 758 104 704 103 C640 102 600 112 538 111 C476 110 434 100 376 100 C318 100 276 111 216 109 C158 107 120 97 66 100 C38 101 16 105 0 106 Z"
            fill="url(#project-detail-flow-gradient)"
          />
        </svg>

        <div className="pointer-events-none absolute inset-x-0 top-[126px]">
          {flowRates.map((rate) => (
            <span
              key={rate.x}
              className="absolute -translate-x-1/2 rounded-full border bg-background px-2.5 py-1 text-xs font-medium text-muted-foreground shadow-sm"
              style={{ left: `${rate.x}%` }}
            >
              {rate.label} →
            </span>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t px-4 py-3 text-sm text-muted-foreground">
        <Lightbulb className="size-4 text-primary" />
        <span>
          <span className="font-medium text-primary">Insight:</span> 1 blocker
          is slowing delivery validation.
        </span>
        <span className="hidden text-border sm:inline">•</span>
        <button className="font-medium text-primary">
          Review dependency path
        </button>
      </div>
    </section>
  );
}

function RightRail() {
  return (
    <aside className="flex min-h-0 w-full min-w-0 shrink-0 flex-col overflow-hidden border-border bg-card text-card-foreground xl:w-[340px]">
      <div className="flex min-h-0 flex-1 flex-col divide-y divide-border overflow-y-auto">
        <section className="p-5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-semibold">
              <ClipboardList className="size-4" />
              Backlog
            </h2>
            <span className="rounded-full bg-muted px-2 py-0.5 text-xs">5</span>
          </div>
          <div className="mt-4 space-y-3">
            {backlogItems.map((item) => (
              <div key={item} className="flex items-center gap-3 text-sm">
                <span className="text-muted-foreground">⠿</span>
                <span className="min-w-0 flex-1 truncate">{item}</span>
                <ChevronRight className="size-4 text-muted-foreground" />
              </div>
            ))}
          </div>
          <Button
            variant="outline"
            size="sm"
            className="mt-4 h-8 rounded-md px-2.5 text-xs shadow-none"
          >
            View full backlog
            <ChevronRight className="size-3.5" />
          </Button>
        </section>

        <section className="p-5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-semibold">
              <Users className="size-4" />
              Contributors
            </h2>
            <span className="rounded-full bg-muted px-2 py-0.5 text-xs">2</span>
          </div>
          <div className="mt-4 space-y-4">
            {contributors.map((person) => (
              <div key={person.name} className="flex items-center gap-3">
                <div className="relative">
                  <Avatar className="size-9">
                    <AvatarImage src={person.avatar} alt={person.name} />
                    <AvatarFallback>{person.name.slice(0, 2)}</AvatarFallback>
                  </Avatar>
                  <span className="absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full border border-background bg-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium">{person.name}</p>
                  <p className="text-sm text-muted-foreground">{person.role}</p>
                </div>
              </div>
            ))}
          </div>
          <Button
            variant="outline"
            size="sm"
            className="mt-4 h-8 rounded-md px-2.5 text-xs shadow-none"
          >
            View contributors
            <ChevronRight className="size-3.5" />
          </Button>
        </section>

        <section className="p-5">
          <h2 className="flex items-center gap-2 font-semibold">
            <Clock3 className="size-4" />
            Time
          </h2>
          <div className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Start date</span>
              <span>02 Jan 2024</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Target date</span>
              <span>02 Feb 2024</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Last updated</span>
              <span>Just now</span>
            </div>
          </div>
        </section>

        <section className="p-5">
          <h2 className="flex items-center gap-2 font-semibold">
            <FileText className="size-4" />
            Notes
          </h2>
          <p className="mt-4 text-sm leading-5">
            Waiting on client assets to unblock design validation.
          </p>
          <Button
            variant="outline"
            size="sm"
            className="mt-5 h-8 rounded-md px-2.5 text-xs shadow-none"
          >
            Add note
            <ChevronRight className="size-3.5" />
          </Button>
        </section>
      </div>
    </aside>
  );
}

function ProjectDetail2Screen() {
  const [activeTab, setActiveTab] = useState<DetailTab>("Dependencies");
  const [isRailOpen, setIsRailOpen] = useState(false);

  return (
    <main className="flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-background">
      <div className="flex min-h-0 w-full max-w-full flex-1 flex-col overflow-x-hidden overflow-y-auto xl:flex-row xl:overflow-hidden">
        <div className="flex max-w-full min-w-0 flex-1 flex-col xl:overflow-hidden">
          <div className="flex h-14 items-center justify-between gap-3 border-b border-border px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground sm:gap-3">
              <span className="shrink-0">Projects</span>
              <ChevronRight className="size-4 shrink-0" />
              <span className="hidden shrink-0 sm:inline">Program</span>
              <ChevronRight className="hidden size-4 shrink-0 sm:inline" />
              <span className="hidden shrink-0 sm:inline">Build track</span>
              <ChevronRight className="hidden size-4 shrink-0 sm:inline" />
              <span className="truncate font-medium text-foreground">
                Internal PM System
              </span>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                className="size-9 rounded-md"
              >
                <Star className="size-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="hidden h-9 gap-2 rounded-md sm:inline-flex"
              >
                <Share2 className="size-4" />
                Share
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="size-9 rounded-md"
                onClick={() => setIsRailOpen(true)}
                aria-label="Open project details"
              >
                <MoreHorizontal className="size-4" />
              </Button>
            </div>
          </div>

          <div className="min-h-0 flex-1 xl:overflow-y-auto">
            <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-5 sm:gap-5 sm:px-6 sm:py-6 lg:px-8">
              <section className="space-y-4">
                <h1 className="text-2xl leading-tight font-semibold tracking-tight sm:text-3xl">
                  Internal PM System
                </h1>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge className="border-none bg-primary/10 text-primary hover:bg-primary/10">
                    Build track
                  </Badge>
                  <Badge variant="outline" className="gap-1.5 rounded-md">
                    <Users className="size-3.5" />2 contributors
                  </Badge>
                  <Badge variant="outline" className="gap-1.5 rounded-md">
                    <Settings className="size-3.5" />
                    Ops system
                  </Badge>
                </div>
                <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm sm:flex sm:flex-wrap sm:items-center sm:gap-x-8">
                  <span className="flex min-w-0 items-center gap-2">
                    <FileText className="size-4 shrink-0 text-muted-foreground" />
                    <span className="truncate">PM-OPS-02</span>
                  </span>
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="size-3 shrink-0 rounded-full border-2 border-chart-2" />
                    <span className="truncate">Medium</span>
                  </span>
                  <span className="flex min-w-0 items-center gap-2 text-muted-foreground">
                    <Link2 className="size-4 shrink-0" />
                    <span className="truncate text-foreground">
                      United States
                    </span>
                  </span>
                  <span className="flex min-w-0 items-center gap-2 text-muted-foreground">
                    <GitBranch className="size-4 shrink-0" />
                    <span className="truncate text-foreground">
                      Improvement 4 weeks
                    </span>
                  </span>
                  <span className="flex min-w-0 items-center gap-2 text-muted-foreground">
                    <Clock3 className="size-4 shrink-0" />
                    <span className="truncate text-foreground">Just now</span>
                  </span>
                </div>
              </section>

              <section className="overflow-hidden rounded-xl border bg-muted p-1">
                <div className="grid grid-cols-2 gap-1 md:grid-cols-4">
                  <div className="flex min-h-24 flex-col justify-between rounded-lg border bg-background p-3.5 sm:p-4">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      Timeline health
                      <Info className="size-3.5" />
                    </div>
                    <div className="flex items-end justify-between gap-3">
                      <p className="text-2xl font-semibold tracking-tight">
                        20
                        <span className="text-sm text-muted-foreground">%</span>
                      </p>
                      <span className="grid size-5 place-items-center rounded-full bg-muted text-muted-foreground">
                        <GitBranch className="size-3" />
                      </span>
                    </div>
                  </div>
                  <div className="flex min-h-24 flex-col justify-between rounded-lg border bg-background p-3.5 sm:p-4">
                    <p className="flex items-center gap-2 text-sm text-muted-foreground">
                      <CalendarDays className="size-4" />
                      Due date
                    </p>
                    <div className="flex items-end justify-between gap-3">
                      <p className="text-2xl font-semibold tracking-tight">
                        02 Feb
                      </p>
                      <Clock3 className="size-4 text-muted-foreground" />
                    </div>
                  </div>
                  <div className="flex min-h-24 flex-col justify-between rounded-lg border bg-background p-3.5 sm:p-4">
                    <p className="flex items-center gap-2 text-sm text-muted-foreground">
                      <CheckCircle2 className="size-4" />
                      Tasks closed
                    </p>
                    <div className="flex items-end justify-between gap-3">
                      <p className="text-2xl font-semibold tracking-tight">
                        1
                        <span className="text-sm text-muted-foreground">
                          {" "}
                          / 6
                        </span>
                      </p>
                      <CheckCircle2 className="size-4 text-muted-foreground" />
                    </div>
                  </div>
                  <div className="flex min-h-24 flex-col justify-between rounded-lg border bg-background p-3.5 sm:p-4">
                    <p className="flex items-center gap-2 text-sm text-muted-foreground">
                      <File className="size-4" />
                      Project files
                    </p>
                    <div className="flex items-end justify-between gap-3">
                      <p className="text-2xl font-semibold tracking-tight">6</p>
                      <FileText className="size-4 text-muted-foreground" />
                    </div>
                  </div>
                </div>
                <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 rounded-lg border bg-background px-4 py-2.5 text-sm text-muted-foreground">
                  <span>
                    Delivery confidence:{" "}
                    <span className="font-medium text-foreground">At risk</span>
                  </span>
                  <span>Due in 5 days</span>
                  <span>17% completed</span>
                </div>
              </section>

              <DeliveryFlowPanel />

              <div className="flex items-center gap-6 overflow-x-auto border-b px-1 text-sm sm:gap-8 sm:px-3">
                {tabs.map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    aria-pressed={activeTab === tab}
                    onClick={() => setActiveTab(tab)}
                    className={`shrink-0 border-b-2 py-3 ${
                      activeTab === tab
                        ? "border-foreground font-semibold"
                        : "border-transparent text-muted-foreground"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <TabPanel activeTab={activeTab} />
            </div>
          </div>
        </div>

        <div className="hidden border-l border-border xl:flex">
          <RightRail />
        </div>

        <Sheet open={isRailOpen} onOpenChange={setIsRailOpen}>
          <SheetContent
            side="right"
            className="flex w-[86vw] max-w-sm flex-col gap-0 p-0"
          >
            <SheetHeader className="border-b px-5 py-4 pr-12 text-left">
              <SheetTitle>Project details</SheetTitle>
              <SheetDescription>
                Backlog, contributors, time, and notes
              </SheetDescription>
            </SheetHeader>
            <RightRail />
          </SheetContent>
        </Sheet>
      </div>
    </main>
  );
}

export function ProjectDetail2({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex min-h-svh min-w-0 flex-col overflow-hidden bg-background",
        className,
      )}
    >
      <ProjectDetail2Screen />
    </div>
  );
}
