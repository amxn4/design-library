import { cn } from "@/lib/utils";
import { useState } from "react";

// Minimal SVG Icons defined directly in the file to reduce dependencies
const Icons = {
  GitCommit: () => (
    <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"></circle><line x1="12" y1="1" x2="12" y2="9"></line><line x1="12" y1="15" x2="12" y2="23"></line></svg>
  ),
  Tag: () => (
    <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path><line x1="7" y1="7" x2="7.01" y2="7"></line></svg>
  ),
  FileText: () => (
    <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
  ),
};

type LogType = "commit" | "version" | "major_update";

interface LogEntry {
  id: string;
  type: LogType;
  date: string; // ISO 8601 string preferred
  componentName: string;
  author: string;
  summary: string;
  details?: {
    filesChanged?: string[];
    breaking?: boolean;
    sha?: string;
    version?: string;
  };
}

const mockLogs: LogEntry[] = [
  {
    id: "l1",
    type: "version",
    date: "2024-05-18T10:00:00Z",
    componentName: "Modern Landing Hero",
    author: "@mokshithcodez",
    summary: "Public Release v1.0.0",
    details: { version: "v1.0.0", breaking: false },
  },
  {
    id: "l2",
    type: "commit",
    date: "2024-05-18T09:45:00Z",
    componentName: "Modern Landing Hero",
    author: "@mokshithcodez",
    summary: "Refactored conic-gradient border and fixed Tailwind JIT issues.",
    details: { sha: "d7a1e4b", filesChanged: ["Component.tsx", "tailwind.config.js"] },
  },
  {
    id: "l3",
    type: "major_update",
    date: "2024-05-17T14:20:00Z",
    componentName: "pricing section",
    author: "@admin",
    summary: "Featured Status Awarded",
    details: { breaking: false },
  },
  {
    id: "l4",
    type: "commit",
    date: "2024-05-17T08:12:00Z",
    componentName: "featuresgrid",
    author: "@mokshithcodez",
    summary: "Optimized mobile layout padding.",
    details: { sha: "a1b2c3d", filesChanged: ["styles.css"] },
  },
];

export const Component = () => {
  const [logs] = useState<LogEntry[]>(mockLogs);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const formatTime = (dateStr: string) => {
    return new Date(dateStr).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getLogIcon = (type: LogType, details?: LogEntry["details"]) => {
    switch (type) {
      case "commit":
        return <Icons.GitCommit />;
      case "version":
        return <Icons.Tag />;
      case "major_update":
        return (
          <div className={cn("text-xs font-mono px-1.5 py-0.5 border border-white rounded-sm", details?.breaking && "bg-white text-black")}>
            {details?.breaking ? "BC" : "UPDATE"}
          </div>
        );
    }
  };

  return (
    <div className={cn("flex flex-col gap-6 p-6 md:p-8 bg-black min-h-screen text-white font-sans border border-neutral-800 rounded-lg")}>
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-neutral-800 pb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Activity Stream</h1>
          <p className="text-neutral-400 mt-1 max-w-lg">
            Real-time changelog for all your registered components and major platform updates.
          </p>
        </div>
        <div className="flex gap-2">
          <button className="px-4 py-2 bg-white text-black font-semibold rounded-md text-sm hover:bg-neutral-200 transition-colors">
            Filter by Component
          </button>
          <button className="px-4 py-2 bg-neutral-900 border border-neutral-700 text-neutral-300 font-semibold rounded-md text-sm hover:border-white transition-colors">
            Subscribe (RSS)
          </button>
        </div>
      </div>

      {/* Timeline Wrapper */}
      <div className="relative pt-4">
        
        {/* The Axis Line */}
        <div className="absolute left-[34px] top-6 bottom-4 w-px bg-neutral-800 md:left-[106px]" />

        {logs.map((log, index) => (
          <div key={log.id} className="relative grid grid-cols-[72px_1fr] md:grid-cols-[144px_1fr] gap-6 mb-10 last:mb-0 group">
            
            {/* Timestamp Column */}
            <div className="relative flex flex-col items-center md:items-end md:pr-10 text-neutral-500 group-hover:text-white transition-colors pt-2.5">
              <span className="text-xs font-mono">{formatTime(log.date)}</span>
              <span className="text-sm font-semibold">{formatDate(log.date)}</span>
            </div>

            {/* Event Details Column */}
            <div className="flex flex-col gap-4">
              
              {/* Connector Dot */}
              <div className="absolute left-[34px] top-[14px] w-px h-px md:left-[106px]">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full border-2 border-black bg-black">
                  <div className="w-2 h-2 rounded-full border border-neutral-600 bg-neutral-900 group-hover:border-white transition-colors" />
                </div>
              </div>

              {/* Event Content Card */}
              <div className="bg-neutral-950 border border-neutral-800 rounded-lg p-5 hover:border-white/50 transition-colors">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-semibold text-white group-hover:underline underline-offset-2">
                      {log.componentName}
                    </h3>
                    <p className="text-sm text-neutral-400 mt-0.5">{log.summary}</p>
                  </div>
                  <div className="shrink-0 pt-1 text-neutral-500">
                    {getLogIcon(log.type, log.details)}
                  </div>
                </div>

                {/* Optional Metadata Row (strictly B/W) */}
                {(log.details?.filesChanged || log.details?.sha || log.details?.version) && (
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-3 mt-5 pt-5 border-t border-neutral-800/60 font-mono text-xs text-neutral-500">
                    {log.details.version && (
                      <span className="text-white bg-white/10 px-2 py-0.5 rounded-sm">
                        {log.details.version}
                      </span>
                    )}
                    
                    {log.details.sha && (
                      <div className="flex items-center gap-1.5 hover:text-white cursor-pointer transition-colors" title="Click to copy full commit SHA">
                        <Icons.GitCommit />
                        {log.details.sha}
                      </div>
                    )}
                    
                    {log.details.filesChanged && (
                      <div className="flex items-center gap-1.5" title={`${log.details.filesChanged.length} files modified`}>
                        <Icons.FileText />
                        {log.details.filesChanged[0]}
                        {log.details.filesChanged.length > 1 && ` + ${log.details.filesChanged.length - 1} more`}
                      </div>
                    )}
                    
                    <span className="ml-auto text-neutral-600">{log.author}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};