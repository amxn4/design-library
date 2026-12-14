"use client";

import * as React from "react";
import {
  ChevronDown,
  ChevronRight,
  Folder,
  FileText,
  Search,
} from "lucide-react";

export interface ProjectNode {
  id: string;
  label: string;
  count?: number;
  children?: ProjectNode[];
}

export interface ProjectNavigatorProps {
  title?: string;
  items: ProjectNode[];
  activeId: string;
  onNavigate: (id: string) => void;
  className?: string;
}

export default function ProjectNavigator({
  title = "Project directory",
  items,
  activeId,
  onNavigate,
  className = "",
}: ProjectNavigatorProps) {
  const [expanded, setExpanded] = React.useState<string[]>(() =>
    items.filter((i) => i.children?.length).map((i) => i.id)
  );
  const [query, setQuery] = React.useState("");
  const uid = React.useId();

  const matches = React.useCallback(
    function checkNode(node: ProjectNode): boolean {
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return (
        node.label.toLowerCase().includes(q) ||
        Boolean(node.children?.some(checkNode))
      );
    },
    [query]
  );

  const toggle = (id: string, force?: boolean) => {
    setExpanded((ids) =>
      force === true
        ? Array.from(new Set([...ids, id]))
        : force === false
        ? ids.filter((i) => i !== id)
        : ids.includes(id)
        ? ids.filter((i) => i !== id)
        : [...ids, id]
    );
  };

  function getBreadcrumbPath(
    nodes: ProjectNode[],
    parents: string[] = []
  ): string[] {
    for (const node of nodes) {
      if (node.id === activeId) return [...parents, node.label];
      const child = getBreadcrumbPath(node.children ?? [], [
        ...parents,
        node.label,
      ]);
      if (child.length) return child;
    }
    return [];
  }

  function renderTree(nodes: ProjectNode[], depth = 0): React.ReactNode {
    const filteredNodes = nodes.filter(matches);
    if (!filteredNodes.length) return null;

    return (
      <ul className="space-y-0.5">
        {filteredNodes.map((node) => {
          const hasChildren = Boolean(node.children?.length);
          const isOpen = query.trim().length > 0 || expanded.includes(node.id);
          const isCurrent = activeId === node.id;

          return (
            <li key={node.id}>
              <div
                className="flex items-center gap-1 py-0.5"
                style={{ paddingLeft: `${depth * 14}px` }}
              >
                {hasChildren ? (
                  <button
                    type="button"
                    aria-label={`${isOpen ? "Collapse" : "Expand"} ${node.label}`}
                    aria-expanded={isOpen}
                    onClick={() => toggle(node.id)}
                    className="h-6 w-5 inline-flex items-center justify-center rounded text-muted-foreground hover:text-foreground hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {isOpen ? (
                      <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </button>
                ) : (
                  <span className="w-5 shrink-0" />
                )}

                <button
                  type="button"
                  aria-current={isCurrent ? "page" : undefined}
                  onClick={() => onNavigate(node.id)}
                  onKeyDown={(e) => {
                    if (
                      hasChildren &&
                      (e.key === "ArrowRight" || e.key === "ArrowLeft")
                    ) {
                      e.preventDefault();
                      toggle(node.id, e.key === "ArrowRight");
                    }
                  }}
                  className={`flex-1 min-w-0 flex items-center gap-2 px-2 py-1.5 rounded-md text-xs font-medium text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background ${
                    isCurrent
                      ? "bg-muted text-foreground font-semibold"
                      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                  }`}
                >
                  {hasChildren ? (
                    <Folder
                      className={`h-3.5 w-3.5 shrink-0 ${
                        isCurrent ? "text-primary" : "text-muted-foreground"
                      }`}
                      aria-hidden="true"
                    />
                  ) : (
                    <FileText
                      className={`h-3.5 w-3.5 shrink-0 ${
                        isCurrent ? "text-primary" : "text-muted-foreground"
                      }`}
                      aria-hidden="true"
                    />
                  )}
                  <span className="truncate">{node.label}</span>
                  {node.count !== undefined && (
                    <span className="ml-auto text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                      {node.count}
                    </span>
                  )}
                </button>
              </div>
              {hasChildren && isOpen && renderTree(node.children!, depth + 1)}
            </li>
          );
        })}
      </ul>
    );
  }

  const activePath = getBreadcrumbPath(items);

  return (
    <section
      className={`w-full max-w-sm mx-auto p-4 font-sans text-foreground ${className}`}
    >
      <aside className="border border-border rounded-xl p-4 sm:p-5 bg-card text-card-foreground shadow-sm flex flex-col gap-3.5">
        {/* Header */}
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold tracking-tight text-foreground">
            {title}
          </h3>
          <button
            type="button"
            onClick={() => {
              setExpanded([]);
              setQuery("");
            }}
            className="px-2 py-1 rounded text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Collapse all
          </button>
        </div>

        {/* Search Input */}
        <div className="relative flex items-center">
          <label htmlFor={uid} className="sr-only">
            Find a project page
          </label>
          <Search
            className="absolute left-3 h-3.5 w-3.5 text-muted-foreground pointer-events-none"
            aria-hidden="true"
          />
          <input
            id={uid}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Find a page…"
            className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-border bg-background text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background"
          />
        </div>

        {/* Tree Navigation */}
        <nav aria-label="Project pages" className="min-h-[180px]">
          {renderTree(items)}
          {query && !items.some(matches) && (
            <p className="py-8 text-center text-xs text-muted-foreground">
              No matching pages.
            </p>
          )}
        </nav>

        {/* Active Breadcrumb Status */}
        <div
          role="status"
          className="px-3 py-2 rounded-lg bg-muted/60 border border-border/60 text-[11px] text-muted-foreground truncate"
        >
          {activePath.join(" / ") || "Select a page"}
        </div>
      </aside>
    </section>
  );
}
