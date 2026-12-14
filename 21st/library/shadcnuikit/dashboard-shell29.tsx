"use client";

import * as React from "react";
import { ChevronRight, File, Folder, PanelLeft } from "lucide-react";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";

type TreeNode = { name: string; children?: TreeNode[] };

const changes = [
  { path: "README.md", state: "M" },
  { path: "api/hello/route.ts", state: "U" },
  { path: "app/layout.tsx", state: "M" }
];

const tree: TreeNode[] = [
  {
    name: "app",
    children: [
      { name: "api", children: [{ name: "hello", children: [{ name: "route.ts" }] }] },
      { name: "page.tsx" },
      { name: "layout.tsx" }
    ]
  },
  {
    name: "components",
    children: [
      { name: "ui", children: [{ name: "button.tsx" }, { name: "card.tsx" }] },
      { name: "header.tsx" },
      { name: "footer.tsx" }
    ]
  },
  { name: "lib", children: [{ name: "utils.ts" }] },
  { name: "public", children: [{ name: "favicon.ico" }, { name: "vercel.svg" }] },
  { name: ".eslintrc.json" },
  { name: ".gitignore" },
  { name: "next.config.js" },
  { name: "tailwind.config.js" },
  { name: "package.json" },
  { name: "README.md" }
];

export default function AppShellFileTree() {
  const [selected, setSelected] = React.useState("components/ui/button.tsx");
  const [open, setOpen] = React.useState<string[]>(["components", "components/ui"]);
  const [sidebarOpen, setSidebarOpen] = React.useState(true);
  const [sheetOpen, setSheetOpen] = React.useState(false);

  const select = (path: string) => {
    setSelected(path);
    setSheetOpen(false);
  };

  const toggleFolder = (path: string, value: boolean) =>
    setOpen((list) => (value ? [...list, path] : list.filter((p) => p !== path)));

  const toggleSidebar = () => {
    if (window.matchMedia("(min-width: 768px)").matches) setSidebarOpen((o) => !o);
    else setSheetOpen(true);
  };

  const renderNode = (node: TreeNode, parent: string): React.ReactNode => {
    const path = parent ? `${parent}/${node.name}` : node.name;
    if (!node.children) {
      return (
        <Button
          key={path}
          variant={selected === path ? "secondary" : "ghost"}
          aria-current={selected === path ? "page" : undefined}
          onClick={() => select(path)}
          className="w-full justify-start font-normal">
          <File /> {node.name}
        </Button>
      );
    }
    const isOpen = open.includes(path);
    return (
      <Collapsible key={path} open={isOpen} onOpenChange={(v) => toggleFolder(path, v)}>
        <CollapsibleTrigger asChild>
          <Button variant="ghost" className="w-full justify-start font-normal">
            <ChevronRight className={isOpen ? "rotate-90" : undefined} />
            <Folder /> {node.name}
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent className="ml-4 grid gap-0.5 border-l pl-1.5">
          {node.children.map((child) => renderNode(child, path))}
        </CollapsibleContent>
      </Collapsible>
    );
  };

  const sidebar = (
    <nav aria-label="Files" className="h-full overflow-x-hidden overflow-y-auto p-2">
      <div className="text-muted-foreground px-2.5 pt-2 pb-1 text-xs font-medium">Changes</div>
      <div className="grid gap-0.5">
        {changes.map((c) => (
          <Button
            key={c.path}
            variant={selected === c.path ? "secondary" : "ghost"}
            onClick={() => select(c.path)}
            className="w-full justify-start font-normal">
            <File /> <span className="min-w-0 flex-1 truncate text-left">{c.path}</span>
            <span className="text-muted-foreground text-xs">{c.state}</span>
          </Button>
        ))}
      </div>
      <div className="text-muted-foreground px-2.5 pt-6 pb-1 text-xs font-medium">Files</div>
      <div className="grid gap-0.5">{tree.map((node) => renderNode(node, ""))}</div>
    </nav>
  );

  const crumbs = selected.split("/");

  return (
    <div className="h-svh min-h-[560px] w-full">
      <div className="bg-background flex h-full w-full min-w-0 overflow-hidden">
        {sidebarOpen && (
          <aside aria-label="Sidebar" className="bg-muted/40 hidden w-64 shrink-0 border-r md:block">
            {sidebar}
          </aside>
        )}

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
            <Button variant="ghost" size="icon-sm" aria-label="Toggle sidebar" onClick={toggleSidebar} className="-ml-1">
              <PanelLeft />
            </Button>
            <Separator orientation="vertical" className="mx-1 h-4" />
            <Breadcrumb className="min-w-0">
              <BreadcrumbList className="flex-nowrap">
                {crumbs.map((part, i) => (
                  <React.Fragment key={`${part}-${i}`}>
                    {i > 0 && <BreadcrumbSeparator className={i < crumbs.length - 1 ? "max-sm:hidden" : undefined} />}
                    <BreadcrumbItem className={i < crumbs.length - 1 ? "max-sm:hidden" : "min-w-0"}>
                      {i === crumbs.length - 1 ? <BreadcrumbPage className="truncate">{part}</BreadcrumbPage> : part}
                    </BreadcrumbItem>
                  </React.Fragment>
                ))}
              </BreadcrumbList>
            </Breadcrumb>
          </header>

          <main className="flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto">
            <div className="flex flex-1 flex-col gap-4 p-4">
              <div className="grid gap-4 md:grid-cols-3">
                <div className="bg-muted/50 aspect-video rounded-xl border border-dashed" />
                <div className="bg-muted/50 aspect-video rounded-xl border border-dashed" />
                <div className="bg-muted/50 aspect-video rounded-xl border border-dashed" />
              </div>
              <div className="bg-muted/50 min-h-64 flex-1 rounded-xl border border-dashed" />
            </div>
          </main>
        </div>
      </div>

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent side="left" className="w-72 gap-0 p-0 sm:max-w-72" onOpenAutoFocus={(e) => e.preventDefault()}>
          <SheetTitle className="sr-only">Files</SheetTitle>
          <SheetDescription className="sr-only">Project files</SheetDescription>
          {sidebar}
        </SheetContent>
      </Sheet>
    </div>
  );
}
